variable "project" {
  description = "Project name, used as the first part of every resource name."
  type        = string
  default     = "cloudcareer-ai"
}

variable "environment" {
  description = "Environment name."
  type        = string

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "environment must be dev or prod."
  }
}

variable "github_subjects" {
  description = "Exact GitHub OIDC sub claims allowed to deploy the frontend."
  type        = list(string)
}

variable "permissions_boundary_arn" {
  description = "Boundary for the deployer role, created by bootstrap/. The Terraform role can only create roles that carry it."
  type        = string
}

variable "force_destroy" {
  description = "Allow buckets to be deleted while they hold objects. For disposable environments only."
  type        = bool
  default     = false
}

variable "aliases" {
  description = "Custom domain names. Leave empty to use the cloudfront.net address."
  type        = list(string)
  default     = []
}

variable "acm_certificate_arn" {
  description = "ACM certificate in us-east-1 for the aliases."
  type        = string
  default     = null
}

variable "alarm_emails" {
  description = "Addresses that receive alarms."
  type        = list(string)
  default     = []
}

variable "waf_rate_limit" {
  description = "Requests allowed per IP address in 5 minutes."
  type        = number
  default     = 3000
}

variable "waf_count_only_rules" {
  description = "Managed rules to count instead of block, by rule group."
  type        = map(list(string))
  default     = {}
}

variable "waf_log_retention_days" {
  description = "Days to keep WAF logs."
  type        = number
  default     = 30
}

variable "access_log_retention_days" {
  description = "Days to keep CloudFront access logs, which contain visitor IP addresses."
  type        = number
  default     = 30
}
