import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

const wasmBytes = readFileSync(new URL('./claimcheck_scrubber.wasm', import.meta.url));
const mod = await WebAssembly.compile(wasmBytes);
const imports = WebAssembly.Module.imports(mod);
assert.equal(imports.length, 0, `expected zero host imports, found ${imports.length}`);

const inst = await WebAssembly.instantiate(mod, {});
const ex = inst.exports;
const enc = new TextEncoder();
const dec = new TextDecoder();

function callWasm(fnName, inputStr) {
  const bytes = enc.encode(inputStr);
  const pIn = ex.blood_alloc(Math.max(1, bytes.length), 16);
  const cap = 262144;
  const pOut = ex.blood_alloc(cap, 16);
  new Uint8Array(ex.memory.buffer, pIn, bytes.length).set(bytes);
  const n = ex[fnName](pIn, bytes.length, pOut, cap);
  const json = dec.decode(new Uint8Array(ex.memory.buffer, pOut, n));
  ex.blood_free(pIn, Math.max(1, bytes.length));
  ex.blood_free(pOut, cap);
  return JSON.parse(json);
}

// 1. 837P scrub + simulation
const mixed837 = [
  "ISA*00*          *00*          *ZZ*CLINIC01       *ZZ*PAYER01        *261227*1030*^*00501*000000042*0*P*:~",
  "GS*HC*CLINIC01*PAYER01*20261227*1030*42*X*005010X222A1~",
  "ST*837*0001*005010X222A1~",
  "BHT*0019*00*BATCH42*20261227*1030*CH~",
  "NM1*85*2*ACME PRIMARY CARE*****XX*1234567893~",
  "CLM*CLM-CLEAN-01*250.00***11:B:1*Y*A*Y*I~",
  "HI*ABK:I10*ABF:E119~",
  "SV1*HC:99214*175.00*UN*1***1~",
  "SV1*HC:93000*75.00*UN*1***1:2~",
  "NM1*85*2*BAD BILLING LAB*****XX*1234567890~",
  "CLM*CLM-BAD-02*300.00***11:B:1*Y*A*Y*I~",
  "HI*ABK:I10~",
  "SV1*HC:93000*150.00*UN*1***1~",
  "SV1*HC:93010*100.00*UN*1***1~",
  "SE*13*0001~",
  "GE*1*42~",
  "IEA*1*000000042~",
].join("\n");

const scrub = callWasm('claimcheck_wasm_scrub', mixed837);
assert.equal(scrub.ok, false);
assert.equal(scrub.transaction_type, '837P');
assert.equal(scrub.error_count, 3);

// 2. 837I institutional UB-04 check
const raw837i = [
  "ISA*00*          *00*          *ZZ*HOSPITAL01     *ZZ*PAYER01        *261227*1100*^*00501*000000101*0*P*:~",
  "GS*HC*HOSPITAL01*PAYER01*20261227*1100*101*X*005010X223A2~",
  "ST*837*0001*005010X223A2~",
  "BHT*0019*00*INST101*20261227*1100*CH~",
  "NM1*85*2*METRO GENERAL HOSPITAL*****XX*1234567893~",
  "CLM*INST-CLM-01*1850.00***13:A:1*Y*A*Y*I~",
  "HI*ABK:K5730~",
  "SV2*0450*HC:45380*1200.00*UN*1~",
  "SV2*0450*HC:45378*600.00*UN*1~",
  "SV2*9999**50.00*UN*1~",
  "SE*9*0001~",
  "GE*1*101~",
  "IEA*1*000000101~",
].join("\n");
const r837i = callWasm('claimcheck_wasm_scrub', raw837i);
assert.equal(r837i.transaction_type, '837I');
assert.equal(r837i.ok, false);
assert.ok(r837i.findings.some((f) => f.rule_id === 'CMS-837I-REVCODE'));
assert.ok(r837i.findings.some((f) => f.rule_id === 'CMS-NCCI-PTP'));

// 3. 835 simulation + CARC/RARC translation
const sim = callWasm('claimcheck_wasm_simulate', mixed837);
assert.equal(sim.remit_835_balanced, true);
const check835 = callWasm('claimcheck_wasm_scrub', sim.x12_835);
assert.equal(check835.ok, true);
assert.equal(check835.denials.length, 3);
assert.equal(check835.denials[0].code, '45');

// 4. 271 eligibility decoder
const raw271 = [
  "ISA*00*          *00*          *ZZ*PAYER01        *ZZ*CLINIC01       *261227*0900*^*00501*000000271*0*P*:~",
  "GS*HB*PAYER01*CLINIC01*20261227*0900*271*X*005010X279A1~",
  "ST*271*0001*005010X279A1~",
  "BHT*0022*11*ELIG271*20261227*0900~",
  "NM1*PR*2*BLUE SHIELD PPO*****PI*00060~",
  "NM1*1P*2*ACME PRIMARY CARE*****XX*1234567893~",
  "NM1*IL*1*DOE*JANE****MI*XYZ987654321~",
  "DTP*291*D8*20261227~",
  "EB*1*IND*30**GOLD PPO PLAN*******Y~",
  "EB*B*IND*98**OFFICE VISIT*27*35.00*****Y~",
  "EB*C*IND*30**ANNUAL DEDUCTIBLE*23*1500.00*****Y~",
  "EB*A*IND*30**COINSURANCE*23**.20****Y~",
  "EB*G*IND*30**OUT OF POCKET MAX*23*6500.00*****Y~",
  "SE*12*0001~",
  "GE*1*271~",
  "IEA*1*000000271~",
].join("\n");
const r271 = callWasm('claimcheck_wasm_scrub', raw271);
assert.equal(r271.ok, true);
assert.equal(r271.transaction_type, '271');
assert.equal(r271.eligibility.benefits.length, 5);
assert.equal(r271.eligibility.benefits[1].amount, '$35.00');

const gz = gzipSync(wasmBytes, { level: 9 }).length;
console.log(`PASS claimcheck_scrubber.wasm v0.2 | imports=0 | raw=${(wasmBytes.length/1024).toFixed(1)}KB | gzip=${(gz/1024).toFixed(1)}KB | 837P+837I+835(CARC)+271=ALL_OK`);
