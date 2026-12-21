module "frontend" {
  source = "../../modules/frontend-site"

  providers = {
    aws           = aws
    aws.us_east_1 = aws.us_east_1
  }

  environment              = "dev"
  github_subjects          = var.github_subjects
  permissions_boundary_arn = "arn:aws:iam::${var.aws_account_id}:policy/cloudcareer-ai-boundary-dev"
  alarm_emails             = var.alarm_emails
  aliases                  = var.aliases
  acm_certificate_arn      = var.acm_certificate_arn

  # Dev is disposable: allow teardown and keep logs briefly.
  force_destroy             = true
  waf_log_retention_days    = 7
  access_log_retention_days = 7
}
