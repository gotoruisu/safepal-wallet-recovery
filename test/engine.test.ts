import test from "node:test";
import assert from "node:assert/strict";
import { deriveDigest, parseVault } from "../lib/format.ts";
import { expandPath, exportDerivation, parseCandidates, recover, renderReport } from "../lib/engine.ts";

const SALT = "a1b2c3d4e5f6";
const ITERATIONS = 4;
const MATERIAL = "vault-material";

function buildVault(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    kind: "safepal-vault",
    version: 1,
    label: "main-vault",
    hint: "pet name",
    iterations: ITERATIONS,
    cipher: "sha256-iter",
    salt: SALT,
    digest: deriveDigest(MATERIAL, SALT, ITERATIONS),
    derivationPath: "m/44'/0'/0'",
    ...overrides,
  });
}

test("parseVault validates structure and rejects malformed documents", () => {
  const vault = parseVault(buildVault());
  assert.equal(vault.header.kind, "safepal-vault");
  assert.equal(vault.header.label, "main-vault");
  assert.equal(vault.header.iterations, ITERATIONS);
  assert.equal(vault.derivationPath, "m/44'/0'/0'");

  assert.throws(() => parseVault("{not json"), /not valid JSON/);
  assert.throws(() => parseVault("[]"), /JSON object/);
  assert.throws(() => parseVault(buildVault({ kind: "unknown-kind" })), /unsupported vault kind/);
  assert.throws(() => parseVault(buildVault({ version: 0 })), /version must be a positive integer/);
  assert.throws(() => parseVault(buildVault({ iterations: 0 })), /iterations must be a positive integer/);
  assert.throws(() => parseVault(buildVault({ salt: "xyz" })), /even-length hex/);
  assert.throws(() => parseVault(buildVault({ digest: "ab12" })), /64-character hex/);
  assert.throws(() => parseVault(buildVault({ derivationPath: "44/0/0" })), /derivationPath/);
});

test("recover finds the matching candidate and reports attempt count", () => {
  const vault = parseVault(buildVault());
  const candidates = parseCandidates("wrong-one\nvault-material\nwrong-two\n");
  const report = recover(vault, { candidates });
  assert.equal(report.matched, true);
  assert.equal(report.attempts, 2);
  assert.equal(report.label, "main-vault");
  assert.equal(report.derivationPath, "m/44'/0'/0'");
  assert.match(report.fingerprint, /^[0-9a-f]{16}$/);
  assert.match(renderReport(report), /status: recovered/);

  const miss = recover(vault, { candidates: ["wrong-one", "wrong-two"] });
  assert.equal(miss.matched, false);
  assert.equal(miss.attempts, 2);
  assert.match(renderReport(miss), /status: no-match/);
});

test("derivation export and candidate parsing behave deterministically", () => {
  const vault = parseVault(buildVault());
  const exported = exportDerivation(vault, 3);
  assert.equal(exported.basePath, "m/44'/0'/0'");
  assert.equal(exported.entries.length, 3);
  assert.deepEqual(
    exported.entries.map((entry) => entry.path),
    ["m/44'/0'/0'/0'", "m/44'/0'/0'/1'", "m/44'/0'/0'/2'"],
  );
  assert.equal(exported.entries[0].depth, 4);
  assert.equal(exported.entries[0].hardened, true);

  const expanded = expandPath("m/44'/60'/0'", 2);
  assert.deepEqual(expanded.map((entry) => entry.index), [0, 1]);
  assert.deepEqual(parseCandidates("  first \n\n second\r\n"), ["first", "second"]);
});
