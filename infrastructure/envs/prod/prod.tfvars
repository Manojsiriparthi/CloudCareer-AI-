# This file is committed, so keep account IDs, passwords and keys out of it.
environment = "prod"
aws_region  = "ap-south-1"

# Protected: the buckets must be emptied by hand before they can be deleted.
force_destroy             = false
waf_log_retention_days    = 90
access_log_retention_days = 90

waf_rate_limit = 3000

# Optional. These can also be set outside Git, for example:
#   export TF_VAR_alarm_emails='["team@example.com"]'
# See docs/deployment.md for the custom domain and GitHub settings.
