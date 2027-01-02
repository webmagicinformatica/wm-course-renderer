#!/bin/bash
# Clears containers, networks, volumes, lab folders and the browser before a take. Keeps Docker itself.
# Recording machine only: it removes everything in Docker on that machine.
[ "$(hostname)" = docker-lab ] || { echo "not the recording machine"; exit 1; }
docker ps -aq | xargs -r docker rm -f >/dev/null; docker system prune -af --volumes >/dev/null; docker volume ls -q | xargs -r docker volume rm >/dev/null 2>&1
pkill -f "[c]hromium"; pkill -f "/usr/share/[c]ode/"; sleep 1; rm -rf ~/snap/chromium/common/chromium ~/docker-lab ~/.config/Code; mkdir -p ~/.config/Code/User; cp ~/rec/code-settings.json ~/.config/Code/User/settings.json; git init -q -b main ~/docker-lab; : > ~/.bash_history
docker ps -aq | wc -l
