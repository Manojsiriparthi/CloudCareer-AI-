# Security properties of the shared modules. They run here so that the modules do
# not each need their own provider download.
mock_provider "aws" {
  source = "../../tests/mocks"
}

mock_provider "aws" {
  alias  = "us_east_1"
  source = "../../tests/mocks"
}

variables {
  aws_account_id  = "123456789012"
  github_subjects = ["repo:example@1/app@2:environment:dev"]
}

run "bucket_is_private" {
  command = plan

  module {
    source = "../../modules/s3"
  }

  variables {
    bucket_name = "example"
  }

  assert {
    condition = alltrue([
      aws_s3_bucket_public_access_block.this.block_public_acls,
      aws_s3_bucket_public_access_block.this.block_public_policy,
      aws_s3_bucket_public_access_block.this.ignore_public_acls,
      aws_s3_bucket_public_access_block.this.restrict_public_buckets,
    ])
    error_message = "All four public access blocks must be on."
  }

  assert {
    condition     = aws_s3_bucket_versioning.this.versioning_configuration[0].status == "Enabled"
    error_message = "Versioning must be on."
  }

  assert {
    condition     = aws_s3_bucket.this.force_destroy == false
    error_message = "Buckets must be protected from deletion by default."
  }
}

run "distribution_uses_https_waf_and_oac" {
  command = apply

  module {
    source = "../../modules/cloudfront"
  }

  variables {
    name_prefix        = "example"
    origin_domain_name = "example.s3.ap-south-1.amazonaws.com"
    web_acl_arn        = "arn:aws:wafv2:us-east-1:123456789012:global/webacl/example/1"
    log_bucket_arn     = "arn:aws:s3:::example-logs"
  }

  assert {
    condition = alltrue(concat(
      [aws_cloudfront_distribution.this.default_cache_behavior[0].viewer_protocol_policy == "redirect-to-https"],
      [for b in aws_cloudfront_distribution.this.ordered_cache_behavior : b.viewer_protocol_policy == "redirect-to-https"],
    ))
    error_message = "Every behavior must redirect to HTTPS."
  }

  assert {
    condition     = aws_cloudfront_distribution.this.web_acl_id == var.web_acl_arn
    error_message = "The web ACL must be attached."
  }

  assert {
    condition     = alltrue([for o in aws_cloudfront_distribution.this.origin : o.origin_access_control_id == aws_cloudfront_origin_access_control.this.id])
    error_message = "The origin must use Origin Access Control."
  }

  assert {
    condition     = alltrue([for r in aws_cloudfront_distribution.this.custom_error_response : r.response_code == r.error_code])
    error_message = "Errors must keep their status code, so blocked requests are not reported as successful."
  }
}

run "web_acl_has_required_rules" {
  command = plan

  module {
    source = "../../modules/waf"
  }

  variables {
    name_prefix = "example"
  }

  assert {
    condition     = aws_wafv2_web_acl.this.scope == "CLOUDFRONT"
    error_message = "The web ACL must have CLOUDFRONT scope."
  }

  assert {
    condition = length(setsubtract(
      ["rate-limit-per-ip", "AWSManagedRulesCommonRuleSet", "AWSManagedRulesKnownBadInputsRuleSet"],
      [for r in aws_wafv2_web_acl.this.rule : r.name],
    )) == 0
    error_message = "A required rule is missing."
  }
}
