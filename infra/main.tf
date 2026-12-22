provider "cloudflare" {}

data "cloudflare_zero_trust_organization" "current" {
  account_id = var.account_id
}

data "cloudflare_zero_trust_access_identity_providers" "all" {
  account_id = var.account_id
}

locals {
  one_time_pin_id = one([
    for provider in data.cloudflare_zero_trust_access_identity_providers.all.result : provider.id
    if provider.type == "onetimepin"
  ])
}

resource "cloudflare_d1_database" "clicks" {
  account_id   = var.account_id
  name         = "cv-clicks"
  jurisdiction = "eu"

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_zero_trust_access_policy" "stats_owner" {
  account_id = var.account_id
  name       = "CV stats owner"
  decision   = "allow"
  include    = [{ email = { email = var.owner_email } }]
}

resource "cloudflare_zero_trust_access_application" "stats" {
  account_id                 = var.account_id
  name                       = "CV stats"
  type                       = "self_hosted"
  destinations               = [{ type = "public", uri = "${var.site_domain}/stats" }]
  allowed_idps               = [local.one_time_pin_id]
  auto_redirect_to_identity  = true
  session_duration           = "24h"
  app_launcher_visible       = false
  http_only_cookie_attribute = true
  policies                   = [{ id = cloudflare_zero_trust_access_policy.stats_owner.id, precedence = 1 }]
}
