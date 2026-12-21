module "frontend" {
  source = "../../modules/frontend-site"

  providers = {
    aws           = aws
    aws.us_east_1 = aws.us_east_1
  }

  environment               = var.environment
  force_destroy             = var.force_destroy
  waf_rate_limit            = var.waf_rate_limit
  waf_count_only_rules      = var.waf_count_only_rules
  waf_log_retention_days    = var.waf_log_retention_days
  access_log_retention_days = var.access_log_retention_days
  alarm_emails              = var.alarm_emails
  aliases                   = var.aliases
  acm_certificate_arn       = var.acm_certificate_arn
  github_subjects           = var.github_subjects
}
