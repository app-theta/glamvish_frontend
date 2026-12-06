#!/usr/bin/env bash
# Glamvish website (Next.js) - run on the server after every git pull:
#
#     cd ~/<this folder> && git pull && bash deploy.sh
#
# Safe to run again and again. It never touches .env files.

cd "$(dirname "$0")" || exit 1

step() { printf '\n\033[1;34m==> %s\033[0m\n' "$1"; }
warn() { printf '\033[1;33m!! %s\033[0m\n' "$1"; }
fail() { printf '\n\033[1;31mSTOPPED: %s\033[0m\n' "$1"; exit 1; }

# the settings file next build reads: .env.production.local / .env.local / .env.production / .env
env_file=""
for f in .env.production.local .env.local .env.production .env; do
    [ -f "$f" ] && { env_file="$f"; break; }
done
env_value() { grep -E "^$1=" "$env_file" | tail -1 | cut -d= -f2- | tr -d '"'"'"' \r'; }

step "1/5 Checking Node.js and the settings"
command -v node >/dev/null 2>&1 || fail "node not found. Turn on Node.js for this site in the hosting panel."
node_major=$(node -p 'process.versions.node.split(".")[0]')
[ "$node_major" -ge 20 ] || fail "Node.js $(node -v) is too old: 20.9 or newer is needed."
echo "Node.js $(node -v), npm $(npm -v)"
[ -n "$env_file" ] || fail "No .env.local here. Run: cp .env.example .env.local  then fill in the live values."
api=$(env_value NEXT_PUBLIC_API_BASE_URL)
site=$(env_value NEXT_PUBLIC_SITE_URL)
[ -n "$api" ]  || fail "NEXT_PUBLIC_API_BASE_URL is empty in $env_file (the Laravel address, e.g. https://app.glamvish.com)."
[ -n "$site" ] || fail "NEXT_PUBLIC_SITE_URL is empty in $env_file (this site's address, e.g. https://glamvish.com)."
case "$api$site" in
    *localhost*|*127.0.0.1*) fail "$env_file still points at localhost. Set the live addresses first." ;;
esac
echo "API: $api   Site: $site   (from $env_file)"

step "2/5 Installing packages (only when package-lock.json changed)"
# node_modules is not in git; a clean install only when the lock file is new, else this step is instant
lock_hash=$(md5sum package-lock.json | cut -d' ' -f1)
if [ ! -d node_modules ] || [ "$(cat node_modules/.deploy-lock-hash 2>/dev/null)" != "$lock_hash" ]; then
    npm ci --no-audit --no-fund || fail "npm ci failed."
    echo "$lock_hash" > node_modules/.deploy-lock-hash
else
    echo "package-lock.json unchanged: packages kept."
fi

step "3/5 Building the site (takes a few minutes)"
# NEXT_PUBLIC_* values are written into the build: after changing them in the .env file, run this again.
#
# The hosting account may run only a few processes AND threads at once (every thread counts). By default
# the build starts one worker per CPU core (31 here) and the compiler one thread per core in each, and
# dies with "spawn ... EAGAIN". So: 1 build worker, 2 threads for each thread pool.
# Override if needed: NEXT_BUILD_CPUS=2 BUILD_THREADS=4 bash deploy.sh
export NEXT_BUILD_CPUS="${NEXT_BUILD_CPUS:-1}"
threads="${BUILD_THREADS:-2}"
export TOKIO_WORKER_THREADS="$threads" RAYON_NUM_THREADS="$threads" UV_THREADPOOL_SIZE="$threads"
export NEXT_TELEMETRY_DISABLED=1
# workers left behind by a build that died earlier still count against the limit
pkill -u "$(id -u)" -f 'jest-worker/processChild.js' 2>/dev/null && echo "Stopped workers left by an earlier build."
# Enhance runs the app as "install_nvm_and_node.sh ... npm start" and starts it again whenever it stops.
# With no finished build that start fails at once, again and again (every second), and the restarts use
# up the site's process limit: then the build can not start its workers ("EAGAIN").
# Stop them; when the app was removed in the panel they stay stopped, when it is still there they come back.
if [ ! -f .next/BUILD_ID ] && pgrep -u "$(id -u)" -f 'install_nvm_and_node' >/dev/null; then
    pkill -u "$(id -u)" -f 'install_nvm_and_node'
    sleep 8
    if pgrep -u "$(id -u)" -f 'install_nvm_and_node' >/dev/null; then
        fail "The Node.js app keeps restarting (there is no build yet) and uses up the process limit.
Delete the Node.js worker in the Enhance panel (Advanced > Worker processes) first, then run bash deploy.sh again, then launch it."
    fi
    echo "Stopped app processes left over from a removed worker."
fi
if ! npm run build; then
    fail "next build failed: the running site was not restarted. Fix the error above and run again.
If it says EAGAIN: stop the Node.js app in the Enhance panel, run bash deploy.sh again, then start the app."
fi

step "4/5 Restarting the site"
if command -v pm2 >/dev/null 2>&1 && pm2 describe glamvish-frontend >/dev/null 2>&1; then
    pm2 reload glamvish-frontend --update-env && echo "Restarted with pm2."
elif pgrep -u "$(id -u)" -f 'install_nvm_and_node|next-server|next start|npm start' >/dev/null; then
    # Enhance: stop the running app, the panel's app runner starts it again with the new build
    pkill -u "$(id -u)" -f 'install_nvm_and_node|next-server|next start|npm start'
    echo "Stopped the running app: Enhance starts it again by itself in a few seconds."
    sleep 10
else
    warn "The Node.js app is not running: start it in the Enhance panel now (it runs: npm start -- -p 3000)."
fi

step "5/5 Checking the site"
sleep 5
code=$(curl -s -o /dev/null -w '%{http_code}' "$site/")
echo "$site/ answers: $code"
if [ "$code" != "200" ]; then
    warn "Not 200 yet. 503 = the Node.js app is not running (yet): wait a little, or start it in the Enhance panel."
    warn "A page saying \"We'll be back soon\" = the site runs but can not reach the API at $api."
fi

printf '\n\033[1;32mDone.\033[0m\n'
