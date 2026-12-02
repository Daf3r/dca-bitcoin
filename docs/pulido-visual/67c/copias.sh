#!/bin/bash
# Campamento 67c: cuatro copias de app/ y tests/ (base, var = con el interruptor, va = variante A por defecto, vb = variante B por defecto) para medir A/B.
set -e
cd "$(dirname "$0")"
W="$(cd ../../.. && pwd)"
S="${SALIDA:-/tmp/c67c}" # las copias, fuera del repo
mkdir -p "$S"
for d in base var va vb; do
  d="$S/$d"; rm -rf "$d"; mkdir "$d"
  cp -r "$W/app" "$d/"; cp -r "$W/tests" "$d/"
  [ -e "$d/tests/node_modules" ] || ln -s "$W/tests/node_modules" "$d/tests/node_modules"
done
for d in var va vb; do cp fondo-*.webp "$S/$d/app/static/"; done
python3 aplicar.py "$S/var/app"      # el interruptor `libro.raster`, apagado por defecto (capturas y fps)
python3 aplicar.py "$S/va/app" a     # A por defecto (Lighthouse y banco)
python3 aplicar.py "$S/vb/app" b     # B por defecto
