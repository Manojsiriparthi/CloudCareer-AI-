variable "bucket_name" {
  description = "Globally unique bucket name."
  type        = string
}

variable "policy_documents" {
  description = "Extra bucket policy documents (JSON) merged with the TLS-only rule."
  type        = list(string)
  default     = []
}

variable "force_destroy" {
  description = "Allow Terraform to delete the bucket while it still holds objects. Keep false in prod."
  type        = bool
  default     = false
}

variable "noncurrent_version_retention_days" {
  description = "Days to keep replaced or deleted object versions. This is the rollback window."
  type        = number
  default     = 30
}

variable "expire_objects_after_days" {
  description = "Delete current objects after this many days. Null keeps them; set it for log buckets."
  type        = number
  default     = null
}
