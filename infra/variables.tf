variable "account_id" {
  type        = string
  description = "Cloudflare account ID"
}

variable "owner_email" {
  type        = string
  description = "Only this email address can open the stats page"
}

variable "site_domain" {
  type    = string
  default = "lekankoku.com"
}
