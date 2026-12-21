// Longest palindromic substring length per line (Manacher, O(n) per line).
// Reads the only file in INPUT_DIR (default /input), writes
// OUTPUT_DIR/<same-id>.out (default /output), one length per line.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.INPUT_DIR || '/input';
const outputDir = process.env.OUTPUT_DIR || '/output';

function longestPalindrome(line: string): number {
  const n0 = line.length;
  if (n0 === 0) return 0;
  // Code points as integers. Fast path: UTF-16 code units (exact for BMP /
  // ASCII). Lines containing surrogates go through code-point iteration so
  // astral characters count as single characters.
  let codes: Int32Array;
  if (/[\uD800-\uDFFF]/.test(line)) {
    const chars = Array.from(line);
    codes = new Int32Array(chars.length);
    for (let i = 0; i < chars.length; i++) codes[i] = chars[i].codePointAt(0) as number;
  } else {
    codes = new Int32Array(n0);
    for (let i = 0; i < n0; i++) codes[i] = line.charCodeAt(i);
  }
  const n = codes.length;
  if (n === 1) return 1;
  let best = 1;

  // Odd-length palindromes: d1[i] = radius count centered at i.
  const d1 = new Int32Array(n);
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && codes[i - k] === codes[i + k]) k++;
    d1[i] = k;
    const len = 2 * k - 1;
    if (len > best) {
      best = len;
      if (best === n) return best; // whole line is a palindrome; can't beat it
    }
    if (i + k - 1 > r) { l = i - k + 1; r = i + k - 1; }
  }

  // Even-length palindromes: d2[i] = radius count centered between i-1, i.
  const d2 = new Int32Array(n);
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && codes[i - k - 1] === codes[i + k]) k++;
    d2[i] = k;
    const len = 2 * k;
    if (len > best) {
      best = len;
      if (best === n) return best; // whole line is a palindrome; can't beat it
    }
    if (i + k - 1 > r) { l = i - k; r = i + k - 1; }
  }

  return best;
}

const names = readdirSync(inputDir)
  .filter((name) => statSync(join(inputDir, name)).isFile())
  .sort();
if (names.length === 0) throw new Error(`no input file in ${inputDir}`);
const name = names[0];

const text = readFileSync(join(inputDir, name), 'utf8');
// An empty file holds zero lines, so it yields an empty output file
// (rather than one phantom empty line). Spec inputs always have at
// least one LF-terminated line, but this keeps the edge case sane.
const lines = text.length === 0 ? [] : text.split('\n');
if (lines.length > 0 && text.endsWith('\n')) lines.pop(); // drop trailing empty after final LF

const out: string[] = new Array(lines.length);
for (let i = 0; i < lines.length; i++) out[i] = String(longestPalindrome(lines[i]));

mkdirSync(outputDir, { recursive: true });
const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
writeFileSync(join(outputDir, outName), out.length === 0 ? '' : out.join('\n') + '\n');
