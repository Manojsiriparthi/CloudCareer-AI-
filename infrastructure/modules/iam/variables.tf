variable "role_name" {
  description = "Name of the role."
  type        = string
}

variable "description" {
  description = "What the role is for."
  type        = string
}

variable "oidc_provider_arn" {
  description = "ARN of the account's GitHub Actions OIDC provider."
  type        = string
}

variable "github_subjects" {
  description = "Exact OIDC sub claims allowed to assume the role, such as repo:owner/name:environment:dev."
  type        = list(string)

  validation {
    condition     = length(var.github_subjects) > 0 && alltrue([for s in var.github_subjects : can(regex("^repo:[^*?]+:environment:[^*?]+$", s))])
    error_message = "Each subject must name one repository and one GitHub environment, without wildcards."
  }
}

variable "policy_json" {
  description = "Permissions policy as JSON."
  type        = string
}

variable "permissions_boundary_arn" {
  description = "Permissions boundary for the role, if any."
  type        = string
  default     = null
}
