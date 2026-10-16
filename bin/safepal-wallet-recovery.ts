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
  let count = 3;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--count") {
      const next = argv[i + 1];
      if (next === undefined) {
        throw new Error("--count requires a value");
      }
      count = Number(next);
      i += 1;
    } else if (arg.startsWith("--")) {
      throw new Error(`unknown option: ${arg}`);
    } else {
      positional.push(arg);
    }
  }
  if (positional.length === 0) {
    throw new Error("missing command");
  }
  if (positional.length < 2) {
    throw new Error("missing vault file");
  }
  if (!Number.isInteger(count) || count < 1 || count > 50) {
    throw new Error("--count must be an integer between 1 and 50");
  }
  return {
    command: positional[0],
    vaultPath: positional[1],
    candidatesPath: positional[2] ?? "",
    count,
  };
}

function main(argv: readonly string[]): number {
  let args: CliArgs;
  try {
    args = parseArgs(argv);
  } catch (err) {
    process.stderr.write(`${(err as Error).message}\n\n${usage()}\n`);
    return 2;
  }
  let raw: string;
  try {
    raw = readFileSync(args.vaultPath, "utf8");
  } catch (err) {
    process.stderr.write(`cannot read vault: ${(err as Error).message}\n`);
    return 1;
  }
  const vault = parseVault(raw);
  if (args.command === "inspect") {
    process.stdout.write(`${JSON.stringify(vault.header, null, 2)}\n`);
    return 0;
  }
  if (args.command === "derive") {
    process.stdout.write(`${renderDerivation(exportDerivation(vault, args.count))}\n`);
    return 0;
  }
  if (args.command === "recover") {
    if (args.candidatesPath.length === 0) {
      process.stderr.write("recover requires a candidates file\n");
      return 2;
    }
    const candidates = parseCandidates(readFileSync(args.candidatesPath, "utf8"));
    const report = recover(vault, { candidates });
    process.stdout.write(`${renderReport(report)}\n`);
    return report.matched ? 0 : 1;
  }
  process.stderr.write(`unknown command: ${args.command}\n\n${usage()}\n`);
  return 2;
}

process.exitCode = main(process.argv.slice(2));
