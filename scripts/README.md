# Scripts

## deploy-frontend.sh

Builds the React application, uploads it to the private bucket, invalidates CloudFront, waits, then checks the live site.

```bash
# Read the bucket and distribution from Terraform outputs
scripts/deploy-frontend.sh --env dev

# Or set them yourself
export AWS_REGION=ap-south-1
export FRONTEND_BUCKET=<frontend_bucket output>
export CLOUDFRONT_DISTRIBUTION_ID=<cloudfront_distribution_id output>
scripts/deploy-frontend.sh
```

Needs Bash (Git Bash works on Windows), AWS CLI v2, Node.js and npm. `--env` also needs Terraform.

| Variable | Default | Meaning |
| --- | --- | --- |
| `AWS_REGION` | `ap-south-1` | Region of the site bucket |
| `FRONTEND_BUCKET` | none | Site bucket. Not needed with `--env` |
| `CLOUDFRONT_DISTRIBUTION_ID` | none | Distribution. Not needed with `--env` |
| `SKIP_BUILD` | `false` | Upload the existing `frontend/dist` |
| `PRUNE_OLD_ASSETS` | `false` | Delete assets that the current build doesn't use |

| Files | Cache-Control |
| --- | --- |
| `assets/*` (names contain a content hash) | One year, immutable |
| `index.html` | `no-cache` |
| Everything else | One hour |

Old assets are kept because open browser tabs still request them. Prune once a release has been live for a few days.

| Exit code | Meaning |
| --- | --- |
| 0 | Deployed and checked |
| 1 | Unexpected failure |
| 2 | Wrong or missing setting, or the bucket and distribution don't belong together |
| 3 | A required tool is missing |
| 4 | AWS credentials are missing or can't read the distribution |
| 5 | Build failed |
| 6 | Upload failed |
| 7 | Invalidation failed or timed out. Files are already uploaded |
| 8 | Uploaded, but the live site isn't serving the new release |

## Tests

`bash scripts/tests/deploy-frontend.test.sh` runs the script against stand-ins for `aws`, `npm`, `terraform` and `curl`. It makes no network calls.
