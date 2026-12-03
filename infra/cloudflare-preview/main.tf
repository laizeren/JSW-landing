terraform {
  required_version = ">= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.12"
    }
  }
}

variable "cloudflare_account_id" {
  description = "Cloudflare account ID for the Pages project."
  type        = string
}

provider "cloudflare" {}

resource "cloudflare_pages_project" "client_preview" {
  account_id        = var.cloudflare_account_id
  name              = "jsw-advisory-client-preview"
  production_branch = "main"

}

output "preview_url" {
  description = "Public Cloudflare Pages preview URL."
  value       = "https://${cloudflare_pages_project.client_preview.name}.pages.dev"
}
