# Security Policy

Env Guard is a secrets scanner, so a security bug here can expose the very
credentials it is meant to protect. Reports are welcome and taken seriously.

## Supported versions

Env Guard is pre-release. There are no supported versions yet; fixes land on
`main`. This section will list supported release lines once v1 ships.

## What counts as a vulnerability

Anything that breaks the invariant in [docs/SCOPE.md](docs/SCOPE.md):

> **Raw secrets never leave the machine that runs the scanner.**

For example:

- A raw secret value sent over the network, including in the opt-in upload payload
- A raw secret value in any serialized output: `Finding[]`, JSON, SARIF,
  markdown, logs or database rows
- A redacted preview that reveals more than 25% of the value
- A way to recover a secret from its HMAC fingerprint

Missed detections (false negatives) are not vulnerabilities; please open a
normal issue for those.

## Reporting a vulnerability

Do not open a public issue. Report privately through GitHub:
**Security → Report a vulnerability**
(<https://github.com/Bee-Jay05/envguard/security/advisories/new>).

Include the version or commit, steps to reproduce, and what leaked where.
**Use fake credentials in your report.** Never send a real secret, even one
you have already revoked.

You should get an acknowledgement within 7 days. Please give a reasonable
window for a fix before disclosing publicly.
