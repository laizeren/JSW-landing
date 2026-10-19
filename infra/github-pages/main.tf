terraform {
  required_version = ">= 1.5.0"

  required_providers {
    github = {
      source  = "integrations/github"
      version = "~> 6.0"
    }
  }
}

provider "github" {
  owner = "laizeren"
}

resource "github_repository_pages" "jsw_landing" {
  repository = "JSW-landing"
  build_type = "workflow"
}

output "site_url" {
  value = github_repository_pages.jsw_landing.html_url
}
