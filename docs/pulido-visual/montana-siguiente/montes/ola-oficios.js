    // ── La gente del puerto helado: lo que hace cada quien con lo suyo. Este texto entra al principio de OFICIO, en gestos.js. ──
    timonel(t, k) { // se peina la barba, de arriba abajo, sin quitar la vista del horizonte
      const [g, u] = cada(t, 13, 4, 3.4, 0.7), baja_ = suave(((u % 1.5) - 0.2) / 1.1);
      lleva(diestro, g * k, 9.4, 44 - 14 * baja_, 33 + 2 * sin(PI * baja_), diestro.dentro, { arco: 5, polo: [36, 24, 8] });
      return [-0.06 * g * k, -0.2 * g * k, 0];
    },
    gaviera(t, k) { // ve algo en el hielo: lo señala con el brazo estirado y lo sigue, girando toda
      const [g, u] = cada(t, 15, 5, 4.6, 0.7), sigue_ = g * k * (0.5 - 0.5 * Math.cos(tope((u - 0.8) / 2.8) * PI));
      lleva(diestro, g * k, 40, 56 + 1.2 * sin(u * 2.4), 21, diestro.punta, { arco: 10, polo: [46, 30, 2] });
      cu.rotation.y += 0.26 * g * k - 0.42 * sigue_;
      return [-0.05 * g * k, 0.2 * g * k, -0.04 * g * k];
    },
    hoyero(t, k) { // da dos toquecitos a la caña y espera; de vez en cuando pica, y jala
      const [g, u] = cada(t, 5.2, 0.6, 1.8, 0.3), [q, v] = cada(t, 15.6, 11, 2.8, 0.5), toque = g * (1 - q) * abs(sin(u * 5.4)), jala = q * (0.7 + 0.3 * sin(v * 7));
      inclina(diestro, -(0.1 * toque + 0.34 * jala) * k);
      mueve(diestro, 0, (2 * toque + 7.5 * jala) * k, (-1 * toque - 4.5 * jala) * k);
      return [(0.13 - 0.12 * q) * k, 0, 0.05 * q * k];
    },
    trineera(t, k) { // se frota las patitas para calentarlas y sopla
      const [g, u] = cada(t, 12, 4, 3.6, 0.6), roce = sin(u * 9.5) * 3.2;
      for (const a of brazos) lleva(a, g * k, a.l * 4.8, 40 + roce * a.l, 29, a.dentro, { arco: 4, polo: [32 * a.l, 25, 8] });
      return [0.13 * g * k, 0, 0.02 * roce * g * k];
    },
    velera(t, k) { // una puntada y otra: entra la aguja, sale por el otro lado y estira el hilo
      const c = 3.4, u = (t % c) / c, entra = suave(u / 0.24) - suave((u - 0.34) / 0.18), sale = suave((u - 0.42) / 0.26) - suave((u - 0.8) / 0.2);
      mueve(diestro, (-6.4 * entra + 7.5 * sale) * k, (-6.2 * entra + 10 * sale) * k, (0.6 * entra + 3 * sale) * k);
      inclina(diestro, 0.16 * entra * k, -0.2 * sale * k);
      return [(0.2 - 0.09 * sale) * k, (-0.05 + 0.13 * sale) * k, 0.03 * k];
    },
    calafate(t, k) { // pone el hierro en la costura, da tres golpes con el mazo y mira cómo quedó. El mazo sube por fuera de la cara y baja sobre la cabeza del hierro
      const c = 5.6, u = t % c, n = (u - 0.35) / 0.9, i = Math.floor(n), f = n - i, trabaja = suave(u / 0.55) * (1 - suave((u - 3.05) / 0.7)), sube = i >= 0 && i < 3 ? suave(f / 0.5) * (1 - suave((f - 0.56) / 0.2)) : 0;
      const golpe = i >= 0 && i < 3 && f > 0.7 ? 1 - suave((f - 0.76) / 0.2) : 0, va = -1.4 + 1.3 * sube, giro_ = new T.Quaternion().setFromAxisAngle(new T.Vector3(Math.cos(va), 0, -sin(va)), 0.85 - 0.95 * sube).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), va));
      lleva(diestro, trabaja * k, 8 + 28 * sube, 34 + 7.5 * sube, 25 - 2 * sube, giro_, { arco: 6, polo: [44, 22, 4] });
      mueve(zurdo, 17 * trabaja * k, (-7.4 - 0.9 * golpe) * trabaja * k, (10 + 0.5 * golpe) * trabaja * k);
      return [(0.2 * trabaja + 0.08) * k, (0.03 * trabaja - 0.1 * (1 - trabaja)) * k, (1 - trabaja) * 0.1 * k];
    },
    boyera(t, k) { // levanta el farol, lo mira por los lados y lo baja
      const [g, u] = cada(t, 11, 3, 4, 0.9);
      mueve(diestro, g * k * 1.5, g * k * (19 + 0.8 * sin(u * 1.8)), g * k * 5);
      return [-0.14 * g * k, 0.34 * g * k, 0.05 * sin(u * 1.6) * g * k];
    },
    hielera(t, k) { // acomoda el peso: sube el bloque, lo aguanta y lo vuelve a bajar
      const [g, u] = cada(t, 8, 2, 2.8, 0.55), y = g * k * (6 + 0.5 * sin(u * 8)), z = g * k * 1.5;
      su.position.set(base[8].x, base[8].y + y, base[8].z + z);
      for (const a of brazos) mueve(a, 0, y, z);
      return [(0.1 - 0.2 * g) * k, 0, 0];
    },
    caldera(t, k) { // prueba el caldo, lo piensa y ofrece el tazón
      const [g, u] = cada(t, 12, 2, 2.6, 0.75), [q] = cada(t, 12, 6.4, 3.2, 0.7);
      mueve(diestro, -21 * g * k, (-9.5 + 0.5 * sin(u * 5)) * g * k, 3.6 * g * k);
      inclina(diestro, 0.1 * g * k, 0.12 * g * k);
      mueve(zurdo, -3.5 * q * k, 3.4 * q * k, 7.5 * q * k);
      return [(0.06 * g - 0.05 * q) * k, 0.1 * g * k, (0.1 * sin(tope(u - 2.2) * PI) + 0.09 * q) * k];
    },
    grumete(t, k) { // la vela jala con cada racha: se echa para atrás y la vuelve a cazar
      const r = 0.5 + 0.5 * sin(t * 1.15 + fase) * sin(t * 0.47 + 1);
      mueve(diestro, 3.4 * r * k, 1.6 * r * k, -2 * r * k);
      inclina(diestro, 0, -0.17 * r * k);
      mueve(zurdo, -4.4 * r * k, 7 * r * k, 3 * r * k);
      cu.rotation.z += 0.07 * r * k;
      return [-0.05 * k, 0.1 * r * k, 0.07 * r * k];
    },
