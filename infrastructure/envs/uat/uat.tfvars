# This file is committed, so keep account IDs, passwords and keys out of it.
environment = "uat"
aws_region  = "ap-south-1"

# Disposable: terraform destroy may delete the buckets and their files.
force_destroy             = true
waf_log_retention_days    = 30
access_log_retention_days = 30

waf_rate_limit = 3000

# Optional. These can also be set outside Git, for example:
#   export TF_VAR_alarm_emails='["team@example.com"]'
# See docs/deployment.md for the custom domain and GitHub settings.
