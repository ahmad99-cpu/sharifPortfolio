import { useEffect, useRef, useState } from 'react'
import type { Media } from '../data/content'
import { youtubeThumb } from '../lib/media'
import { loadYouTubeApi, type YTPlayer } from '../lib/youtube'

// Oversize the embed slightly so YouTube's edge UI (title bar, logo) falls outside the frame.
const YT_OVERSCAN = 1.2
// Jump back to the start this close to the end, before YouTube can show its end screen.
const LOOP_LEAD_S = 0.4

interface HeroBackgroundProps {
  media: Media
  className?: string
}

/** Full-bleed muted loop behind the hero: a self-hosted video or a YouTube embed sized to "cover". */
export default function HeroBackground({ media, className = '' }: HeroBackgroundProps) {
  const boxRef = useRef<HTMLDivElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [playing, setPlaying] = useState(false)
  const youtubeId = media.type === 'youtube' ? media.id : null

  // Size a 16:9 frame that always covers the box, like object-fit: cover.
  useEffect(() => {
    if (!youtubeId) return
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const w = Math.max(width, (height * 16) / 9) * YT_OVERSCAN
      setSize({ w, h: (w * 9) / 16 })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [youtubeId])

  // The page loops the video itself: YouTube's own loop reloads the clip and flashes its end screen.
  useEffect(() => {
    const host = hostRef.current
    if (!youtubeId || !host) return
    let cancelled = false
    let player: YTPlayer | null = null
    let timer = 0

    // The API replaces this element with its iframe, so it lives outside React's tree.
    const mount = document.createElement('div')
    host.appendChild(mount)

    loadYouTubeApi().then((YT) => {
      if (cancelled) return
      const restart = () => {
        player?.seekTo(0, true)
        player?.playVideo()
      }
      player = new YT.Player(mount, {
        videoId: youtubeId,
        host: 'https://www.youtube-nocookie.com',
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
          mute: 1,
          controls: 0,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          disablekb: 1,
          fs: 0,
        },
        events: {
          onReady: () => {
            player?.mute()
            player?.playVideo()
            timer = window.setInterval(() => {
              const duration = player?.getDuration() ?? 0
              if (duration > 1 && (player?.getCurrentTime() ?? 0) >= duration - LOOP_LEAD_S) restart()
            }, 100)
          },
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.PLAYING) setPlaying(true)
            else if (e.data === YT.PlayerState.ENDED) restart()
          },
        },
      })
    })

    return () => {
      cancelled = true
      clearInterval(timer)
      player?.destroy()
      host.replaceChildren()
    }
  }, [youtubeId])

  if (media.type === 'video') {
    return (
      <video
        className={`h-full w-full object-cover ${className}`}
        src={media.src}
        poster={media.poster}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden
      />
    )
  }

  return (
    <div ref={boxRef} className={`relative h-full w-full overflow-hidden ${className}`} aria-hidden>
      {/* Poster shown until the embed is playing */}
      <img
        src={youtubeThumb(media.id)}
        alt=""
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${playing ? 'opacity-0' : 'opacity-100'}`}
      />
      <div
        ref={hostRef}
        className={`pointer-events-none absolute top-1/2 left-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000 [&>iframe]:h-full [&>iframe]:w-full [&>iframe]:border-0 ${
          playing ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ width: size.w, height: size.h }}
      />
    </div>
  )
}
