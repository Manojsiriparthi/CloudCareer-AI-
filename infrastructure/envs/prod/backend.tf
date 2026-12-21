# All environments share one state bucket. The key keeps their state separate.
# Terraform does not allow variables here.
terraform {
  backend "s3" {
    bucket       = "cloudcareer-ai-terraform-state"
    key          = "prod/frontend.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}
