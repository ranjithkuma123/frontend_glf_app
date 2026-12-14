terraform {
  required_version = ">= 1.7.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.60"
    }
  }
}

variable "environment" {
  type    = string
  default = "production"
}

variable "aws_region" {
  type    = string
  default = "us-east-1"
}

provider "aws" {
  region = var.aws_region
}

# Private encrypted S3 bucket for WhatsApp media and contact import uploads
resource "aws_s3_bucket" "private_media" {
  bucket = "pulsewa-private-media-${var.environment}"
}

resource "aws_s3_bucket_public_access_block" "private_media_block" {
  bucket                  = aws_s3_bucket.private_media.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "private_media_sse" {
  bucket = aws_s3_bucket.private_media.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "import_cleanup" {
  bucket = aws_s3_bucket.private_media.id
  rule {
    id     = "expire-temp-imports"
    status = "Enabled"
    filter {
      prefix = "tenants/"
    }
    expiration {
      days = 30
    }
  }
}
