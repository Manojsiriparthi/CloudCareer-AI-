variable "name_prefix" {
  description = "Prefix for resource names, such as cloudcareer-ai-dev."
  type        = string
}

variable "origin_domain_name" {
  description = "Regional REST endpoint of the private site bucket."
  type        = string
}

variable "web_acl_arn" {
  description = "ARN of a CLOUDFRONT-scope WAF web ACL."
  type        = string
}

variable "log_bucket_arn" {
  description = "ARN of the bucket that receives access logs."
  type        = string
}

variable "price_class" {
  description = "Edge locations to use. PriceClass_200 is the cheapest class that includes India."
  type        = string
  default     = "PriceClass_200"
}

variable "aliases" {
  description = "Custom domain names. Needs acm_certificate_arn."
  type        = list(string)
  default     = []

  validation {
    condition     = (length(var.aliases) > 0) == (var.acm_certificate_arn != null)
    error_message = "Set aliases and acm_certificate_arn together, or leave both unset."
  }
}

variable "acm_certificate_arn" {
  description = "ARN of an ACM certificate in us-east-1 that covers every alias."
  type        = string
  default     = null
}

# Keep in step with frontend/security-headers.ts. A frontend test compares them.
# Phase 2 adds the API and Cognito origins to connect-src.
variable "content_security_policy" {
  description = "Content-Security-Policy header value."
  type        = string
  default     = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
}
