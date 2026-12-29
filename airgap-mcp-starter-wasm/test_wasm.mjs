import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

const wasmBytes = readFileSync(new URL('./airgap_starter.wasm', import.meta.url));
const mod = await WebAssembly.compile(wasmBytes);
const imports = WebAssembly.Module.imports(mod);
assert.equal(imports.length, 0, `expected 0 host imports, found ${imports.length}`);

const inst = await WebAssembly.instantiate(mod, {});
const ex = inst.exports;
const enc = new TextEncoder();
const dec = new TextDecoder();

const sample = enc.encode(
  'SSN: 123-45-6789\nCard: 4111-1111-1111-1111\nWire ABA Routing: 021000021\nEIN: 84-1234567\nRef: INV-2026-0042'
);
const pIn = ex.blood_alloc(sample.length, 16);
const cap = 65536;
const pOut = ex.blood_alloc(cap, 16);
new Uint8Array(ex.memory.buffer, pIn, sample.length).set(sample);
const n = ex.airgap_wasm_redact(pIn, sample.length, pOut, cap);
const rep = JSON.parse(dec.decode(new Uint8Array(ex.memory.buffer, pOut, n)));
ex.blood_free(pIn, sample.length);
ex.blood_free(pOut, cap);

assert.equal(rep.clean, false);
assert.equal(rep.total_redactions, 4);
assert.ok(!rep.redacted_text.includes('123-45-6789'));
assert.ok(rep.redacted_text.includes('[REDACTED-SSN]'));
assert.ok(rep.redacted_text.includes('INV-2026-0042'));

const gz = gzipSync(wasmBytes, { level: 9 }).length;
console.log(`PASS airgap_starter.wasm | imports=0 | raw=${(wasmBytes.length / 1024).toFixed(1)}KB | gzip=${(gz / 1024).toFixed(1)}KB | redacted=${rep.total_redactions}`);
