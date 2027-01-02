#!/bin/bash
# Readable terminal colours (Docker prints build steps in dark blue). Must use the desktop session's own settings bus.
P=$(pgrep -x xfce4-session | head -1); export DISPLAY=:1 $(tr '\0' '\n' </proc/$P/environ | grep ^DBUS_SESSION_BUS_ADDRESS)
[ -n "$DBUS_SESSION_BUS_ADDRESS" ] || export DBUS_SESSION_BUS_ADDRESS=$(tr '\0' '\n' </proc/$(pgrep -x xfce4-panel | head -1)/environ | sed -n 's/^DBUS_SESSION_BUS_ADDRESS=//p')
xfconf-query -c xfce4-terminal -p /color-palette -n -t string -s "#1B2338;#FF6B6B;#4ADE80;#FDB913;#6CB6FF;#D8A6FF;#5EEAD4;#E8ECF6;#5B6785;#FF8787;#6EE7A0;#FFD166;#93CBFF;#E4C1FF;#99F6E4;#FFFFFF"
xfconf-query -c xfce4-terminal -p /color-palette | cut -c1-40
