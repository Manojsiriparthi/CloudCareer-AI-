output "frontend_bucket" {
  description = "Value for FRONTEND_BUCKET."
  value       = module.site_bucket.bucket_id
}

output "cloudfront_distribution_id" {
  description = "Value for CLOUDFRONT_DISTRIBUTION_ID."
  value       = module.cloudfront.distribution_id
}

output "application_url" {
  description = "HTTPS address of the application."
  value       = module.cloudfront.url
}

output "distribution_domain_name" {
  description = "Target for DNS records when a custom domain is used."
  value       = module.cloudfront.distribution_domain_name
}

output "deployer_role_arn" {
  description = "Value for AWS_DEPLOY_ROLE_ARN in the GitHub environment. Null when github_subjects is empty."
  value       = one(module.deployer_role[*].role_arn)
}

output "waf_log_group" {
  description = "Log group for blocked and counted requests, in us-east-1."
  value       = module.waf.log_group_name
}

output "dashboard_name" {
  description = "CloudWatch dashboard, in us-east-1."
  value       = module.monitoring.dashboard_name
}
