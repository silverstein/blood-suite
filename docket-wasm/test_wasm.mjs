import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

const wasmBytes = readFileSync(new URL('./docket_validator.wasm', import.meta.url));
const mod = await WebAssembly.compile(wasmBytes);
const imports = WebAssembly.Module.imports(mod);
assert.equal(imports.length, 0, `expected zero host imports, found ${imports.length}`);

const inst = await WebAssembly.instantiate(mod, {});
const ex = inst.exports;
const enc = new TextEncoder();
const dec = new TextDecoder();

function validate(datStr, optStr) {
  const dat = enc.encode(datStr);
  const opt = enc.encode(optStr);
  const pDat = ex.blood_alloc(Math.max(1, dat.length), 16);
  const pOpt = ex.blood_alloc(Math.max(1, opt.length), 16);
  const outCap = 65536;
  const pOut = ex.blood_alloc(outCap, 16);
  new Uint8Array(ex.memory.buffer, pDat, dat.length).set(dat);
  new Uint8Array(ex.memory.buffer, pOpt, opt.length).set(opt);
  const n = ex.docket_wasm_validate(pDat, dat.length, pOpt, opt.length, pOut, outCap);
  const json = dec.decode(new Uint8Array(ex.memory.buffer, pOut, n));
  ex.blood_free(pDat, Math.max(1, dat.length));
  ex.blood_free(pOpt, Math.max(1, opt.length));
  ex.blood_free(pOut, outCap);
  return JSON.parse(json);
}

function auditPii(textStr) {
  const txt = enc.encode(textStr);
  const pTxt = ex.blood_alloc(Math.max(1, txt.length), 16);
  const outCap = 131072;
  const pOut = ex.blood_alloc(outCap, 16);
  new Uint8Array(ex.memory.buffer, pTxt, txt.length).set(txt);
  const n = ex.docket_wasm_audit_pii(pTxt, txt.length, pOut, outCap);
  const json = dec.decode(new Uint8Array(ex.memory.buffer, pOut, n));
  ex.blood_free(pTxt, Math.max(1, txt.length));
  ex.blood_free(pOut, outCap);
  return JSON.parse(json);
}

// 1. Clean production passes
const cleanDat = "þBEGBATESþ\x14þENDBATESþ\x14þFILENAMEþ\nþDOCKET000001þ\x14þDOCKET000002þ\x14þnda.pdfþ\nþDOCKET000003þ\x14þDOCKET000003þ\x14þmemo.docxþ";
const cleanOpt = "DOCKET000001,VOL001,IMG\\001.tif,Y,,,2\nDOCKET000002,VOL001,IMG\\002.tif,,,,\nDOCKET000003,VOL001,IMG\\003.tif,Y,,,1";
const rClean = validate(cleanDat, cleanOpt);
assert.equal(rClean.ok, true);
assert.equal(rClean.dat_docs, 2);

// 2. Broken opposing-counsel production catches Bates gap + orphan page
const badDat = "þBEGBATESþ\x14þENDBATESþ\nþABC000001þ\x14þABC000002þ\nþABC000005þ\x14þABC000005þ";
const badOpt = "ABC000001,VOL1,IMG\\1.tif,Y,,,2\nABC000002,VOL1,IMG\\2.tif,,,,\nABC000099,VOL1,IMG\\99.tif,Y,,,1";
const rBad = validate(badDat, badOpt);
assert.equal(rBad.ok, false);
assert.ok(rBad.errors.some((e) => e.includes('Bates gap')));

// 3. Pre-production PII audit + redaction gate
const piiSample = "Witness SSN: 123-45-6789\nCard: 4111-1111-1111-1111\nWire ABA Routing: 021000021\nEmployer EIN: 84-1234567\nSafe Bates: MAT000001";
const rPii = auditPii(piiSample);
assert.equal(rPii.clean, false);
assert.equal(rPii.total_findings, 4);
assert.equal(rPii.ssn_count, 1);
assert.equal(rPii.cc_count, 1);
assert.equal(rPii.aba_count, 1);
assert.equal(rPii.ein_count, 1);
assert.ok(!rPii.redacted_text.includes('123-45-6789'));
assert.ok(rPii.redacted_text.includes('[REDACTED-SSN]'));

const gz = gzipSync(wasmBytes, { level: 9 }).length;
console.log(`PASS docket_validator.wasm v0.4 | imports=0 | raw=${(wasmBytes.length/1024).toFixed(1)}KB | gzip=${(gz/1024).toFixed(1)}KB | clean=OK | bad_errors=${rBad.error_count} | pii_caught=${rPii.total_findings}`);
