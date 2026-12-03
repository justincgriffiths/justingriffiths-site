#!/usr/bin/env bash
# swipe-host.sh: put the creative swipe sorter (pearmill/pedal tools/creative-swipe, running on this Mac)
# at https://swipe.justingriffiths.com behind a Cloudflare Access email-code login.
# Order: Access app first, then tunnel + its config, then DNS, so the address is never open without the login.
# Idempotent: reuses an existing app, tunnel and DNS record. Writes the tunnel token to ~/.cloudflared/swipe.token (600),
# never to stdout. Run under op:
#   op run --account my.1password.com --env-file=<file with CLOUDFLARE_API_TOKEN=op://mycroft/cloudflare-api-token/credential> -- bin/swipe-host.sh
# Then start the connector with bin/swipe-tunnel.sh. Origin is SWIPE_ORIGIN (default http://<en0 IP>:8765).
set -uo pipefail
cd "$(dirname "$0")/.."
LOG="bin/swipe-host.log"; ACCT="6d4a918dd966be7c05f23b2e154b3d1d"; B="https://api.cloudflare.com/client/v4"
HOST="swipe.justingriffiths.com"; NAME="swipe-sorter-mac"
EMAILS=("justin@pedal-performance.com" "justin@pearmill.com")
ORIGIN="${SWIPE_ORIGIN:-http://$(ipconfig getifaddr en0 2>/dev/null || echo 127.0.0.1):8765}"
log() { rc=$1; printf '[%s] exit=%s msg="%s"\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$rc" "$2" >> "$LOG"; echo "$2"; exit "$rc"; }
: "${CLOUDFLARE_API_TOKEN:?run under op run}"
cf() { curl -s -H "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" -H "Content-Type: application/json" "$@"; }
ok() { jq -e '.success == true' >/dev/null; }

if [ "${SKIP_ACCESS:-0}" != 1 ]; then
# 1. Zero Trust org must exist; the login methods are whatever the account has (new orgs include the email code).
#    The Mycroft token can't create login methods (auth.forbidden, 2026-12-03), so we only read them.
ORG=$(cf "$B/accounts/$ACCT/access/organizations" | jq -r '.result.auth_domain // empty')
[ -n "$ORG" ] || log 1 "no Zero Trust org on JG Personal (or the token can't read it): create one in the dashboard, Zero Trust > Settings"
IDP=$(cf "$B/accounts/$ACCT/access/identity_providers" | jq -r '.result[]? | select(.type=="onetimepin") | .id' | head -1)
echo "zero trust org: $ORG; email-code login method id: ${IDP:-not visible, using the account default}"

# 2. Access app for the host, allow-listed emails.
INC=$(printf '%s\n' "${EMAILS[@]}" | jq -R '{email:{email:.}}' | jq -s .)
APP=$(cf "$B/accounts/$ACCT/access/apps?domain=$HOST" | jq -r --arg d "$HOST" '.result[]? | select(.domain==$d) | .id' | head -1)
if [ -z "$APP" ]; then
  BODY=$(jq -n --arg d "$HOST" --arg idp "$IDP" --argjson inc "$INC" '{name:"Creative swipe sorter", type:"self_hosted", domain:$d,
    session_duration:"720h"} + (if $idp == "" then {} else {allowed_idps:[$idp], auto_redirect_to_identity:true} end) + { app_launcher_visible:false,
    policies:[{name:"Justin", decision:"allow", include:$inc}]}')
  R=$(cf -X POST "$B/accounts/$ACCT/access/apps" -d "$BODY")
  APP=$(jq -r '.result.id // empty' <<<"$R"); [ -n "$APP" ] || log 1 "Access app create failed: $(jq -c .errors <<<"$R")"
fi
echo "access app: ready"

fi
# SKIP_ACCESS=1: the Access app was made in the dashboard (the Mycroft token cannot see Access, 2026-12-03).
# 3. Tunnel (remotely managed) and its ingress.
TID=$(cf "$B/accounts/$ACCT/cfd_tunnel?name=$NAME&is_deleted=false" | jq -r '.result[0].id // empty')
if [ -z "$TID" ]; then
  R=$(cf -X POST "$B/accounts/$ACCT/cfd_tunnel" -d "$(jq -n --arg n "$NAME" '{name:$n, config_src:"cloudflare"}')")
  TID=$(jq -r '.result.id // empty' <<<"$R"); [ -n "$TID" ] || log 1 "tunnel create failed: $(jq -c .errors <<<"$R")"
fi
CFG=$(jq -n --arg h "$HOST" --arg o "$ORIGIN" '{config:{ingress:[{hostname:$h, service:$o}, {service:"http_status:404"}]}}')
cf -X PUT "$B/accounts/$ACCT/cfd_tunnel/$TID/configurations" -d "$CFG" | ok || log 1 "tunnel config failed"
echo "tunnel: ready, origin $ORIGIN"
mkdir -p ~/.cloudflared && chmod 700 ~/.cloudflared
( umask 077; cf "$B/accounts/$ACCT/cfd_tunnel/$TID/token" | jq -r '.result // empty' > ~/.cloudflared/swipe.token )
[ -s ~/.cloudflared/swipe.token ] || log 1 "tunnel token fetch failed"

# 4. DNS last: proxied CNAME to the tunnel.
Z=$(cf "$B/zones?name=justingriffiths.com" | jq -r '.result[0].id // empty'); [ -n "$Z" ] || log 1 "zone not found"
REC=$(cf "$B/zones/$Z/dns_records?name=$HOST" | jq -r '.result[0].id // empty')
DNS=$(jq -n --arg n "$HOST" --arg c "$TID.cfargotunnel.com" '{type:"CNAME", name:$n, content:$c, proxied:true, comment:"swipe sorter tunnel (swipe-host.sh)"}')
if [ -z "$REC" ]; then cf -X POST "$B/zones/$Z/dns_records" -d "$DNS" | ok || log 1 "DNS create failed"
else cf -X PUT "$B/zones/$Z/dns_records/$REC" -d "$DNS" | ok || log 1 "DNS update failed"; fi
log 0 "https://$HOST is set up (Access email code, tunnel $NAME, origin $ORIGIN)"
