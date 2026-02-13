# Deployment Guide

## Docker (TrueNAS SCALE / Raspberry Pi 5 / any Linux)

### Build & Run

```bash
docker compose up -d --build
```

App runs at **http://your-server-ip:8080**
Data persisted in `./data/coffee-data.json` on the host via volume mount.

### TrueNAS SCALE

1. Place repo in a dataset, e.g. `/mnt/pool/apps/coffee-tracker/`
2. Run `docker compose up -d --build` from Shell
3. The `volumes` mount ensures data survives container rebuilds

### Updating

```bash
git pull
docker compose up -d --build
```

---

## Bare-metal (Raspberry Pi 5 / Raspberry Pi OS)

### Install Node.js 20

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt install -y nodejs
```

### Build & Run

```bash
npm install
npm run build
npm start
```

### Auto-start with systemd

```bash
sudo tee /etc/systemd/system/coffee-tracker.service << 'EOF'
[Unit]
Description=Coffee Dial-In Tracker
After=network.target

[Service]
Type=simple
User=pi
WorkingDirectory=/home/pi/coffee-tracker
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable --now coffee-tracker
```

---

## Backup

```bash
cp data/coffee-data.json ~/backups/coffee-data-$(date +%F).json
```

## Access from phone

`http://192.168.x.x:8080` — add to home screen for app-like experience.
