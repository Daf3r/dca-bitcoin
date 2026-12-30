#!/usr/bin/env bash
# Solo para los jobs de navegador en Ubuntu 24.04, después de npm ci.
# El runner puede tener otros catálogos de APT (p. ej. Microsoft). Para
# Chromium y Poppler basta el catálogo firmado que trae Ubuntu, incluidos
# sus mirrors, actualizaciones y seguridad. Limitar solo estas órdenes.
set -euo pipefail
export LC_ALL=C

case "${1:-}" in
  chromium|chromium-headless|pdf) ;;
  *) echo 'Uso de CI: instalar-pruebas.sh chromium|chromium-headless|pdf' >&2; exit 2 ;;
esac

fuente=/etc/apt/sources.list.d/ubuntu.sources
if [[ ! -s $fuente ]]; then
  fuente=/etc/apt/sources.list
  if ! grep -Eq '^[[:space:]]*deb[[:space:]]' "$fuente"; then
    echo 'No se encontró el catálogo de Ubuntu de la imagen de CI.' >&2
    exit 1
  fi
fi
echo "Catálogo de Ubuntu para $1: $fuente"
apt_ci=(apt-get -o "Dir::Etc::sourcelist=$fuente" -o Dir::Etc::sourceparts=-
  -o APT::Get::List-Cleanup=false -o Acquire::Retries=3 -o APT::Update::Error-Mode=any)

# El espejo de Azure a veces no falla, pero reparte a 25 kB/s: el 26 dic 2026
# preparar un trabajo tardó 18 minutos y no le quedó tiempo para las
# pruebas. Lo que se descarga va con un plazo; si no alcanza, se sigue desde
# donde iba con los demás espejos que trae la imagen, ya sin plazo.
espejos=/etc/apt/apt-mirrors.txt
descarga() {
  local plazo=$1 codigo=0
  shift
  sudo timeout "$plazo" "${apt_ci[@]}" "$@" || codigo=$?
  if (( codigo == 124 )); then
    echo "Pasaron $plazo s: se cambia de espejo." >&2
    if grep -qs azure "$espejos" && grep -qv azure "$espejos"; then
      sudo sed -i '/azure/d' "$espejos"
    fi
    codigo=0
    sudo "${apt_ci[@]}" "$@" || codigo=$?
  fi
  return "$codigo"
}
instala() {
  descarga 120 install -y --download-only "$@"
  sudo "${apt_ci[@]}" install -y "$@"
}
descarga 60 update
if [[ $1 == pdf ]]; then
  instala poppler-utils
  exit 0
fi

# Playwright informa con código 1 si la simulación encuentra paquetes
# pendientes. Aceptar solo esa lista con el número exacto y nombres válidos.
# Si cambia su formato, detenerse antes de instalar. Nunca evaluar la salida.
pw=tests/node_modules/.bin/playwright
if lista=$("$pw" install-deps --dry-run chromium); then
  printf '%s\n' "$lista"
else
  codigo=$?
  printf '%s\n' "$lista"
  mapfile -t faltan < <(printf '%s\n' "$lista" | sed -nE 's/^  ([a-z0-9][a-z0-9.+-]*(:[a-z0-9-]+)?)$/\1/p')
  esperada="Missing system dependencies (${#faltan[@]}):"$(printf '\n  %s' "${faltan[@]}")
  if (( codigo != 1 || ${#faltan[@]} == 0 )) || [[ $lista != "$esperada" ]]; then
    echo 'No se pudo verificar la lista de dependencias de Chromium.' >&2
    exit 1
  fi
  instala --no-install-recommends "${faltan[@]}"
  "$pw" install-deps --dry-run chromium
fi
if [[ $1 == chromium-headless ]]; then
  "$pw" install --only-shell chromium
else
  "$pw" install chromium
fi
