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
  cname      = "jswadvisory.co"
}

output "site_url" {
  value = github_repository_pages.jsw_landing.html_url
}

variable "drive_parent_folder_id" {
  description = "Google Drive parent folder for JSW section photos"
  type        = string
  default     = ""
}

resource "github_actions_variable" "drive_parent_folder" {
  count         = var.drive_parent_folder_id == "" ? 0 : 1
  repository    = github_repository_pages.jsw_landing.repository
  variable_name = "JSW_DRIVE_PARENT_FOLDER_ID"
  value         = var.drive_parent_folder_id
}
