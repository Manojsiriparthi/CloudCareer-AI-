variable "aws_account_id" {
  description = "Account to bootstrap. Terraform refuses to run against any other."
  type        = string

  validation {
    condition     = can(regex("^[0-9]{12}$", var.aws_account_id))
    error_message = "Enter the 12-digit account ID."
  }
}

variable "aws_region" {
  description = "Region for the state bucket."
  type        = string
  default     = "ap-south-1"
}

variable "environments" {
  description = "Environments hosted in this account, each with the GitHub OIDC sub claims allowed to run Terraform for it."
  type        = map(list(string))

  validation {
    condition     = alltrue([for name in keys(var.environments) : contains(["dev", "prod"], name)])
    error_message = "Environment names must be dev or prod."
  }

  validation {
    condition     = alltrue([for subject in flatten(values(var.environments)) : can(regex("^repo:[^*?]+:environment:[^*?]+$", subject))])
    error_message = "Each subject must name one repository and one GitHub environment, without wildcards."
  }
}

variable "create_oidc_provider" {
  description = "Create the GitHub OIDC provider. Set to false if the account already has one, because an account can hold only one."
  type        = bool
  default     = true
}
