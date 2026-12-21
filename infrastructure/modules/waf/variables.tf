variable "name_prefix" {
  description = "Prefix for resource names, such as cloudcareer-ai-dev."
  type        = string
}

variable "rate_limit" {
  description = "Requests allowed per IP address in 5 minutes. Mobile carriers and offices share addresses, so avoid low values."
  type        = number
  default     = 3000

  validation {
    condition     = var.rate_limit >= 500
    error_message = "A limit below 500 would block people who share an IP address."
  }
}

variable "count_only_rules" {
  description = "Rules to count instead of block, by managed rule group. Use it to stop a false positive without dropping the group."
  type        = map(list(string))
  default     = {}
}

variable "log_retention_days" {
  description = "Days to keep WAF logs."
  type        = number
  default     = 30
}
