#!/usr/bin/env bash
set -euo pipefail

# Bumps the version, then commits, tags and pushes it. The tag makes release.yml publish it to npm.
#
# Usage: mise run release <version>
# Example: mise run release 0.1.1

VERSION="${1:-}"
if [[ ! "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
	echo "❌ Expected a version like 0.1.1, got '$VERSION'"
	exit 1
fi

cd "$(dirname "$0")/.."

if [ "$(git branch --show-current)" != "main" ]; then
	echo "❌ Releases are made from main"
	exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
	echo "❌ There are uncommitted changes"
	exit 1
fi

# before changing anything, so that a failure leaves nothing to clean up
bash scripts/check.sh
bun run check:package

npm version "$VERSION" --no-git-tag-version
git add package.json
git commit -m "Release v$VERSION"
git tag "v$VERSION"

# atomic: if main is rejected, the tag is not pushed either, so nothing is published
git push --atomic origin main "v$VERSION"

echo "✅ v$VERSION pushed. Follow the release at https://github.com/luanpotter/emoji-lens/actions"
