import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import letters from "@/data/fa-AF/letters.json";
import words from "@/data/fa-AF/words.json";
import sentences from "@/data/fa-AF/sentences.json";
import recordings from "@/data/fa-AF/recordings.json";

it("has audible local recordings for every playable Dari target and sentence word", () => {
  const keys = new Set(recordings);
  expect(keys.size).toBe(recordings.length);
  for (const text of [
    ...letters.filter(c => /\p{Letter}/u.test(c)),
    ...words.map(w => w.text),
    ...sentences.map(s => s.text),
    ...sentences.flatMap(s => s.text.split(/\s+/).map(w => w.replace(/[،؟.!]/g, ""))),
  ]) expect(keys.has(text), text).toBe(true);

  recordings.forEach((text, index) => {
    const file = readFileSync("public/sounds/dari/" + index + ".wav");
    expect(file.toString("ascii", 0, 4)).toBe("RIFF");
    expect(file.readUInt32LE(40)).toBe(file.length - 44);
    let peak = 0;
    for (let i = 44; i < file.length; i += 2) peak = Math.max(peak, Math.abs(file.readInt16LE(i)));
    expect(peak, text).toBeGreaterThan(3000);
  });
});
