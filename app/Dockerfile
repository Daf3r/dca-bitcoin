# Imagen base fijada por huella digital: cada construcción usa exactamente lo mismo. Dependabot propone actualizarla cada mes.
# Python 3.12.16 sobre Debian trixie. Índice del 19 de diciembre de 2026.
FROM python:3.12-slim@sha256:d348349087e79cfc52b4a3eda389c62ff9cee8f71f01cafb9e0f4e3e7eb70c14
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
# 389 · La base ya trae los parches. Verificar los dos paquetes de shadow (CVE-2026-150246).
RUN set -eu; \
    for paquete in login.defs passwd; do \
        version=$(dpkg-query -W -f='${Version}' "$paquete"); \
        echo "$paquete $version"; \
        dpkg --compare-versions "$version" ge '1:4.17.5-0+deb13u1'; \
    done
RUN useradd --uid 1000 --no-create-home --shell /usr/sbin/nologin app
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY server.py auth.py usuarios.py backup.py importar.py push.py recorte.py ritmo.py avisos.py salud.py ./
COPY static ./static
# El commit desplegado (README, «Actualizar»): va al final para no invalidar las capas de pip. Vacío si no se pasa.
ARG VERSION_GIT=
ENV VERSION_GIT=$VERSION_GIT
USER app
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=4s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/healthz', timeout=3)"
# Sin registro de accesos de gunicorn: cada petición la registra la app misma, en JSON y sin IP ni datos (server.cerrar_peticion).
# La app no necesita el socket de control local. La raíz sigue en solo lectura.
CMD ["gunicorn", "--no-control-socket", "--bind", "0.0.0.0:8000", "--workers", "2", "--threads", "4", "server:app"]
