import { readFileSync } from "node:fs";
import { parseVault } from "../lib/format.ts";
import { exportDerivation, parseCandidates, recover, renderDerivation, renderReport } from "../lib/engine.ts";

interface CliArgs {
  command: string;
