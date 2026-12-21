# Deployment

## What it costs

Each environment has fixed WAF charges: one web ACL and four rules, roughly 9 US dollars a month at the time of writing. Running dev, uat and prod together costs three times that, so create uat only when you need it. CloudFront, S3, logs and alarms are usually small at low traffic. Check [WAF](https://aws.amazon.com/waf/pricing/) and [CloudFront](https://aws.amazon.com/cloudfront/pricing/) pricing before you start.

## Before you start

- Terraform 1.11 or later, AWS CLI v2, Node.js 20.18 or later, and Bash.
- An AWS account, signed in with short-lived credentials: `aws configure sso`, then `aws sso login`. Don't create access keys.

On Windows:

```powershell
winget install Hashicorp.Terraform
winget install Amazon.AWSCLI
```

Then use Git Bash for the commands below.

## 1. Create the state bucket, once

All environments keep their Terraform state in one bucket, under different keys. Terraform can't create the bucket that holds its own state, so create it by hand:

```bash
BUCKET=cloudcareer-ai-terraform-state
aws s3api create-bucket --bucket "$BUCKET" --region ap-south-1 \
  --create-bucket-configuration LocationConstraint=ap-south-1
aws s3api put-bucket-versioning --bucket "$BUCKET" --versioning-configuration Status=Enabled
aws s3api put-public-access-block --bucket "$BUCKET" --public-access-block-configuration \
  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
aws s3api put-bucket-policy --bucket "$BUCKET" --policy '{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "DenyInsecureTransport",
    "Effect": "Deny",
    "Principal": "*",
    "Action": "s3:*",
    "Resource": ["arn:aws:s3:::'"$BUCKET"'", "arn:aws:s3:::'"$BUCKET"'/*"],
    "Condition": {"Bool": {"aws:SecureTransport": "false"}}
  }]
}'
```

S3 encrypts new buckets by default. Bucket names are unique across all AWS customers: if this one is taken, choose another and change `bucket` in all three `backend.tf` files.

| Environment | Key |
| --- | --- |
| dev | `dev/frontend.tfstate` |
| uat | `uat/frontend.tfstate` |
| prod | `prod/frontend.tfstate` |

## 2. Create the dev environment

```bash
cd infrastructure/envs/dev
terraform init
terraform plan -var-file=dev.tfvars -out=change.tfplan    # read it
terraform apply change.tfplan
```

CloudFront takes several minutes. To receive alarms, set `alarm_emails` and confirm the email that AWS sends.

For a custom domain, set `aliases` and `acm_certificate_arn` together. The certificate must be in `us-east-1`. Its ARN contains the account ID, so set it with `TF_VAR_acm_certificate_arn` instead of committing it.

## 3. Publish the site

```bash
cd ../../..
scripts/deploy-frontend.sh --env dev
```

The last line should be `==> Deployed: https://<id>.cloudfront.net`. [scripts/README.md](../scripts/README.md) lists the settings and exit codes.

## 4. Check it

```bash
URL=$(terraform -chdir=infrastructure/envs/dev output -raw application_url)
BUCKET=$(terraform -chdir=infrastructure/envs/dev output -raw frontend_bucket)

curl -sI "$URL/dashboard"                        # 200, with security headers
curl -sI "${URL/https/http}"                     # 301 to HTTPS
curl -sI "$URL/assets/missing.js"                # 404
curl -sI "https://$BUCKET.s3.ap-south-1.amazonaws.com/index.html"    # 403
aws s3api get-public-access-block --bucket "$BUCKET"                  # four times true
curl -s -o /dev/null -w '%{http_code}\n' "$URL/?q=%3Cscript%3Ealert(1)%3C/script%3E"    # 403 from WAF
```

## Uat and prod

Repeat steps 2 and 3 in `envs/uat` with `uat.tfvars`, then in `envs/prod` with `prod.tfvars`, after checking the environment before it. Each folder rejects another environment's tfvars file.

## Deploy from GitHub (optional)

GitHub can publish the site without stored AWS keys. It can't change infrastructure.

1. Add GitHub's identity provider to the AWS account, once. Skip this if the account already has it.

   ```bash
   aws iam create-open-id-connect-provider \
     --url https://token.actions.githubusercontent.com --client-id-list sts.amazonaws.com
   ```

2. Set `github_subjects` in the environment's tfvars file, then plan and apply. This creates the deployer role. AWS trusts GitHub by an exact subject. Repositories created, renamed or transferred since mid-2026 include numeric IDs in it:

   ```hcl
   github_subjects = ["repo:<OWNER>@<OWNER_ID>/<REPOSITORY>@<REPOSITORY_ID>:environment:dev"]
   ```

   `gh api repos/<OWNER>/<REPOSITORY> --jq '.owner.id, .id'` prints the two IDs. Older repositories use `repo:<OWNER>/<REPOSITORY>:environment:dev` unless they opted in. See [GitHub's OIDC reference](https://docs.github.com/en/actions/reference/security/oidc).

3. Create the GitHub environments `dev`, `uat` and `prod`, each with the variables `AWS_REGION`, `FRONTEND_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID` and `AWS_DEPLOY_ROLE_ARN`. The last three come from `terraform output`. None are secrets.

4. Restrict every environment to the `main` branch, and add required reviewers to prod. Without this, anyone who can push a branch can deploy.

Then start **Deploy frontend** from the Actions tab.

## Roll back

Check out the last good commit and run the deployment script again. Old assets are still in the bucket, so this is quick. Replaced files also stay as S3 versions for 30 days.

## Remove dev or uat

`terraform destroy -var-file=dev.tfvars` in `envs/dev` deletes the site, its logs and its history. Uat works the same way. Never run it against prod without agreement.

## Problems

| Symptom | Cause and fix |
| --- | --- |
| Terraform says `Plugin did not respond`, and `TF_LOG=debug` shows `certificate signed by unknown authority` | Antivirus HTTPS scanning is intercepting Terraform's local connection to its provider. Avast does this. Run Terraform from AWS CloudShell, or ask whoever manages the computer to exclude Terraform from HTTPS scanning |
| `Not authorized to perform sts:AssumeRoleWithWebIdentity` in GitHub | The subject doesn't match. Compare the repository IDs and the environment name with the role's trust policy |
| Real users get 403 | Look in the WAF log group for the rule name, then add it to `waf_count_only_rules` in the environment's tfvars file |
| Script stops with exit code 8 | An older page is still served. Wait a minute and run it again with `SKIP_BUILD=true` |
| `terraform init` reports `NoSuchBucket` or 403 | The state bucket doesn't exist, belongs to someone else, or you are signed in to the wrong account |
| `This folder is for ...` | The tfvars file belongs to another environment |
