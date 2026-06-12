import { deriveDigest, fingerprintOf, formatReport, normalizePath, parseVault } from "./format.ts";
import type { RecoveryReport, VaultDocument } from "./format.ts";

export interface RecoveryOptions {
  candidates: readonly string[];
  maxAttempts?: number;
