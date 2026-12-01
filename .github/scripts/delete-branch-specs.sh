#!/usr/bin/env bash
set -euo pipefail

assert_branch_absent() {
  local status=0
  git ls-remote --exit-code origin "refs/heads/$SOURCE_BRANCH" >/dev/null || status=$?
  case "$status" in
    0) echo "Branch exists. Skipping cleanup for $SOURCE_BRANCH."; exit 0 ;;
    2) ;;
    *) return "$status" ;;
  esac
}

git check-ref-format "refs/heads/$SOURCE_BRANCH"
assert_branch_absent
: "${API_BASE_URL:?DB service base URL is required}"
: "${API_KEY:?DB service API key is required}"
branch=$(jq -rn --arg branch "$SOURCE_BRANCH" '$branch | @uri')
curl --silent --show-error --fail-with-body --retry 4 --max-time 120 \
  -X DELETE -H "x-api-key: $API_KEY" \
  "${API_BASE_URL%/}/protocol-specs/specs?sourceBranch=$branch"

if [[ -z "${VALUES_FILE:-}" ]]; then
  exit 0
fi

git -C automation-iac config user.email "ci-bot@ondc.org"
git -C automation-iac config user.name "CI Bot"
for attempt in 1 2 3; do
  assert_branch_absent
  (
    cd automation-iac
    git fetch origin main
    git checkout --detach FETCH_HEAD
    python3 scripts/update-onix-deployment.py "$VALUES_FILE" delete --source-branch "$SOURCE_BRANCH"
    git add "$VALUES_FILE"
    if ! git diff --staged --quiet; then
      git commit -m "chore: remove ONIX deployments for $SOURCE_BRANCH"
    fi
  )
  assert_branch_absent
  if git -C automation-iac push origin HEAD:main; then
    exit 0
  fi
  sleep "$attempt"
done
exit 1
