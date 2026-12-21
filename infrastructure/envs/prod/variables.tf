variable "environment" {
  description = "Environment name. Must match this folder, so another environment's tfvars file is rejected."
  type        = string

  validation {
    condition     = var.environment == "prod"
    error_message = "This folder is for prod. Use -var-file=prod.tfvars."
  }
}

variable "aws_region" {
  description = "Region for the site bucket."
  type        = string
}

variable "force_destroy" {
  description = "Allow terraform destroy to delete buckets that still hold files."
  type        = bool
}

variable "waf_rate_limit" {
  description = "Requests allowed per IP address in 5 minutes."
  type        = number
}

variable "waf_count_only_rules" {
  description = "Managed rules to count instead of block, by rule group. Use it when a rule blocks real users."
  type        = map(list(string))
  default     = {}
}

variable "waf_log_retention_days" {
  description = "Days to keep WAF logs."
  type        = number
}

variable "access_log_retention_days" {
  description = "Days to keep CloudFront access logs, which contain visitor IP addresses."
  type        = number
}

variable "alarm_emails" {
  description = "Addresses that receive alarms."
  type        = list(string)
  default     = []
}

variable "aliases" {
  description = "Custom domain names. Leave empty to use the cloudfront.net address."
  type        = list(string)
  default     = []

  validation {
    condition     = (length(var.aliases) > 0) == (var.acm_certificate_arn != null)
    error_message = "Set aliases and acm_certificate_arn together, or leave both unset."
  }
}

variable "acm_certificate_arn" {
  description = "ACM certificate in us-east-1 for the aliases."
  type        = string
  default     = null
}

variable "github_subjects" {
  description = "Exact GitHub OIDC sub claims allowed to deploy the frontend. Leave empty to create no GitHub role."
  type        = list(string)
  default     = []

  validation {
    condition     = alltrue([for s in var.github_subjects : can(regex("^repo:[^*?]+:environment:[^*?]+$", s))])
    error_message = "Each subject must name one repository and one GitHub environment, without wildcards."
  }
}
