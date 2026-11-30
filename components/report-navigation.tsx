'use client'

import { Menu, X } from 'lucide-react'
import { useRef, useState } from 'react'

export function ReportNavigation() {
  const [isOpen, setIsOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const Icon = isOpen ? X : Menu

  return <>
    <button
      ref={toggle}
      type="button"
      className="report-menu-toggle"
      aria-expanded={isOpen}
      aria-controls="report-navigation"
      onClick={() => setIsOpen(open => !open)}
      onKeyDown={event => {
        if (event.key === 'Escape') setIsOpen(false)
      }}
    >
      <Icon size={18} aria-hidden="true" />
      Menu
    </button>
    <nav
      id="report-navigation"
      aria-label="Main navigation"
      className="flex"
      onKeyDown={event => {
        if (event.key === 'Escape' && isOpen && toggle.current?.getClientRects().length) {
          setIsOpen(false)
          toggle.current.focus()
        }
      }}
    >
      <a href="https://id.string.sg/directory" target="_blank" rel="noopener noreferrer">Community</a>
      <a href="https://skills.string.sg" target="_blank" rel="noopener noreferrer">Skills</a>
      <a href="https://join.string.sg" target="_blank" rel="noopener noreferrer" className="sui-nav-action">Join String</a>
    </nav>
  </>
}
