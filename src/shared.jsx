import { useT } from './i18n'
import React, { useRef, useLayoutEffect } from 'react'
import { X } from 'lucide-react'

export function NorthwindMark() {
  return (
    <svg viewBox="0 0 44 38" fill="none" aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M6 15C5 10 5 3 7 2s8 4 10 6q5-1.5 10 0c3-3 8-7 10-6s2 9 1 13c8 12-1 20-16 20S-1 27 6 15ZM13 20a1.8 2.3 0 1 0 3.6 0 1.8 2.3 0 1 0-3.6 0Zm14.4 0a1.8 2.3 0 1 0 3.6 0 1.8 2.3 0 1 0-3.6 0Zm-9.1 3.1a.95.95 0 0 0-1.7.8c.9 2.4 3.8 3.1 5.4 1.2 1.8 1.9 4.5 1.2 5.4-1.2a.95.95 0 0 0-1.7-.8c-.7 1.6-2.1 1.4-2.8-.2a1 1 0 0 0-1.8 0c-.6 1.6-2.1 1.8-2.8.2Z"
      />
    </svg>
  )
}

export function Modal({ label, close, children, className = '' }) {
  const t = useT()
  const ref = useRef()
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={className}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog-body">
        <button className="close" aria-label={t('关闭')} onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}

export function Section({ title, sub, tools, children }) {
  return (
    <main className="page">
      <div className="page-heading">
        <div>
          <h1>{title}</h1>
          <div className="subtitle">{sub}</div>
        </div>
        {tools}
      </div>
      {children}
    </main>
  )
}

export function Options({ value, options, change }) {
  const t = useT()
  return (
    <div className="options">
      {options.map((option) => (
        <button key={t(option)} aria-pressed={value === option} onClick={() => change(option)}>
          {option}
        </button>
      ))}
    </div>
  )
}
