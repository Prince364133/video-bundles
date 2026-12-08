"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { prefersReducedMotion } from "@/lib/motion";
import { Badge } from "@/components/ui/Badge";

interface VerseMood {
  id: string;
  tag: string;
  heading: string;
  line: string;
  caption: string;
  imageSrc: string;
  imageAlt: string;
}

const VERSE_MOODS: readonly VerseMood[] = [
  {
    id: "dil-ki-baat",
    tag: "❤️ Dil Ki Baat",
    heading: "Pyaar sirf alfaaz nahi, ek sukoon bhari maujoodgi hai ❤️",
    line: "“Kuch baatein lafzon mein nahi, sirf aankhon ki khamoshi mein samajh aati hain.”",
    caption: "Moments of unspoken closeness — warm, gentle, and unforgettable.",
    imageSrc: "/images/editorial/editorial-connection-hands.jpg",
    imageAlt:
      "Hands resting gently across white linen beside coffee cups and stationery tied with a crimson ribbon",
  },
  {
    id: "shaam-ka-sukoon",
    tag: "🕯️ Shaam Ka Sukoon",
    heading: "Shaam ki halki roshni aur dil se judi mulakatein 🕯️",
    line: "“Tez bhaagti duniya mein, ek aisi shaam jahan sirf tum, sukoon aur pyaar ho.”",
    caption: "Unhurried evenings built around real presence and tenderness.",
    imageSrc: "/images/editorial/editorial-monsoon-chai.svg",
    imageAlt:
      "Steaming chai cups beside an antique brass lantern and crimson rose petals on a rainy veranda",
  },
  {
    id: "pyaar-aur-saath",
    tag: "🌹 Pyaar Aur Saath",
    heading: "Rishton ki garmi aur har lamhe mein izzat 🌹",
    line: "“Asli mohabbat woh hai jo dil ko sukoon de aur har lamhe ko khaas bana de.”",
    caption: "Graceful romance crafted with warmth, care, and mutual respect.",
    imageSrc: "/images/editorial/editorial-courtyard-diyas.svg",
    imageAlt:
      "Heritage courtyard at dusk illuminated by diyas and crimson rose blooms",
  },
] as const;

/**
 * Interactive rotating Hinglish poetry & living artwork stage for Section 5.
 */
export function LiveVerseShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || prefersReducedMotion()) return;

    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % VERSE_MOODS.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [playing]);

  const current = VERSE_MOODS[activeIdx];
  const pausedFlag = playing ? "false" : "true";

  return (
    <div className="space-y-8">
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div
          key={current.id}
          className="animate-fade-slide min-w-0 space-y-5 lg:col-span-6"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="brand">Prem, Ehsaas &amp; Editorial Promise 💌</Badge>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause verse rotation" : "Resume verse rotation"}
              className="inline-flex min-h-[36px] min-w-[44px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-pill)] border border-white/30 bg-[#350511] px-3 py-1 text-xs font-semibold text-[#ffe4e8] hover:bg-[#7a0b22]"
            >
              {playing ? (
                <>
                  <Pause aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Resume</span>
                </>
              )}
            </button>
          </div>

          <h2 className="font-serif text-[length:var(--text-h2)] font-semibold leading-[var(--leading-heading)] text-white">
            {current.heading}
          </h2>

          <p className="rounded-[var(--radius-lg)] border border-white/20 bg-[#350511] p-4 font-serif text-lg italic leading-relaxed text-[#ffd1da]">
            {current.line}
          </p>

          <p className="text-base leading-relaxed text-[#ffe4e8]">
            {current.caption} Publication and commerce stay locked until
            documented ownership rights, age verification, consent, and written
            provider approvals are secured.
          </p>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[#ff8ea1]/35 bg-[#350511] p-2.5 shadow-[var(--shadow-drawer)]">
            <div className="aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)]">
              <Image
                key={current.id}
                src={current.imageSrc}
                alt={current.imageAlt}
                width={1000}
                height={750}
                sizes="(max-width: 1024px) 100vw, 560px"
                data-paused={pausedFlag}
                className="animate-ken-burns h-full w-full object-cover transition-opacity duration-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Interactive clickable Hinglish verse cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {VERSE_MOODS.map((verse, idx) => {
          const isSelected = idx === activeIdx;
          return (
            <button
              key={verse.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={
                isSelected
                  ? "cursor-pointer rounded-[var(--radius-xl)] border-2 border-[#ffd1da] bg-[#7a0b22] p-5 text-left shadow-[0_12px_30px_rgb(10_0_4_/_0.45)] transition-all"
                  : "cursor-pointer rounded-[var(--radius-xl)] border border-white/20 bg-[#350511] p-5 text-left transition-all hover:border-[#ffd1da]/70 hover:bg-[#4a0716]"
              }
            >
              <p className="text-xs font-bold uppercase tracking-wider text-[#ffd1da]">
                {verse.tag}
              </p>
              <p className="mt-2 font-serif text-lg italic leading-snug text-white">
                {verse.line}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#ffe4e8]">
                {verse.caption}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
