import { useT } from './i18n'
import React from 'react'

const Tonearm = React.memo(function Tonearm() {
  return (
    <svg className="arm" viewBox="36 36 368 368" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="steel" x2="1" y2=".08">
          <stop stopColor="#171714" />
          <stop offset=".08" stopColor="#777471" />
          <stop offset=".23" stopColor="#fff8e5" />
          <stop offset=".41" stopColor="#dcd8c8" />
          <stop offset=".57" stopColor="#8b867d" />
          <stop offset=".74" stopColor="#3c3a37" />
          <stop offset=".9" stopColor="#99958a" />
          <stop offset="1" stopColor="#37352f" />
        </linearGradient>
        <linearGradient id="armTube" gradientUnits="userSpaceOnUse" x1="498" x2="512">
          <stop stopColor="#52493e" />
          <stop offset=".15" stopColor="#dad4bf" />
          <stop offset=".32" stopColor="#fffcf1" />
          <stop offset=".54" stopColor="#b4afa5" />
          <stop offset=".81" stopColor="#524e48" />
          <stop offset="1" stopColor="#bfb4a3" />
        </linearGradient>
        <radialGradient id="boss" cx=".38" cy=".26" r=".84">
          <stop stopColor="#77736c" />
          <stop offset=".45" stopColor="#36332e" />
          <stop offset="1" stopColor="#0a0909" />
        </radialGradient>
      </defs>
      <g transform="translate(-38 -28)">
        <circle cx="505" cy="106" r="48" fill="url(#boss)" stroke="#1e1a17" strokeWidth="3" />
        <circle cx="505" cy="106" r="41" fill="url(#steel)" stroke="#ba9973" strokeWidth="4" />
        <circle cx="505" cy="106" r="31" fill="url(#boss)" />
        <g className="arm-motion">
          <rect x="498" y="43" width="14" height="237" fill="url(#armTube)" />
          <path d="M505 279Q505 300 490 315L465 340" stroke="url(#steel)" strokeWidth="14" />
          <path d="M502 279Q502 300 487 314L465 336" stroke="#fff4df" strokeWidth="1.8" />
          <g transform="translate(505 52)">
            <rect x="-24" y="-23" width="48" height="37" rx="5" fill="url(#steel)" stroke="#252320" />
            <path d="M-24 -15h48M-24 -12h48M-24 8h48" stroke="#161515" strokeWidth="2" />
            <rect x="-19" y="14" width="38" height="12" rx="2" fill="#161514" />
            {Array.from({ length: 9 }, (_, i) => (
              <path key={i} d={'M' + (-16 + i * 4) + ' 16v' + (i % 2 ? 4 : 8)} stroke="#d3cbba" />
            ))}
          </g>
          <rect x="485" y="81" width="40" height="52" rx="5" fill="url(#steel)" stroke="#24211e" />
          <rect x="493" y="129" width="24" height="13" rx="3" fill="#1d1b17" />
          <circle cx="505" cy="106" r="21" fill="url(#boss)" stroke="#191817" />
          <circle cx="505" cy="106" r="10" fill="url(#steel)" />
          <circle cx="505" cy="106" r="6.7" fill="url(#boss)" />
          <path d="M501 109l8-6" stroke="#0c0a09" strokeWidth="2.4" />
          <g transform="translate(476 329) rotate(43)">
            <rect x="-11" y="-10" width="22" height="20" rx="2" fill="url(#steel)" />
            <path d="M-12 4h24l4 44h-32z" fill="#171615" stroke="#928675" />
            <rect x="-13" y="9" width="26" height="32" rx="2" fill="url(#boss)" />
            <path d="M-9 6h18M-8 36V18M8 36V18" stroke="#090908" strokeWidth="2" />
            <path d="M11 18Q18 21 26 12l8-9" stroke="#c3b7a3" strokeWidth="4" strokeLinecap="round" />
            <rect x="-11" y="44" width="22" height="7" rx="1" fill="#b65b27" />
            <circle cx="-7" cy="15" r="2" fill="#e1decd" />
            <circle cx="7" cy="15" r="2" fill="#e1decd" />
          </g>
        </g>
      </g>
    </svg>
  )
})

export default function Turntable({ song, open, running }) {
  const t = useT()
  return (
    <>
      <button
        className="vinyl"
        tabIndex={open ? 0 : -1}
        aria-label={!open ? t('抽出唱片') : song.audio ? (running ? t('暂停歌曲') : t('播放歌曲')) : running ? t('暂停唱片') : t('旋转唱片')}
      >
        <div className="grooves" />
        <div key={song.cover} className="vinyl-label">
          <img draggable="false" src={song.cover} alt="" />
        </div>
        <div className="spindle" />
      </button>
      <Tonearm />
    </>
  )
}
