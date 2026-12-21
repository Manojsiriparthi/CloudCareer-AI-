data "aws_caller_identity" "current" {}

locals {
  account_id  = data.aws_caller_identity.current.account_id
  name_prefix = "${var.project}-${var.environment}"
}

module "site_bucket" {
  source = "../s3"

  bucket_name      = "${local.name_prefix}-frontend-${local.account_id}"
  force_destroy    = var.force_destroy
  policy_documents = [data.aws_iam_policy_document.cloudfront_read.json]
}

module "log_bucket" {
  source    = "../s3"
  providers = { aws = aws.us_east_1 }

  bucket_name                       = "${local.name_prefix}-access-logs-${local.account_id}"
  force_destroy                     = var.force_destroy
  expire_objects_after_days         = var.access_log_retention_days
  noncurrent_version_retention_days = 1
  policy_documents                  = [data.aws_iam_policy_document.log_delivery.json]
}

module "waf" {
  source    = "../waf"
  providers = { aws = aws.us_east_1 }

  name_prefix        = local.name_prefix
  rate_limit         = var.waf_rate_limit
  count_only_rules   = var.waf_count_only_rules
  log_retention_days = var.waf_log_retention_days
}

module "cloudfront" {
  source    = "../cloudfront"
  providers = { aws = aws.us_east_1 }

  name_prefix         = local.name_prefix
  origin_domain_name  = module.site_bucket.bucket_regional_domain_name
  web_acl_arn         = module.waf.web_acl_arn
  log_bucket_arn      = module.log_bucket.bucket_arn
  aliases             = var.aliases
  acm_certificate_arn = var.acm_certificate_arn
}

module "monitoring" {
  source    = "../monitoring"
  providers = { aws = aws.us_east_1 }

  name_prefix         = local.name_prefix
  distribution_id     = module.cloudfront.distribution_id
  function_name       = module.cloudfront.function_name
  web_acl_metric_name = module.waf.metric_name
  alarm_emails        = var.alarm_emails
}

# Publishes content only. It cannot change infrastructure; the Terraform role
# created in bootstrap/ does that.
module "deployer_role" {
  source = "../iam"

  role_name                = "${local.name_prefix}-frontend-deployer"
  description              = "Uploads the ${var.environment} frontend and invalidates its CDN cache"
  oidc_provider_arn        = "arn:aws:iam::${local.account_id}:oidc-provider/token.actions.githubusercontent.com"
  github_subjects          = var.github_subjects
  permissions_boundary_arn = var.permissions_boundary_arn
  policy_json              = data.aws_iam_policy_document.deployer.json
}
