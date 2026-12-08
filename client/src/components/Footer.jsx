import { GithubIcon } from './Icons.jsx'

const GITHUB_URL = 'https://github.com/Adithya-MADK'

export default function Footer() {
  return (
    <footer className="footer">
      <p className="footer-credit">
        Built by Kawshal Adithya
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="Kawshal Adithya on GitHub (opens in a new tab)">
          <GithubIcon /> GitHub
        </a>
      </p>
      <p className="muted small">AI-generated content can contain mistakes. Always check against your lecture.</p>
    </footer>
  )
}
