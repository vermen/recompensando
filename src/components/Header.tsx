import { useState } from 'react'
import type { Member } from '../data/members.ts'
import { ProgressPanel } from './ProgressPanel.tsx'

type HeaderProps = {
  member: Member | null
}

export function Header({ member }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <span className="site-header__brand">Familia Ayala</span>
        <button
          type="button"
          className="site-header__progress-toggle"
          aria-expanded={isOpen}
          aria-controls="progress-panel"
          onClick={() => setIsOpen((open) => !open)}
        >
          Mi progreso
        </button>
      </div>
      {isOpen && (
        <div className="site-header__panel" id="progress-panel">
          <ProgressPanel member={member} />
        </div>
      )}
    </header>
  )
}
