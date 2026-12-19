import { deriveDigest, fingerprintOf, formatReport, normalizePath, parseVault } from "./format.ts";
import type { RecoveryReport, VaultDocument } from "./format.ts";

export interface RecoveryOptions {
  candidates: readonly string[];
  maxAttempts?: number;
}

export interface DerivationEntry {
  index: number;
  path: string;
  depth: number;
  hardened: boolean;
}

export interface DerivationExport {
  label: string;
  basePath: string;
  entries: DerivationEntry[];
}

const DEFAULT_ACCOUNT_PATH = "m/44'/0'/0'";
const HARDENED_OFFSET = 2147483648;

export function recover(vault: VaultDocument, options: RecoveryOptions): RecoveryReport {
  const limit = options.maxAttempts ?? options.candidates.length;
  let attempts = 0;
  for (const candidate of options.candidates) {
    if (attempts >= limit) {
      break;
    }
    attempts += 1;
    const digest = deriveDigest(candidate, vault.salt, vault.header.iterations);
    if (digest === vault.digest) {
      return {
        label: vault.header.label,
        hint: vault.header.hint,
        attempts,
        matched: true,
        derivationPath: vault.derivationPath,
        fingerprint: fingerprintOf(digest),
      };
    }
  }
  return {
    label: vault.header.label,
    hint: vault.header.hint,
    attempts,
    matched: false,
    derivationPath: vault.derivationPath,
    fingerprint: fingerprintOf(vault.digest),
  };
}

export function recoverFromText(raw: string, options: RecoveryOptions): RecoveryReport {
  const vault = parseVault(raw);
  return recover(vault, options);
}

export function parseCandidates(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function expandPath(basePath: string, count: number): DerivationEntry[] {
  const base = normalizePath(basePath);
  const segments = base.split("/").slice(1);
  const entries: DerivationEntry[] = [];
  for (let i = 0; i < count; i += 1) {
    const index = segments.length > 0 ? Number(segments[segments.length - 1].replace("'", "")) + i : i;
    const hardened = segments.length > 0 ? segments[segments.length - 1].endsWith("'") : true;
    entries.push({
      index,
      path: `${base}/${index}${hardened ? "'" : ""}`,
      depth: segments.length + 1,
      hardened,
    });
  }
  return entries;
}

export function exportDerivation(vault: VaultDocument, count = 3): DerivationExport {
  const basePath = vault.derivationPath.length > 0 ? vault.derivationPath : DEFAULT_ACCOUNT_PATH;
  return {
    label: vault.header.label,
    basePath,
    entries: expandPath(basePath, count),
  };
}

export function hardenedIndex(index: number): number {
  return index + HARDENED_OFFSET;
}

export function renderReport(report: RecoveryReport): string {
  return formatReport(report);
}

export function renderDerivation(exported: DerivationExport): string {
  const lines = [`label: ${exported.label}`, `base: ${exported.basePath}`];
  for (const entry of exported.entries) {
    lines.push(`${entry.index}\t${entry.path}\tdepth=${entry.depth}`);
  }
  return lines.join("\n");
}
