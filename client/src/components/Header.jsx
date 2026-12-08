import { BookIcon } from './Icons.jsx'

export default function Header() {
  return (
    <header className="topbar">
      <span className="brand">
        <span className="brand-mark">
          <BookIcon size={20} />
        </span>
        AI Study Assistant
      </span>
    </header>
  )
}
