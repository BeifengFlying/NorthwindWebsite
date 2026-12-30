import { useT, LanguagePicker } from './i18n'
import React, { useState } from 'react'
import { ArrowLeft, ArrowUp, ArrowUpRight, BookOpen, Clock3, Map, Maximize2, Menu, Plus } from 'lucide-react'
import { Modal } from './shared'
import './dluwiki.css'
import site from '../site.config'

export const pageTitle = 'DLU Wiki · 大理大学校园百科'

const links = [
  ['features', '词条示例'], ['merchants', '校园商家'], ['community', '编辑与勘误'], ['faq', '常见问题'],
]

function jump(id) {
  const section = document.getElementById(id)
  history.replaceState({ ...history.state, y: 0 }, '', location.pathname + location.search + (id === 'intro' ? '' : '#' + id))
  section.focus({ preventScroll: true })
  section.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}

function Jump({ id, children, className }) {
  return (
    <a href={'#' + id} className={className} onClick={(e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      e.preventDefault()
      jump(id)
    }}>{children}</a>
  )
}

function Shot({ file, title, format = '', children }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const src = '/dluwiki/' + file
  return (
    <figure className={'wiki-shot ' + format}>
      <button aria-label={t('放大查看') + ' · ' + title} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {children || <img src={src} alt={title} loading={format.includes('lead-') ? 'eager' : 'lazy'} />}
        <Maximize2 />
      </button>
      {open && (
        <Modal label={title} close={() => setOpen(false)} className={'wiki-zoom ' + format}>
          <img src={src} alt={title} />
        </Modal>
      )}
    </figure>
  )
}

// Slide 8: display the original 108px avatars directly from the 2560 × 1270 list.
const merchants = [
  ['LALALAND', 70], ['米线小馆', 237], ['一抹浆小卷粉', 404],
  ['云南蒙自过桥米线', 571], ['云味川', 738], ['云唯乐土鸡米线', 904],
]
function MerchantList() {
  return (
    <Shot file="merchant-list.png" title="查看古城校区门店列表" format="merchant-shot">
      {merchants.map(([name, y]) => (
        <span key={name}>
          <svg viewBox={'418 ' + y + ' 108 108'} role="img" aria-label={name + '的门店头像'}>
            <image href="/dluwiki/merchant-list.png" width="2560" height="1270" />
          </svg>
          {name}
        </span>
      ))}
    </Shot>
  )
}


const features = [
  {
    name: '课程', icon: BookOpen, title: '数据结构',
    description: '这里用计算机科学与技术专业的《数据结构》做例子。学分和学时取自培养方案，具体开了哪些班则要看当学期的开课表。',
    examples: [
      ['培养方案', 'academic-program.png', '2024 版培养方案：5 学分，理论课 48 学时，实践课 40 学时。'],
      ['开课目录', 'course-catalog.png', '按学期核对课程代码、校区和教学班。开发版整理了医学部和数学与计算机学院的两份开课表，共 601 条教学班记录。'],
      ['同学点评', 'course-review.png', '同一门课，不同老师的考核方式可能不同。课程评价会标明学期和教学班，跟教务资料分开显示。', 'phone'],
    ],
  },
  {
    name: '地图', icon: Map, title: '古城校区和下关校区',
    description: '两张图分别收在各自的校区词条下。校区之间的交通车时刻表在首页「常用服务」里。',
    examples: [
      ['古城校区', 'campus-gucheng-page.png', '古城校区平面图。教学区、宿舍和食堂用不同颜色标注。'],
      ['下关校区', 'campus-xiaguan-page.png', '旧图上的「荷花校区」就是下关校区。词条还收录了卫星图，可以对照查看校门和楼栋的位置。'],
    ],
  },
  {
    name: '年鉴', icon: Clock3, title: '数学与计算机学院年鉴',
    description: '年鉴按学院发布通知的日期编排。比如九月的计算机等级考试，报名通知要翻到六月找。',
    examples: [
      ['学院时间线', 'yearbook-desktop.png', '数学与计算机学院的首批年鉴从 2025 年 8 月排到 2026 年 7 月，收录了 93 条记录。'],
      ['报名通知', 'yearbook-drawer.png', '第 78 次全国计算机等级考试，报名从 6 月 25 日开始。'],
    ],
  },
]

function Features() {
  const t = useT()
  const [choice, setChoice] = useState(0)
  const [example, setExample] = useState(0)
  const { title, description, examples } = features[choice]
  const [label, file, detail, format] = examples[example]
  return (
    <section className="wiki-frame wiki-features" id="features" tabIndex={-1}>
      <div className="wiki-switch" role="group" aria-label={t('词条示例')}>
        {features.map(({ name, icon: Icon }, i) => (
          <button key={name} aria-pressed={choice === i} onClick={() => {
            if (choice !== i) { setChoice(i); setExample(0) }
          }}><Icon />{name}</button>
        ))}
      </div>
      <div className="wiki-demo">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
          <div className="wiki-examples" role="group" aria-label={features[choice].name}>
            {examples.map(([name], i) => (
              <button key={name} aria-pressed={example === i} onClick={() => setExample(i)}>{name}</button>
            ))}
          </div>
          <p aria-live="polite">{detail}</p>
        </div>
        <div className="wiki-stage">
          <Shot key={file} file={file} title={label} format={format} />
        </div>
      </div>
    </section>
  )
}

const questions = [
  ['什么时候可以访问？', '2026 年 11 月 10 日至 15 日的灰度测试已经结束，正式上线时间暂定。本页展示的是开发版界面。'],
  ['怎么查词条？', '首页搜索会标出命中的文字。结果太多时，可以按页面类型缩小范围。'],
  ['可以切换语言和外观吗？', '有译文的词条可以切换中英文，目录和正文会一起变化。阅读界面有奶油、纯白和夜间三种主题。'],
  ['谁可以修改词条？', '有编辑权限的同学可以直接修改正文。其他读者可以在讨论页提出修改意见。'],
]

export default function DluWiki() {
  const t = useT()
  return (
    <main className="wiki">
      <div className="wiki-bar">
        <Jump id="intro" className="wiki-logo"><img src="/dluwiki/dluwiki-logo.png" alt="DLU Wiki" /></Jump>
        <div className="wiki-links" role="navigation" aria-label={t('项目导航')}>
          {links.map(([id, label]) => <Jump key={id} id={id}>{t(label)}</Jump>)}
        </div>
        <a href="/" aria-label={t('返回首页')}><ArrowLeft /> <span>{site.brand}</span></a>
        <LanguagePicker />
        <label className="wiki-picker">
          <Menu />
          <select aria-label={t('项目导航')} value="" onChange={(e) => jump(e.target.value)}>
            <option value="" disabled>{t('跳转至')}</option>
            {links.map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
          </select>
        </label>
      </div>
      <section id="intro" className="wiki-frame wiki-hero" tabIndex={-1}>
        <div>
          <h1>DLU Wiki</h1>
          <p>大理大学的学生自编百科。</p>
          <p>学校的培养方案里能查到一门课有多少学分，但平时作业怎么交，往往要问上过这门课的人。我们把这两部分放进了同一个词条，分开标明出处。</p>
          <small>2026 年 11 月内测结束，尚未正式开放。</small>
        </div>
        <div className="wiki-devices">
          <Shot format="lead-desktop" file="home-cream.jpg" title="DLU Wiki 桌面版 · 校园导航" />
          <Shot format="lead-mobile phone" file="mobile-hero.png" title="DLU Wiki 手机版 · 首页搜索" />
          <small>开发版首页，桌面端与手机端</small>
        </div>
      </section>
      <Features />
      <section id="merchants" className="wiki-frame wiki-shops" tabIndex={-1}>
        <div>
          <h2>{t('校园商家')}</h2>
          <p>这是古城校区的部分店铺。列表可以按店名或位置搜索，评分来自同学的点评。</p>
          <small>2026 年 11 月 24 日收录：古城 79 家，下关 4 家。营业情况以门店为准。</small>
        </div>
        <MerchantList />
      </section>
      <section id="community" className="wiki-community" tabIndex={-1}>
        <div className="wiki-frame wiki-demo">
          <div>
            <h2>{t('编辑与勘误')}</h2>
            <p>词条的修订历史里能查到谁在什么时候改过哪一段。</p>
            <p>如果发现内容有误，可以把词条名和资料出处发给我。学校的通知请附上原文链接和发布日期。</p>
            <a href="mailto:beifengflying@163.com">beifengflying@163.com <ArrowUpRight /></a>
          </div>
          <div className="wiki-people">
            <Shot file="contributor-card.png" title="贡献者名录" format="phone" />
            <Shot file="contributor-page.png" title="贡献者个人页" format="phone" />
          </div>
        </div>
      </section>
      <section id="faq" tabIndex={-1} className="wiki-frame wiki-faq">
        <h2>{t('常见问题')}</h2>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question}><summary>{question}<Plus /></summary><p>{answer}</p></details>
          ))}
        </div>
      </section>
      <footer className="wiki-frame">
        <a href="/"><ArrowLeft /> {site.brand}</a>
        <Jump id="intro">{t('回到顶部')} <ArrowUp /></Jump>
      </footer>
    </main>
  )
}
