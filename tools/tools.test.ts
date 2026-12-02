import assert from "node:assert/strict";
import { test } from "node:test";
import { checkAgainstLog } from "./answers.ts";
import { parseSubmitResponse } from "./aoc-client.ts";
import { parseCalendarDays, parseDay, todaysPuzzle } from "./calendar.ts";
import { extractAnswerHints, extractExample, hasPartTwo, htmlToMarkdown, markdownHasPartTwo } from "./puzzle.ts";

const wrap = (p: string) => `<html><body><main><article><p>${p}</p></article></main></body></html>`;

test("parseSubmitResponse: alle varianter", () => {
  const cases: [string, string][] = [
    [`That's the right answer!  You are <span class="day-success">one gold star</span> closer.`, "correct"],
    [`That's not the right answer; your answer is too high.  If you're stuck...`, "too-high"],
    [`That's not the right answer; your answer is too low.`, "too-low"],
    [`That's not the right answer.  Please wait one minute before trying again.`, "wrong"],
    [`You gave an answer too recently; you have to wait after submitting an answer. You have 42s left to wait.`, "wait"],
    [`You don't seem to be solving the right level.  Did you already complete it?`, "already-solved"],
    [`Something else entirely`, "unknown"],
  ];
  for (const [text, status] of cases) assert.equal(parseSubmitResponse(wrap(text)).status, status, text);
});

test("parseDay", () => {
  assert.deepEqual(parseDay("2026-01"), { year: 2026, day: 1 });
  assert.deepEqual(parseDay("2015/7"), { year: 2015, day: 7 });
  assert.equal(parseDay("2026-26"), undefined);
  assert.equal(parseDay("nope"), undefined);
});

test("todaysPuzzle bruker UTC-5", () => {
  // 1. des 03:00 norsk tid = 30. nov 21:00 EST → ikke åpnet ennå
  assert.equal(todaysPuzzle(new Date("2026-12-01T02:00:00Z")), undefined);
  assert.deepEqual(todaysPuzzle(new Date("2026-12-01T05:00:00Z")), { year: 2026, day: 1 });
  assert.equal(todaysPuzzle(new Date("2026-06-01T12:00:00Z")), undefined);
});

test("parseCalendarDays", () => {
  const html = `<a href="/2026/day/2">2</a><a href="/2026/day/1">1</a><a href="/2025/day/9">x</a>`;
  assert.deepEqual(parseCalendarDays(html, 2026), [1, 2]);
});

const PUZZLE = `<main><article class="day-desc"><h2>--- Day 1: Test ---</h2>
<p>For example:</p><pre><code>1 &lt; 2
3
</code></pre><p>This produces <code><em>42</em></code>, and <a href="/2026/day/1/input">input</a> is <em>big</em>.</p>
<ul><li>one</li><li>two</li></ul></article></main>`;

test("puzzle: markdown, eksempel og svarhint", () => {
  const md = htmlToMarkdown(PUZZLE);
  assert.match(md, /^## Day 1: Test$/m);
  assert.match(md, /```\n1 < 2\n3\n```/);
  assert.match(md, /\[input\]\(\/2026\/day\/1\/input\)/);
  assert.match(md, /\*\*big\*\*/);
  assert.match(md, /^- one$/m);
  assert.equal(extractExample(PUZZLE), "1 < 2\n3\n");
  assert.deepEqual(extractAnswerHints(PUZZLE), ["42", undefined]);
});

test("checkAgainstLog", () => {
  const log = {
    wrong: [
      { answer: "10", feedback: "too-low" as const },
      { answer: "50", feedback: "too-high" as const },
    ],
  };
  assert.equal(checkAgainstLog(log, "30").ok, true);
  assert.equal(checkAgainstLog(log, "10").ok, false);
  assert.equal(checkAgainstLog(log, "5").ok, false);
  assert.equal(checkAgainstLog(log, "60").ok, false);
  assert.equal(checkAgainstLog({ correct: "7", wrong: [] }, "8").ok, false);
});

test("puzzle: del 2 gjenkjennes i html og markdown", () => {
  const two = PUZZLE + `<article class="day-desc"><h2 id="part2">--- Part Two ---</h2><p>Now <code><em>7</em></code>.</p></article>`;
  assert.equal(hasPartTwo(PUZZLE), false);
  assert.equal(hasPartTwo(two), true);
  assert.deepEqual(extractAnswerHints(two), ["42", "7"]);
  assert.equal(markdownHasPartTwo(htmlToMarkdown(PUZZLE)), false);
  assert.equal(markdownHasPartTwo(htmlToMarkdown(two)), true);
});
