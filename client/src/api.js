// In dev, Vite proxies /api to the Express server (see vite.config.js).
// Set VITE_API_URL (e.g. https://my-api.example.com) when the API lives elsewhere.
const API_BASE = import.meta.env.VITE_API_URL ?? ''

/**
 * Upload a PDF and get back { title, notes, quiz, truncated }.
 * Throws an Error with a user-friendly message on failure.
 * Pass an AbortSignal to allow cancelling the request.
 */
export async function generateStudyPack(file, signal) {
  const formData = new FormData()
  formData.append('file', file) // field name must match multer's .single('file')

  let response
  try {
    response = await fetch(`${API_BASE}/api/generate`, { method: 'POST', body: formData, signal })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new Error("Can't reach the server. Is the backend running on port 5000?")
  }

  // The server always replies with JSON; guard against proxies returning HTML.
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error ?? `Something went wrong (HTTP ${response.status}). Please try again.`)
  }
  if (!data) throw new Error('The server sent an unexpected response. Please try again.')
  return data
}
