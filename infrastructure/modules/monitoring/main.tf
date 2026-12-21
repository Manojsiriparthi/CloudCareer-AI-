data "aws_caller_identity" "current" {}

locals {
  distribution = { DistributionId = var.distribution_id, Region = "Global" }
  web_acl      = { WebACL = var.web_acl_metric_name, Rule = "ALL" }

  alarms = {
    server-errors = {
      description = "More than ${var.server_error_rate_threshold}% of requests return 5xx. Check the origin bucket policy and the AWS Health Dashboard."
      namespace   = "AWS/CloudFront"
      metric      = "5xxErrorRate"
      statistic   = "Average"
      threshold   = var.server_error_rate_threshold
      dimensions  = local.distribution
    }
    client-errors = {
      description = "More than ${var.client_error_rate_threshold}% of requests return 4xx. Check for missing files after a deployment and for WAF false positives."
      namespace   = "AWS/CloudFront"
      metric      = "4xxErrorRate"
      statistic   = "Average"
      threshold   = var.client_error_rate_threshold
      dimensions  = local.distribution
    }
    waf-blocks = {
      description = "WAF blocked more than ${var.blocked_requests_threshold} requests in 5 minutes. This is an attack or a rule that blocks real users."
      namespace   = "AWS/WAFV2"
      metric      = "BlockedRequests"
      statistic   = "Sum"
      threshold   = var.blocked_requests_threshold
      dimensions  = local.web_acl
    }
    rewrite-function-errors = {
      description = "The SPA rewrite function is failing, so application routes may not load."
      namespace   = "AWS/CloudFront"
      metric      = "FunctionExecutionErrors"
      statistic   = "Sum"
      threshold   = 0
      dimensions  = { FunctionName = var.function_name, Region = "Global" }
    }
  }

  widgets = [
    {
      title = "Requests"
      stat  = "Sum"
      metrics = [
        ["AWS/CloudFront", "Requests", "DistributionId", var.distribution_id, "Region", "Global"],
      ]
    },
    {
      title = "Error rate (%)"
      stat  = "Average"
      metrics = [
        ["AWS/CloudFront", "4xxErrorRate", "DistributionId", var.distribution_id, "Region", "Global"],
        ["AWS/CloudFront", "5xxErrorRate", "DistributionId", var.distribution_id, "Region", "Global"],
      ]
    },
    {
      title = "Data downloaded (bytes)"
      stat  = "Sum"
      metrics = [
        ["AWS/CloudFront", "BytesDownloaded", "DistributionId", var.distribution_id, "Region", "Global"],
      ]
    },
    {
      title = "WAF requests"
      stat  = "Sum"
      metrics = [
        ["AWS/WAFV2", "AllowedRequests", "WebACL", var.web_acl_metric_name, "Rule", "ALL"],
        ["AWS/WAFV2", "BlockedRequests", "WebACL", var.web_acl_metric_name, "Rule", "ALL"],
      ]
    },
  ]
}

# Alarm text only, nothing sensitive. CloudWatch cannot publish through the free
# aws/sns key, and a customer-managed key would add a monthly charge.
#trivy:ignore:AWS-0095
resource "aws_sns_topic" "alarms" {
  name = "${var.name_prefix}-frontend-alarms"
}

data "aws_iam_policy_document" "alarms_topic" {
  statement {
    actions   = ["sns:Publish"]
    resources = [aws_sns_topic.alarms.arn]

    principals {
      type        = "Service"
      identifiers = ["cloudwatch.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "aws:SourceAccount"
      values   = [data.aws_caller_identity.current.account_id]
    }
  }
}

resource "aws_sns_topic_policy" "alarms" {
  arn    = aws_sns_topic.alarms.arn
  policy = data.aws_iam_policy_document.alarms_topic.json
}

resource "aws_sns_topic_subscription" "email" {
  for_each = toset(var.alarm_emails)

  topic_arn = aws_sns_topic.alarms.arn
  protocol  = "email"
  endpoint  = each.value
}

resource "aws_cloudwatch_metric_alarm" "this" {
  for_each = local.alarms

  alarm_name          = "${var.name_prefix}-${each.key}"
  alarm_description   = each.value.description
  namespace           = each.value.namespace
  metric_name         = each.value.metric
  dimensions          = each.value.dimensions
  statistic           = each.value.statistic
  period              = 300
  evaluation_periods  = 3
  datapoints_to_alarm = 2
  comparison_operator = "GreaterThanThreshold"
  threshold           = each.value.threshold
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alarms.arn]
  ok_actions          = [aws_sns_topic.alarms.arn]
}

resource "aws_cloudwatch_dashboard" "this" {
  dashboard_name = "${var.name_prefix}-frontend"

  dashboard_body = jsonencode({
    widgets = [
      for index, widget in local.widgets : {
        type   = "metric"
        x      = (index % 2) * 12
        y      = floor(index / 2) * 6
        width  = 12
        height = 6
        properties = {
          title   = widget.title
          region  = "us-east-1"
          stat    = widget.stat
          period  = 300
          view    = "timeSeries"
          metrics = widget.metrics
        }
      }
    ]
  })
}
