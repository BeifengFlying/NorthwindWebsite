import { useT } from './i18n'
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import './volume.css'
import site from '../site.config'

const examples = [
  '1 − 1', <>lim<sub>x→0</sub> sin(x)/x</>, '1 + 1', '√9', '2²',
  <>log<sub>10</sub> 100000</>, '10 − 4', '(15 − 1)/2', '√64',
  <>∫<sub>0</sub>³ 2x dx</>, <>∑<sub>k=1</sub>¹⁰ 1</>,
]

function formula(n) {
  if (n < examples.length) return examples[n]
  if (n === 15) return '√225'
  switch (n % 5) {
    case 0: return <>∫<sub>0</sub>¹ {n} dx</>
    case 1: return <>lim<sub>x→0</sub> sin({n}x)/x</>
    case 2: return <>({n}x²/2)′|<sub>x=1</sub></>
    case 3: return `det diag(${n}, 1)`
    case 4: return <>ln(e<sup>{n}</sup>)</>
  }
}

// Keep playback local to this tab, even across reloads and external navigation.
const key = 'northwind.audio:' + site.soundtrack?.src
function savedTrack() {
  try {
    const { time, level, last } = JSON.parse(sessionStorage.getItem(key))
    if (Number.isFinite(time) && time >= 0 && Number.isInteger(level) && level >= 0 && level <= 100 &&
        Number.isInteger(last) && last > 0 && last <= 100) return { time, level, last }
  } catch {}
  return { time: 0, level: 0, last: 40 }
}

export default function Volume({ immersive, blocked, page }) {
  const t = useT()
  const audio = useRef()
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)
  const [saved] = useState(savedTrack)
  const [level, setLevel] = useState(saved.level)
  const [needsGesture, setNeedsGesture] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [fixed, setFixed] = useState(false)
  const last = useRef(saved.last)
  const trigger = useRef()
  const timer = useRef()
  const label = level && !needsGesture ? t('关闭背景音乐') : t('开启背景音乐')

  function show() {
    clearTimeout(timer.current)
    setOpen(true)
  }

  function start() {
    const track = audio.current
    if (!track.src || track.error) {
      track.src = site.soundtrack.src
      if (saved.time) track.currentTime = saved.time
    }
    setFailed(false)
    setNeedsGesture(false)
    track.play().catch((err) => {
      if (err.name === 'AbortError' || !track.isConnected || !saved.level) return
      if (err.name === 'NotAllowedError') return setNeedsGesture(true)
      setLevel(0)
      saved.level = 0
      setFailed(true)
    })
  }

  function persist() {
    const track = audio.current
    if (track?.readyState) saved.time = track.currentTime
    saved.last = last.current
    try { sessionStorage.setItem(key, JSON.stringify(saved)) } catch {}
  }

  function change(n) {
    const track = audio.current
    // Some mobile browsers reserve volume control for the hardware buttons.
    if (!fixed) {
      try { track.volume = n / 100 } catch {}
      if (Math.round(track.volume * 100) !== n) setFixed(true)
    }
    saved.level = n
    setLevel(n)
    setNeedsGesture(false)
    if (n) {
      last.current = n
      if (!blocked && track.paused) start()
    } else track.pause()
    persist()
  }

  useEffect(() => setOpen(false), [page, blocked])
  useLayoutEffect(() => {
    if (blocked) {
      audio.current.pause()
      persist()
    }
  }, [blocked])
  useEffect(() => {
    if (!needsGesture || !level || blocked) return
    function retry(event) {
      if (!document.hidden && !trigger.current.contains(event.target) && saved.level) start()
    }
    document.addEventListener('click', retry)
    document.addEventListener('keydown', retry)
    return () => {
      document.removeEventListener('click', retry)
      document.removeEventListener('keydown', retry)
    }
  }, [needsGesture, level, blocked])
  useEffect(() => {
    const track = audio.current
    let written = 0
    function checkpoint() {
      if (Date.now() - written < 1500) return
      written = Date.now()
      persist()
    }
    function pause() {
      persist()
      track.pause()
    }
    function visibility() {
      if (document.hidden || blocked || !saved.level) pause()
      else if (track.paused) {
        try { track.volume = saved.level / 100 } catch {}
        if (Math.round(track.volume * 100) !== saved.level) setFixed(true)
        start()
      }
    }
    visibility()
    track.addEventListener('timeupdate', checkpoint)
    window.addEventListener('pagehide', pause)
    window.addEventListener('pageshow', visibility)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      track.removeEventListener('timeupdate', checkpoint)
      window.removeEventListener('pagehide', pause)
      window.removeEventListener('pageshow', visibility)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [blocked, level])

  useEffect(() => {
    if (!open) return
    const group = trigger.current.parentNode
    const outside = (e) => {
      if (!group.contains(e.target)) setOpen(false)
    }
    const escape = (e) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      if (group.contains(document.activeElement)) trigger.current.focus()
      setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape, true)
    return () => {
      clearTimeout(timer.current)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape, true)
    }
  }, [open])

  return (
    <div
      className={'volume' + (immersive ? ' immersive-volume' : '')}
      onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse' && !e.buttons && !e.currentTarget.querySelector(':focus-visible'))
          timer.current = setTimeout(() => setOpen(false), 260)
      }}
      onFocus={show}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <audio ref={audio} loop preload="none" />
      <button
        ref={trigger}
        aria-label={blocked ? t('歌曲播放中，背景音乐暂歇') : label}
        title={blocked ? t('歌曲播放中，背景音乐暂歇') : label + ' · ' + site.soundtrack.title}
        aria-expanded={open}
        onClick={() => {
          show()
          if (blocked) return
          change(needsGesture ? level : level ? 0 : last.current)
        }}
      >
        {level && !blocked && !needsGesture ? <Volume2 /> : <VolumeX />}
      </button>
      {open && (
        <div className="volume-panel" data-dragging={dragging}>
          {blocked ? <p role="status">{t('歌曲播放中，背景音乐暂歇')}</p> :
            failed ? <p role="status">{t('音乐播放失败，点击重试')}</p> :
            fixed ? <p role="status">{t('请用设备音量键调节')}</p> : (
            <>
              <div aria-hidden="true">
                <span>{site.soundtrack.title}</span>
                <i>{formula(level)}</i>
                <b>{level}%</b>
              </div>
              <input
                type="range"
                aria-label={t('背景音乐音量')}
                aria-valuetext={level + '%'}
                value={level}
                style={{ '--level': level + '%' }}
                onChange={(e) => change(e.target.valueAsNumber)}
                onPointerDown={() => setDragging(true)}
                onPointerUp={() => setDragging(false)}
                onPointerCancel={() => setDragging(false)}
              />
            </>
          )}
        </div>
      )}
    </div>
  )
}
