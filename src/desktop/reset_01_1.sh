#!/bin/bash
# Back to a machine without Docker, for a new take of lab 01-1. Recording machine only.
[ "$(hostname)" = docker-lab ] || { echo "not the recording machine"; exit 1; }
exec </dev/null; export DEBIAN_FRONTEND=noninteractive NEEDRESTART_SUSPEND=1
docker info >/dev/null 2>&1; sudo systemctl stop docker docker.socket containerd 2>/dev/null
sudo -E apt-get purge -y -qq 'docker-ce*' containerd.io docker-buildx-plugin docker-compose-plugin docker-model-plugin >/dev/null 2>&1
sudo rm -rf /var/lib/docker /var/lib/containerd /etc/apt/sources.list.d/docker* /etc/apt/keyrings/docker* ~/.docker ~/get-docker.sh
sudo gpasswd -d labuser docker >/dev/null 2>&1; sudo groupdel docker 2>/dev/null; : > ~/.bash_history
pkill -f "[c]hromium"; rm -rf ~/snap/chromium/common/chromium; hash -r; command -v docker || echo "clean"
