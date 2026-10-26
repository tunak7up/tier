#!/bin/sh
set -eu

envsubst '${API}' \
  < /usr/share/nginx/html/runtime-config.js.template \
  > /usr/share/nginx/html/runtime-config.js
