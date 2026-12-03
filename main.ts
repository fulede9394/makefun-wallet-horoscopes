/**
 * Wallet Horoscopes for Next Week — entry writer.
 *
 * Writes the week's horoscope for a crypto wallet to /output/entry.txt.
 * Node 22, standard library only; no network, no dependencies.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

interface HoroscopeSpec {
  /** The single horoscope line, at most 20 words and 140 characters. */
  text: string;
  /** Maximum words allowed by the bounty gate. */
  maxWords: number;
  /** Maximum characters allowed by the bounty gate. */
  maxChars: number;
  /** Name of the file written under the output directory. */
  fileName: string;
}

const HOROSCOPE: HoroscopeSpec = {
  text: "Mercury retrogrades into your gas fees next week; the moon stays a screenshot, and 'wen Lambo' gets its answer: no.",
  maxWords: 20,
  maxChars: 140,
  fileName: 'entry.txt',
};

/** Count words the way a reader would: split on runs of whitespace. */
function countWords(line: string): number {
  const trimmed = line.trim();
  if (trimmed === '') return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Resolve the output directory: MAKEFUN_OUTPUT_DIR when set, otherwise
 * the grader's /output, falling back to ./out for local runs.
 */
function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.trim() !== '') return fromEnv;
  if (fs.existsSync('/output')) return '/output';
  return path.join(process.cwd(), 'out');
}

/** Check the entry against every gate the bounty publishes. */
function validate(spec: HoroscopeSpec): void {
  const text = spec.text;
  if (text.trim() === '') {
    throw new Error('entry must not be only white space');
  }
  if (text.includes('\n') || text.includes('\r')) {
    throw new Error('entry must be a single line');
  }
  // Guard against invisible control characters sneaking into the line.
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(text)) {
    throw new Error('entry must not contain control characters');
  }
  const words = countWords(text);
  if (words > spec.maxWords) {
    throw new Error(`entry has ${words} words, over the ${spec.maxWords}-word limit`);
  }
  if (text.length > spec.maxChars) {
    throw new Error(`entry has ${text.length} characters, over the ${spec.maxChars}-character limit`);
  }
  if (text.length < 1) {
    throw new Error('entry must not be empty');
  }
}

/** Write the validated entry, creating the output directory as needed. */
function writeEntry(spec: HoroscopeSpec): string {
  validate(spec);
  const dir = resolveOutputDir();
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, spec.fileName);
  fs.writeFileSync(target, spec.text + '\n', 'utf8');
  return target;
}

function main(): void {
  const target = writeEntry(HOROSCOPE);
  console.log(`wrote ${target} (${countWords(HOROSCOPE.text)} words, ${HOROSCOPE.text.length} chars)`);
}

main();
