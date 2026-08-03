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

