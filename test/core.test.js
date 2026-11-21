import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encode, decode, MORSE_TABLE, REVERSE_TABLE } from '../src/index.js';

test('encode converts a simple word', () => {
  assert.equal(encode('SOS'), '... --- ...');
});

test('encode is case-insensitive', () => {
  assert.equal(encode('sos'), '... --- ...');
});

test('encode handles digits', () => {
  assert.equal(encode('123'), '.---- ..--- ...--');
});

test('encode separates words with a slash', () => {
  assert.equal(encode('HELLO WORLD'), '.... . .-.. .-.. --- / .-- --- .-. .-.. -..');
});

test('encode collapses repeated whitespace', () => {
  assert.equal(encode('A   B'), '.- / -...');
});

test('encode drops characters without a Morse mapping', () => {
  assert.equal(encode('A!B'), '.- -...');
});

test('encode of an empty string is an empty string', () => {
  assert.equal(encode(''), '');
});

test('encode of only whitespace is an empty string', () => {
  assert.equal(encode('   \t  '), '');
});

test('encode throws on non-string input', () => {
  assert.throws(() => encode(123), TypeError);
});

test('decode converts a simple sequence', () => {
  assert.equal(decode('... --- ...'), 'SOS');
});

test('decode handles digits', () => {
  assert.equal(decode('.---- ..--- ...--'), '123');
});

test('decode separates words on a slash token', () => {
  assert.equal(decode('.... . .-.. .-.. --- / .-- --- .-. .-.. -..'), 'HELLO WORLD');
});

test('decode tolerates extra whitespace', () => {
  assert.equal(decode('  ...   ---   ...  '), 'SOS');
});

test('decode marks unknown sequences with a question mark', () => {
  assert.equal(decode('... ..-.. ---'), 'S?O');
});

test('decode marks tokens with invalid characters with a question mark', () => {
  assert.equal(decode('... .x- ...'), 'S?S');
});

test('decode of a slash with no surrounding words is ignored', () => {
  assert.equal(decode('/ ... /'), 'S');
});

test('decode of an empty string is an empty string', () => {
  assert.equal(decode(''), '');
});

test('decode throws on non-string input', () => {
  assert.throws(() => decode(null), TypeError);
});

test('round-trip encode then decode preserves letters and digits', () => {
  const original = 'HELLO WORLD 123';
  assert.equal(decode(encode(original)), original);
});

test('MORSE_TABLE and REVERSE_TABLE are consistent', () => {
  for (const [char, code] of Object.entries(MORSE_TABLE)) {
    assert.equal(REVERSE_TABLE[code], char);
  }
});
