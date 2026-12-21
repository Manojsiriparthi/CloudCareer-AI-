terraform {
  required_version = ">= 1.11.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.75"
    }
  }

  # The bucket name contains the account ID, so it comes from backend.hcl,
  # which is not committed. See backend.hcl.example.
  backend "s3" {
    key          = "prod/frontend.tfstate"
    encrypt      = true
    use_lockfile = true
  }
}

provider "aws" {
  region              = var.aws_region
  allowed_account_ids = [var.aws_account_id]

  default_tags {
    tags = local.tags
  }
}

provider "aws" {
  alias               = "us_east_1"
  region              = "us-east-1"
  allowed_account_ids = [var.aws_account_id]

  default_tags {
    tags = local.tags
  }
}

locals {
  tags = {
    Project     = "cloudcareer-ai"
    Environment = "prod"
    ManagedBy   = "terraform"
  }
}
