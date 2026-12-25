# 636 · El pueblo de cada día

Lote 18, idea 56. Dónde se ve el pueblo que creció, y con qué fecha. Lo reparte `app/static/el-pueblo.js`.

| Dónde | Qué pueblo enseña |
|---|---|
| La portada, el recorrido y la tele | El de hoy |
| «El mismo lugar» y la foto del día | El de ese día |
| La película | Cada quien llega con su etapa; las obras van a medias o terminadas, no estaca por estaca |
| Las visitas, el Modo ambiental, la ventanita, la entrada y la cubierta de privacidad | El de siempre: no saben por dónde va el saldo |

- **Un día anterior al estreno enseña el pueblo de antes**, también en «El mismo lugar»: ese día no había calle nueva.
- La película es la excepción, a propósito: pasa los años en un minuto y ahí cada vecino llega con su etapa, pero solo si para hoy ya llegó.
- El Diario usa fotos fijas del valle; lo que cambió lo dice en un renglón ([637](637-quien-llego-y-quien-sigue.md)).
- Lo comprueba `tests/el_pueblo_crece.mjs`, mirando qué pueblo recibe el valle en la portada, en «El mismo lugar» y en el Modo ambiental.
