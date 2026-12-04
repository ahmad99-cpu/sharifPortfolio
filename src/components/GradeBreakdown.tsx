import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { StagesComparison } from '../data/content'
import { useInView, useReducedMotion } from '../lib/hooks'

// Auto-play: steps through the stages until the visitor takes over.
const STEP_MS = 4200
// The next stage is painted across the frame left to right, like the grade being applied.
const WIPE_MS = 1100

/** One frame shown stage by stage. Visitors pick a stage, or hold the frame to flash the raw. */
export default function GradeBreakdown({ comparison }: { comparison: StagesComparison }) {
  const { stages, title } = comparison
  const frameRef = useRef<HTMLDivElement>(null)
  const inView = useInView(frameRef, { once: false, rootMargin: '0px' })
  const reduced = useReducedMotion()

  const [active, setActive] = useState(0)
  // The stage underneath while the wipe runs; equals `active` once it has finished.
  const [shown, setShown] = useState(0)
  const [auto, setAuto] = useState(true)
  const [peek, setPeek] = useState(false)
  const [ratio, setRatio] = useState(16 / 9)

  const buttons = useRef<(HTMLButtonElement | null)[]>([])

  const go = (i: number, fromUser = false) => {
    if (fromUser) setAuto(false)
    if (i === active) return
    setShown(active)
    setActive(i)
  }

  useEffect(() => {
    if (!auto || !inView || peek || reduced) return
    const t = window.setTimeout(() => {
      setShown(active)
      setActive((active + 1) % stages.length)
    }, STEP_MS)
    return () => clearTimeout(t)
  }, [auto, inView, peek, reduced, active, stages.length])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: stages.length - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    const target = Math.min(stages.length - 1, Math.max(0, next))
    go(target, true)
    buttons.current[target]?.focus()
  }

  const wiping = active !== shown
  const media = 'pointer-events-none absolute inset-0 h-full w-full object-cover'
  const isLast = (i: number) => i === stages.length - 1

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-black">
      <div
        ref={frameRef}
        className="relative mx-auto touch-pan-y select-none"
        style={{ aspectRatio: ratio, width: `min(100%, calc(70vh * ${ratio}))` }}
        onPointerDown={() => active !== 0 && setPeek(true)}
        onPointerUp={() => setPeek(false)}
        onPointerLeave={() => setPeek(false)}
        onPointerCancel={() => setPeek(false)}
      >
        {/* Every still stays mounted so switching never waits on a download */}
        {stages.map((s, i) => (
          <img
            key={i}
            src={s.src}
            alt=""
            draggable={false}
            onLoad={i === 0 ? (e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight) : undefined}
            className={`${media} ${i === shown ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}

        {/* The incoming stage, wiped in over the previous one */}
        {wiping && (
          <>
            <img
              key={`wipe-${active}`}
              src={stages[active].src}
              alt=""
              draggable={false}
              className={media}
              style={{ animation: `grade-wipe ${WIPE_MS}ms var(--ease-curtain) both` }}
              onAnimationEnd={() => setShown(active)}
            />
            <span
              key={`edge-${active}`}
              aria-hidden
              className="pointer-events-none absolute inset-y-0 w-px bg-paper shadow-[0_0_24px_4px_rgb(238_235_229/0.45)]"
              style={{ animation: `grade-edge ${WIPE_MS}ms var(--ease-curtain) both` }}
            />
          </>
        )}

        {/* Hold to flash the raw frame */}
        <img
          src={stages[0].src}
          alt=""
          draggable={false}
          className={`${media} transition-opacity duration-200 ${peek ? 'opacity-100' : 'opacity-0'}`}
        />

        {/* Current stage */}
        <span
          aria-live="polite"
          className={`absolute top-4 left-4 rounded-full px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] uppercase backdrop-blur-md transition-colors duration-500 md:top-5 md:left-5 ${
            !peek && isLast(active) ? 'bg-accent text-paper' : 'bg-ink/60'
          }`}
        >
          {peek ? `01 · ${stages[0].label}` : `0${active + 1} · ${stages[active].label}`}
        </span>
        <span className="absolute right-4 bottom-4 hidden rounded-full bg-ink/60 px-3 py-1.5 font-mono text-[9px] tracking-[0.16em] text-paper/70 uppercase backdrop-blur-md md:right-5 md:bottom-5 md:inline">
          Hold to see raw
        </span>
      </div>

      {/* Stage picker */}
      <div
        role="radiogroup"
        aria-label={`${title}: stages`}
        onKeyDown={onKeyDown}
        className="grid border-t border-paper/10"
        style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}
      >
        {stages.map((s, i) => {
          const selected = i === active
          const done = i < active
          return (
            <button
              key={i}
              ref={(el) => void (buttons.current[i] = el)}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => go(i, true)}
              className={`group relative px-4 pt-5 pb-5 text-left transition-colors duration-500 md:px-6 ${
                i > 0 ? 'border-l border-paper/10' : ''
              } ${selected ? 'bg-paper/[0.04]' : 'hover:bg-paper/[0.02]'}`}
            >
              {/* Progress line: fills while auto-playing, stays full once reached */}
              <span aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-paper/10">
                <span
                  key={selected && auto && inView && !reduced ? `run-${active}` : 'still'}
                  className={`block h-full ${isLast(i) ? 'bg-accent' : 'bg-paper'}`}
                  style={
                    selected && auto && inView && !reduced && !isLast(i)
                      ? { animation: `grade-progress ${STEP_MS}ms linear both` }
                      : { width: selected || done ? '100%' : '0%', transition: 'width 600ms var(--ease-expo)' }
                  }
                />
              </span>
              <span className={`font-mono text-[11px] ${selected ? 'text-accent' : 'text-mute'}`}>0{i + 1}</span>
              <span
                className={`mt-1 block text-base tracking-[-0.02em] transition-colors duration-500 md:text-xl ${
                  selected ? 'text-paper' : 'text-paper/50 group-hover:text-paper/80'
                }`}
              >
                {s.label}
              </span>
              <span
                className={`mt-1.5 hidden text-sm leading-snug transition-colors duration-500 sm:block ${
                  selected ? 'text-mute' : 'text-mute/50'
                }`}
              >
                {s.note}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
