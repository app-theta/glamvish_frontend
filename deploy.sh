#!/usr/bin/env bash
# Live server (frontend.glamvish.com while testing, ~/frontend.glamvish.com): puts the newest build online.
# The subdomain reaches Node through .htaccess -> hosting/index.php (the worker serves only the main domain).
#   PC:     npm run build:live  ->  git add -A, git commit, git push
#   Server: cd ~/frontend.glamvish.com && bash deploy.sh
# Steps: git pull -> npm ci (only if package-lock.json changed) -> old .next out -> next-build.zip in
# -> zip deleted -> backend (Laravel) cache cleared -> Node restarted (Enhance's worker starts it
# again by itself) -> checks.
set -euo pipefail
cd "$(dirname "$0")"

ZIP=next-build.zip
SITE=https://frontend.glamvish.com
BACKEND="$HOME/app.glamvish.com"

ok()   { echo "  ✓ $*"; }
fail() { echo "  ✗ $*"; exit 1; }

echo "1) git pull"
# the zip was deleted after the last deploy; bring it back first, or git pull would refuse
git checkout -- "$ZIP" 2>/dev/null || true
lock_before=$(md5sum package-lock.json | cut -d' ' -f1)
git pull --ff-only
ok "$(git log --oneline -1)"

echo "2) packages"
if [ ! -x node_modules/.bin/next ] || [ "$lock_before" != "$(md5sum package-lock.json | cut -d' ' -f1)" ]; then
  npm ci --no-audit --no-fund
  ok "npm ci done"
else
  ok "package-lock.json unchanged, nothing to install"
fi

echo "3) new build"
[ -f "$ZIP" ] || fail "$ZIP not found - run npm run build:live on the PC and push it"
rm -rf .next
unzip -oq "$ZIP"
[ -f .next/BUILD_ID ] || fail ".next/BUILD_ID missing - the zip is broken"
rm -f "$ZIP"
ok "build $(cat .next/BUILD_ID) in place, zip deleted"

echo "4) backend cache"
# before the restart, so the website's first visits already get fresh data from the API
[ -f "$BACKEND/artisan" ] || fail "$BACKEND/artisan not found"
(cd "$BACKEND" && php artisan cache:clear) || fail "php artisan cache:clear failed in $BACKEND"
ok "backend cache cleared ($BACKEND)"

echo "5) restart"
pkill -f "next start" || true
pkill -f "next-server" || true
code=000
for i in $(seq 1 30); do
  sleep 2
  code=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/ || true)
  [ "$code" = "200" ] && break
done
[ "$code" = "200" ] || fail "Node did not come back (last answer $code). Enhance -> Worker processes -> View logs"
ok "Node is running again"

echo "6) checks"
c=$(curl -s -o /dev/null -w '%{http_code}' "$SITE/");             [ "$c" = "200" ] && ok "$SITE/ 200" || fail "$SITE/ answered $c"
c=$(curl -s -o /dev/null -w '%{http_code}' "$SITE/shop");         [ "$c" = "200" ] && ok "$SITE/shop 200" || fail "$SITE/shop answered $c"
c=$(curl -s -o /dev/null -w '%{http_code}' "$SITE/package.json"); [ "$c" = "404" ] && ok "project files hidden (package.json 404)" || fail "$SITE/package.json answered $c"
curl -s "$SITE/robots.txt" | grep -q "Sitemap: $SITE/sitemap.xml" && ok "robots.txt / sitemap address $SITE" || fail "robots.txt does not show $SITE"

echo
echo "Done: $SITE is on build $(cat .next/BUILD_ID)"
