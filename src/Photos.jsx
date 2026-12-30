import { useT } from './i18n'
import React, { useState, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, Link2, Check } from 'lucide-react'
import { Section, Modal } from './shared'
import { images } from '../content/gallery'
import './collections.css'

export const detail = (id) => images.find((photo) => photo.id === id)
const canTilt = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)')

function tilt({ currentTarget: card, nativeEvent: e }) {
  if (e.pointerType === 'touch' || !canTilt.matches) return
  // Measure the stationary hit area, not the rotating print.
  const x = e.offsetX / card.clientWidth - 0.5
  const y = e.offsetY / card.clientHeight - 0.5
  card.style.setProperty('--x', x)
  card.style.setProperty('--y', y)
}

function SharePhoto() {
  const t = useT()
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(id)
  }, [copied])
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopied(true)
    } catch {
      window.prompt(t('复制照片链接'), location.href)
    }
  }
  return (
    <button className="photo-share" onClick={copy} aria-live="polite">
      {copied ? <Check /> : <Link2 />}{copied ? t('已复制') : t('复制链接')}
    </button>
  )
}

function Viewer({ index, visit }) {
  const t = useT()
  const { src, height, file, name } = images[index]
  const scene = file || src + '-scene.webp'
  const [backdrop, setBackdrop] = useState('')
  const start = useRef(null)
  const turn = (n) => visit(images[(index + n + images.length) % images.length].src + '/', 'replace')
  const close = () => history.state?.fromWall ? history.back() : visit('/photos/', 'replace')
  useEffect(() => {
    const keys = (e) => {
      if (e.metaKey || e.altKey || e.ctrlKey) return
      if (e.key === 'ArrowLeft') turn(-1)
      if (e.key === 'ArrowRight') turn(1)
    }
    document.addEventListener('keydown', keys)
    return () => document.removeEventListener('keydown', keys)
  }, [index])
  return (
    <Modal className="viewer" label={t('查看照片')} close={close}>
      <SharePhoto key={'share' + src} />
      {/* Hold the last finished scene while its replacement loads and fades in. */}
      <div className="photo-scene" aria-hidden="true" style={{ backgroundImage: backdrop }}>
        <img
          key={src}
          src={scene}
          alt=""
          decoding="async"
          onLoad={(e) => e.currentTarget.classList.add('ready')}
          onAnimationEnd={() => setBackdrop('url("' + scene + '")')}
          onError={() => setBackdrop('')}
        />
      </div>
      <figure
        key={index}
        className="flash-card"
        style={{ '--ratio': 1920 / height }}
        onPointerMove={tilt}
        onTouchStart={(e) => {
          start.current = e.touches.length === 1 ? e.touches[0] : null
        }}
        onTouchEnd={(e) => {
          if (!start.current) return
          const { clientX, clientY } = e.changedTouches[0]
          const dx = start.current.clientX - clientX
          const dy = start.current.clientY - clientY
          if (Math.abs(dx) > Math.max(42, Math.abs(dy))) turn(Math.sign(dx))
        }}
      >
        <div style={{ backgroundImage: file ? undefined : 'url(' + src + '-640.webp)' }}>
          <img src={file || src + '-1920.webp'} alt={name} />
        </div>
      </figure>
      <div className="row">
        <button aria-label={t('上一张')} onClick={() => turn(-1)}>
          <ChevronLeft />
        </button>
        <small aria-live="polite">
          {index + 1} / {images.length}
        </small>
        <button aria-label={t('下一张')} onClick={() => turn(1)}>
          <ChevronRight />
        </button>
      </div>
    </Modal>
  )
}

export default function Photos({ item, visit }) {
  const t = useT()
  const index = images.indexOf(item)
  return (
    <Section title={t('摄影集')} sub={t("# 张照片", images.length)}>
      {!images.length && <p className="center">{t('暂无照片')}</p>}
      <div className={images.length === 7 ? 'photos collage' : 'photos'}>
        {images.map(({ src, height, file, name }, i) => (
          <button key={src} aria-haspopup="dialog" onClick={(e) => {
            e.currentTarget.focus({ preventScroll: true })
            visit(src + '/')
          }} style={{ '--i': i }}>
            <img
              src={file || src + '-640.webp'}
              width="1920"
              height={height}
              loading={i > 2 ? 'lazy' : 'eager'}
              decoding="async"
              srcSet={!file && i === 3 ? src + '-640.webp 640w, ' + src + '-1920.webp 1920w' : undefined}
              sizes="90vw"
              alt={name}
            />
          </button>
        ))}
      </div>
      {item && <Viewer index={index} visit={visit} />}
    </Section>
  )
}
