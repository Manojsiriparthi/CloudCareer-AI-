module "frontend" {
  source = "../../modules/frontend-site"

  providers = {
    aws           = aws
    aws.us_east_1 = aws.us_east_1
  }

  environment              = "prod"
  github_subjects          = var.github_subjects
  permissions_boundary_arn = "arn:aws:iam::${var.aws_account_id}:policy/cloudcareer-ai-boundary-prod"
  alarm_emails             = var.alarm_emails
  aliases                  = var.aliases
  acm_certificate_arn      = var.acm_certificate_arn

  # Prod buckets must be emptied by hand before they can be deleted.
  force_destroy             = false
  waf_log_retention_days    = 90
  access_log_retention_days = 90
}
