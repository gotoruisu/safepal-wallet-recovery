import test from "node:test";
import assert from "node:assert/strict";
import { deriveDigest, parseVault } from "../lib/format.ts";
import { expandPath, exportDerivation, parseCandidates, recover, renderReport } from "../lib/engine.ts";

const SALT = "a1b2c3d4e5f6";
