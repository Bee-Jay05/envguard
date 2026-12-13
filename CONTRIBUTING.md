# Contributing to Env Guard

Thanks for helping. Read [docs/SCOPE.md](docs/SCOPE.md) first: it defines
what is in and out of v1, and the invariant every change must keep.

## Setup

- Node: the version in `.nvmrc` (`nvm use`)
- Docker with Compose and Buildx, for the image work

## Ground rules

- **Never commit a real secret**, not even in a test fixture. Use obviously
  fake values (`AKIAEXAMPLE...`, `sk_test_fake...`) and commit
  `.env.example`, never `.env`. If a real one slips in, rotate it first;
  deleting it from the repo does not undo the exposure.
- **Keep the invariant.** No change may send a raw secret over the network or
  write one to any serialized output. See `SECURITY.md`.
- **Scope changes need a PR** that says what moved and why. A change that
  reverses a decision costing more than a day to undo also needs an ADR.

## Commits and pull requests

- Use [Conventional Commits](https://www.conventionalcommits.org/):
  `feat:`, `fix:`, `docs:`, `build:`, `ci:`, `chore:`, with a scope where it
  helps (`build(docker-lab): ...`).
- Keep each PR to one concern, and say how you tested it.
- Work on a branch and open a PR against `main`.

## `docker-lab/`

`docker-lab/` is a learning sandbox for the Phase 1 Docker sprint, not product
code. Nothing in it ships. To try it:

```bash
cd docker-lab
docker build -t docker-lab:naive .
docker run --rm -p 3000:3000 docker-lab:naive
curl localhost:3000
```
