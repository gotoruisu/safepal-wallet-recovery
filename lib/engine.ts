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
