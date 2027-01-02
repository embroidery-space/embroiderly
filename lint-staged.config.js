import { defineConfig } from "lint-staged/config";

export default defineConfig({
  "*.css": ["stylelint --fix --max-warnings 0", "oxfmt"],
  "*.md": ["markdownlint-cli2 --fix", "oxfmt"],
  // Clippy and Rustfmt don't support running against individual files, so run them on the entire codebase.
  "*.{rs,toml}": () => ["cargo clippy --locked --fix --allow-dirty -- -D warnings", "cargo +nightly fmt"],
  "*.vue": ["oxlint --fix --format stylish --deny-warnings", "eslint --fix --max-warnings 0", "oxfmt"],
  "!(*.css|*.md|*.rs|*.vue)": [
    "oxlint --fix --format stylish --deny-warnings --no-error-on-unmatched-pattern",
    "eslint --fix --no-warn-ignored --max-warnings 0 --no-error-on-unmatched-pattern",
    "oxfmt --no-error-on-unmatched-pattern",
  ],
});
