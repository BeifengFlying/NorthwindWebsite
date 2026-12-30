import { useT } from './i18n'
import React, { useLayoutEffect, useRef } from 'react'
import { Disc3, Play } from 'lucide-react'

// One continuous position in album units, even across the last/first seam.
// During a gesture write directly to the compositor, not to React on every pixel.
export function Rail({ ref, tracks, open, ...callbacks }) {
  const t = useT()
  const root = useRef()
  const events = useRef()
  events.current = { ...callbacks, open, t }

  useLayoutEffect(() => {
    const el = root.current
    const stage = el.parentElement
    const cards = Array.from(el.children)
    const n = cards.length
    const wrap = (i) => ((i % n) + n) % n
    const delta = (x) => wrap(x + n / 2) - n / 2
    const reduced = matchMedia('(prefers-reduced-motion:reduce)')
    const stride = 0.52
    let pos = 0,
      target = pos,
      selected = pos,
      speed = 0,
      unit = 1
    let frame = 0,
      lastTime = 0,
      gesture = null,
      wheelTimer,
      ignoreClick = false

    function mark(i, pressed) {
      cards[i].tabIndex = pressed ? 0 : -1
      cards[i].setAttribute('aria-pressed', String(pressed))
      const song = tracks[i]
      const action = events.current.open ? '收回唱片' : song.audio ? '播放' : '抽出唱片'
      cards[i].setAttribute('aria-label', pressed ? events.current.t(action) + ' · ' + song.title : song.title)
    }
    function paint() {
      const index = wrap(Math.round(pos))
      const refocus = index !== selected && el.contains(document.activeElement)
      if (index !== selected) {
        mark(selected, false)
        mark(index, true)
        selected = index
        events.current.onChange(index)
      }
      cards.forEach((card, i) => {
        const d = delta(i - pos),
          a = Math.abs(d)
        if (a >= 4) {
          if (!card.hidden) card.hidden = true
          return
        }
        if (card.hidden) card.hidden = false
        const weight = Math.max(0, 1 - a)
        const focus = weight * weight * (3 - 2 * weight)
        const css = card.style
        // The selected jacket moves to the front of the left-hand fan.
        // Interpolate the slots, so a drag can continue with the record out.
        const lane = d <= 0 ? -1.09 + d * 0.25 : d >= 1 ? 1.21 + (d - 1) * 0.32 : -1.09 + 2.3 * d
        css.setProperty('--offset', (lane - d * stride) * 100 + '%')
        css.setProperty('--tilt', (d <= 0 ? -7.6 - 2.53 * d : d >= 1 ? 0 : -7.6 + 7.6 * d) + 'deg')
        css.setProperty('--shrink', 1 - 0.17 * focus - 0.095 * Math.max(0, 1 - Math.abs(d - 1)))
        css.transform = `translate3d(${d * stride * 100}%,${a * a * 2.05}%,0) rotate(${d * 7.6}deg) scale(${1 - a * 0.104})`
        css.zIndex = String(500 - Math.round(a * 100))
        css.opacity = String(Math.min(1, (4 - a) * 1.22))
        css.setProperty('--focus', focus)
      })
      if (refocus) cards[index].focus({ preventScroll: true })
    }
    function schedulePaint() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        paint()
      })
    }
    function halt() {
      cancelAnimationFrame(frame)
      frame = 0
      el.classList.remove('moving')
      clearTimeout(wheelTimer)
      wheelTimer = 0
    }
    function begin() {
      halt()
      speed = 0
      unit = cards[selected].offsetWidth * stride
    }
    function snap(i) {
      halt()
      pos = target = i
      speed = 0
      paint()
    }
    function tick(now) {
      // Exact critically damped response: stable on 60 Hz and ProMotion.
      const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000))
      lastTime = now
      const error = pos - target,
        omega = 17.5
      const k = speed + omega * error,
        decay = Math.exp(-omega * dt)
      pos = target + (error + k * dt) * decay
      speed = (speed - k * omega * dt) * decay
      if (Math.abs(target - pos) < 0.0006 && Math.abs(speed) < 0.016) {
        snap(target)
        return
      }
      paint()
      frame = requestAnimationFrame(tick)
    }
    function glide(to) {
      halt()
      target = to
      if (reduced.matches || (target === pos && !speed)) {
        snap(to)
        return
      }
      el.classList.add('moving')
      lastTime = performance.now()
      frame = requestAnimationFrame(tick)
    }
    function select(i) {
      glide(Math.round(pos + delta(i - pos)))
    }
    ref.current = { select, step: (n) => glide(target + n), refresh: () => mark(selected, true) }
    function down(e) {
      if (e.button !== 0 || !e.isPrimary || gesture) return
      begin()
      ignoreClick = false
      gesture = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        start: pos,
        prev: pos,
        t: e.timeStamp,
        drag: false,
      }
    }
    function move(e) {
      const g = gesture
      if (!g || e.pointerId !== g.id) return
      const dx = e.clientX - g.x
      if (!g.drag) {
        if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return
        g.drag = true
        ignoreClick = true
        stage.setPointerCapture(g.id)
        el.classList.add('dragging')
      }
      pos = g.start - dx / unit
      const dt = Math.max(4, e.timeStamp - g.t)
      speed = 0.64 * speed + (0.36 * (pos - g.prev) * 1000) / dt
      g.prev = pos
      g.t = e.timeStamp
      schedulePaint()
    }
    function up(e) {
      if (!gesture || e.pointerId !== gesture.id) return
      const g = gesture
      gesture = null
      el.classList.remove('dragging')
      if (e.type === 'pointercancel' || e.timeStamp - g.t > 85) speed = 0
      speed = Math.min(10, Math.max(-10, speed))
      glide(Math.round(pos + speed * 0.14))
    }
    function click(e) {
      const card = e.target.closest('button')
      if (!card || (ignoreClick && e.detail !== 0)) return
      if (card.classList.contains('vinyl')) {
        snap(selected)
        events.current.onToggle()
        return
      }
      const i = cards.indexOf(card)
      if (i < 0) return
      if (i !== selected) {
        select(i)
        return
      }
      snap(i)
      events.current.onOpen()
    }
    function wheel(e) {
      if (gesture || e.ctrlKey) return
      const vertical = Math.abs(e.deltaY) > Math.abs(e.deltaX)
      if (vertical && !matchMedia('(pointer: fine)').matches) return
      e.preventDefault()
      if (!wheelTimer) begin()
      clearTimeout(wheelTimer)
      el.classList.add('moving')
      const delta = vertical ? e.deltaY : e.deltaX
      const step = e.deltaMode ? Math.sign(delta) : delta / (vertical ? 100 : unit)
      pos += Math.max(-1, Math.min(1, step))
      target = Math.round(pos)
      schedulePaint()
      wheelTimer = setTimeout(() => glide(target), 95)
    }
    mark(selected, true)
    paint()
    const handlers = {
      pointerdown: down,
      pointermove: move,
      pointerup: up,
      pointercancel: up,
      click,
      wheel,
    }
    Object.entries(handlers).forEach(([k, fn]) => stage.addEventListener(k, fn, { passive: false }))
    return () => {
      halt()
      ref.current = null
      Object.entries(handlers).forEach(([k, fn]) => stage.removeEventListener(k, fn))
    }
  }, [tracks, ref])

  useLayoutEffect(() => ref.current.refresh(), [open, ref, t])
  return React.useMemo(
    () => (
      <div ref={root} className="rail" aria-label={t('专辑封面')}>
        {tracks.map((s, i) => (
          <button key={i} className="sleeve" aria-label={s.title} aria-pressed={false} tabIndex={-1} type="button">
            <img loading="lazy" draggable="false" src={s.cover} alt="" />
            <span className="open-record">
              {s.audio ? <Play fill="currentColor" /> : <Disc3 />}
            </span>
          </button>
        ))}
      </div>
    ),
    [tracks, t]
  )
}
