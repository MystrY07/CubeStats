#!/bin/bash

set -e

export DEBIAN_FRONTEND=noninteractive

# Update system and install dependencies
apt-get update -y
apt-get install -y python3-venv python3-pip git nginx npm

# Install Node.js 24 and npm
npm install --prefix /opt/node node@24 npm@11
export PATH="/opt/node/node_modules/.bin:$PATH"

# Create application user
useradd --system --create-home --shell /bin/bash cubestats

# Clone application repository
git clone https://github.com/MystrY07/CubeStats.git /opt/cubestats

chown -R cubestats:cubestats /opt/cubestats

# Configure backend
cd /opt/cubestats/backend

sudo -u cubestats -H python3 -m venv .venv

sudo -u cubestats -H .venv/bin/pip install -r requirements.txt

# Create persistent database directory
mkdir -p /var/lib/cubestats
chown cubestats:cubestats /var/lib/cubestats

# Configure FastAPI service
cat > /etc/systemd/system/cubestats.service <<'EOF'
[Unit]
Description=CubeStats FastAPI Backend
After=network.target

[Service]
User=cubestats
WorkingDirectory=/opt/cubestats/backend
Environment=DATABASE_URL=sqlite:////var/lib/cubestats/cubestats.db
ExecStart=/opt/cubestats/backend/.venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

# Start backend
systemctl daemon-reload
systemctl enable --now cubestats

# Configure frontend
cd /opt/cubestats/frontend

sudo -u cubestats -H env PATH="$PATH" npm ci

sudo -u cubestats -H env PATH="$PATH" VITE_API_URL=/api npm run build

# Copy production build
mkdir -p /var/www/cubestats
cp -r dist/. /var/www/cubestats/

# Configure Nginx
cat > /etc/nginx/sites-available/default <<'EOF'
server {
    listen ${app_port} default_server;

    server_name _;

    root /var/www/cubestats;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
EOF

# Start web server
nginx -t
systemctl enable nginx
systemctl restart nginx

echo "CubeStats setup completed"