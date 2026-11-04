// Run: npm run test:rules
// Covers the home hero's story card: which visit shows when, the walk in and
// out, the speech bubble, the timeline chips, and the loop seam.
import assert from "node:assert/strict";

import { storyFrame, STILL_FRAME, STORY_LOOP_S, STORY_STAND_X, STORY_VISIT_S } from "./heroStory.ts";

let pass = 0;
const check = (name: string, fn: () => void) => {
  try {
    fn();
    console.log(`  PASS ${name}`);
    pass++;
  } catch (e) {
    console.log(`  FAIL ${name}\n       ${(e as Error).message.split("\n")[0]}`);
    process.exitCode = 1;
  }
};

const mid = (visit: number) => visit * STORY_VISIT_S + 2.6;

check("visits run in order: purchase day, six months, one year", () =>
  assert.deepEqual([mid(0), mid(1), mid(2)].map((t) => storyFrame(t).visit), [0, 1, 2]));

check("the buyer starts off stage and walking", () => {
  const f = storyFrame(0);
  assert.ok(f.x < 0);
  assert.equal(f.walking, true);
});

check("mid-visit the buyer stands still at the mark", () => {
  const f = storyFrame(mid(1));
  assert.equal(f.x, STORY_STAND_X);
  assert.equal(f.walking, false);
  assert.equal(f.swing, 0);
  assert.equal(f.lift, 0);
});

check("the bubble is fully up mid-visit and gone while walking in", () => {
  assert.equal(storyFrame(mid(0)).bubble, 1);
  assert.equal(storyFrame(0.5).bubble, 0);
});

check("the first two visits end with the buyer walking off to the right", () => {
  const f = storyFrame(STORY_VISIT_S - 0.05);
  assert.equal(f.walking, true);
  assert.ok(f.x > STORY_STAND_X + 300);
  assert.equal(f.bubble, 0);
});

check("the last visit stays on the mark with the bubble up", () => {
  const f = storyFrame(STORY_LOOP_S - 0.7);
  assert.equal(f.visit, 2);
  assert.equal(f.x, STORY_STAND_X);
  assert.equal(f.bubble, 1);
});

check("chips light one per visit", () => {
  assert.deepEqual(storyFrame(mid(0)).chips.map(Math.round), [1, 0, 0]);
  assert.deepEqual(storyFrame(mid(1)).chips.map(Math.round), [1, 1, 0]);
  assert.deepEqual(storyFrame(mid(2)).chips.map(Math.round), [1, 1, 1]);
});

check("the stage fades out right before the loop restarts", () => {
  assert.equal(storyFrame(mid(2)).stage, 1);
  assert.ok(storyFrame(STORY_LOOP_S - 0.01).stage < 0.01);
});

check("time wraps around the loop, including negatives", () => {
  assert.deepEqual(storyFrame(STORY_LOOP_S + mid(1)), storyFrame(mid(1)));
  assert.deepEqual(storyFrame(-STORY_LOOP_S + mid(1)), storyFrame(mid(1)));
});

check("the calendar dips when the date changes and is upright otherwise", () => {
  assert.ok(storyFrame(STORY_VISIT_S + 0.17).calScale < 0.1);
  assert.equal(storyFrame(mid(1)).calScale, 1);
});

check("the still frame shows the whole story without motion", () => {
  assert.equal(STILL_FRAME.visit, 2);
  assert.equal(STILL_FRAME.walking, false);
  assert.equal(STILL_FRAME.bubble, 1);
  assert.deepEqual(STILL_FRAME.chips, [1, 1, 1]);
});

console.log(`\n${pass} passed`);
