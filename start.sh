#!/bin/bash
set -e
[ -d node_modules ] || npm install
npm run build
exec node server.js
