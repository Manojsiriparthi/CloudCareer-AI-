# Infrastructure

```
modules/    reusable building blocks
envs/       one folder per environment: dev, uat, prod
```

## Environments

Each folder has the same files. Only the tfvars file, the state key and the environment name check differ.

| File | Purpose |
| --- | --- |
| `backend.tf` | Where state is kept: one shared bucket, one key per environment |
| `main.tf` | Calls the `frontend-site` module |
| `variables.tf`, `outputs.tf`, `versions.tf` | Inputs, results, and provider settings |
| `<env>.tfvars` | This environment's settings |

| Setting | dev | uat | prod |
| --- | --- | --- | --- |
| State key | `dev/frontend.tfstate` | `uat/frontend.tfstate` | `prod/frontend.tfstate` |
| Destroy can delete files | Yes | Yes | No |
| Logs kept | 7 days | 30 days | 90 days |

```bash
cd envs/dev
terraform init
terraform plan -var-file=dev.tfvars -out=change.tfplan
terraform apply change.tfplan
```

Create the state bucket first. See [docs/deployment.md](../docs/deployment.md).

## Modules

| Module | Creates |
| --- | --- |
| `s3` | Private, encrypted, versioned bucket with a TLS-only policy and lifecycle rules. Used for the site and its logs |
| `cloudfront` | Distribution, Origin Access Control, SPA rewrite function, security headers and access logging |
| `waf` | Web ACL with a rate limit and AWS managed rules, and its log group. Needs a us-east-1 provider |
| `iam` | Role that one GitHub environment can assume through OIDC |
| `monitoring` | Alarms, SNS topic and dashboard. Needs a us-east-1 provider |
| `frontend-site` | Joins the modules above into one site. Environments call only this one |

## Who can do what

| Identity | Can | Cannot |
| --- | --- | --- |
| CloudFront distribution | Read its own site bucket | Write to it, or read any other bucket |
| `<env>-frontend-deployer` role, created only when `github_subjects` is set | Upload site files and invalidate the cache | Change infrastructure |
| You, signed in through AWS SSO | Run Terraform | |

## Check changes

```bash
terraform fmt -check -recursive
cd envs/dev && terraform init -backend=false && terraform validate
```

This doesn't show that AWS will accept a change, so read the plan before you apply. Commit `.terraform.lock.hcl` files. Never commit state, or put secrets in a tfvars file.
