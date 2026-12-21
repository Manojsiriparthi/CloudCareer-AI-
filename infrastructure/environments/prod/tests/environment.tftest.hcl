# Applies the whole environment to mocked AWS APIs, which checks that every
# reference between modules resolves. Needs no credentials and creates nothing.
mock_provider "aws" {
  source = "../../tests/mocks"
}

mock_provider "aws" {
  alias  = "us_east_1"
  source = "../../tests/mocks"
}

variables {
  aws_account_id  = "123456789012"
  github_subjects = ["repo:example@1/app@2:environment:prod"]
}

run "applies" {
  command = apply

  assert {
    condition     = output.frontend_bucket == "cloudcareer-ai-prod-frontend-123456789012"
    error_message = "Unexpected bucket name: ${output.frontend_bucket}"
  }

  assert {
    condition     = output.waf_log_group == "aws-waf-logs-cloudcareer-ai-prod"
    error_message = "WAF rejects log groups without the aws-waf-logs- prefix."
  }

  assert {
    condition     = startswith(output.application_url, "https://")
    error_message = "The application URL must use HTTPS."
  }
}

run "rejects_wildcard_github_subject" {
  command = plan

  variables {
    github_subjects = ["repo:example/*:environment:prod"]
  }

  expect_failures = [var.github_subjects]
}

run "rejects_domain_without_certificate" {
  command = plan

  variables {
    aliases = ["app.example.com"]
  }

  expect_failures = [var.aliases]
}
