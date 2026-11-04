import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { STILL_FRAME, storyFrame, type StoryFrame } from "@/lib/heroStory";
import { Stars } from "./bits";

// One rating, mood and battery level per visit: purchase day, 6 months, 1 year.
// The mood arc is happy, then unsure, then delighted once the fix lands.
const VISITS = [
  { key: "v0", rating: 5, mood: "happy", battery: { w: 9, fill: "#2bb673" } },
  { key: "v1", rating: 3, mood: "unsure", battery: { w: 3, fill: "#e5484d" } },
  { key: "v2", rating: 5, mood: "delighted", battery: { w: 9, fill: "#2bb673" } },
] as const;

type Mood = (typeof VISITS)[number]["mood"];

/** Eyes, brows and mouth for each mood; the head and hair are shared. */
function Face({ mood }: { mood: Mood }) {
  const line = { fill: "none", stroke: HAIR, strokeWidth: 2.6, strokeLinecap: "round" } as const;
  const eyes = (
    <>
      <ellipse cx="91" cy="64" rx="2.8" ry="3.8" fill="#1b1410" />
      <circle cx="92" cy="62.6" r="1" fill="#fff" />
      <ellipse cx="104" cy="64" rx="2.6" ry="3.6" fill="#1b1410" />
      <circle cx="105" cy="62.6" r="1" fill="#fff" />
    </>
  );
  if (mood === "happy") {
    return (
      <>
        {eyes}
        <path d="M86 55 q5 -3.5 10 -.5 M100 55 q4 -3 8 0" {...line} />
        <path d="M91 80 Q99 91 108 80 Q99 84 91 80 Z" fill="#7a2e22" />
      </>
    );
  }
  if (mood === "unsure") {
    // Level brows, one cocked; a small lopsided mouth: not upset, not pleased.
    return (
      <>
        {eyes}
        <path d="M86 56.5 h10 M100 54 q4 -1.5 8 .5" {...line} />
        <path d="M93 85 q4 -2 8 -.5 q3 1 6 -1.5" {...line} stroke="#5a2a20" />
      </>
    );
  }
  // Delighted: eyes squeezed into arcs, a wide open grin, sparkles.
  return (
    <>
      <path d="M87 66 q4 -5.5 8.5 0 M100 66 q4 -5.5 8 0" {...line} strokeWidth={2.8} />
      <path d="M86 52 q5 -5 10 -2 M100 51.5 q4 -4.5 8.5 -1" {...line} />
      <path d="M89 77 Q99 97 111 77 Z" fill="#7a2e22" />
      <path d="M90.5 77.5 L109.5 77.5 L108 81 Q99 83 92 81 Z" fill="#fff" />
      <circle cx="98" cy="76" r="7" fill="#e8866b" opacity=".25" />
      <path d="M128 40 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 Z" fill="#ffa514" />
      <path d="M44 34 l1.4 -4 l1.4 4 l4 1.4 l-4 1.4 l-1.4 4 l-1.4 -4 l-4 -1.4 Z" fill="#ffa514" />
    </>
  );
}

const SKIN = "#c98b5f";
const SKIN_D = "#a86f48";
const HAIR = "#1d1612";
const SHIRT = "#5b8def";
const SHIRT_D = "#4677d6";

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Seconds since mount, advanced every frame while the card is on screen. */
function useStoryClock(enabled: boolean, target: React.RefObject<HTMLElement>) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const el = target.current;
    if (!enabled || !el) return;
    let raf = 0;
    let last = 0;
    let elapsed = 0;
    const tick = (now: number) => {
      if (last) elapsed += Math.min(0.1, (now - last) / 1000);
      last = now;
      setT(elapsed);
      raf = requestAnimationFrame(tick);
    };
    // Only animate while visible; resuming continues where it paused.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (entry.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [enabled, target]);
  return t;
}

/** The buyer, drawn facing right with a phone in hand. */
function Buyer({ f }: { f: StoryFrame }) {
  const v = VISITS[f.visit];
  return (
    <g transform={`translate(${f.x} 0)`}>
      <g transform={`translate(0 ${-f.lift}) rotate(${f.walking ? 2 : 0} 84 280)`}>
        {/* legs: chinos and white sneakers */}
        <g transform={`rotate(${-f.swing} 75 194)`}>
          <path d="M67 192 h17 v78 a8.5 8.5 0 0 1 -17 0 Z" fill="#b39f7b" />
          <path d="M63 268 h22 q11 0 13 9 v4 h-35 Z" fill="#fff" stroke="#d9d2c7" />
          <rect x="63" y="279" width="35" height="3" fill="#c9c1b5" />
        </g>
        <g transform={`rotate(${f.swing} 88 194)`}>
          <path d="M80 192 h17 v78 a8.5 8.5 0 0 1 -17 0 Z" fill="#c9b48f" />
          <path d="M76 268 h22 q11 0 13 9 v4 h-35 Z" fill="#fff" stroke="#d9d2c7" />
          <rect x="76" y="279" width="35" height="3" fill="#c9c1b5" />
        </g>
        {/* back arm */}
        <path d="M60 114 Q50 132 52 152" stroke={SHIRT_D} strokeWidth="16" strokeLinecap="round" fill="none" />
        <path d="M52 152 L56 184" stroke={SKIN_D} strokeWidth="11" strokeLinecap="round" />
        <circle cx="57" cy="188" r="7" fill={SKIN_D} />
        {/* neck and shirt */}
        <rect x="76" y="88" width="15" height="18" rx="4" fill={SKIN_D} />
        <path d="M56 122 Q56 104 72 102 L95 102 Q110 104 110 122 L111 198 Q83 204 55 198 Z" fill={SHIRT} />
        <rect x="55" y="190" width="56" height="8" fill="#3d3731" opacity=".85" />
        <path d="M73 101 L83.5 116 L94 101 L90 99 L83.5 108 L77 99 Z" fill="#fff" />
        <path d="M83.5 116 V188" stroke={SHIRT_D} strokeWidth="1.5" />
        <circle cx="86.5" cy="130" r="1.6" fill="#fff" />
        <circle cx="86.5" cy="150" r="1.6" fill="#fff" />
        <circle cx="86.5" cy="170" r="1.6" fill="#fff" />
        {/* head */}
        <ellipse cx="59" cy="68" rx="6" ry="8" fill={SKIN} />
        <ellipse cx="59" cy="68" rx="3" ry="4.5" fill={SKIN_D} />
        <ellipse cx="84" cy="64" rx="27" ry="30" fill={SKIN} />
        <circle cx="98" cy="77" r="5.5" fill="#e8866b" opacity=".35" />
        <path d="M109 66 q5 6 -1 9" fill="none" stroke={SKIN_D} strokeWidth="2.4" strokeLinecap="round" />
        <Face mood={v.mood} />
        <path
          d="M57 64 Q52 36 74 30 Q86 21 101 29 Q115 33 112 52 Q106 42 93 45 Q79 39 70 49 Q64 55 63 68 Z"
          fill={HAIR}
        />
        {/* front arm and phone; the battery shows how the phone is holding up */}
        <path d="M104 114 L117 140" stroke={SHIRT} strokeWidth="16" strokeLinecap="round" />
        <path d="M117 140 L131 112" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
        <rect x="124" y="72" width="24" height="42" rx="5" fill="#14213d" />
        <rect x="127" y="76" width="18" height="32" rx="2" fill="#eaf2ff" />
        <rect x="130" y="94" width="12" height="7" rx="1.5" fill="none" stroke="#14213d" strokeWidth="1.5" />
        <rect x="131.5" y="95.5" width={v.battery.w} height="4" fill={v.battery.fill} />
        <circle cx="132" cy="112" r="7.5" fill={SKIN} />
        <path d="M126 106 q-2 4 1 7" fill="none" stroke={SKIN_D} strokeWidth="1.6" />
      </g>
    </g>
  );
}

/**
 * An illustrated example of a review timeline: one buyer reviews a phone on
 * purchase day, then walks back in at six months and a year to update it.
 * Reduced motion shows the finished scene, still.
 */
export function HeroStory({ narrow }: { narrow: boolean }) {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);
  const [still] = useState(reducedMotion);
  const time = useStoryClock(!still, ref);
  const f = still ? STILL_FRAME : storyFrame(time);
  const v = VISITS[f.visit];

  return (
    <figure
      ref={ref}
      role="img"
      aria-label={t("landing.story.label")}
      className={cn(
        "m-0 border border-[#e6e0d7] bg-white",
        narrow
          ? "rounded-[18px] p-3.5 shadow-[0_20px_40px_-24px_rgba(20,33,61,.35)]"
          : "rounded-[22px] p-[18px] shadow-[0_30px_60px_-30px_rgba(20,33,61,.35)]",
      )}
    >
      <div aria-hidden>
        <div className="flex items-center gap-2.5">
          <span className="truncate text-[15px] font-semibold text-bd-navy">
            {t("landing.story.name")} · {t("landing.story.product")}
          </span>
          <span className="ml-auto flex-none rounded-full bg-[#fff3dc] px-2 py-px text-[11px] text-bd-amber-ink">
            {t("landing.story.example")}
          </span>
        </div>

        <div
          className="relative mt-2 overflow-hidden rounded-2xl bg-gradient-to-b from-[#fbf8f4] to-bd-hero"
          style={{ opacity: f.stage }}
        >
          <svg viewBox="0 0 480 300" className="block h-auto w-full">
            <ellipse cx={85 + f.x} cy="284" rx="40" ry="6" fill="#14213d" opacity=".08" />
            <rect x="0" y="284" width="480" height="16" fill="#ebe5dd" />
            <Buyer f={f} />
          </svg>

          <div
            className={cn(
              "absolute right-3 top-3 origin-top rounded-[10px] bg-bd-navy px-3 py-1 font-semibold text-white",
              narrow ? "text-[13px]" : "text-sm",
            )}
            style={{ transform: `scaleY(${f.calScale})` }}
          >
            📅 {t(`landing.story.${v.key}.when`)}
          </div>

          <div
            className="absolute left-[42%] top-1/4 w-[55%] origin-bottom-left rounded-2xl border-[1.5px] border-bd-line-strong bg-white px-3 py-2 shadow-[0_12px_24px_-14px_rgba(20,33,61,.35)] before:absolute before:-left-2 before:bottom-[22px] before:h-3.5 before:w-3.5 before:rotate-45 before:border-b-[1.5px] before:border-l-[1.5px] before:border-bd-line-strong before:bg-white before:content-['']"
            style={{ opacity: f.bubble, transform: `scale(${0.85 + 0.15 * f.bubble})` }}
          >
            <div className="text-[11px] font-semibold text-[#2f7d6d]">{t(`landing.story.${v.key}.act`)}</div>
            <Stars rating={v.rating} className={narrow ? "text-sm" : "text-base"} />
            <div className={cn("leading-snug text-bd-navy", narrow ? "text-[13px]" : "text-sm")}>
              {t(`landing.story.${v.key}.text`)}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5">
          {VISITS.map((s, i) => {
            const lit = f.chips[i] > 0.5;
            return (
              <span key={s.key} className="contents">
                {i > 0 && <span className="text-bd-dot">→</span>}
                <span
                  className={cn(
                    "flex-1 rounded-xl border px-1 py-1 text-center text-bd-ink2 transition-colors",
                    narrow ? "text-[11px]" : "text-xs",
                    lit ? "border-bd-amber bg-white" : "border-bd-line bg-bd-soft",
                  )}
                  style={{ opacity: 0.25 + 0.75 * f.chips[i] }}
                >
                  {t(`landing.story.${s.key}.when`)}
                  <Stars rating={s.rating} className="block text-[13px]" />
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </figure>
  );
}
