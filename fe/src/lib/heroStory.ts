// Pure timing for the home hero's story card: one buyer walks in, reviews a
// phone, leaves, and comes back twice to update it. Kept free of React so the
// choreography can be tested without a DOM.

/** One full loop, in seconds. */
export const STORY_LOOP_S = 15;
/** Each visit (walk in, speak, walk out) gets this long. */
export const STORY_VISIT_S = 4.6;
/** Where the buyer stands while speaking, in stage units (stage is 480 wide). */
export const STORY_STAND_X = 28;

const WALK_IN_S = 1.1;
const WALK_OUT_AT = 3.7;
const WALK_OUT_S = 0.9;
const BUBBLE_IN_AT = 1.2;
const BUBBLE_OUT_AT = 3.5;
const CHIP_AT = 2.0;
const FADE_AT = 14.4;
const OFFSTAGE_LEFT = -150;
const OFFSTAGE_RIGHT = 500;
const CAL_FLIP_S = 0.35;

/** Everything the card needs to draw one moment of the loop. */
export interface StoryFrame {
  /** 0 = purchase day, 1 = six months, 2 = one year. */
  visit: 0 | 1 | 2;
  x: number;
  walking: boolean;
  /** Leg swing in degrees; 0 when standing. */
  swing: number;
  /** Upward bob in stage units while walking. */
  lift: number;
  /** Calendar badge vertical scale: dips to 0 and back when the date changes. */
  calScale: number;
  /** Speech bubble visibility, 0..1. */
  bubble: number;
  /** Each timeline chip's visibility, 0..1. */
  chips: [number, number, number];
  /** Whole-stage opacity: fades out just before the loop restarts. */
  stage: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Smoothstep: eases in and out without overshoot. */
const ease = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

/** The finished picture: last visit, bubble up, every chip lit, nothing moving. */
export const STILL_FRAME: StoryFrame = {
  visit: 2,
  x: STORY_STAND_X,
  walking: false,
  swing: 0,
  lift: 0,
  calScale: 1,
  bubble: 1,
  chips: [1, 1, 1],
  stage: 1,
};

/** The frame at `t` seconds; times outside one loop wrap around. */
export function storyFrame(t: number): StoryFrame {
  const time = ((t % STORY_LOOP_S) + STORY_LOOP_S) % STORY_LOOP_S;
  const visit = Math.min(2, Math.floor(time / STORY_VISIT_S)) as 0 | 1 | 2;
  const local = time - visit * STORY_VISIT_S;
  const last = visit === 2;

  let x = STORY_STAND_X;
  let walking = false;
  if (local < WALK_IN_S) {
    x = OFFSTAGE_LEFT + (STORY_STAND_X - OFFSTAGE_LEFT) * ease(local / WALK_IN_S);
    walking = true;
  } else if (!last && local > WALK_OUT_AT) {
    // The last visit stays put so the loop ends on the full story.
    x = STORY_STAND_X + (OFFSTAGE_RIGHT - STORY_STAND_X) * ease((local - WALK_OUT_AT) / WALK_OUT_S);
    walking = true;
  }

  const phase = time * 12;
  const bubbleOut = last ? 0 : ease((local - BUBBLE_OUT_AT) / 0.25);
  const stage = 1 - ease((time - FADE_AT) / (STORY_LOOP_S - FADE_AT));
  const chip = (i: number) => ease((time - (i * STORY_VISIT_S + CHIP_AT)) / 0.4) * stage;

  return {
    visit,
    x,
    walking,
    swing: walking ? Math.sin(phase) * 22 : 0,
    lift: walking ? Math.abs(Math.sin(phase)) * 4 : 0,
    calScale: local < CAL_FLIP_S ? Math.abs(Math.cos((local / CAL_FLIP_S) * Math.PI)) : 1,
    bubble: ease((local - BUBBLE_IN_AT) / 0.35) * (1 - bubbleOut),
    chips: [chip(0), chip(1), chip(2)],
    stage,
  };
}
