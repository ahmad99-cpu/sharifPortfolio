import { useEffect, useRef, useState, type RefObject } from 'react'
import { videoClip, youtubeClip, type Clip } from '../lib/compare'
import { youtubeThumb } from '../lib/media'
import { clipPlayerVars, loadYouTubeApi, type YTPlayer } from '../lib/youtube'

interface ClipSourceProps {
  /** 'video' plays a file URL; 'youtube' plays a YouTube video id. */
  kind: 'video' | 'youtube'
  src: string
  poster?: string
  clipRef: RefObject<Clip | null>
  className?: string
  /** Shape of the box being filled: a 9:16 vertical frame (default) or a 16:9 horizontal one. */
  frame?: 'portrait' | 'landscape'
}

/** Fills its parent with a muted, page-controlled clip and publishes it through `clipRef`. */
export default function ClipSource({
  kind,
  src,
  poster,
  clipRef,
  className = 'h-full w-full object-cover',
  frame = 'portrait',
}: ClipSourceProps) {
  if (kind === 'youtube') return <YouTubeClip id={src} poster={poster} clipRef={clipRef} frame={frame} />
  return (
    <video
      ref={(el) => void (clipRef.current = el && videoClip(el))}
      src={src}
      poster={poster}
      className={className}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
    />
  )
}

// YouTube's embed always flashes its own play controls when playback starts, resumes or seeks, and
// the API can't turn them off. The still covers the player from that moment until they've faded.
const CONTROLS_VISIBLE_MS = 4000
// Safety net in case YouTube never reports "playing" (e.g. a seek inside already-buffered video).
const COVER_FALLBACK_MS = 5000

interface YouTubeClipProps {
  id: string
  poster?: string
  clipRef: RefObject<Clip | null>
  frame: 'portrait' | 'landscape'
}

function YouTubeClip({ id, poster, clipRef, frame }: YouTubeClipProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [covered, setCovered] = useState(true)
  // Not every video has a max-res thumbnail; fall back to the one that always exists.
  const [still, setStill] = useState(poster ?? youtubeThumb(id))

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let cancelled = false
    let player: YTPlayer | null = null
    let ready = false
    // Until the video has really played once, the still stays up: if a browser blocks playback
    // (some phones), visitors see the poster instead of a black frame.
    let started = false
    // Only the first "playing" after a cover starts the countdown. Sync corrections also make YouTube
    // report "playing", and letting those restart the timer could keep the still up indefinitely.
    let awaitingPlay = true
    let uncoverTimer = 0

    const uncoverAfter = (ms: number) => {
      clearTimeout(uncoverTimer)
      uncoverTimer = window.setTimeout(() => setCovered(false), ms)
    }
    // Cover first, then act, so the controls never get a frame on screen.
    const cover = () => {
      setCovered(true)
      awaitingPlay = true
      if (started) uncoverAfter(COVER_FALLBACK_MS)
      else clearTimeout(uncoverTimer)
    }

    // The API replaces this element with its iframe, so it lives outside React's tree.
    const mount = document.createElement('div')
    host.appendChild(mount)
    const base = youtubeClip(() => (ready ? player : null))
    clipRef.current = {
      ...base,
      play: () => {
        cover()
        base.play()
      },
      seek: (s) => {
        cover()
        base.seek(s)
      },
      // Sync corrections are tiny and mid-playback: no cover, or the frame would blink at random.
      nudge: base.seek,
    }

    loadYouTubeApi().then((YT) => {
      if (cancelled) return
      player = new YT.Player(mount, {
        videoId: id,
        host: 'https://www.youtube-nocookie.com',
        width: '100%',
        height: '100%',
        playerVars: clipPlayerVars(id),
        events: {
          onReady: () => {
            ready = true
            player?.mute()
          },
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.PLAYING && awaitingPlay) {
              started = true
              awaitingPlay = false
              uncoverAfter(CONTROLS_VISIBLE_MS)
            }
          },
        },
      })
    })

    return () => {
      cancelled = true
      clearTimeout(uncoverTimer)
      clipRef.current = null
      player?.destroy()
      host.replaceChildren()
    }
  }, [id, clipRef])

  return (
    <div className="relative h-full w-full overflow-hidden bg-black" aria-hidden>
      {/*
        A portrait iframe makes YouTube switch to its Shorts layout (logo, like/share, title over the video).
        So the player is a landscape 16:9 frame, as tall as this 9:16 box and centered: the vertical video fills
        exactly the visible middle, and the plain player's edge labels fall in the cropped-off sides.
        The page drives playback, so the player never receives pointer events (and never shows hover UI).
      */}
      <div
        ref={hostRef}
        className={`pointer-events-none absolute [&>iframe]:h-full [&>iframe]:w-full ${
          // A 16:9 video in a 16:9 box simply fills it.
          frame === 'portrait' ? 'inset-y-0 left-1/2 w-[316.05%] -translate-x-1/2' : 'inset-0'
        }`}
      />
      {/* Still frame over YouTube's loading screen and its start/resume controls; snaps on, fades off */}
      <img
        src={still}
        onError={() => setStill((s) => (s.includes('maxresdefault') ? youtubeThumb(id, 'hqdefault') : s))}
        alt=""
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
          covered ? 'opacity-100' : 'opacity-0 transition-opacity duration-700'
        }`}
      />
    </div>
  )
}
