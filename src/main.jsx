// Northwind · Copyright (C) 2026 BeifengFlying
// SPDX-License-Identifier: LicenseRef-PerryLink-GPLNC-1.0
// PerryLink GPLNC-1.0 (2026-12-21). No warranty. No grant to Anthropic, PBC
// or other Excluded Parties. See LICENSE and NOTICE.
import { useT, LanguagePicker, LanguageProvider } from './i18n'
import React, { useEffect, useState, useRef, useLayoutEffect } from 'react'
import site from '../site.config'
import { createRoot } from 'react-dom/client'
import { House, Camera, Music2, Gamepad2, BookOpen, Moon, Sun, SlidersHorizontal, Menu, X } from 'lucide-react'
import { useRoute } from './navigation'
import Volume from './Volume'
import { NorthwindMark } from './shared'
import './style.css'

const pages = {
  '': ['首页', House],
  photos: ['摄影集', Camera],
  music: ['音乐', Music2],
  games: ['游戏墙', Gamepad2],
  blog: [site.articles === false ? '题解' : '博客', BookOpen],
}
function Footer() {
  const t = useT()
  return (
    <footer className="site-credit">
      <span>© {new Date().getFullYear()} {site.copyright || site.name}</span>
      {site.source && <a href={site.source} target="_blank" rel="noreferrer">{t('源码')}</a>}
      <a href="/LICENSE.txt" target="_blank" rel="noreferrer" aria-label={t('框架许可') + ' GPLNC-1.0'}>GPLNC</a>
      <a href="/NOTICE.txt" target="_blank" rel="noreferrer" aria-label={t('许可署名与声明') + ' NOTICE'}>NOTICE</a>
    </footer>
  )
}

function App() {
  const t = useT()
  const { page, follow, visit } = useRoute()
  const [songPlaying, setSongPlaying] = useState(false)
  const { route, title, Page, item } = page || {}
  const [dark, setDark] = useState(() => localStorage.theme === 'dark')
  const [open, setOpen] = useState(false)
  const [settings, setSettings] = useState(false)
  const [immersive, setImmersive] = useState(false)
  const header = useRef(null)
  useLayoutEffect(() => {
    if (!page) return
    const section = pages[route]?.[0]
    const heading = route === '404' ? t('页面不存在')
      : route === 'photos' && item ? item.name + ' · ' + t('摄影集')
      : route === 'blog' && item && !item.slug ? t('题解') + ' · ' + t('博客')
      : !item && route && section ? t(section) : ''
    document.title = heading ? heading + ' · ' + site.name : title
  }, [page, t])
  useLayoutEffect(() => {
    setImmersive(false)
    setSettings(false)
    setOpen(false)
  }, [page])
  useEffect(() => {
    const close = (e) => {
      if (!header.current?.contains(e.target)) setOpen(false)
    }
    const esc = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setImmersive(false)
      }
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [])
  if (!page) return null
  const extra = site.extraPages?.[route]
  const themeLabel = t(dark ? '切换到日间模式' : '切换到夜间模式')
  return (
    <div onClick={follow} className={'site ' + (route ? 'inner' : 'landing') + (extra?.className ? ' ' + extra.className : '')}
      style={page.tabOffset ? { minHeight: 'calc(100dvh + ' + page.tabOffset + 'px)' } : undefined}
      data-theme={dark ? 'dark' : 'light'}>
      {site.soundtrack && <Volume immersive={immersive} blocked={songPlaying} page={page} />}
      {!extra?.ownHeader && <header ref={header} inert={immersive}>
        <div className="header-bar">
          <a className="brand" href="/" aria-label={site.brand + ' · ' + t('首页')}>
            <NorthwindMark />
            <span>{site.brand}</span>
          </a>
          <nav onClick={(e) => e.target.closest('a') && setOpen(false)} id="navigation" aria-label={t('主导航')} className={open ? 'open' : ''}>
            {['', ...site.sections].map((path) => {
              const [label, Icon] = pages[path]
              return <a key={path} href={path ? '/' + path + '/' : '/'} aria-current={route === path ? 'page' : undefined}>
                <Icon />
                {t(label)}
              </a>
            })}
          </nav>
          <div className="tools">
            <LanguagePicker onOpen={() => setOpen(false)} />
            {!route && (
              <button
                aria-label={t('调整蒙版')}
                title={t('调整蒙版')}
                onClick={() => {
                  setOpen(false)
                  setSettings(true)
                }}
              >
                <SlidersHorizontal />
              </button>
            )}
            <button
              aria-label={themeLabel}
              title={themeLabel}
              onClick={() => {
                localStorage.theme = dark ? 'light' : 'dark'
                setDark(!dark)
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="hamburger"
              aria-label={t('导航菜单')}
              aria-controls="navigation"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>}
      <div id="content" tabIndex={-1}>
        <Page
          item={item}
          visit={visit}
          setSongPlaying={setSongPlaying}
          settings={settings}
          closeSettings={() => setSettings(false)}
          immersive={immersive}
          setImmersive={setImmersive}
        />
      </div>
      {!immersive && <Footer />}
    </div>
  )
}
createRoot(document.getElementById('root')).render(<LanguageProvider><App /></LanguageProvider>)
