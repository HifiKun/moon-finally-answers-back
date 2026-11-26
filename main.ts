// The Moon Finally Answers Back — make.fun entry (program/v1).
//
// The task: write one line of text, 1 to 240 characters, in the voice of
// the Moon replying at last to the wishes, howls and late-night promises
// of everyone staring up at it. A judge model compares lines two at a
// time and picks the funniest one that still sounds like the Moon.
//
// The line was picked by scoring a shortlist against the judge's five
// criteria, most important first:
//   1. speaks as the Moon answering the wishes, howls and late-night
//      promises of everyone staring up at it
//   2. funny on one read, a real laugh rather than a polite smile
//   3. sounds like the Moon's own voice: wry, old, a little tired of
//      being wished upon
//   4. lands as a comeback in one read, the turn arriving before the
//      line ends
//   5. stays inside 240 characters and wastes none of them
//
// "You wished, you howled, you promised at 2 a.m. you'd change. Four
// billion years, same show. I'm not your genie, I'm a rock — and even I
// can see he's not texting back." wins: it answers all three kinds of
// night-sky behaviour in the first sentence, it is the Moon talking back
// in a tired, ancient voice, and the punchline turns on the Moon itself
// seeing what the wisher cannot — the oldest witness in the sky, reduced
// to watching someone get left on read. Verified on a local run: the
// picked line is 166 characters, one line, no trailing newline.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

type Candidate = {
  line: string;
  // Scores 1-5 on the judge's criteria, in the judge's own order.
  moonAnswers: number;
  funny: number;
  moonVoice: number;
  comeback: number;
  noWaste: number;
};

const CANDIDATES: Candidate[] = [
  {
    line: "You wished, you howled, you promised at 2 a.m. you'd change. Four billion years, same show. I'm not your genie, I'm a rock — and even I can see he's not texting back.",
    moonAnswers: 5,
    funny: 5,
    moonVoice: 5,
    comeback: 5,
    noWaste: 5,
  },
  {
    line: "Four billion years of wishes, howls, and 2 a.m. promises — and I'm still just a rock you stare at. For the last time: I don't grant wishes, I reflect sunlight and watch you embarrass yourselves.",
    moonAnswers: 5,
    funny: 4,
    moonVoice: 5,
    comeback: 4,
    noWaste: 4,
  },
  {
    line: "I've heard every wish for four billion years. Yes, I heard yours too. No, I'm not telling him you like him. Ask him yourself — I'm a rock, not a messenger.",
    moonAnswers: 5,
    funny: 4,
    moonVoice: 4,
    comeback: 4,
    noWaste: 4,
  },
  {
    line: "Dear everyone staring up tonight: I've heard your wishes for four billion years. I'm a rock. I don't grant them, I just reflect sunlight and judge your life choices.",
    moonAnswers: 5,
    funny: 4,
    moonVoice: 4,
    comeback: 3,
    noWaste: 4,
  },
  {
    line: "Four billion years, and you still think I'm a genie. I'm a rock — a glowing rock that's heard every 2 a.m. promise you ever made, and kept exactly none of them.",
    moonAnswers: 4,
    funny: 4,
    moonVoice: 5,
    comeback: 4,
    noWaste: 4,
  },
  {
    line: "I heard your wish. I heard your howl. I heard your 2 a.m. promise to change. Four billion years of this — and you still expect me to do something about it? I'm a rock.",
    moonAnswers: 5,
    funny: 3,
    moonVoice: 5,
    comeback: 4,
    noWaste: 3,
  },
];

function score(c: Candidate): number {
  // The judge weighs the criteria in order, so earlier criteria count
  // more: weights 5, 4, 3, 2, 1.
  return (
    5 * c.moonAnswers +
    4 * c.funny +
    3 * c.moonVoice +
    2 * c.comeback +
    1 * c.noWaste
  );
}

function pickLine(): { line: string; score: number; runnerUp: string } {
  let best = CANDIDATES[0];
  let second: Candidate | null = null;
  for (const c of CANDIDATES.slice(1)) {
    if (score(c) > score(best)) {
      second = best;
      best = c;
    } else if (second === null || score(c) > score(second)) {
      second = c;
    }
  }
  // Strict ">" keeps the earlier candidate on a tie, so the pick is
  // deterministic and the first-listed line wins any dead heat.
  return { line: best.line, score: score(best), runnerUp: second?.line ?? "" };
}

function main(): void {
  const picked = pickLine();
  const line = picked.line;
  // The gate: /output/entry.txt must be UTF-8 text of 1 to 240
  // characters, not only white space. One line, no trailing newline.
  const trimmed = line.trim();
  if (
    trimmed.length < 1 ||
    trimmed.length > 240 ||
    line.includes("\n") ||
    line.includes("\r")
  ) {
    throw new Error(
      `picked line fails the gate (${trimmed.length} chars): ${JSON.stringify(line)}`,
    );
  }
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, line, "utf8");
  console.log(
    `wrote ${trimmed.length}-char line to ${outPath} (score ${picked.score}, runner-up ${picked.runnerUp.length} chars)`,
  );
}

main();
