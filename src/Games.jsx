import { useT } from './i18n'
import React, { useState, useRef, useLayoutEffect } from 'react'
import { FaSteam } from 'react-icons/fa6'
import { ArrowUpRight } from 'lucide-react'
import { Section, Options } from './shared'
import site from '../site.config'
import games from '../content/games.json'
import epic from '../content/epic.json'
import './collections.css'

const items = [
  ...games.map((g) => ({
    ...g,
    source: 'Steam',
    cover: g.cover ?? '/games/' + g.id + '.jpg',
    url: 'https://store.steampowered.com/app/' + g.id + '/',
  })),
  ...epic.map((g) => ({ ...g, source: 'Epic' })),
]

const canGlow = matchMedia(
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
)
function lightCover({ currentTarget: cover, pointerType, clientX, clientY }) {
  if (pointerType !== 'mouse' || !canGlow.matches) return
  const { left, top, width, height } = cover.getBoundingClientRect()
  const dx = clientX - left - width / 2
  const dy = clientY - top - height / 2
  // The direction follows the pointer; the light fades toward the centre.
  const edge = 2 * Math.max(Math.abs(dx) / width, Math.abs(dy) / height)
  cover.style.setProperty('--beam', Math.atan2(dx, -dy) + 'rad')
  cover.style.setProperty('--shine', Math.max(0, (edge - 0.2) / 0.8))
}
function dimCover({ currentTarget: cover }) {
  cover.style.removeProperty('--beam')
  cover.style.removeProperty('--shine')
}

export default function Games() {
  const t = useT()
  const [order, setOrder] = useState('常玩')
  const [filter, setFilter] = useState('全部')
  const grid = useRef()
  const positions = useRef(new Map())
  const sort = order === '常玩' ? 'minutes' : 'last'
  const list = items
    .filter((g) => filter === '全部' || filter === g.source)
    .sort((a, b) => (b[sort] ?? -1) - (a[sort] ?? -1))
  function reorder(callback, value) {
    if (value === order || value === filter) return
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const card of grid.current.children)
        positions.current.set(card, card.getBoundingClientRect())
      for (const card of positions.current.keys()) card.getAnimations().forEach((a) => a.cancel())
    }
    callback(value)
  }
  useLayoutEffect(() => {
    if (!positions.current.size) return
    // Read all new positions before starting any animations, even for large libraries.
    const moves = []
    for (const card of grid.current.children) {
      const prev = positions.current.get(card)
      if (!prev) continue
      const now = card.getBoundingClientRect()
      if (Math.min(now.top, prev.top) > innerHeight || Math.max(now.bottom, prev.bottom) < 0) continue
      const x = prev.left - now.left, y = prev.top - now.top
      if (x || y) moves.push([card, x, y])
    }
    positions.current.clear()
    for (const [card, x, y] of moves)
      card.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }],
        { duration: 340, easing: 'cubic-bezier(.23,1,.32,1)' })
  }, [order, filter])
  return (
    <Section
      title={t('游戏墙')}
      sub={
        <>
          {site.steam && <a href={site.steam} target="_blank" rel="noreferrer">
            <FaSteam />
            {site.steamName || site.name} <ArrowUpRight />
          </a>}
          {t('# 款', list.length)}
        </>
      }
      tools={
        <div className="game-tools">
          {!!epic.length && (
            <Options
              value={filter}
              options={['全部', 'Steam', 'Epic']}
              change={(v) => reorder(setFilter, v)}
            />
          )}
          <Options
            value={order}
            options={['常玩', '最近玩过']}
            change={(v) => reorder(setOrder, v)}
          />
        </div>
      }
    >
      <div className="games" ref={grid}>
        {list.map(({ id, name, url, cover, source }, i) => (
          <a
            key={source + id}
            style={{ '--i': i }}
            href={url || undefined}
            aria-disabled={!url}
            target="_blank"
            rel="noreferrer"
          >
            {cover ? (
              <div
                className="game-cover"
                onPointerMove={lightCover}
                onPointerLeave={dimCover}
                onPointerCancel={dimCover}
              >
                <img decoding="async" loading={i < 6 ? 'eager' : 'lazy'} src={cover} alt="" />
              </div>
            ) : (
              <div className="placeholder">{name}</div>
            )}
            <strong title={name}>{name}</strong>
            {!!epic.length && <span>{source}</span>}
          </a>
        ))}
      </div>
      <p className="center">
        {!items.length ? t('暂无游戏') : epic.length ? 'Steam · Epic ' + t('游戏收藏') : site.gameNote}
      </p>
    </Section>
  )
}
