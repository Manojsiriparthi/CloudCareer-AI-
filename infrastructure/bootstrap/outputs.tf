output "state_bucket" {
  description = "Bucket name for each environment's backend.hcl."
  value       = module.state_bucket.bucket_id
}

output "terraform_role_arns" {
  description = "Role that runs Terraform, by environment."
  value       = { for name, role in module.terraform_role : name => role.role_arn }
}
