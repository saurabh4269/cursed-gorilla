#!/bin/sh
# Stop hook: refuse the session if the tree contains something shaped like a key.
# The hook payload arrives on stdin and is not used.
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  exit 0
fi
pattern='AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|sk-[A-Za-z0-9]{20,}'
if git grep -nI -E "$pattern" -- . ':!.kiro' ':!vendor' >/dev/null 2>&1; then
  echo "Refusing to continue: a string in the tree looks like a secret." >&2
  git grep -nI -E "$pattern" -- . ':!.kiro' ':!vendor' >&2
  exit 1
fi
exit 0
