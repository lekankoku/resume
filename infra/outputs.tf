output "database_id" {
  description = "database_id in wrangler.jsonc"
  value       = cloudflare_d1_database.clicks.id
}

output "access_team_url" {
  description = "ACCESS_TEAM_URL in wrangler.jsonc"
  value       = "https://${data.cloudflare_zero_trust_organization.current.auth_domain}"
}

output "access_audience" {
  description = "ACCESS_AUDIENCE in wrangler.jsonc"
  value       = cloudflare_zero_trust_access_application.stats.aud
}
