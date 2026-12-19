#!/bin/sh
# Brings the newest RETRO//ARCADE games into arcade/ (they play on the giant screen).   sh tools/arcade.sh <folder of the retro-arcade repo>
rm -rf arcade/games arcade/shared && mkdir -p arcade && cp -r "$1/games" "$1/shared" arcade/
