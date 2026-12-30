import { useT } from './i18n'
import React, { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Pause, Play, Check, Scan, Minimize, Link2 } from 'lucide-react'
import { FaGithub, FaSteam } from 'react-icons/fa6'
import { Modal } from './shared'
import site from '../site.config'

const Profile = site.card === false ? null : lazy(import.meta.glob('./Profile.jsx')['./Profile.jsx'])
const { github, steam, wallpaper, frame } = site
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const network = navigator.connection
const lite = network?.saveData || ['slow-2g', '2g', '3g'].includes(network?.effectiveType)

function Wave({ height }) {
  return (
    <div className="wave" style={{ '--height': height }} aria-hidden="true">
      <svg width="0" height="0">
        <defs>
          <clipPath id="wave-clip" clipPathUnits="objectBoundingBox">
            <path d="M0 0 Q.5 .88 1 0 V1 H0Z" />
          </clipPath>
        </defs>
      </svg>
      <div className="frost" />
      <svg className="rim" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path
          d="M0 0 Q50 88 100 0"
          stroke="white"
          opacity=".48"
          fill="none"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  )
}

function Social() {
  const t = useT()
  const [copied, setCopied] = useState(false)
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.prompt(t('复制主页链接'), location.href)
    }
  }
  return (
    <div className="social">
      {github && <a aria-label="GitHub" title="GitHub" href={github} target="_blank" rel="noreferrer">
        <FaGithub />
      </a>}
      {steam && <a aria-label="Steam" title="Steam" href={steam} target="_blank" rel="noreferrer">
        <FaSteam />
      </a>}
      <button title={t('复制主页链接')} aria-label={t('复制主页链接')} onClick={share}>
        {copied ? <Check /> : <Link2 />}
      </button>
      <span role="status">{copied ? t('链接已复制') : ''}</span>
    </div>
  )
}

function Identity({ animate, open }) {
  const t = useT()
  const Portrait = site.card === false ? 'div' : 'button'
  const action = site.card === false ? {} : {
    'aria-label': t('查看名片') + ' · ' + site.name, 'aria-haspopup': 'dialog', title: t('查看名片'), onClick: open,
  }
  return (
    <section className="identity">
      <Portrait className="portrait" {...action}>
        <img className="face" src={site.avatar} alt={site.name + ' · ' + t('头像')} />
        {frame && <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={frame.still} />
          <img className="frame" alt="" src={animate ? frame.animated : frame.still} fetchPriority="low" />
        </picture>}
      </Portrait>
      <h1>
        <i />
        {site.name}
        <i />
      </h1>
      <p>{site.bio}</p>
    </section>
  )
}

export default function Home({ settings, closeSettings, immersive, setImmersive }) {
  const t = useT()
  const [height, setHeight] = useState(() =>
    Math.min(50, Math.max(8, Number(localStorage.maskHeight) || 12))
  )
  function mask(n) {
    setHeight(n)
    localStorage.maskHeight = n
  }
  const player = useRef()
  const poster = useRef()
  const [paused, setPaused] = useState(true)
  const [profile, setProfile] = useState(false)
  const [sticker, setSticker] = useState(null)
  const [error, setError] = useState(false)
  const [animate, setAnimate] = useState(false)
  function play() {
    const video = player.current
    const small = lite || innerWidth <= 760
    if (!video.src || video.error)
      video.src = small && wallpaper.mobile ? wallpaper.mobile : wallpaper.video
    video.play().catch(() => setPaused(video.paused))
  }
  useEffect(() => {
    const video = player.current
    const cover = poster.current
    let resume = false
    function sync() {
      if (document.hidden) {
        resume = !video.paused
        video.pause()
      } else if (resume) play()
    }
    // Network hints may be missing or optimistic. Check the actual poster request too.
    if (!lite && !reduced.matches)
      Promise.allSettled([cover.decode(), document.querySelector('.face').decode()]).then(() => {
        const timing = performance.getEntriesByName(cover.currentSrc)[0]
        if (!video.isConnected || video.src || timing?.duration > 1200) return
        setAnimate(true)
        resume = true
        if (wallpaper.video && !document.hidden) play()
      })
    if (wallpaper.video) document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])
  return (
    <main className={'home' + (immersive ? ' immersive' : '')}>
      <img ref={poster} className="sky" src={wallpaper.poster} alt="" fetchPriority="high" />
      <video
        ref={player}
        className="sky"
        aria-hidden="true"
        preload="none"
        loop
        muted
        playsInline
        onPause={() => setPaused(true)}
        onPlaying={(e) => e.currentTarget.classList.add('ready')}
        onPlay={() => {
          setPaused(false)
          setError(false)
        }}
        onError={(e) => {
          e.currentTarget.classList.remove('ready')
          setPaused(true)
          setError(true)
        }}
      />
      <div className="home-content" inert={immersive}>
        <Wave height={height} />
        <Identity animate={animate} open={() => setProfile(true)} />
        <Social />
      </div>
      <div className="player">
        {wallpaper.video && <button
          aria-label={paused ? t('播放壁纸') : t('暂停壁纸')}
          title={paused ? t('播放壁纸') : t('暂停壁纸')}
          onClick={() => (paused ? play() : player.current.pause())}
        >
          {paused ? <Play /> : <Pause />}
        </button>}
        <span role="status">{error ? t('播放失败，点击重试') : wallpaper.title}</span>
        <button
          aria-label={immersive ? t('返回首页') : t('欣赏壁纸')}
          title={immersive ? t('返回首页') : t('欣赏壁纸')}
          onClick={() => setImmersive(!immersive)}
        >
          {immersive ? <Minimize /> : <Scan />}
        </button>
      </div>
      {(profile || (sticker && !immersive)) && (
        <Suspense fallback={null}>
          <Profile key={String(profile)} open={profile} close={() => setProfile(false)}
            sticker={sticker} setSticker={setSticker} />
        </Suspense>
      )}
      {settings && (
        <Modal label={t('调整蒙版')} close={closeSettings} className="wallpaper-dialog">
          <h2>{t('调整蒙版')}</h2>
          <label className="mask-label" htmlFor="curve">
            {t("弧形蒙版高度")} <output>{height}%</output>
          </label>
          <input
            id="curve"
            type="range"
            min="8"
            max="50"
            step="1"
            value={height}
            onChange={(e) => mask(+e.target.value)}
          />
          <button className="reset-mask" onClick={() => mask(12)}>
            {t("恢复默认高度")}
          </button>
        </Modal>
      )}
    </main>
  )
}
