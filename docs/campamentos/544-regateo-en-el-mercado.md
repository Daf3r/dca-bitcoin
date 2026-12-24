# 544 · Regateo en el mercado

Idea 37 de [la próxima versión](../proxima-version.md). El mercado del sábado ya se ponía, pero nadie compraba. Ahora hay tres tratos seguidos, de 21 segundos cada uno, y vuelve a empezar.

| Segundo | Quien compra | La abuela |
|---|---|---|
| 0 a 2,7 | se acerca | lo ve venir |
| 3 a 5,7 | pregunta | escucha |
| 5,4 a 9,5 | espera | lo piensa con la patita en la barbilla y dice que no |
| 9,2 a 11,6 | ofrece otra vez | asiente |
| 11,7 a 14,4 | se dan la mano | |
| 14,3 a 17,2 | recibe la canasta | la saca de entre las suyas y se la da |
| 17,7 a 20,6 | vuelve a su sitio | se despide |

- **Quiénes**: la maestra se lleva tomates y el cartero, naranjas. La tercera es la osezna, que solo trae una moneda: la abuela se ríe y le da igual sus guineos.
- **Sin precios**: no se ve ninguna cifra ni se habla de dinero. Es una escena del pueblo.
- **La canasta** pasa de una patita a la otra sin soltarse (`valle3d/fuente/regateo.js: remata`). Se queda con quien la compró hasta su siguiente trato.
- **El apretón** es el mismo de la bienvenida ([543](543-el-tren-trae-visitas.md)): `forasteros.js: trato`.
- **Se mide** con `node valle3d/movimiento.mjs --fino mercado`. Las piezas guardadas ya no cuentan como un salto.
