'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

const SCENES = [
  {
    id: 'hero' as const,
    bgStart: '#0a0300',
    bgEnd: '#3d1800',
    accent: '#d97706',
    dim: '#78350f',
    title: 'MyBook',
    subtitle: 'Your Digital Bookshelf',
    body: '読んだ本を登録して、感想やメモを記録。\n本棚をシェアして、みんなの読書記録を覗いてみよう。',
  },
  {
    id: 'record' as const,
    bgStart: '#010a04',
    bgEnd: '#063318',
    accent: '#10b981',
    dim: '#064e3b',
    title: '本を記録する',
    subtitle: 'Record Your Books',
    body: '読んだ本、読みたい本を\nすべて一箇所に整理しましょう。',
  },
  {
    id: 'notes' as const,
    bgStart: '#04010a',
    bgEnd: '#180a33',
    accent: '#8b5cf6',
    dim: '#3b0764',
    title: '感想をメモ',
    subtitle: 'Note Your Thoughts',
    body: '心に残ったフレーズや\n読了後の感想を書き留めよう。',
  },
  {
    id: 'share' as const,
    bgStart: '#0a0104',
    bgEnd: '#33001a',
    accent: '#ec4899',
    dim: '#500724',
    title: '本棚をシェア',
    subtitle: 'Share Your Bookshelf',
    body: 'あなたの本棚を公開して\n読書仲間を見つけよう。',
  },
]

const TOTAL_STEPS = SCENES.length + 1

// --- SVG Illustrations ---

function BookshelfIllustration({ accent, dim }: { accent: string; dim: string }) {
  const books: [number, number, number][] = [
    [0, 78, 0], [22, 100, 1], [48, 68, 2], [68, 90, 0],
    [92, 82, 1], [114, 72, 0], [136, 96, 2], [164, 64, 1],
    [184, 86, 0], [208, 70, 2],
  ]
  const colors = [accent, dim, '#ffffff12']
  const shelfY = 108

  return (
    <svg viewBox="0 0 240 124" fill="none" className="w-full h-full">
      {books.map(([x, h, c], i) => (
        <g key={i}>
          <rect x={x} y={shelfY - h} width={18} height={h} rx="1.5" fill={colors[c]} opacity="0.85" />
          <rect x={x + 2} y={shelfY - h + 10} width={14} height={1.5} fill="#fff" opacity="0.2" />
          <rect x={x + 2} y={shelfY - h + 17} width={10} height={1.5} fill="#fff" opacity="0.14" />
        </g>
      ))}
      <rect x="0" y={shelfY} width="230" height="5" rx="2" fill={dim} opacity="0.7" />
      <rect x="0" y={shelfY + 5} width="230" height="3" rx="1" fill="#00000040" />
    </svg>
  )
}

function OpenBookIllustration({ accent, dim }: { accent: string; dim: string }) {
  return (
    <svg viewBox="0 0 240 170" fill="none" className="w-full h-full">
      <path d="M120 18 L35 44 L30 152 L120 132 Z" fill={dim} opacity="0.5" />
      <path d="M120 18 L205 44 L210 152 L120 132 Z" fill={accent} opacity="0.22" />
      <line x1="120" y1="18" x2="120" y2="132" stroke={accent} strokeWidth="1.5" opacity="0.5" />
      {[62, 78, 94, 110, 126, 142].map((y, i) => (
        <line key={i} x1="48" y1={y} x2={i % 3 === 2 ? 90 : 110} y2={y}
          stroke="#fff" strokeWidth="1.5" opacity="0.22" />
      ))}
      {[62, 78, 94, 110, 126, 142].map((y, i) => (
        <line key={i} x1="128" y1={y} x2={i % 4 === 3 ? 172 : 192} y2={y}
          stroke="#fff" strokeWidth="1.5" opacity="0.18" />
      ))}
      <rect x="48" y="90" width="60" height="5" rx="2" fill={accent} opacity="0.35" />
    </svg>
  )
}

function NotebookIllustration({ accent, dim }: { accent: string; dim: string }) {
  return (
    <svg viewBox="0 0 240 172" fill="none" className="w-full h-full">
      <rect x="50" y="16" width="145" height="148" rx="4" fill={dim} opacity="0.5" />
      <rect x="64" y="16" width="131" height="148" rx="3" fill={accent} opacity="0.1" />
      {[30, 50, 70, 90, 110, 130, 150].map((y) => (
        <circle key={y} cx="62" cy={y} r="4.5" stroke={accent} strokeWidth="1.5" opacity="0.5" fill="none" />
      ))}
      {[52, 72, 92, 112, 132, 148].map((y, i) => (
        <line key={y} x1="77" y1={y} x2={i === 3 ? 148 : 182} y2={y}
          stroke="#fff" strokeWidth="1.5" opacity="0.2" />
      ))}
      <line x1="192" y1="28" x2="222" y2="4" stroke={accent} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <polygon points="192,28 197,26 194,33" fill={accent} opacity="0.7" />
    </svg>
  )
}

function ShareIllustration({ accent, dim }: { accent: string; dim: string }) {
  const books = [
    { x: 24, y: 24 }, { x: 100, y: 10 }, { x: 176, y: 24 },
    { x: 40, y: 112 }, { x: 120, y: 122 }, { x: 196, y: 108 },
  ]
  const cx = (i: number) => books[i].x + 14
  const cy = (i: number) => books[i].y + 19

  return (
    <svg viewBox="0 0 240 172" fill="none" className="w-full h-full">
      {([[0,1],[1,2],[3,4],[4,5],[0,3],[2,5]] as [number,number][]).map(([a, b], i) => (
        <line key={i} x1={cx(a)} y1={cy(a)} x2={cx(b)} y2={cy(b)}
          stroke={accent} strokeWidth="1" opacity="0.22" strokeDasharray="4 4" />
      ))}
      {books.map((pos, i) => (
        <g key={i}>
          <rect x={pos.x} y={pos.y} width={27} height={37} rx="2"
            fill={i % 2 === 0 ? accent : dim} opacity="0.55" />
          <line x1={pos.x + 4} y1={pos.y + 9} x2={pos.x + 23} y2={pos.y + 9}
            stroke="#fff" strokeWidth="1.5" opacity="0.28" />
          <line x1={pos.x + 4} y1={pos.y + 15} x2={pos.x + 19} y2={pos.y + 15}
            stroke="#fff" strokeWidth="1.5" opacity="0.22" />
        </g>
      ))}
    </svg>
  )
}

const ILLUSTRATIONS = {
  hero: BookshelfIllustration,
  record: OpenBookIllustration,
  notes: NotebookIllustration,
  share: ShareIllustration,
}

// --- Main Component ---

export default function ScrollLanding() {
  const [activeIdx, setActiveIdx] = useState(0)
  const [animKey, setAnimKey] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const lastIdxRef = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      if (!containerRef.current) return
      const top = -containerRef.current.getBoundingClientRect().top
      const scrollable = containerRef.current.scrollHeight - window.innerHeight
      if (scrollable <= 0) return
      const progress = Math.max(0, Math.min(1, top / scrollable))
      const newIdx = Math.min(Math.floor(progress * TOTAL_STEPS), TOTAL_STEPS - 1)
      if (newIdx !== lastIdxRef.current) {
        lastIdxRef.current = newIdx
        setActiveIdx(newIdx)
        setAnimKey((k) => k + 1)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isCTA = activeIdx >= SCENES.length
  const sceneIdx = Math.min(activeIdx, SCENES.length - 1)
  const scene = SCENES[sceneIdx]
  const Illustration = ILLUSTRATIONS[scene.id]

  return (
    <div ref={containerRef} style={{ height: `${TOTAL_STEPS * 100}vh` }}>
      <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">

        {/* Crossfading backgrounds */}
        {SCENES.map((s, i) => (
          <div
            key={s.id}
            className="absolute inset-0 transition-opacity duration-[1200ms] ease-in-out"
            style={{
              opacity: sceneIdx === i ? 1 : 0,
              background: `linear-gradient(135deg, ${s.bgStart} 0%, ${s.bgEnd} 100%)`,
            }}
          />
        ))}

        {/* Ambient glow blobs */}
        <div
          className="pointer-events-none absolute w-[700px] h-[700px] rounded-full transition-[background] duration-[1200ms] ease-in-out"
          style={{
            background: `radial-gradient(circle, ${scene.accent}20 0%, transparent 65%)`,
            top: '-25%',
            right: '-12%',
          }}
        />
        <div
          className="pointer-events-none absolute w-[500px] h-[500px] rounded-full transition-[background] duration-[1200ms] ease-in-out"
          style={{
            background: `radial-gradient(circle, ${scene.accent}12 0%, transparent 65%)`,
            bottom: '-15%',
            left: '-8%',
          }}
        />

        {/* Side progress dots */}
        <div className="absolute right-6 md:right-10 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-20">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              className="rounded-full transition-all duration-500"
              style={{
                width: activeIdx === i ? '8px' : '5px',
                height: activeIdx === i ? '8px' : '5px',
                background: activeIdx === i ? scene.accent : 'rgba(255,255,255,0.2)',
                boxShadow: activeIdx === i ? `0 0 10px ${scene.accent}90` : 'none',
              }}
            />
          ))}
        </div>

        {/* Animated content — key re-triggers the CSS animation */}
        <div
          key={animKey}
          className="relative z-10 w-full max-w-5xl mx-auto px-8 md:px-16"
          style={{ animation: 'sceneEnter 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
        >
          {!isCTA ? (
            <div className="flex flex-col md:flex-row items-center gap-10 md:gap-20">
              {/* Text */}
              <div className="flex-1">
                <p
                  className="text-xs font-bold uppercase tracking-[0.35em] mb-5"
                  style={{ color: scene.accent }}
                >
                  {scene.subtitle}
                </p>
                <h2 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-none tracking-tight">
                  {scene.title}
                </h2>
                <p className="text-white/50 text-lg md:text-xl leading-relaxed whitespace-pre-line">
                  {scene.body}
                </p>
                <div
                  className="mt-8 w-10 h-0.5 rounded-full"
                  style={{ background: scene.accent }}
                />
              </div>

              {/* Illustration */}
              <div className="flex-1 flex items-center justify-center max-w-xs md:max-w-sm w-full opacity-90">
                <Illustration accent={scene.accent} dim={scene.dim} />
              </div>
            </div>
          ) : (
            <div className="text-center">
              <p
                className="text-xs font-bold uppercase tracking-[0.35em] mb-5"
                style={{ color: scene.accent }}
              >
                Get Started
              </p>
              <h2 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-none">
                さあ、始めよう
              </h2>
              <p className="text-white/50 text-xl mb-12">
                MyBookで、あなたの読書記録を始めましょう。
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/auth/signup"
                  className="font-bold px-10 py-4 rounded-xl text-lg hover:scale-105 transition-transform duration-200"
                  style={{ background: scene.accent, color: '#0a0300' }}
                >
                  無料で始める
                </Link>
                <Link
                  href="/auth/login"
                  className="font-bold px-10 py-4 rounded-xl text-lg text-white hover:scale-105 transition-transform duration-200"
                  style={{ border: `2px solid ${scene.accent}70` }}
                >
                  ログイン
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Scroll hint — first scene only */}
        {activeIdx === 0 && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
            <span className="text-[10px] tracking-[0.45em] uppercase text-white/30">Scroll</span>
            <div
              className="w-px h-10 bg-gradient-to-b from-white/30 to-transparent origin-top"
              style={{ animation: 'scrollPulse 2s ease-in-out infinite' }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
