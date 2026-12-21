// @ts-check

/**
 * Commit messages follow Conventional Commits (.husky/commit-msg, and CI on
 * pull requests): `type(scope): subject`, for example `fix(cli): ...`.
 * Allowed types: build, chore, ci, docs, feat, fix, perf, refactor, revert,
 * style, test.
 */
export default {
  extends: ["@commitlint/config-conventional"],
};
