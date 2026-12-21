# Uses the real provider so policies are rendered as AWS would receive them.
# Nothing is created and no AWS call is made: every run is a plan with fake keys.
provider "aws" {
  region                      = "ap-south-1"
  access_key                  = "test"
  secret_key                  = "test"
  skip_credentials_validation = true
  skip_metadata_api_check     = true
  skip_requesting_account_id  = true
}

variables {
  aws_account_id = "123456789012"
  environments = {
    dev  = ["repo:example@1/app@2:environment:dev-infrastructure"]
    prod = ["repo:example@1/app@2:environment:prod-infrastructure"]
  }
}

run "roles_are_isolated_and_bounded" {
  command = plan

  assert {
    condition     = !strcontains(aws_iam_policy.boundary["dev"].policy, "-prod-") && !strcontains(aws_iam_policy.boundary["prod"].policy, "-dev-")
    error_message = "A boundary reaches into the other environment."
  }

  assert {
    condition     = !strcontains(aws_iam_policy.boundary["dev"].policy, "iam:")
    error_message = "Roles created by Terraform must not be able to change IAM."
  }

  # AWS allows 10,240 characters of inline policy per role, not counting whitespace.
  assert {
    condition     = alltrue([for p in data.aws_iam_policy_document.terraform : length(p.minified_json) < 10240])
    error_message = "The Terraform role policy is too large for an inline policy."
  }
}

run "terraform_role_cannot_escalate" {
  command = plan

  assert {
    condition = alltrue(flatten([
      for env, doc in data.aws_iam_policy_document.terraform : [
        for s in jsondecode(doc.json).Statement : try(s.Condition.StringEquals["iam:PermissionsBoundary"], "") == "arn:aws:iam::123456789012:policy/cloudcareer-ai-boundary-${env}"
        if contains(flatten([s.Action]), "iam:CreateRole") || contains(flatten([s.Action]), "iam:PutRolePolicy")
      ]
    ]))
    error_message = "Creating or changing a role must require the permissions boundary."
  }

  assert {
    condition     = alltrue([for doc in data.aws_iam_policy_document.terraform : !strcontains(doc.json, "iam:*") && !strcontains(doc.json, "iam:DeleteRolePermissionsBoundary")])
    error_message = "The Terraform role must not be able to remove the boundary."
  }
}

run "only_dev_can_be_emptied" {
  command = plan

  assert {
    condition     = strcontains(data.aws_iam_policy_document.terraform["dev"].json, "s3:DeleteObjectVersion") && !strcontains(data.aws_iam_policy_document.terraform["prod"].json, "s3:DeleteObjectVersion")
    error_message = "Terraform must be able to empty dev buckets and must not be able to empty prod buckets."
  }
}

run "rejects_wildcard_subjects" {
  command = plan

  variables {
    environments = { dev = ["repo:example/*:environment:dev"] }
  }

  expect_failures = [var.environments]
}
