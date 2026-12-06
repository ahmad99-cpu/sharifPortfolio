import { featuredCase } from '../data/content'
import PortraitComparison from './PortraitComparison'
import MagneticButton, { PlayIcon } from './ui/MagneticButton'
import { Reveal } from './ui/Reveal'

/** One project told start to finish: credits, the synced before/after, and what changed. */
export default function FeaturedCase({ onWatch }: { onWatch: () => void }) {
  const { client, comparison, changes } = featuredCase

  return (
    <section id="case" className="relative overflow-hidden border-t border-line bg-ink py-24 md:py-36">
      {/* Soft accent glow behind the comparison */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/3 -left-40 h-[640px] w-[640px] rounded-full bg-accent/10 blur-[160px]"
      />

      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        <Reveal>
          <p className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-mute uppercase">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-accent" />
            <span className="text-accent">Featured case</span>
            <span className="h-px w-8 bg-line" />
            {client}
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-12 md:mt-12 lg:grid-cols-12 lg:gap-10">
          <Reveal className="min-w-0 lg:col-span-7">
            <PortraitComparison comparison={comparison} />
          </Reveal>

          <Reveal delay={150} className="flex flex-col justify-between gap-10 lg:col-span-5">
            <div>
              <p className="font-mono text-[11px] tracking-[0.14em] text-mute uppercase">What changed</p>
              <ol className="mt-5 border-t border-line">
                {changes.map((c, i) => (
                  <li key={c.title} className="group relative grid grid-cols-[auto_1fr] gap-x-6 border-b border-line py-6">
                    <span
                      aria-hidden
                      className="absolute bottom-[-1px] left-0 h-px w-0 bg-accent transition-[width] duration-700 ease-expo group-hover:w-full"
                    />
                    <span className="pt-1.5 font-mono text-[11px] text-accent">0{i + 1}</span>
                    <div>
                      <h3 className="text-xl tracking-[-0.03em] transition-transform duration-500 ease-expo group-hover:translate-x-1 md:text-2xl">
                        {c.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-mute md:text-base">{c.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <MagneticButton onClick={onWatch}>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-paper transition-colors duration-300 group-hover:bg-paper group-hover:text-accent">
                  <PlayIcon className="ml-0.5" />
                </span>
                Watch the final cut
              </MagneticButton>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
