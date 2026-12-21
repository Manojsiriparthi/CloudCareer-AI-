# Infrastructure

| Root | Purpose | State |
| --- | --- | --- |
| `bootstrap/` | State bucket, GitHub OIDC provider, one Terraform role and permissions boundary per environment. Run once per account | `bootstrap/terraform.tfstate` |
| `environments/dev/` | Dev frontend. Can be destroyed; logs kept 7 days | `dev/frontend.tfstate` |
| `environments/prod/` | Prod frontend. Buckets protected from deletion; logs kept 90 days | `prod/frontend.tfstate` |

| Module | Creates |
| --- | --- |
| `s3` | Private, encrypted, versioned bucket with a TLS-only policy and lifecycle rules. Used for the site, logs and state |
| `cloudfront` | Distribution, Origin Access Control, SPA rewrite function, security headers and access logging |
| `waf` | Web ACL with a rate limit and AWS managed rules, and its log group. Needs a us-east-1 provider |
| `iam` | Role that one GitHub environment can assume through OIDC, with an optional permissions boundary |
| `monitoring` | Alarms, SNS topic and dashboard. Needs a us-east-1 provider |
| `frontend-site` | Joins the modules above into one site. Environments call only this one |

Every variable and output has a description in the module's `variables.tf` and `outputs.tf`.

## Who can do what

| Identity | Can | Cannot |
| --- | --- | --- |
| CloudFront distribution | Read the site bucket | Write to it, or read any other bucket |
| `<env>-frontend-deployer` role | Upload site files and invalidate the cache | Change infrastructure |
| `terraform-<env>` role | Manage this environment's resources and state | Change its own permissions, use the other environment's state, or create a role without the boundary |

CloudFront ARNs contain generated IDs, so if dev and prod share an account, each Terraform role can also change the other's distribution. Use one account per environment for full isolation.

## Check changes

```bash
terraform fmt -check -recursive
cd environments/dev
terraform init -backend=false
terraform validate
terraform test        # mocked AWS: no credentials, creates nothing
```

Mocked tests check configuration and wiring. They can't show that AWS will accept a change, so read a real `terraform plan` before you apply.

Commit `.terraform.lock.hcl` files. Never commit `terraform.tfvars`, `backend.hcl` or state.
