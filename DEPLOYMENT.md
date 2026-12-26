# Low-cost production deployment

Deploy Kumar Medical Store on one Ubuntu VPS in India. Caddy serves the built React site and sends `/api/*` to one FastAPI worker. MongoDB Atlas holds the catalog, stock, enquiries, settings, roles, and uploaded images. Clerk manages staff sign-in. Build the frontend on your computer so the server's RAM is available for serving requests and processing Excel imports.

## Choose a budget

Public USD list prices checked December 26, 2026. Totals assume Clerk Hobby features and usage, and exclude domain renewal, taxes, optional VM snapshots or independent backup storage, and applicable overages.

| Setup | VM per month | With Atlas Free | With Atlas Flex |
| --- | ---: | ---: | ---: |
| DigitalOcean Basic, Bangalore, 1 GiB | $6 | $6 | $14–$36 |
| AWS Lightsail Linux with public IPv4, Mumbai, 1 GB | $7 | $7 | $15–$37 |
| AWS Lightsail Linux with public IPv4, Mumbai, 2 GB | $12 | $12 | $20–$42 |
| DigitalOcean Basic, Bangalore, 2 GiB and 1 vCPU | $12 | $12 | $20–$42 |

Sources for compute and location. [DigitalOcean pricing](https://www.digitalocean.com/pricing/droplets) · [DigitalOcean regions](https://docs.digitalocean.com/platform/regional-availability/) · [Lightsail bundles](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-bundles.html) · [Lightsail pricing and regional transfer allowances](https://aws.amazon.com/lightsail/pricing/).

- **My starting choice for the live store is DigitalOcean 1 GiB with Atlas Flex, around $14/month at light usage.** Flex is $8–$30 depending on usage, includes 5 GB of data plus indexes, and takes daily snapshots beginning after 24 hours. If you already use AWS, the equivalent Lightsail setup starts around $15/month. [Flex pricing](https://www.mongodb.com/docs/atlas/billing/atlas-flex-costs/) · [Flex backups](https://www.mongodb.com/docs/atlas/backup/cloud-backup/flex-cluster-backup/).
- **For a hard $6–$7/month hosting budget**, Atlas Free can work if your restored data fits comfortably within its 512 MB data-plus-index cap and you have an automated, tested independent backup. Check database size after uploading actual product photos. Start with 2 GB RAM if staging shows memory pressure on representative XLSX imports. [Atlas tiers and backup options](https://www.mongodb.com/docs/atlas/manage-clusters/).
- **For managed app hosting**, Render Starter starts at $7/month with 512 MB RAM. Budget $15–$37 with Atlas Flex. To keep one origin, package the React build and a proxy with FastAPI in one Render web service, adapt the listener to Render's assigned port, and have Render terminate HTTPS. Test memory with the real import workbook. Render Free is suitable for previews because its web services sleep. [Render pricing](https://render.com/pricing) · [Free service limits](https://render.com/docs/free).
- Clerk Hobby currently includes a custom domain and up to 50,000 monthly retained users per app. Check the plan if staff require a feature such as MFA, which can change the total. [Clerk pricing](https://clerk.com/pricing).

## 1. Prepare the release and staging

### $0/month hosting option

Try **Oracle Cloud Always Free compute + MongoDB Atlas Free + Clerk Hobby** if you already have a domain and occasional downtime is acceptable. Oracle may reclaim idle Always Free instances, and capacity in your home region may be unavailable. The domain still has its usual renewal cost. [Oracle Always Free limits and idle policy](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) · [Atlas limits](https://www.mongodb.com/docs/atlas/manage-clusters/) · [Clerk pricing](https://clerk.com/pricing).

1. In OCI, choose an Always Free eligible `VM.Standard.A1.Flex` instance in your home region. Start with **1 OCPU and 2 GB RAM** using an Ubuntu 24.04 ARM64 image, and keep the boot volume within the Always Free allocation. Check the console labels before creating it.
2. Assign a public IPv4 and configure the OCI network security group and Ubuntu firewall to allow TCP 80 and 443 publicly and TCP 22 from your admin IP. The Ubuntu image's firewall and OCI's network rules both need to allow the traffic. Confirm SSH before changing firewall rules.
3. Use the Oracle VM in place of the DigitalOcean or Lightsail VM in step 2. Run the Ubuntu package and Python setup there. Follow the remaining steps with Atlas Free and Clerk Hobby. Allowlist the VM IP in Atlas and point your domain to it. The frontend build still runs on your computer. On the ARM server, confirm the Python dependencies install and the actual XLSX import succeeds before cutting over.
4. Set up the encrypted daily backup and test restore in step 9. If OCI reclaims your VM, create a replacement, deploy the same release, and update Atlas's IP allowlist and DNS. Your Atlas data is separate from the VM.

Render Free is a fallback for a demo if OCI capacity is unavailable. Deploy the React build and API together as one web service so `/api/*` and the Clerk relay keep the same origin. Render sleeps after 15 minutes without requests and can take about a minute to wake. With light traffic, a customer may often be the first visitor after a sleep. Render also advises against using its free web service tier for production. [Render free tier](https://render.com/docs/free) · [Render wake-up behavior](https://render.com/docs/faq).

### Render preview setup

1. Package the Vite build and FastAPI in one Docker web service. Run Uvicorn on a loopback port and have the public HTTP listener bind to `0.0.0.0:$PORT`. Render terminates HTTPS. Serve the built frontend at the root and forward `/api/*` before the SPA fallback. Preserve the public hostname for the Clerk relay.
2. In Render, connect the repository, choose Docker and the Free instance type, and set the environment variables from step 4 in the dashboard. Use a separate Atlas database and Clerk development keys for a preview. Add the selected Render region's outbound IP ranges to Atlas. These ranges are shared with other Render services in that region, so use a strong database credential restricted to the preview database.
3. Test the real workbook on the 512 MB instance and check deep links, images, and signed-in admin flows. If you choose to go live on Render, use a domain you control and complete the production Clerk configuration from step 4. Render Starter starts at $7/month and removes idle spin-down, with the same 512 MB RAM to test against.

Vercel Hobby is limited to personal, non-commercial use, including when Vercel hosts only the frontend. For this store, use a commercial Vercel plan if you choose Vercel. [Render web services](https://render.com/docs/web-services) · [Render outbound IPs](https://render.com/docs/outbound-ip-addresses) · [Render pricing](https://render.com/pricing) · [Vercel terms](https://vercel.com/legal/terms).

### Prepare either hosting option

1. Confirm access to the existing domain registrar or DNS provider, MongoDB source and database name, and Clerk dashboard. Use accounts the business controls.
2. Review and commit the intended release first. The frontend lockfile must be in the release. Check `git status --short` from the repo root. Keep `backend/.env`, database dumps, and any private supplier spreadsheet out of Git.
3. Follow [MIGRATION.md](MIGRATION.md) on an isolated staging database and a separate Clerk instance. Use synthetic enquiry data for routine testing. To keep costs down, use a short-lived VM billed by usage or a temporary staging hostname with separate services, credentials, and database. Test the real workbook and actual product image sizes before choosing a production VM size.
4. In the commands below replace `store.example.com`, `YOUR_SERVER_IP`, and `ubuntu` with your hostname, VM IPv4 address, and SSH login. On a new store, add the DNS record in step 7 once the app is ready. For an existing live hostname, lower its DNS TTL ahead of the move and follow step 8 before switching traffic.

## 2. Create the server and install dependencies

**DigitalOcean:** Create a Droplet in Bangalore (`BLR1`). Select Ubuntu 24.04 LTS x64, Basic, Regular, 1 GiB, and SSH key authentication. Note the Droplet's public IPv4. Use a non-root sudo user for the commands below. If the image starts with root only, run the following from that root session and confirm a second SSH login works.

```sh
adduser deploy
usermod -aG sudo deploy
install -d -m 0700 -o deploy -g deploy /home/deploy/.ssh
install -m 0600 -o deploy -g deploy /root/.ssh/authorized_keys /home/deploy/.ssh/authorized_keys
```

**AWS:** In Lightsail select Mumbai (`ap-south-1`), Linux/Unix → OS Only → Ubuntu 24.04 LTS, and the 1 GB bundle with public IPv4. Attach a static IPv4 under Networking before configuring Atlas or DNS. Use the image's SSH user, typically `ubuntu`. [Lightsail static IP setup](https://docs.aws.amazon.com/lightsail/latest/userguide/understanding-static-ip-addresses-in-amazon-lightsail.html).

**AWS EC2 alternative:** Launch an On-Demand `t4g.micro` with Ubuntu 24.04 ARM64 in a public subnet in Mumbai and a 20 GiB gp3 root volume. Attach an Elastic IP and apply the inbound rules below in its security group. Use `ubuntu` over SSH, add that Elastic IP to the Atlas allowlist, and point your domain's A record to it. The rest of this guide uses the same deployment steps. Use `t3.micro` and Ubuntu x86_64 if you want x86 compatibility. Test installation and bulk import before launch, especially on ARM.

At 730 hours, estimate **$9.56/month** for `t4g.micro` or **$13.65/month** for `t3.micro`, including 20 GiB gp3 and one public IPv4, before credits, taxes, snapshots, and usage-based extras. Eligible credits can lower the bill temporarily. Select Standard CPU credit mode if you want to avoid surplus CPU charges, then test imports because sustained CPU use can be throttled. [Mumbai compute rates](https://lube.work/compute-prices/compare/t4g.micro-vs-t3.micro) · [Mumbai gp3 rate](https://aws-pricing.com/ap-south-1.html) · [Public IPv4 pricing](https://aws.amazon.com/vpc/pricing/) · [EC2 Free Tier eligibility](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-free-tier-usage.html).

On either provider, configure the provider firewall for inbound TCP 80 and 443 from the internet and TCP 22 from your trusted admin IP. Apply equivalent restrictions to IPv6 if enabled. Use SSH keys and check that password and direct root authentication are disabled after verifying sudo access. Keep ports 8001 and 27017 private. Turn on account MFA and billing alerts in each provider dashboard.

Run on the VM:

```sh
sudo apt update
sudo apt upgrade -y
sudo apt install -y caddy curl rsync unattended-upgrades
sudo systemctl enable --now unattended-upgrades
sudo useradd --system --no-create-home --shell /usr/sbin/nologin kumar-api
sudo install -d -m 0755 /srv/kumar /etc/kumar
sudo install -d -m 0755 -o "$(id -un)" /srv/kumar/releases /srv/kumar/python
curl -LsSf https://astral.sh/uv/install.sh | sh
export UV_PYTHON_INSTALL_DIR=/srv/kumar/python
"$HOME/.local/bin/uv" python install 3.13
```

Schedule any reboot indicated by the package upgrade. If a 1 GiB VM has no swap, add 1 GiB of swap as a buffer, then monitor actual peak memory during XLSX imports. Upgrade to 2 GB if the kernel kills the worker or sustained swapping makes the site slow. [Caddy installation](https://caddyserver.com/docs/install) · [uv installation](https://docs.astral.sh/uv/getting-started/installation/).

## 3. Set up MongoDB Atlas

1. Create a production project and a Flex cluster, ideally in a nearby available region. For Free, use the closest supported region and verify API response time from the VPS.
2. Under Network Access, add the VM's public IPv4 as a single-address entry (`/32`). Add trusted backup or migration host IPs as needed, and remove temporary entries when done.
3. Under Database Access, create an app database user with `readWrite` on `kumar_medical_store` only. Copy the Python driver SRV connection string and substitute the credentials. Percent-encode special characters in the password. Keep the URI in a password manager and the server environment file.
4. For migration, rehearse the export and restore in step 8. For a new store, create the production catalog in Admin or import the reviewed inventory there. The demo seeder contains sample data. The app initializes indexes and may backfill stock on older records that have no `quantity`, so compare counts and stock values after startup.

[Atlas cluster setup](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/) · [Atlas database tools access](https://www.mongodb.com/docs/atlas/command-line-tools/).

## 4. Configure Clerk and the production environment

1. Create a Clerk production instance or use the existing production instance if you control it and want to preserve staff accounts and IDs. Configure the public domain and complete the dashboard's DNS and verification tasks. Use the exact records Clerk supplies. Set the production Frontend API proxy URL to `https://store.example.com/api/__clerk`. The app selects its existing relay automatically when you set a `pk_live_` key.
2. Configure the intended staff sign-in methods. If Google sign-in is enabled, configure production OAuth credentials and the callback URL Clerk gives you. Use the verified staff email for the initial admin. When replacing the Clerk instance, recreate staff access and verify each app role against the new Clerk user IDs.
3. Create a root-readable environment file on the VM, then edit it with `sudoedit`.

```sh
sudo touch /etc/kumar/api.env
sudo chown root:root /etc/kumar/api.env
sudo chmod 0600 /etc/kumar/api.env
sudoedit /etc/kumar/api.env
```

```dotenv
MONGO_URL=mongodb+srv://APP_USER:ENCODED_PASSWORD@YOUR_ATLAS_HOST/?retryWrites=true&w=majority
DB_NAME=kumar_medical_store
CORS_ORIGINS=https://store.example.com
SITE_URL=https://store.example.com
APP_TZ=Asia/Kolkata
CLERK_PUBLISHABLE_KEY=pk_live_REPLACE_ME
CLERK_SECRET_KEY=sk_live_REPLACE_ME
ADMIN_EMAIL=verified-staff@example.com
```

The built frontend gets the publishable key and proxy path from `/api/clerk/config`. Keep the secret key on the server. [Clerk production proxy setup](https://clerk.com/docs/guides/dashboard/dns-domains/proxy-fapi).

## 5. Build locally and upload the release

Use a clean checkout of the intended commit, Node.js 22.12+ on the 22 LTS line, and Yarn Classic. Run on your computer from the repo root. If Yarn Classic is missing, install it with `npm install --global yarn@1.22.22`.

```sh
set -e
set -o pipefail
SERVER=ubuntu@YOUR_SERVER_IP
RELEASE="$(git rev-parse --short HEAD)-$(date -u +%Y%m%d%H%M%S)"
TARGET="/srv/kumar/releases/$RELEASE"

(cd frontend && yarn install --frozen-lockfile && yarn lint && yarn build)
ssh "$SERVER" "mkdir -m 0755 '$TARGET' && mkdir -m 0755 '$TARGET/frontend'"
git archive HEAD backend | ssh "$SERVER" "tar -xf - -C '$TARGET'"
rsync -a --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r frontend/dist/ "$SERVER:$TARGET/frontend/"
printf 'Release directory: %s\n' "$TARGET"
```

On the VM, substitute the exact release directory printed above. Install into that release's own virtual environment. Leave `current` pointing at the previous release until installation finishes.

```sh
TARGET=/srv/kumar/releases/PASTE_RELEASE_NAME
export UV_PYTHON_INSTALL_DIR=/srv/kumar/python
"$HOME/.local/bin/uv" venv --python 3.13 "$TARGET/.venv" &&
"$HOME/.local/bin/uv" pip install --python "$TARGET/.venv/bin/python" -r "$TARGET/backend/requirements.txt" &&
ln -sfn "$TARGET" /srv/kumar/current.next &&
mv -Tf /srv/kumar/current.next /srv/kumar/current
```

## 6. Run FastAPI under systemd

Create `/etc/systemd/system/kumar-api.service` with `sudoedit`.

```ini
[Unit]
Description=Kumar Medical Store API
Wants=network-online.target
After=network-online.target

[Service]
User=kumar-api
Group=kumar-api
WorkingDirectory=/srv/kumar/current/backend
EnvironmentFile=/etc/kumar/api.env
Environment=PYTHONDONTWRITEBYTECODE=1
ExecStart=/srv/kumar/current/.venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8001 --workers 1 --proxy-headers --forwarded-allow-ips=127.0.0.1
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl daemon-reload
sudo systemctl enable --now kumar-api
sudo systemctl status kumar-api --no-pager
curl -fsS http://127.0.0.1:8001/api/
curl -fsS http://127.0.0.1:8001/api/settings
```

If startup fails, inspect `sudo journalctl -u kumar-api -n 100 --no-pager`. Check the Atlas allowlist, URI and database privileges, then check for index errors after startup. Repeat the settings request once the service is ready.

## 7. Configure HTTPS and same-origin routing

If the canonical hostname is new, create an A record pointing to the VM's IPv4 address. For a live hostname, prepare this configuration now and switch DNS in step 8. Remove stale AAAA records at cutover if the VM will only serve IPv4. If using Cloudflare DNS, use DNS-only for this setup so Caddy receives the original connection and forwards the client IP directly to the Clerk relay.

Replace the default `/etc/caddy/Caddyfile` on this dedicated VM with:

```caddyfile
store.example.com {
    encode zstd gzip

    @api path /api /api/*
    handle @api {
        reverse_proxy 127.0.0.1:8001
    }

    handle {
        root * /srv/kumar/current/frontend
        try_files {path} /index.html
        file_server
    }
}
```

```sh
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl enable --now caddy
sudo systemctl reload caddy
```

Caddy obtains HTTPS certificates when the hostname points to the server and its validation traffic can reach it. This config preserves `/api` paths, including the Clerk relay, and serves `index.html` for direct storefront and admin links. Keep the reverse proxy's forwarded host and scheme headers intact. The API allows images up to 5 MiB and import files up to 10 MiB, so allow multipart overhead if you later add a proxy request-size limit. [Caddy automatic HTTPS](https://caddyserver.com/docs/automatic-https) · [Caddy reverse proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy).

## 8. Restore existing data, switch traffic, and verify

On a trusted admin or backup host, install the MongoDB Database Tools. Use protected tool config files (`chmod 600`) containing a YAML `uri:` entry for the source or destination. Use temporary migration credentials with the required privileges. Replace `OLD_DB` with the source database name. Rehearse the same commands with a fresh staging destination first.

```sh
umask 077
mongodump --config=source.yml --db=OLD_DB --archive=store.archive.gz --gzip
mongorestore --config=destination.yml --archive=store.archive.gz --gzip \
  --nsInclude='OLD_DB.*' \
  --nsFrom='OLD_DB.*' --nsTo='kumar_medical_store.*' --stopOnError
```

Restore into an empty destination. If you rehearsed against a populated destination, create a fresh database for the final import and update `DB_NAME` and its database-scoped permissions accordingly. Starting the app before migration can create empty collections and indexes, so pause it for the final restore and use a fresh target if needed. Verify zero restore failures. Compare collection counts, sample SKUs, prices, quantities, images, roles, and settings. Update old Emergent URLs as described in [MIGRATION.md](MIGRATION.md). [Atlas restore procedure](https://www.mongodb.com/docs/atlas/import/mongorestore/) · [MongoDB restore options](https://www.mongodb.com/docs/database-tools/mongorestore/).

For a live migration, pause stock updates and public writes on the old app before the final dump. Keep the old deployment available for recovery. Restore the final data, start the new API, update DNS to the new VM, and confirm TLS. Complete Clerk verification and validate sign-in using the live hostname.

```sh
BASE=https://store.example.com
curl -fsS "$BASE/api/"
curl -fsS "$BASE/api/settings"
curl -fsS "$BASE/api/clerk/config"
curl -fsS "$BASE/api/sitemap.xml" | head -c 500
curl -fsS -o /dev/null -w '%{http_code}\n' "$BASE/admin"
curl -sS -o /dev/null -w '%{http_code}\n' "$BASE/api/me"
```

Expect HTML and HTTP 200 for the SPA shell at `/admin`, 401 at the signed-out `/api/me`, and `enabled: true` with `proxy_url: "/api/__clerk"` in Clerk config. In a browser, verify a product deep link and image, admin and ordinary-user access, a synthetic enquiry, and the WhatsApp draft. Run the full staging checklist for import, upload, settings, and inventory. Submit `https://store.example.com/api/sitemap.xml` in Search Console after verification. Track any writes accepted on the new deployment before reversing DNS, so those enquiries and stock changes can be reconciled.

## 9. Set up backups, monitoring, and future releases

- **Backups.** On Flex, verify the first daily snapshot and restore it to a separate test cluster. For an independent copy, schedule `mongodump` daily on a trusted host using a read-only user scoped to the app DB and the source config pattern above. Encrypt dumps before uploading to private off-server storage, restrict access, and alert on job failures. Choose retention based on your recovery needs and customer data retention policy. On Atlas Free, have this scheduled job and a successful test restore before accepting live enquiries. Back up Caddy and systemd configuration and keep the production secrets recoverable through your password manager. [Atlas backup and restore](https://www.mongodb.com/docs/atlas/backup-restore-cluster/).
- **Monitoring.** Check `/api/settings` from an external uptime monitor because it exercises MongoDB. Watch VM RAM, disk, restarts, and Atlas storage. Set a storage alert before quota, for example at 70% and 85% where available. Keep logs private because request paths and enquiry-related diagnostics can contain customer information.
- **Updates.** Publish each reviewed commit into a new release directory using step 5. Before switching the symlink, save the path from `readlink -f /srv/kumar/current`. Restart `sudo systemctl restart kumar-api` after the switch and repeat the smoke checks. Retain at least the previous release and its virtual environment. Apply OS patches regularly.
- **Rollback.** Point `current` back to the saved release using the temporary symlink and `mv -Tf` from step 5, then restart FastAPI and verify both HTTPS and API. The code rollback does not rewind MongoDB. For backward-incompatible data changes, use a separately tested recovery plan with a backup taken before the change.
- **Cost control.** Delete temporary VMs when staging is finished and review retained snapshots and unattached IPs. One VPS means short downtime during process restarts and service loss if the VM fails. Keep the rebuild steps and backups somewhere accessible independently of the VPS.

### Automated backup example for Atlas Free

On an always-on trusted backup host, install the MongoDB Database Tools, `age`, and `rclone`. Configure a private rclone destination named `store-backups` pointing to storage outside the VPS. Generate an age key on a trusted machine and keep the private identity in separate recoverable storage. Copy only the public recipient to the backup host.

Create a Bash script with the commands below. Customize the absolute path to the read-only MongoDB tool config, the age recipient, and the remote name.

```bash
#!/usr/bin/env bash
set -euo pipefail
umask 077

work_dir="$(mktemp -d)"
trap 'rm -rf -- "$work_dir"' EXIT
archive="kumar-$(date -u +%Y%m%dT%H%M%SZ).archive.gz.age"
mongodump --config=/secure/backup.yml --db=kumar_medical_store --archive --gzip |
  age -r age1REPLACE_WITH_PUBLIC_RECIPIENT -o "$work_dir/$archive"
rclone copyto "$work_dir/$archive" "store-backups:kumar/$archive"
```

Run it manually, then schedule it daily under the backup account. For cron, for example, add `15 2 * * * /secure/backup-kumar.sh`, set a PATH that includes the three tools, and configure failure notifications. Check that the remote has a fresh encrypted file each day. Apply retention through the storage provider. To test recovery, download an archive, run `age -d -i /secure/restore-key.txt backup.archive.gz.age | mongorestore --config=test-destination.yml --archive --gzip --nsInclude='kumar_medical_store.*' --nsFrom='kumar_medical_store.*' --nsTo='kumar_restore_test.*' --stopOnError` with Bash pipefail enabled, and check the restored data in the isolated database.
