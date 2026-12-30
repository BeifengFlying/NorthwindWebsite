import React from 'react'
import { ArrowLeft, Sparkle } from 'lucide-react'
import { NorthwindMark } from './shared'

export default function Missing() {
  return (
    <main className="lost">
      <div className="lost-sign" aria-hidden="true">
        4<NorthwindMark />4<Sparkle /><Sparkle />
      </div>
      <h1>这页被风吹走了</h1>
      <p>链接可能有误，或是页面已经搬家。</p>
      <a href="/"><ArrowLeft />返回首页</a>
    </main>
  )
}
