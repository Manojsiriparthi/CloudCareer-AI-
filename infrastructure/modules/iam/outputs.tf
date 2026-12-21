output "role_arn" {
  description = "Role ARN, for the GitHub environment variable that the workflow reads."
  value       = aws_iam_role.this.arn
}
