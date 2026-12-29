import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

const wasmBytes = readFileSync(new URL('./ledgerproof_auditor.wasm', import.meta.url));
const mod = await WebAssembly.compile(wasmBytes);
const imports = WebAssembly.Module.imports(mod);
assert.equal(imports.length, 0, `expected zero host imports, found ${imports.length}`);

const inst = await WebAssembly.instantiate(mod, {});
const ex = inst.exports;
const enc = new TextEncoder();
const dec = new TextDecoder();

function audit(text) {
  const bytes = enc.encode(text);
  const pIn = ex.blood_alloc(Math.max(1, bytes.length), 16);
  const cap = 131072;
  const pOut = ex.blood_alloc(cap, 16);
  new Uint8Array(ex.memory.buffer, pIn, bytes.length).set(bytes);
  const n = ex.ledgerproof_wasm_audit(pIn, bytes.length, pOut, cap);
  const json = dec.decode(new Uint8Array(ex.memory.buffer, pOut, n));
  ex.blood_free(pIn, Math.max(1, bytes.length));
  ex.blood_free(pOut, cap);
  return JSON.parse(json);
}

// 1. Clean 10-K iXBRL
const clean10k = `<html xmlns:ix="http://www.xbrl.org/2013/inlineXBRL"><body>
<ix:nonNumeric name="dei:EntityRegistrantName">APEX SEMICONDUCTOR CORP</ix:nonNumeric>
<ix:nonNumeric name="dei:DocumentType">10-K</ix:nonNumeric>
<ix:nonFraction name="us-gaap:CashAndCashEquivalentsAtCarryingValue" scale="6">420.50</ix:nonFraction>
<ix:nonFraction name="us-gaap:AssetsCurrent" scale="6">950.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:AssetsNoncurrent" scale="6">1,550.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:Assets" scale="6">2,500.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:Liabilities" scale="6">1,000.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:StockholdersEquity" scale="6">1,500.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:Revenues" scale="6">1,800.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:CostOfRevenue" scale="6">720.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:GrossProfit" scale="6">1,080.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:NetIncomeLoss" scale="6">360.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:BeginningCash" scale="6">280.50</ix:nonFraction>
<ix:nonFraction name="us-gaap:NetCashProvidedByUsedInOperatingActivities" scale="6">410.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:NetCashProvidedByUsedInInvestingActivities" scale="6" sign="-">195.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:NetCashProvidedByUsedInFinancingActivities" scale="6" sign="-">75.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:NetChangeInCash" scale="6">140.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:EndingCash" scale="6">420.50</ix:nonFraction>
</body></html>`;
const r1 = audit(clean10k);
assert.equal(r1.ok, true);
assert.equal(r1.format, 'iXBRL');
assert.equal(r1.summary.bs_balanced, true);
assert.equal(r1.summary.cf_balanced, true);

// 2. Defective Pre-IPO S-1 catches Balance Sheet drift, DQC-0015 sign flip, anti-dilutive EPS, and Cash Flow break
const badS1 = `<html xmlns:ix="http://www.xbrl.org/2013/inlineXBRL"><body>
<ix:nonNumeric name="dei:EntityRegistrantName">MERIDIAN CLOUD HOLDINGS INC</ix:nonNumeric>
<ix:nonNumeric name="dei:DocumentType">S-1</ix:nonNumeric>
<ix:nonFraction name="us-gaap:CashAndCashEquivalentsAtCarryingValue" scale="6">84.20</ix:nonFraction>
<ix:nonFraction name="us-gaap:Assets" scale="6">351.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:Liabilities" scale="6">150.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:StockholdersEquity" scale="6">200.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:Revenues" scale="6">240.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:CostOfRevenue" scale="6" sign="-">60.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:GrossProfit" scale="6">180.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:NetIncomeLoss" scale="6">25.00</ix:nonFraction>
<ix:nonFraction name="us-gaap:EarningsPerShareBasic">0.50</ix:nonFraction>
<ix:nonFraction name="us-gaap:EarningsPerShareDiluted">0.52</ix:nonFraction>
<ix:nonFraction name="us-gaap:EndingCash" scale="6">82.00</ix:nonFraction>
</body></html>`;
const r2 = audit(badS1);
assert.equal(r2.ok, false);
assert.ok(r2.findings.some((f) => f.rule_id === 'EFM-BS-001'));
assert.ok(r2.findings.some((f) => f.rule_id === 'DQC-0015-05'));
assert.ok(r2.findings.some((f) => f.rule_id === 'DQC-0041-01'));
assert.ok(r2.findings.some((f) => f.rule_id === 'EFM-XST-001'));

// 3. $0.01 Balance Sheet Drift JSON
const driftJson = JSON.stringify({
  entity: 'DELTA BIO INC',
  form: '10-Q',
  period: 'Q3-2025',
  facts: [
    { tag: 'us-gaap:Assets', value: '1000000.01' },
    { tag: 'us-gaap:Liabilities', value: '400000.00' },
    { tag: 'us-gaap:StockholdersEquity', value: '600000.00' },
    { tag: 'us-gaap:Revenues', value: '250000.00' },
    { tag: 'us-gaap:NetIncomeLoss', value: '40000.00' },
  ],
});
const r3 = audit(driftJson);
assert.equal(r3.ok, false);
assert.ok(r3.findings.some((f) => f.rule_id === 'EFM-BS-001' && f.delta === '$0.01'));

const gz = gzipSync(wasmBytes, { level: 9 }).length;
console.log(`PASS ledgerproof_auditor.wasm v0.3 | imports=0 | raw=${(wasmBytes.length/1024).toFixed(1)}KB | gzip=${(gz/1024).toFixed(1)}KB | 10K+S1+JSON=ALL_OK`);
