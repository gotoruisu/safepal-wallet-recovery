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

