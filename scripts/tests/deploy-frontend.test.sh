#!/usr/bin/env bash
#
# Runs deploy-frontend.sh against stand-ins for aws, npm, terraform and curl.
# Nothing is built and no network call is made.

set -Euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

# The script finds dist/ relative to itself, so test a copy with a fake build.
mkdir -p "$WORK_DIR/repo/scripts" "$WORK_DIR/repo/frontend/dist/assets" "$WORK_DIR/bin"
cp "$ROOT_DIR/scripts/deploy-frontend.sh" "$WORK_DIR/repo/scripts/"
echo '<script src="/assets/index-abc123.js"></script>' >"$WORK_DIR/repo/frontend/dist/index.html"
echo 'error' >"$WORK_DIR/repo/frontend/dist/error.html"
echo 'js' >"$WORK_DIR/repo/frontend/dist/assets/index-abc123.js"

cat >"$WORK_DIR/bin/aws" <<'STUB'
#!/usr/bin/env bash
echo "aws $*" >>"$CALLS"
[[ -n "${FAIL_ON:-}" && "$*" == *"$FAIL_ON"* ]] && exit 1
case "$*" in
  *"get-distribution"*) printf 'd123.cloudfront.net\tNone\tsite-bucket.s3.ap-south-1.amazonaws.com\r\n' ;;
  *"create-invalidation"*) echo "INV123" ;;
esac
exit 0
STUB
cat >"$WORK_DIR/bin/npm" <<'STUB'
#!/usr/bin/env bash
echo "npm $*" >>"$CALLS"
[[ -n "${FAIL_ON:-}" && "npm $*" == *"$FAIL_ON"* ]] && exit 1
exit 0
STUB
cat >"$WORK_DIR/bin/terraform" <<'STUB'
#!/usr/bin/env bash
[[ -n "${FAIL_ON:-}" && "terraform $*" == *"$FAIL_ON"* ]] && exit 1
case "$*" in
  *frontend_bucket) printf 'site-bucket' ;;
  *cloudfront_distribution_id) printf 'E123' ;;
esac
STUB
cat >"$WORK_DIR/bin/curl" <<'STUB'
#!/usr/bin/env bash
echo "${LIVE_PAGE:-<script src=\"/assets/index-abc123.js\"></script>}"
STUB
chmod +x "$WORK_DIR"/bin/*

failures=0
export CALLS="$WORK_DIR/calls"

# run <description> <expected exit code> [VAR=value ...] [-- script arguments]
run() {
  local description="$1" expected="$2" settings=() status=0
  shift 2
  while (($# > 0)) && [[ "$1" != -- ]]; do
    settings+=("$1")
    shift
  done
  (($# == 0)) || shift
  : >"$CALLS"
  env PATH="$WORK_DIR/bin:$PATH" FRONTEND_BUCKET=site-bucket CLOUDFRONT_DISTRIBUTION_ID=E123 "${settings[@]}" \
    bash "$WORK_DIR/repo/scripts/deploy-frontend.sh" "$@" >"$WORK_DIR/output" 2>&1 || status=$?
  if [[ "$status" == "$expected" ]]; then
    echo "ok   - $description"
  else
    echo "FAIL - $description (exit $status, expected $expected)"
    sed 's/^/       /' "$WORK_DIR/output"
    failures=$((failures + 1))
  fi
}

# check <description> <command...>
check() {
  local description="$1"
  shift
  if "$@"; then echo "ok   - $description"; else
    echo "FAIL - $description"
    sed 's/^/       /' "$CALLS"
    failures=$((failures + 1))
  fi
}

line_of() { grep -nF -- "$1" "$CALLS" | head -n 1 | cut -d: -f1; }
before() { (($(line_of "$1") < $(line_of "$2"))); }

run "deploys successfully" 0 SKIP_BUILD=false
check "prints the application URL" grep -q 'https://d123.cloudfront.net' "$WORK_DIR/output"
check "caches hashed assets for a year" grep -q 's3 sync assets .*max-age=31536000, immutable' "$CALLS"
check "does not cache index.html" grep -q 's3 cp index.html .*no-cache' "$CALLS"
check "uploads assets before index.html" before "s3 sync assets" "s3 cp index.html"
check "invalidates after the upload" before "s3 cp index.html" "create-invalidation"
check "passes /* unchanged" grep -qF -- '--paths /* ' "$CALLS"
check "waits for the invalidation" grep -q 'wait invalidation-completed .*INV123' "$CALLS"
check "keeps old assets by default" bash -c '! grep -q -- "--delete" "$CALLS"'

run "removes old assets on request" 0 PRUNE_OLD_ASSETS=true
check "deletes only under assets/" grep -q 's3 sync assets s3://site-bucket/assets .*--delete' "$CALLS"
run "reads settings from Terraform" 0 FRONTEND_BUCKET= CLOUDFRONT_DISTRIBUTION_ID= -- --env dev
run "accepts uat" 0 FRONTEND_BUCKET= CLOUDFRONT_DISTRIBUTION_ID= -- --env uat
run "skips the build on request" 0 SKIP_BUILD=true
check "does not call npm" bash -c '! grep -q "^npm" "$CALLS"'

run "fails when Terraform has no outputs" 2 FAIL_ON=terraform -- --env dev
run "rejects an unknown environment" 2 -- --env staging
run "rejects an unknown argument" 2 -- --force
run "requires a bucket" 2 FRONTEND_BUCKET=
run "requires a distribution" 2 CLOUDFRONT_DISTRIBUTION_ID=
run "refuses a bucket the distribution does not serve" 2 FRONTEND_BUCKET=other-bucket
check "uploads nothing after a mismatch" bash -c '! grep -q " s3 " "$CALLS"'
run "reports invalid credentials" 4 FAIL_ON=get-caller-identity
run "reports a build failure" 5 "FAIL_ON=npm run build"
check "uploads nothing after a failed build" bash -c '! grep -q " s3 " "$CALLS"'
run "reports an upload failure" 6 "FAIL_ON=s3 sync"
run "reports an invalidation failure" 7 FAIL_ON=create-invalidation
run "reports an invalidation timeout" 7 FAIL_ON=invalidation-completed
run "detects a stale site" 8 LIVE_PAGE=old

if ((failures > 0)); then
  echo "$failures checks failed"
  exit 1
fi
echo "All checks passed"
