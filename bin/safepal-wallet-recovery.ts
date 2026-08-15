import { readFileSync } from "node:fs";
import { parseVault } from "../lib/format.ts";
import { exportDerivation, parseCandidates, recover, renderDerivation, renderReport } from "../lib/engine.ts";

interface CliArgs {
  command: string;
  vaultPath: string;
  candidatesPath: string;
  count: number;
}

function usage(): string {
  return [
    "usage: safepal-wallet-recovery <command> <vault-file> [candidates-file] [--count N]",
    "",
    "commands:",
    "  recover     try candidate passwords against the vault digest",
    "  derive      export derivation paths from the vault header",
    "  inspect     print the parsed vault header",
  ].join("\n");
}

function parseArgs(argv: readonly string[]): CliArgs {
  const positional: string[] = [];
