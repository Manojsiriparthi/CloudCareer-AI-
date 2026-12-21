output "web_acl_arn" {
  description = "Web ACL ARN to attach to a CloudFront distribution."
  value       = aws_wafv2_web_acl.this.arn

  # The distribution should not go live before logging is on.
  depends_on = [aws_wafv2_web_acl_logging_configuration.this]
}

output "metric_name" {
  description = "CloudWatch metric name of the web ACL."
  value       = "${var.name_prefix}-frontend"
}

output "log_group_name" {
  description = "Log group that holds blocked and counted requests."
  value       = aws_cloudwatch_log_group.waf.name
}
