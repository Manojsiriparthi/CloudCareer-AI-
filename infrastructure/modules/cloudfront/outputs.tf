output "distribution_id" {
  description = "Distribution ID, used for invalidations and metrics."
  value       = aws_cloudfront_distribution.this.id
}

output "distribution_arn" {
  description = "Distribution ARN, used in the bucket policy."
  value       = aws_cloudfront_distribution.this.arn
}

output "url" {
  description = "HTTPS address of the application."
  value       = "https://${try(var.aliases[0], aws_cloudfront_distribution.this.domain_name)}"
}

output "distribution_domain_name" {
  description = "CloudFront domain name, the target for DNS records."
  value       = aws_cloudfront_distribution.this.domain_name
}

output "function_name" {
  description = "Name of the SPA rewrite function, used for metrics."
  value       = aws_cloudfront_function.spa_rewrite.name
}
