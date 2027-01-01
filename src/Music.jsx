import { useT } from './i18n'
import React, { useRef, useState, useEffect, useLayoutEffect } from 'react'
import { ChevronLeft, ChevronRight, ArrowUpRight, ListMusic, Check, Volume1, VolumeX, Play, Pause } from 'lucide-react'
import { Section, Modal } from './shared'
import { Rail } from './Rail'
import { useRecordSounds } from './useRecordSounds'
import Turntable from './Turntable'
import data from '../content/music.json'
import './music.css'

const audioFiles = import.meta.glob('./audio/*.{mp3,m4a,ogg,wav,flac}', {
  eager: true,
  query: '?url',
  import: 'default',
})
const audioByTitle = new Map(
  Object.entries(audioFiles).map(([path, url]) => [path.slice(8, path.lastIndexOf('.')), url])
)
const tracks = data.map((s) => ({
  ...s,
  cover: s.cover.replace('assets/images/', '/'),
  audio: audioByTitle.get(s.title) || s.audio,
}))
const num = (i) => String(i + 1).padStart(2, '0')
const total = tracks.length

export default function Music({ setSongPlaying }) {
  const t = useT()
  return total ? <Player setSongPlaying={setSongPlaying} /> :
    <Section title={t('音乐')} sub={t('我的歌单')}><p className="center">{t('暂无歌曲')}</p></Section>
}

function clock(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
}

function Timeline({ sound, src, running, toggle, setPlayback }) {
  const t = useT()
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const label = t(running ? '暂停歌曲' : '播放歌曲')
  const position = Math.min(time, duration)
  return (
    <div className="track-controls">
      <button aria-label={label} title={label} onClick={toggle}>
        {running ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </button>
      <span>{clock(position)}</span>
      <input type="range" aria-label={t('播放进度')} aria-valuetext={clock(position) + ' / ' + clock(duration)}
        min="0" max={duration || 1} step="0.1" disabled={!duration} value={position}
        style={{ '--played': (duration ? position / duration * 100 : 0) + '%' }}
        onChange={(e) => {
          const next = e.target.valueAsNumber
          sound.current.currentTime = next
          setTime(next)
        }} />
      <span>{duration ? clock(duration) : '–:––'}</span>
      {src && (
        <audio ref={sound} preload="metadata" src={src}
          onDurationChange={({ currentTarget: a }) => setDuration(Number.isFinite(a.duration) ? a.duration : 0)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onPause={(e) => {
            if (e.currentTarget === sound.current && e.currentTarget.paused) setPlayback('paused')
          }}
          onEnded={() => setPlayback('paused')}
          onError={() => { if (running) setPlayback('failed') }} />
      )}
    </div>
  )
}

function Player({ setSongPlaying }) {
  const t = useT()
  const [index, setIndex] = useState(0)
  const [list, setList] = useState(false)
  const [playback, setPlayback] = useState('closed')
  const deck = playback !== 'closed'
  const running = playback === 'running'
  const rail = useRef()
  const sound = useRef()
  const selected = useRef()
  const effects = useRecordSounds()
  const current = tracks[index]
  useEffect(() => {
    if (list) selected.current?.scrollIntoView({ block: 'center' })
  }, [list])
  useEffect(() => {
    if (!running || !matchMedia('(prefers-reduced-motion:reduce)').matches) return
    const id = setTimeout(effects.drop, 130)
    return () => clearTimeout(id)
  }, [current, running])
  function move(n) {
    rail.current.step(n)
  }
  function toggle() {
    setPlayback((state) => (state === 'running' ? 'paused' : 'running'))
  }
  // Reserve playback during the needle animation and across track changes.
  const ownsAudio = running && Boolean(current.audio)
  useLayoutEffect(() => {
    if (!ownsAudio) return
    setSongPlaying(true)
    return () => setSongPlaying(false)
  }, [ownsAudio, setSongPlaying])
  useEffect(() => {
    const audio = sound.current
    if (!audio || !running) return
    let active = true
    audio.play().catch(() => {
      if (active) setPlayback('failed')
    })
    return () => {
      active = false
      audio.pause()
    }
  }, [current, running])
  useEffect(() => {
    const keys = (e) => {
      if (list || e.altKey || e.ctrlKey || e.metaKey || e.target.tagName === 'INPUT') return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        move(e.key === 'ArrowLeft' ? -1 : 1)
      }
      if (deck && e.key === 'Escape') setPlayback('closed')
      if (deck && e.code === 'Space' && !e.repeat && e.target.tagName !== 'BUTTON') {
        e.preventDefault()
        toggle()
      }
    }
    document.addEventListener('keydown', keys)
    return () => document.removeEventListener('keydown', keys)
  }, [deck, list])
  return (
    <div className={'music-view' + (deck ? ' listening' : '') + (running ? ' running' : '')}>
      <div className="ambience" aria-hidden="true">
        <img alt="" src={current.cover} />
      </div>
      <Section
        title={t('音乐')}
        sub={t('我的歌单') + ' · ' + t("# 首", total)}
        tools={
          <div className="music-tools row">
            {window.AudioContext && (
              <button
                className="record-sound"
                title={effects.enabled ? t('关闭唱片机械音效') : t('开启唱片机械音效')}
                aria-label={t('唱片机械音效')}
                aria-pressed={effects.enabled}
                onClick={effects.toggle}
              >
                {effects.enabled ? <Volume1 /> : <VolumeX />}
                {t("音效")}
              </button>
            )}
            <button className="tracklist" onClick={() => setList(true)}>
              <ListMusic />
              {t("全部歌曲")}
            </button>
          </div>
        }
      >
        <div
          className="stage"
          onTransitionEnd={(e) => {
            if (running && e.target.matches('.rail:not(.moving, .dragging) ~ .arm .arm-motion'))
              effects.drop()
          }}
        >
          <Rail
            ref={rail}
            tracks={tracks}
            open={deck}
            onChange={(i) => {
              setIndex(i)
              effects.tick()
              if (playback === 'failed') setPlayback('paused')
            }}
            onOpen={() => setPlayback(deck ? 'closed' : 'running')}
            onToggle={toggle}
          />
          <Turntable song={current} open={deck} running={running} />
        </div>
        <div className="song-info">
          <div className="row">
            <button aria-label={t('上一首')} onClick={() => move(-1)}>
              <ChevronLeft />
            </button>
            <div aria-live="polite" key={current.cover} className="track-meta">
              <small>
                {num(index)}　/　{total}
              </small>
              <h2>{current.title}</h2>
              <p>
                {[current.artist, current.album].filter(Boolean).join('　·　')}
              </p>
            </div>
            <button aria-label={t('下一首')} onClick={() => move(1)}>
              <ChevronRight />
            </button>
          </div>
          {current.audio ? (
            <Timeline key={current.audio} sound={sound} src={current.audio}
              running={running} toggle={toggle} setPlayback={setPlayback} />
          ) : deck && (
            <div className="track-controls" style={{ display: 'flex', justifyContent: 'center' }}>
              <button onClick={toggle} aria-label={t(running ? '暂停唱片' : '旋转唱片')}>
                {running ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
              </button>
            </div>
          )}
          <div className="platforms row">
            {[current, ...(current.alternatives || [])].filter((p) => p.webUrl).map((p) => (
              <a href={p.webUrl} target="_blank" rel="noreferrer" key={p.webUrl}>
                {p.label || (p.platform === 'qq' ? 'QQ音乐' : '网易云音乐')}
                <ArrowUpRight />
              </a>
            ))}
          </div>
          {playback === 'failed' && <p role="alert">{t('音频暂时无法播放')}</p>}
        </div>
        {list && (
          <Modal label={t('全部歌曲')} close={() => setList(false)} className="songs">
            <h2>{t('全部歌曲')}</h2>
            <div className="song-list">
              {tracks.map((s, i) => (
                <button
                  key={i}
                  ref={index === i ? selected : null}
                  aria-pressed={index === i}
                  onClick={() => {
                    setList(false)
                    rail.current.select(i)
                  }}
                >
                  <img loading="lazy" src={s.cover} alt="" />
                  <span>
                    {s.title}
                    <small>{s.artist}</small>
                  </span>
                  {index === i && <Check />}
                </button>
              ))}
            </div>
          </Modal>
        )}
      </Section>
    </div>
  )
}
