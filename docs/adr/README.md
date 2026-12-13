# Architecture Decision Records

One file per decision that is expensive to reverse. See [SCOPE.md](../SCOPE.md):
a change that reverses a decision costing more than a day to undo needs an ADR.

## Writing one

1. Copy [0000-template.md](0000-template.md) to `NNNN-short-title.md`, using the next free number.
2. Fill it in and open a PR. The ADR is `Proposed` until the PR merges, then `Accepted`.
3. Never edit an accepted ADR's decision. To change it, write a new ADR and mark the old one `Superseded by NNNN`.
4. Add it to the index below.

## Index

| #                                            | Title                                          | Status   |
| -------------------------------------------- | ---------------------------------------------- | -------- |
| [0002](0002-contracts-separate-from-core.md) | Keep `contracts` separate from `core`          | Accepted |
| [0006](0006-turborepo.md)                    | Use Turborepo to run tasks across the monorepo | Accepted |
