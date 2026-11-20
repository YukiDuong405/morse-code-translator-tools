// International Morse Code mapping for the 26 letters and 10 digits.
// We use a space as the separator between encoded characters and a single
// slash (with surrounding spaces) to separate words. This is the most
// common human-readable representation. The library deliberately does not
// attempt to handle prosigns, punctuation, or non-Latin scripts, because
// there is no single agreed-upon standard for those and mixing them in
// would make the output ambiguous.

export const MORSE_TABLE = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  0: '-----',
  1: '.----',
  2: '..---',
  3: '...--',
  4: '....-',
  5: '.....',
  6: '-....',
  7: '--...',
  8: '---..',
  9: '----.',
};

// Build the reverse table once at module load. Building it here rather
// than inverting on every decode call keeps decode O(n) in the length of
// the input.
export const REVERSE_TABLE = Object.create(null);
for (const [char, code] of Object.entries(MORSE_TABLE)) {
  REVERSE_TABLE[code] = char;
}

const WORD_SEPARATOR = '/';

/**
 * Encode a plain-text string into International Morse Code.
 *
 * Letters are uppercased, so the function is case-insensitive. Words are
 * separated by a single space in the input and by ` / ` in the output.
 * Any character that is not a letter, digit, or space is dropped. This is
 * a deliberate choice: throwing on unknown input would make the function
 * awkward to use with punctuation-laden text, and silently dropping keeps
 * the output valid Morse.
 *
 * @param {string} text - The text to encode.
 * @returns {string} The Morse representation, with spaces between
 *   characters and ` / ` between words.
 */
export function encode(text) {
  if (typeof text !== 'string') {
    throw new TypeError('encode expects a string');
  }
  const words = text.toUpperCase().split(/\s+/).filter(Boolean);
  const encodedWords = words.map((word) => {
    const letters = [];
    for (const ch of word) {
      const code = MORSE_TABLE[ch];
      if (code) {
        letters.push(code);
      }
      // Characters without a Morse mapping are skipped.
    }
    return letters.join(' ');
  });
  // Join words with ` / ` so that the slash is visually distinct from the
  // dot-dash characters. Empty words are filtered out above, so a string
  // of only whitespace encodes to an empty string.
  return encodedWords.filter(Boolean).join(' / ');
}

/**
 * Decode an International Morse Code string back into plain text.
 *
 * The decoder accepts the format produced by `encode`: dot-dash sequences
 * separated by spaces, with ` / ` between words. Extra whitespace is
 * tolerated. Unknown dot-dash sequences are replaced with `?` so that a
 * single bad token does not destroy the rest of the message. A token that
 * contains characters other than `.` or `-` is also treated as unknown.
 *
 * @param {string} morse - The Morse string to decode.
 * @returns {string} The decoded text, uppercased.
 */
export function decode(morse) {
  if (typeof morse !== 'string') {
    throw new TypeError('decode expects a string');
  }
  const tokens = morse.trim().split(/\s+/).filter(Boolean);
  const words = [];
  let current = [];
  for (const token of tokens) {
    if (token === WORD_SEPARATOR) {
      if (current.length > 0) {
        words.push(current.join(''));
        current = [];
      }
      continue;
    }
    const ch = REVERSE_TABLE[token];
    current.push(ch !== undefined ? ch : '?');
  }
  if (current.length > 0) {
    words.push(current.join(''));
  }
  return words.join(' ');
}
