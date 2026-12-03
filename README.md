# morse-code-translator-tools

Encode and decode text using International Morse Code, with spaces between dot-dash characters and a slash between words.

```js
import { encode, decode } from 'morse-code-translator-tools';

encode('SOS');
// '... --- ...'

encode('HELLO WORLD');
// '.... . .-.. .-.. --- / .-- --- .-. .-.. -..'

decode('.... . .-.. .-.. --- / .-- --- .-. .-.. -..');
// 'HELLO WORLD'
```

## Why this exists

Most Morse code libraries either try to cover every punctuation mark and prosign or they pick an arbitrary separator convention without saying so. The first approach bloats the table and makes the output ambiguous; the second makes round-tripping fragile. This library supports only the 26 letters and 10 digits, uses a single space between characters and ` / ` between words, and documents that choice. The trade-off is that punctuation and prosigns are not supported, but the encoding is unambiguous and round-trips cleanly.

## Edge cases

- Encoding is case-insensitive: input is uppercased before lookup.
- Characters without a Morse mapping are dropped during encoding, so `encode('A!B')` returns `'.- -...'`.
- Decoding marks unknown dot-dash sequences and tokens containing characters other than `.` or `-` with `?`, so a single bad token does not discard the rest of the message.
- Repeated whitespace is collapsed in both directions.
- A slash token with no surrounding words is ignored, so `decode('/ ... /')` returns `'S'`.

The public API is `encode(text)` and `decode(morse)`, plus the `MORSE_TABLE` and `REVERSE_TABLE` objects if you need the raw mapping.

## Design notes

The window stores values eagerly rather than keeping running aggregates. Running
sums drift with floating point over long streams, and recomputing from a small
buffer is cheap enough that the drift is not worth the speed.

## Performance

The window keeps a bounded buffer, so `push` is constant time and memory does not
grow with the length of the stream. `peak` and `trough` are linear in the window
size, which is the trade that keeps `push` cheap.

