#!/bin/bash
# Arma la página entera, en orden.
cd "$(dirname "$0")" && git checkout -q pagina/index.html && node primera.mjs && node reino.mjs && node remiendo-pagina.mjs
