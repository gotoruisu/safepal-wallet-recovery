import { createHash } from "node:crypto";

export type VaultKind = "safepal-vault" | "generic-keystore";

export interface VaultHeader {
  kind: VaultKind;
