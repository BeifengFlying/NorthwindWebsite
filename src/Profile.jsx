import React, { useRef, useState } from 'react'
import { ArrowUpRight, BookOpen, Braces, CalendarClock, Rotate3D, Trophy } from 'lucide-react'
import { Modal } from './shared'
import site from '../site.config'
import './profile.css'

const icons = { calendar: CalendarClock, book: BookOpen, code: Braces, award: Trophy }
const colors = ['#ff9cdc', '#88ecff', '#bda4ff', '#ffda79']
const { card, github, projects } = site
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

export default function Profile({ close }) {
  const [turns, setTurns] = useState(0)
  const back = turns % 2 !== 0
  const drag = useRef()
  function start(e) {
    if (!e.isPrimary || e.button !== 0 || e.target.closest('a') || drag.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, x: e.clientX, width: e.currentTarget.clientWidth }
  }
  function move(e) {
    const point = drag.current
    if (point?.id !== e.pointerId || reduced.matches) return
    const delta = (e.clientX - point.x) / point.width
    e.currentTarget.classList.add('dragging')
    e.currentTarget.style.setProperty('--pull', Math.max(-1, Math.min(1, delta * 1.5)) * 180 + 'deg')
  }
  function finish(e) {
    const point = drag.current
    if (point?.id !== e.pointerId) return
    drag.current = null
    e.currentTarget.classList.remove('dragging')
    e.currentTarget.style.removeProperty('--pull')
    if (e.type !== 'pointerup') return
    const dx = e.clientX - point.x
    if (Math.abs(dx) < 5) setTurns(turns + 1)
    else if (Math.abs(dx) > point.width * 0.18) setTurns(turns + Math.sign(dx))
  }
  return (
    <Modal label={site.name + '的双面名片'} close={close} className="profile">
      <div
        className="id-stage"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
      >
        <div className="id-card" style={{ '--turn': turns * 180 + 'deg' }}>
          <div className="id-core" aria-hidden="true">
            <i /><i /><i /><i />
          </div>
          <div className="id-face id-front" inert={back} aria-hidden={back}>
            {card?.front ? <img src={card.front} draggable="false" alt={card.alt || site.name} /> :
              <div className="id-default">
                <img src={site.avatar} alt="" draggable="false" />
                <strong>{site.name}</strong><p>{site.bio}</p>
              </div>}
            {github && card?.qr && <a href={github} target="_blank" rel="noreferrer" aria-label={site.name + '的 GitHub'}>
              <img src={card.qr} alt="GitHub 二维码" draggable="false" />
            </a>}
          </div>
          <div className="id-face id-back" inert={!back} aria-hidden={!back}>
            {card?.back ? <img src={card.back} alt="" draggable="false" /> :
              <div className="id-default"><strong>{site.brand}</strong></div>}
            <div className="id-works" role="group" aria-label="精选作品">
              {projects.map(([name, href, icon], i) => {
                const Icon = icons[icon] || ArrowUpRight
                return <a key={href} style={{ '--spot': colors[i] }} href={href}
                  target={href.startsWith('/') ? undefined : '_blank'} rel="noreferrer" draggable="false">
                  <Icon />{name}<ArrowUpRight />
                </a>
              })}
            </div>
          </div>
        </div>
      </div>
      <button className="id-turn" onClick={() => setTurns(turns + 1)}>
        <Rotate3D />{back ? '返回正面' : '翻面看作品'}
      </button>
    </Modal>
  )
}
