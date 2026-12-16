import { createHash } from "node:crypto";

export type VaultKind = "safepal-vault" | "generic-keystore";

export interface VaultHeader {
  kind: VaultKind;
  version: number;
  label: string;
  hint: string;
  iterations: number;
  cipher: string;
}

export interface VaultDocument {
  header: VaultHeader;
  salt: string;
  digest: string;
  derivationPath: string;
}

export interface RecoveryReport {
  label: string;
  hint: string;
  attempts: number;
  matched: boolean;
  derivationPath: string;
  fingerprint: string;
}

const KNOWN_KINDS: readonly VaultKind[] = ["safepal-vault", "generic-keystore"];
const HEX_RE = /^[0-9a-f]+$/i;
const PATH_RE = /^m(\/\d+'?)+$/;

export function isHex(value: string): boolean {
  return value.length > 0 && value.length % 2 === 0 && HEX_RE.test(value);
}

export function sha256Hex(input: string): string {
  return createHash("sha256").update(input, "utf8").digest("hex");
}

export function deriveDigest(candidate: string, salt: string, iterations: number): string {
  let acc = sha256Hex(`${salt}:${candidate}`);
  const rounds = Math.max(1, Math.min(iterations, 5000));
  for (let i = 1; i < rounds; i += 1) {
    acc = sha256Hex(`${acc}:${salt}:${i}`);
  }
  return acc;
}

export function fingerprintOf(digest: string): string {
  return sha256Hex(digest).slice(0, 16);
}

export function isValidDerivationPath(path: string): boolean {
  return PATH_RE.test(path);
}

export function normalizePath(path: string): string {
  const trimmed = path.trim();
  if (!isValidDerivationPath(trimmed)) {
    throw new Error(`invalid derivation path: ${path}`);
  }
  return trimmed;
}

export function parseVault(raw: string): VaultDocument {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`vault is not valid JSON: ${(err as Error).message}`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("vault document must be a JSON object");
  }
  const record = parsed as Record<string, unknown>;
  const kind = record.kind;
  if (typeof kind !== "string" || !KNOWN_KINDS.includes(kind as VaultKind)) {
    throw new Error(`unsupported vault kind: ${String(kind)}`);
  }
  const version = record.version;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 1) {
    throw new Error("vault version must be a positive integer");
  }
  const label = record.label;
  if (typeof label !== "string" || label.trim().length === 0) {
    throw new Error("vault label is required");
  }
  const hint = typeof record.hint === "string" ? record.hint : "";
  const iterations = record.iterations;
  if (typeof iterations !== "number" || !Number.isInteger(iterations) || iterations < 1) {
    throw new Error("vault iterations must be a positive integer");
  }
  const cipher = typeof record.cipher === "string" ? record.cipher : "sha256-iter";
  const salt = record.salt;
  if (typeof salt !== "string" || !isHex(salt)) {
    throw new Error("vault salt must be an even-length hex string");
  }
  const digest = record.digest;
  if (typeof digest !== "string" || digest.length !== 64 || !isHex(digest)) {
    throw new Error("vault digest must be a 64-character hex string");
  }
  const derivationPath = record.derivationPath;
  if (typeof derivationPath !== "string" || !isValidDerivationPath(derivationPath)) {
    throw new Error("vault derivationPath must look like m/44'/0'/0'");
  }
  return {
    header: { kind: kind as VaultKind, version, label: label.trim(), hint, iterations, cipher },
    salt,
    digest: digest.toLowerCase(),
    derivationPath,
  };
}

export function formatReport(report: RecoveryReport): string {
  const status = report.matched ? "recovered" : "no-match";
  const lines = [
    `label: ${report.label}`,
    `status: ${status}`,
    `attempts: ${report.attempts}`,
    `derivation: ${report.derivationPath}`,
    `fingerprint: ${report.fingerprint}`,
  ];
  if (report.hint.length > 0) {
    lines.splice(1, 0, `hint: ${report.hint}`);
  }
  return lines.join("\n");
}
