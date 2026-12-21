variable "name_prefix" {
  description = "Prefix for resource names, such as cloudcareer-ai-dev."
  type        = string
}

variable "distribution_id" {
  description = "CloudFront distribution to watch."
  type        = string
}

variable "function_name" {
  description = "CloudFront Function to watch."
  type        = string
}

variable "web_acl_metric_name" {
  description = "Metric name of the WAF web ACL."
  type        = string
}

variable "alarm_emails" {
  description = "Addresses that receive alarms. AWS emails each one a confirmation link first."
  type        = list(string)
  default     = []
}

variable "server_error_rate_threshold" {
  description = "Percentage of 5xx responses that raises an alarm."
  type        = number
  default     = 1
}

variable "client_error_rate_threshold" {
  description = "Percentage of 4xx responses that raises an alarm. Bots cause some 4xx, so keep it well above zero."
  type        = number
  default     = 20
}

variable "blocked_requests_threshold" {
  description = "Requests blocked by WAF in 5 minutes that raise an alarm."
  type        = number
  default     = 500
}
