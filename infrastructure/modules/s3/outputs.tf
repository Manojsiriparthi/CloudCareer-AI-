output "bucket_id" {
  description = "Bucket name."
  value       = aws_s3_bucket.this.bucket
}

output "bucket_arn" {
  description = "Bucket ARN."
  value       = aws_s3_bucket.this.arn
}

output "bucket_regional_domain_name" {
  description = "Regional REST endpoint, for use as a CloudFront origin."
  value       = aws_s3_bucket.this.bucket_regional_domain_name
}
