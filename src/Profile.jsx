import { useT } from './i18n'
import React, { useRef, useState } from 'react'
import { ArrowUpRight, BookOpen, Braces, CalendarClock, Rotate3D, Trophy } from 'lucide-react'
import { Modal } from './shared'
import site from '../site.config'
import './profile.css'

const icons = { calendar: CalendarClock, book: BookOpen, code: Braces, award: Trophy }
const colors = ['#ff9cdc', '#88ecff', '#bda4ff', '#ffda79']
const { card, github, projects = [] } = site
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

// Original laminated core, with a closed perimeter at edge-on angles.
const segments = 8
const rim = (
  <div className="id-core" aria-hidden="true" style={{ '--step': 90 / segments + 'deg' }}>
    {[-2.6, -1.95, -1.3, -.65, 0, .65, 1.3, 1.95, 2.6].map(z =>
      <span key={z} style={{ transform: 'translateZ(' + z + 'px)' }} />
    )}
    <i className="edge-top" /><i className="edge-bottom" />
    <i className="edge-left" /><i className="edge-right" />
    {['tr', 'br', 'bl', 'tl'].map((corner, quadrant) =>
      Array.from({ length: segments }, (_, i) => (
        <i key={corner + i} className={'bend ' + corner}
          style={{ '--angle': (quadrant * 90 + (i + 0.5) * 90 / segments) + 'deg' }} />
      ))
    )}
  </div>
)

function Sticker({ position, place }) {
  const t = useT()
  const drag = useRef(null)
  const label = position ? t('拖动贴纸，轻点贴回名片') : t('拖动撕下贴纸')
  function start(e) {
    if (!e.isPrimary || e.button !== 0) return
    e.stopPropagation()
    const el = e.currentTarget
    const box = el.getBoundingClientRect()
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY,
      cx: box.x + box.width / 2, cy: box.y + box.height / 2 }
    el.setPointerCapture(e.pointerId)
  }
  function move(e) {
    const d = drag.current
    if (d?.id !== e.pointerId) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    e.currentTarget.style.translate = dx + 'px ' + dy + 'px'
  }
  function end(e) {
    const d = drag.current
    if (d?.id !== e.pointerId) return
    drag.current = null
    e.currentTarget.style.translate = ''
    if (e.type !== 'pointerup') return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    const distance = Math.hypot(dx, dy)
    if (position && distance < 5) place(null)
    else if (distance > (position ? 4 : 18))
      place({ x: (d.cx + dx) / innerWidth * 100, y: (d.cy + dy) / innerHeight * 100 })
  }
  return (
    <button type="button" className={'peel ' + (position ? 'loose' : 'attached')}
      aria-label={label} title={label}
      style={position ? { '--sx': position.x + '%', '--sy': position.y + '%' } : undefined}
      onPointerDown={start} onPointerMove={move} onPointerUp={end}
      onPointerCancel={end} onLostPointerCapture={end}
      onClick={e => { if (e.detail === 0) place(position ? null : { x: 72, y: 22 }) }}>
      <img src={card.sticker} alt="" draggable="false" />
      <img src={card.sticker} alt="" draggable="false" />
    </button>
  )
}

export default function Profile({ open, close, sticker, setSticker }) {
  const t = useT()
  const [turns, setTurns] = useState(0)
  const back = turns % 2 !== 0
  const drag = useRef()
  const loose = sticker && <Sticker position={sticker} place={setSticker} />
  if (!open) return loose
  function start(e) {
    if (!e.isPrimary || e.button !== 0 || e.target.closest('a, button') || drag.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, width: e.currentTarget.clientWidth }
  }
  function move(e) {
    const point = drag.current
    if (point?.id !== e.pointerId || reduced.matches) return
    const delta = (e.clientX - point.x) / point.width
    e.currentTarget.classList.add('dragging')
    e.currentTarget.style.setProperty('--tilt', Math.max(-18, Math.min(18, 4 - (e.clientY - point.y) * .18)) + 'deg')
    e.currentTarget.style.setProperty('--pull', Math.max(-1, Math.min(1, delta * 1.5)) * 180 + 'deg')
  }
  function finish(e) {
    const point = drag.current
    if (point?.id !== e.pointerId) return
    drag.current = null
    e.currentTarget.classList.remove('dragging')
    e.currentTarget.style.removeProperty('--pull')
    e.currentTarget.style.removeProperty('--tilt')
    if (e.type !== 'pointerup') return
    const dx = e.clientX - point.x
    if (Math.hypot(dx, e.clientY - point.y) < 5) setTurns(turns + 1)
    else if (Math.abs(dx) > point.width * 0.18) setTurns(turns + Math.sign(dx))
  }
  return (
    <Modal label={site.name + ' · ' + t('双面名片')} close={close} className="profile">
      <div
        className="id-stage"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
      >
        <div className="id-card" style={{ '--turn': turns * 180 + 'deg' }}>
          {rim}
          <div className="id-face id-front" inert={back} aria-hidden={back}>
            {card?.front ? <img src={card.front} draggable="false" alt={card.alt || site.name} /> :
              <div className="id-default">
                <img src={site.avatar} alt="" draggable="false" />
                <strong>{site.name}</strong><p>{site.bio}</p>
              </div>}
            {github && card?.qr && <a href={github} target="_blank" rel="noreferrer" aria-label={site.name + ' · GitHub'}>
              <img src={card.qr} alt={t('GitHub 二维码')} draggable="false" />
            </a>}
          </div>
          <div className="id-face id-back" inert={!back} aria-hidden={!back}>
            {card?.back ? <img src={card.back} alt="" draggable="false" /> :
              <div className="id-default"><strong>{site.brand}</strong></div>}
            {card?.sticker && !sticker && <Sticker place={setSticker} />}
            <div className="id-works" role="group" aria-label={t('精选作品')}>
              {projects.filter(([, href]) => {
                const section = href.split('/')[1]
                if (['blog', 'games', 'photos', 'music'].includes(section) && !site.sections.includes(section)) return false
                return !(site.solutions === false && href.startsWith('/blog/solutions')) &&
                  !(site.articles === false && href === '/blog/')
              }).map(([name, href, icon], i) => {
                const Icon = icons[icon] || ArrowUpRight
                return <a key={href} style={{ '--spot': colors[i] }} href={href}
                  target={href.startsWith('/') ? undefined : '_blank'} rel="noreferrer" draggable="false">
                  <Icon />{href === '/blog/solutions/' && name === "题解合集" ? t(name) : name}<ArrowUpRight />
                </a>
              })}
            </div>
          </div>
        </div>
      </div>
      {loose}
      <button className="id-turn" onClick={() => setTurns(turns + 1)}>
        <Rotate3D />{back ? t('返回正面') : t('翻面看作品')}
      </button>
    </Modal>
  )
}
