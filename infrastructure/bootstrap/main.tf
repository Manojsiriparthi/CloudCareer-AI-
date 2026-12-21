locals {
  project           = "cloudcareer-ai"
  oidc_provider_arn = "arn:aws:iam::${var.aws_account_id}:oidc-provider/token.actions.githubusercontent.com"
  state_bucket_name = "${local.project}-tfstate-${var.aws_account_id}"
  state_bucket_arn  = "arn:aws:s3:::${local.state_bucket_name}"
}

module "state_bucket" {
  source = "../modules/s3"

  bucket_name                       = local.state_bucket_name
  noncurrent_version_retention_days = 90
}

resource "aws_iam_openid_connect_provider" "github" {
  count = var.create_oidc_provider ? 1 : 0

  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

# The most any role created by an environment's Terraform role can ever do.
resource "aws_iam_policy" "boundary" {
  for_each = var.environments

  name        = "${local.project}-boundary-${each.key}"
  description = "Permissions boundary for roles created by ${each.key} Terraform"
  policy      = data.aws_iam_policy_document.boundary[each.key].json
}

# Named outside the <project>-<environment>-* pattern that the role may manage, so
# it cannot change its own permissions.
module "terraform_role" {
  source   = "../modules/iam"
  for_each = var.environments

  role_name         = "${local.project}-terraform-${each.key}"
  description       = "Runs Terraform for the ${each.key} frontend"
  oidc_provider_arn = local.oidc_provider_arn
  github_subjects   = each.value
  policy_json       = data.aws_iam_policy_document.terraform[each.key].json

  depends_on = [aws_iam_openid_connect_provider.github]
}
