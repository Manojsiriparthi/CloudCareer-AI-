output "frontend_bucket" {
  description = "Value for FRONTEND_BUCKET."
  value       = module.frontend.frontend_bucket
}

output "cloudfront_distribution_id" {
  description = "Value for CLOUDFRONT_DISTRIBUTION_ID."
  value       = module.frontend.cloudfront_distribution_id
}

output "application_url" {
  description = "HTTPS address of the application."
  value       = module.frontend.application_url
}

output "distribution_domain_name" {
  description = "Target for DNS records when a custom domain is used."
  value       = module.frontend.distribution_domain_name
}

output "deployer_role_arn" {
  description = "Value for AWS_DEPLOY_ROLE_ARN in the GitHub environment. Null when github_subjects is empty."
  value       = module.frontend.deployer_role_arn
}

output "waf_log_group" {
  description = "Log group for blocked and counted requests, in us-east-1."
  value       = module.frontend.waf_log_group
}

output "dashboard_name" {
  description = "CloudWatch dashboard, in us-east-1."
  value       = module.frontend.dashboard_name
}
