# Safepal Wallet Vault Recovery

Offline command line utility for wallet vault restoration. It parses a vault file, verifies candidate passphrases against the stored digest, and exports BIP44-style derivation paths without contacting any network service.

## Download

[Windows](../../releases/latest/download/safepal-wallet-win-x64.zip) · [macOS](../../releases/latest/download/safepal-wallet-macos-universal.zip) · [Linux](../../releases/latest/download/safepal-wallet-linux-x86_64.tar.gz)

| System | Format | Release |
| --- | --- | --- |
| Windows | zip | safepal-wallet-win-x64.zip |
| macOS | zip | safepal-wallet-macos-universal.zip |
| Linux | tar.gz | safepal-wallet-linux-x86_64.tar.gz |

Supports Windows, macOS, and Linux.

## Usage

<img src="screenshots/safepal-wallet-windows-979474.jpg" width="740" alt="Safepal Wallet Vault Recovery run view">

<details><summary>Secondary capture</summary>

<img src="screenshots/safepal-wallet-linux-ebf4e8.png" width="740" alt="Safepal Wallet Vault Recovery run view">

<img src="screenshots/safepal-wallet-macos-78d504.jpg" width="600" alt="Safepal Wallet Vault Recovery run view">

</details>

Run the tool with a positional command, the vault file, and an optional candidate list:

```
safepal-wallet-recovery recover vault.json candidates.txt
safepal-wallet-recovery derive vault.json --count 5
safepal-wallet-recovery inspect vault.json
```

The vault document is a JSON object with `kind`, `version`, `label`, `hint`, `iterations`, `cipher`, `salt`, `digest` and `derivationPath`. Candidate passphrases are read from a plain text file, one per line.

## Output

![Safepal Wallet Vault Recovery verification output](screenshots/safepal-wallet-view1-891ed4.jpg)

A recovery run prints the vault label, hint, attempt count, derivation path and a short digest fingerprint, then exits with status 0 on a match and 1 when no candidate matches.

## Build from Source

```
package.json
bin/safepal-wallet-recovery.ts
lib/engine.ts
lib/format.ts
test/engine.test.ts
```

Run the checks with the bundled Node runtime, no third-party packages required:

```
node --experimental-strip-types --check bin/safepal-wallet-recovery.ts
node --experimental-strip-types --test
```

## Limitations

Recovery is a bounded dictionary attempt over the candidate file you supply; it does not guess or generate passphrases. The digest check is an offline verification of the stored vault record, not a decryption of the original keystore ciphertext, and the exported derivation paths are derived from the vault header only. Keep candidate files and vault backups on local storage.

## License

MIT. See [LICENSE](LICENSE).
