import { useRef, useState } from 'react'
import { generateStudyPack } from './api.js'
import FileUpload from './components/FileUpload.jsx'
import LoadingState from './components/LoadingState.jsx'
import Tabs from './components/Tabs.jsx'
import NotesView from './components/NotesView.jsx'
import Quiz from './components/Quiz.jsx'

const TABS = [
  { id: 'notes', label: 'Short Notes' },
  { id: 'quiz', label: 'Quiz' },
]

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
    <div className="app">
      <header className="header">
        <h1>📚 AI Study Assistant</h1>
        <p className="muted">Upload a lecture PDF and get short notes plus a quiz to test yourself.</p>
      </header>

      <main>
        {!result && (
          <section className="card">
            <FileUpload file={file} onSelect={selectFile} onError={setError} disabled={isLoading} />

            {error && (
              <div className="error" role="alert">
                <span aria-hidden="true">⚠️</span> {error}
              </div>
            )}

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
                'Generate notes & quiz'
              )}
            </button>

            {isLoading && <LoadingState onCancel={cancel} />}
          </section>
        )}

        {result && (
          <section className="card results">
            <div className="results-header">
              <div>
                <p className="muted small">From {file?.name}</p>
                <h2>{result.title}</h2>
              </div>
              <button type="button" className="btn btn-ghost" onClick={reset}>
                Upload another PDF
              </button>
            </div>

            {result.truncated && (
              <p className="notice">
                This PDF was very long, so only the first part was used to generate notes and questions.
              </p>
            )}

            <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} />

            {/* Both panels stay mounted so quiz progress isn't lost when switching tabs */}
            <div role="tabpanel" id="panel-notes" aria-labelledby="tab-notes" hidden={activeTab !== 'notes'}>
              <NotesView title={result.title} notes={result.notes} />
            </div>
            <div role="tabpanel" id="panel-quiz" aria-labelledby="tab-quiz" hidden={activeTab !== 'quiz'}>
              <Quiz questions={result.quiz} />
            </div>
          </section>
        )}
      </main>

      <footer className="footer muted small">AI-generated content can contain mistakes. Always check against your lecture.</footer>
    </div>
  )
}
