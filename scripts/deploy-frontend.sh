#!/usr/bin/env bash
#
# Builds the React application, publishes it to the private S3 bucket and
# invalidates the CloudFront cache.
#
# Usage:
#   scripts/deploy-frontend.sh                  settings from environment variables
#   scripts/deploy-frontend.sh --env dev        settings from Terraform outputs
#
# See scripts/README.md for every setting and exit code.

set -Eeuo pipefail

readonly EXIT_USAGE=2 EXIT_DEPENDENCY=3 EXIT_AWS=4 EXIT_BUILD=5 EXIT_UPLOAD=6 EXIT_INVALIDATION=7 EXIT_VERIFY=8

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
readonly ROOT_DIR
readonly DIST_DIR="$ROOT_DIR/frontend/dist"

AWS_REGION="${AWS_REGION:-ap-south-1}"
export AWS_REGION AWS_PAGER=""
SKIP_BUILD="${SKIP_BUILD:-false}"
PRUNE_OLD_ASSETS="${PRUNE_OLD_ASSETS:-false}"

log() { printf '==> %s\n' "$*"; }
fail() {
  local code="$1"
  shift
  printf 'Error: %s\n' "$*" >&2
  exit "$code"
}

trap 'fail 1 "unexpected failure on line $LINENO"' ERR

# Git Bash on Windows rewrites arguments such as "/*" into Windows paths.
aws_cli() { MSYS_NO_PATHCONV=1 aws "$@"; }

usage() { sed -n '3,11p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'; }

environment=""
while (($# > 0)); do
  case "$1" in
    --env)
      environment="${2:-}"
      [[ "$environment" == dev || "$environment" == prod ]] || fail "$EXIT_USAGE" "--env must be dev or prod"
      shift 2
      ;;
    -h | --help)
      usage
      exit 0
      ;;
    *)
      usage >&2
      fail "$EXIT_USAGE" "unknown argument: $1"
      ;;
  esac
done

log "Checking dependencies"
required=(aws)
[[ "$SKIP_BUILD" == true ]] || required+=(node npm)
[[ -z "$environment" ]] || required+=(terraform)
for command in "${required[@]}"; do
  command -v "$command" >/dev/null 2>&1 || fail "$EXIT_DEPENDENCY" "$command is not installed or not on PATH"
done

if [[ -n "$environment" ]]; then
  log "Reading settings from Terraform ($environment)"
  tf_output() {
    terraform -chdir="$ROOT_DIR/infrastructure/environments/$environment" output -raw "$1" ||
      fail "$EXIT_USAGE" "could not read Terraform output $1. Has $environment been initialised and applied?"
  }
  FRONTEND_BUCKET="$(tf_output frontend_bucket)" || exit "$EXIT_USAGE"
  CLOUDFRONT_DISTRIBUTION_ID="$(tf_output cloudfront_distribution_id)" || exit "$EXIT_USAGE"
fi

[[ -n "${FRONTEND_BUCKET:-}" ]] || fail "$EXIT_USAGE" "set FRONTEND_BUCKET or pass --env"
[[ -n "${CLOUDFRONT_DISTRIBUTION_ID:-}" ]] || fail "$EXIT_USAGE" "set CLOUDFRONT_DISTRIBUTION_ID or pass --env"

log "Checking AWS credentials"
aws_cli sts get-caller-identity --query Arn --output text >/dev/null ||
  fail "$EXIT_AWS" "no valid AWS credentials. Sign in, for example with: aws sso login"

log "Checking that the distribution serves this bucket"
distribution="$(aws_cli cloudfront get-distribution --id "$CLOUDFRONT_DISTRIBUTION_ID" \
  --query 'Distribution.[DomainName, DistributionConfig.Aliases.Items[0], DistributionConfig.Origins.Items[0].DomainName]' --output text)" ||
  fail "$EXIT_AWS" "cannot read distribution $CLOUDFRONT_DISTRIBUTION_ID"
read -r domain alias origin <<<"${distribution//$'\r'/}"
[[ "$origin" == "$FRONTEND_BUCKET".s3.* ]] ||
  fail "$EXIT_USAGE" "distribution $CLOUDFRONT_DISTRIBUTION_ID does not serve bucket $FRONTEND_BUCKET. Check that both belong to the same environment."
[[ "$alias" == None ]] || domain="$alias"

if [[ "$SKIP_BUILD" == true ]]; then
  log "Using the existing build in frontend/dist"
else
  log "Building the application"
  (cd "$ROOT_DIR/frontend" && npm ci --no-audit --no-fund && npm run build) || fail "$EXIT_BUILD" "the build failed"
fi
[[ -s "$DIST_DIR/index.html" && -s "$DIST_DIR/error.html" && -d "$DIST_DIR/assets" ]] ||
  fail "$EXIT_BUILD" "frontend/dist is incomplete"

# Relative paths work the same on Linux, macOS and Git Bash.
cd "$DIST_DIR"

# Hashed files go first and index.html last, so a page never refers to a file that
# is not there yet. Names change with content, so matching sizes can be skipped.
log "Uploading hashed assets"
aws_cli s3 sync assets "s3://$FRONTEND_BUCKET/assets" --size-only --no-progress \
  --cache-control "public, max-age=31536000, immutable" || fail "$EXIT_UPLOAD" "asset upload failed"

log "Uploading static files"
aws_cli s3 cp . "s3://$FRONTEND_BUCKET/" --recursive --no-progress \
  --exclude "assets/*" --exclude "index.html" \
  --cache-control "public, max-age=3600" || fail "$EXIT_UPLOAD" "static file upload failed"

log "Uploading index.html"
aws_cli s3 cp index.html "s3://$FRONTEND_BUCKET/index.html" --no-progress \
  --content-type "text/html; charset=utf-8" \
  --cache-control "no-cache" || fail "$EXIT_UPLOAD" "index.html upload failed"

log "Invalidating the CloudFront cache"
invalidation_id="$(aws_cli cloudfront create-invalidation --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" \
  --paths "/*" --query Invalidation.Id --output text)" || fail "$EXIT_INVALIDATION" "could not create the invalidation"
invalidation_id="${invalidation_id//$'\r'/}"

log "Waiting for invalidation $invalidation_id"
aws_cli cloudfront wait invalidation-completed --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" --id "$invalidation_id" ||
  fail "$EXIT_INVALIDATION" "invalidation $invalidation_id did not finish in time. The new files are uploaded; check its status in CloudFront."

# Old assets stay by default because open tabs still request them.
if [[ "$PRUNE_OLD_ASSETS" == true ]]; then
  log "Removing assets from earlier releases"
  aws_cli s3 sync assets "s3://$FRONTEND_BUCKET/assets" --size-only --delete --no-progress \
    --cache-control "public, max-age=31536000, immutable" || fail "$EXIT_UPLOAD" "could not remove old assets"
fi

if command -v curl >/dev/null 2>&1; then
  log "Checking the live site"
  entry="$(grep -o 'assets/index-[^"]*\.js' index.html | head -n 1)"
  # A deep link proves that SPA routing works as well as the home page.
  page="$(curl --fail --silent --show-error --max-time 20 --retry 3 --retry-delay 5 "https://$domain/dashboard")" ||
    fail "$EXIT_VERIFY" "https://$domain/dashboard did not return a page"
  [[ "$page" == *"$entry"* ]] || fail "$EXIT_VERIFY" "https://$domain is still serving an earlier release"
else
  log "curl not found, so the live site was not checked"
fi

log "Deployed: https://$domain"
