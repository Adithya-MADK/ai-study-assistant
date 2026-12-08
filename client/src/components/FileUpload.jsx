import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { FileIcon, UploadIcon } from './Icons.jsx'

const MAX_FILE_SIZE_MB = 10 // keep in sync with the server limit

function formatSize(bytes) {
  return bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** Check the file on the client too, so obvious mistakes fail instantly. */
function validatePdf(file) {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) return 'Only PDF files are supported. Please choose a .pdf file.'
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) return `File is too large. Maximum size is ${MAX_FILE_SIZE_MB} MB.`
  return null
}

/**
 * Drag & drop area + hidden <input type="file">.
 * Calls onSelect(file) with a valid PDF, or onError(message) otherwise.
 */
export default function FileUpload({ file, onSelect, onError, disabled }) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  function handleFile(selected) {
    if (!selected) return
    const error = validatePdf(selected)
    if (error) onError(error)
    else onSelect(selected)
  }

  function handleDrop(e) {
    e.preventDefault()
    setIsDragging(false)
    if (!disabled) handleFile(e.dataTransfer.files[0])
  }

  function openPicker() {
    if (!disabled) inputRef.current?.click()
  }

  return (
    <motion.div
      className={`dropzone${isDragging ? ' dragging' : ''}${file ? ' has-file' : ''}${disabled ? ' disabled' : ''}`}
      // Gentle scale on hover, a bit more while a file is dragged over it
      animate={{ scale: isDragging ? 1.02 : 1 }}
      whileHover={disabled ? undefined : { scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label="Upload a lecture PDF"
      onClick={openPicker}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), openPicker())}
      onDragOver={(e) => {
        e.preventDefault() // required, otherwise the browser opens the file
        if (!disabled) setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={(e) => {
          handleFile(e.target.files[0])
          e.target.value = '' // allow re-selecting the same file
        }}
      />

      {/* key changes with the file so the icon "pops" each time a new file is chosen */}
      <motion.span
        key={file ? file.name + file.size : 'empty'}
        className="dropzone-icon"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1, y: isDragging ? -4 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 22 }}
      >
        {file ? <FileIcon size={30} /> : <UploadIcon size={30} />}
      </motion.span>

      {file ? (
        <>
          <p className="file-name" title={file.name}>{file.name}</p>
          <p className="muted">{formatSize(file.size)} · click or drop to change</p>
        </>
      ) : (
        <>
          <p className="dropzone-title">{isDragging ? 'Drop it here!' : 'Drag & drop your lecture PDF'}</p>
          <p className="muted">or <span className="link">browse files</span> · max {MAX_FILE_SIZE_MB} MB</p>
        </>
      )}
    </motion.div>
  )
}
