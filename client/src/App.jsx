import { useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { generateStudyPack } from './api.js'
import { fadeUp, screen } from './motion.js'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Footer from './components/Footer.jsx'
import { AlertIcon, BookIcon, FileIcon, LightbulbIcon, SparkleIcon, UploadIcon } from './components/Icons.jsx'
import FileUpload from './components/FileUpload.jsx'
import LoadingState from './components/LoadingState.jsx'
import Tabs from './components/Tabs.jsx'
import NotesView from './components/NotesView.jsx'
import Quiz from './components/Quiz.jsx'

const TABS = [
  { id: 'notes', label: 'Short Notes', icon: BookIcon },
  { id: 'quiz', label: 'Quiz', icon: LightbulbIcon },
]

/** Fades a tab panel in each time it becomes the visible one (it stays mounted). */
function PanelFade({ visible, children }) {
  return (
    <motion.div
      initial={false}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

export default function App() {
  const [file, setFile] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null) // { title, notes, quiz, truncated }
  const [activeTab, setActiveTab] = useState('notes')
  const abortRef = useRef(null) // lets the user cancel an in-flight request

  function selectFile(selected) {
    setFile(selected)
    setError('')
  }

  async function handleGenerate() {
    if (!file || isLoading) return
    const controller = new AbortController()
    abortRef.current = controller

    setIsLoading(true)
    setError('')
    setResult(null)
    try {
      const data = await generateStudyPack(file, controller.signal)
      setResult(data)
      setActiveTab('notes')
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message)
    } finally {
      setIsLoading(false)
      abortRef.current = null
    }
  }

  function cancel() {
    abortRef.current?.abort()
  }

  function reset() {
    setFile(null)
    setResult(null)
    setError('')
  }

  return (
    // reducedMotion="user": framer-motion skips transform animations when the
    // OS "reduce motion" setting is on.
    <MotionConfig reducedMotion="user">
      <div className="page">
        <Header />

        <main className="app">
          <AnimatePresence mode="wait" initial={true}>
            {!result ? (
              <motion.div key="upload" className="view" variants={screen} initial="hidden" animate="show" exit="exit">
                <Hero />

                <motion.section className="card upload-card" variants={fadeUp} aria-label="Upload your lecture">
                  <FileUpload file={file} onSelect={selectFile} onError={setError} disabled={isLoading} />

                  <AnimatePresence>
                    {error && (
                      <motion.div
                        className="error"
                        role="alert"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <AlertIcon size={20} /> <span>{error}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    disabled={!file || isLoading}
                    aria-busy={isLoading}
                    onClick={handleGenerate}
                  >
                    {isLoading ? (
                      <>
                        <span className="btn-spinner" aria-hidden="true" /> Generating…
                      </>
                    ) : (
                      <>
                        <SparkleIcon size={20} /> Generate notes &amp; quiz
                      </>
                    )}
                  </button>

                  <AnimatePresence>{isLoading && <LoadingState onCancel={cancel} />}</AnimatePresence>
                </motion.section>
              </motion.div>
            ) : (
              <motion.section key="results" className="card results" variants={screen} initial="hidden" animate="show" exit="exit">
                <motion.div className="results-header" variants={fadeUp}>
                  <div>
                    <p className="results-meta muted small">
                      <FileIcon size={16} /> From {file?.name}
                    </p>
                    <h2>{result.title}</h2>
                  </div>
                  <button type="button" className="btn btn-ghost" onClick={reset}>
                    <UploadIcon size={18} /> Upload another PDF
                  </button>
                </motion.div>

                {result.truncated && (
                  <motion.p className="notice" variants={fadeUp}>
                    This PDF was very long, so only the first part was used to generate notes and questions.
                  </motion.p>
                )}

                <motion.div variants={fadeUp}>
                  <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} />
                </motion.div>

                {/* Both panels stay mounted so quiz progress isn't lost when switching tabs */}
                <motion.div variants={fadeUp}>
                  <div role="tabpanel" id="panel-notes" aria-labelledby="tab-notes" hidden={activeTab !== 'notes'}>
                    <PanelFade visible={activeTab === 'notes'}>
                      <NotesView title={result.title} notes={result.notes} />
                    </PanelFade>
                  </div>
                  <div role="tabpanel" id="panel-quiz" aria-labelledby="tab-quiz" hidden={activeTab !== 'quiz'}>
                    <PanelFade visible={activeTab === 'quiz'}>
                      <Quiz questions={result.quiz} />
                    </PanelFade>
                  </div>
                </motion.div>
              </motion.section>
            )}
          </AnimatePresence>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  )
}
