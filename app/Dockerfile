# Imagen base fijada por huella digital: cada construcción usa exactamente lo mismo. Dependabot propone actualizarla cada mes.
# (python:3.12-slim = 3.12.16-slim-trixie, el índice publicado el 24 nov 2026, comprobado el 12 dic 2026)
FROM python:3.12-slim@sha256:5b5fe805d367f8f5a359ded6ab2652b7f9a206453ee6ee789c0045ba6ec15016
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
# 119 y 389 · La base fijada aún necesita los parches de glibc, OpenSSL, zstd y shadow.
# Repositorio histórico firmado de Debian, solo para este paso. La fecha de
# caducidad del índice móvil no corresponde a una instantánea inmutable.
RUN set -eu; \
    echo 'deb [signed-by=/usr/share/keyrings/debian-archive-keyring.gpg check-valid-until=no] https://snapshot.debian.org/archive/debian-security/20261219T000000Z/ trixie-security main' > /tmp/seguridad.list; \
    apt_seguridad() { apt-get -o Dir::Etc::sourcelist=/tmp/seguridad.list -o Dir::Etc::sourceparts=- -o Acquire::Retries=3 "$@"; }; \
    apt_seguridad update -o APT::Update::Error-Mode=any; \
    DEBIAN_FRONTEND=noninteractive apt_seguridad install -y --only-upgrade --no-install-recommends \
        libc6 libc-bin libssl3t64 openssl openssl-provider-legacy libzstd1 login.defs passwd; \
    for paquete in login.defs passwd; do \
        version=$(dpkg-query -W -f='${Version}' "$paquete"); \
        echo "$paquete $version"; \
        dpkg --compare-versions "$version" ge '1:4.17.5-0+deb13u1'; \
    done; \
    rm -rf /var/lib/apt/lists/* /tmp/seguridad.list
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
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "--workers", "2", "--threads", "4", "server:app"]
