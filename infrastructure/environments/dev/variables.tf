variable "aws_account_id" {
  description = "Account this environment belongs to. Terraform refuses to run against any other."
  type        = string

  validation {
    condition     = can(regex("^[0-9]{12}$", var.aws_account_id))
    error_message = "Enter the 12-digit account ID."
  }
}

variable "aws_region" {
  description = "Region for the site bucket."
  type        = string
  default     = "ap-south-1"
}

variable "github_subjects" {
  description = "Exact GitHub OIDC sub claims allowed to deploy the frontend."
  type        = list(string)

  validation {
    condition     = length(var.github_subjects) > 0 && alltrue([for s in var.github_subjects : can(regex("^repo:[^*?]+:environment:[^*?]+$", s))])
    error_message = "Each subject must name one repository and one GitHub environment, without wildcards."
  }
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
