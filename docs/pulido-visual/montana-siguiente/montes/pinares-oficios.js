    // ── La gente de los pinares: lo que hace cada quien con lo suyo. Este texto entra al principio de OFICIO, en gestos.js. ──
    farolera(t, k) { // levanta el farol recién hecho, lo mira por un lado y por el otro, y lo baja
      const [g, u] = cada(t, 12, 3, 4.4, 0.9);
      mueve(diestro, g * k * (1 + 1.4 * sin(u * 1.4)), g * k * (13 + 0.7 * sin(u * 1.9)), g * k * 3);
      return [-0.12 * g * k, 0.3 * g * k, 0.06 * sin(u * 1.4) * g * k];
    },
    pinonero(t, k) { // cierne: a un lado y a otro, y un saltito para que caiga la cáscara
      const [g, u] = cada(t, 9, 1.6, 4.2, 0.6), [q, v] = cada(t, 9, 6.2, 1.3, 0.3), x = g * k * 2.8 * sin(u * 6.4), y = (g * 1.2 + q * 3.4 * abs(sin(v * 4.8))) * k, z = g * k * 1.5 * Math.cos(u * 6.4);
      su.position.set(base[8].x + x, base[8].y + y, base[8].z + z);
      for (const a of brazos) mueve(a, x, y, z);
      return [(0.12 + 0.05 * q) * k, 0.02 * x, 0];
    },
    porteador(t, k) { // descansa la carga en el bastón y se seca la frente
      const [g, u] = cada(t, 13, 4, 3.8, 0.75);
      lleva(zurdo, g * k, -35.5 + 1.6 * sin(u * 2.1), 83.5 + 2.4 * cos(u * 2.1), 19, zurdo.baja, { arco: 12, polo: [-46, 46, 10] });
      return [0.06 * g * k, -0.1 * g * k, 0.07 * g * k];
    },
    puentera(t, k) { // le da dos jalones a la soga, para saber si aguanta, y luego mira los puentes con la patita de visera
      const [g, u] = cada(t, 15, 2.4, 3.2, 0.6), [q, v] = cada(t, 15, 8.4, 3.6, 0.7), jala = Math.max(0, sin(u * 5.2 - 1)) ** 1.4;
      lleva(diestro, g * k, 9.6 + 5.5 * jala, 32 + 2.4 * jala, 27.6 + 4.6 * jala, diestro.dentro, { arco: 4, polo: [36, 26, 8] });
      lleva(zurdo, q * k, -36, 83.5 + 0.5 * sin(v * 2.4), 18, zurdo.baja, { arco: 12, polo: [-48, 50, 8] });
      return [(0.12 * g - 0.16 * q) * k, (0.06 * g + 0.26 * q) * k, 0.05 * q * k];
    },
    arrocero(t, k) { // le sacude el agua al manojo de almácigo y lo mira
      const [g, u] = cada(t, 11, 3, 3.6, 0.7), s = tope(1 - Math.abs(u - 1.5) / 0.9) * sin(u * 15);
      mueve(zurdo, g * k * 3, g * k * (9 + 1.6 * s), g * k * 2.4);
      inclina(zurdo, 0.18 * s * g * k, 0.12 * g * k);
      return [(0.1 - 0.02 * s) * g * k, -0.2 * g * k, -0.05 * g * k];
    },
    tetera(t, k) { // mece la tetera para que el té suelte el sabor; después ofrece la charolita con una reverencia
      const [g, u] = cada(t, 13, 1.6, 3.6, 0.7), [q] = cada(t, 13, 7.2, 3.4, 0.8);
      mueve(diestro, g * k * 2.4 * sin(u * 3.6), g * k * (4 + 0.6 * sin(u * 7.2)), g * k * 2.2 * Math.cos(u * 3.6));
      mueve(zurdo, 1.5 * q * k, 3 * q * k, 8 * q * k);
      cu.rotation.x += 0.09 * q * k;
      return [(0.05 * g + 0.11 * q) * k, (0.16 * g - 0.05 * q) * k, 0.05 * q * k];
    },
    papelera(t, k) { // mece el bastidor, adelante y atrás y de lado a lado, para que la fibra se acomode; luego lo sube a la luz
      const [g, u] = cada(t, 11, 1, 5, 0.7), [q] = cada(t, 11, 7, 2.6, 0.7), x = g * k * 3 * sin(u * 3.1), y = (g * 0.8 * sin(u * 6.2) + q * 3.2) * k, z = (g * 1.9 * Math.cos(u * 3.1) + q * 2) * k;
      su.position.set(base[8].x + x, base[8].y + y, base[8].z + z);
      for (const a of brazos) mueve(a, x, y, z);
      return [(0.15 * g + 0.06 * q) * k, 0.025 * x, 0.05 * q * k];
    },
    carpintera(t, k) { // sube la pieza hasta el ojo y la mira a ras, para ver si quedó derecha
      const [g, u] = cada(t, 12, 3, 4, 0.8);
      mueve(zurdo, g * k * 1.5, g * k * (8.4 + 0.5 * sin(u * 2)), g * k * 6.5);
      inclina(zurdo, -0.3 * g * k, 0.1 * sin(u * 1.7) * g * k);
      return [0.13 * g * k, -0.17 * g * k, (0.1 + 0.03 * sin(u * 1.7)) * g * k];
    },
    tamborero(t, k) { // cuatro golpes espaciados y un redoble, y espera a que se apague
      const [g, u] = cada(t, 10, 1.4, 5.2, 0.5), redobla = u >= 2.48 ? 1 : 0, T_ = redobla > 0.5 ? 0.31 : 0.62, i = Math.floor(u / T_), f = u / T_ - i;
      for (const a of brazos) {
        const toca = (i % 2 ? 1 : -1) === a.l, sube = toca ? 1 - suave((f - 0.35) / 0.4) : suave(f / 0.7), baja_ = 1 - sube;
        mueve(a, 0, (7 * sube - 3.6 * baja_) * g * k * (1 - 0.45 * redobla), -1.5 * sube * g * k);
        inclina(a, (0.42 * baja_ - 0.3 * sube) * g * k);
      }
      cu.rotation.z += 0.02 * sin((u / T_) * PI) * g * k;
      return [(0.1 + 0.05 * abs(sin((u / T_) * PI))) * g * k, 0, 0.05 * sin((u / T_) * PI * 0.5) * g * k];
    },
    papalote(t, k) { // el papalote cabecea con el aire: lo sigue con el brazo y suelta un poco de hilo
      const r = sin(t * 1.35 + fase), s = sin(t * 0.62 + 1), [g, u] = cada(t, 7, 2, 2, 0.4);
      mueve(diestro, 2.6 * r * k, (3 * s + 2) * k, 1.4 * r * k);
      inclina(diestro, 0.1 * s * k, -0.16 * r * k);
      mueve(zurdo, 0, 2.2 * abs(sin(u * 4.7)) * g * k, 1.4 * sin(u * 4.7) * g * k);
      cu.rotation.z += -0.035 * r * k;
      return [-0.1 * k, (0.16 + 0.08 * r) * k, -0.05 * r * k];
    },
