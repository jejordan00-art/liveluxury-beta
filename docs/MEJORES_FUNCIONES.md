# Lo mejor de las plataformas líderes, aplicado al proyecto

Se toman ideas de funciones (no marca, diseño ni código) de Chaturbate, Stripchat, CamSoda, BongaCams y Amateur.tv.

## Ya implementado (API + pruebas)
| Función | Inspiración | Endpoint |
|---|---|---|
| Menú de propinas | Chaturbate, Stripchat | `PUT/GET /rooms/:id/menu`, `POST /rooms/:id/menu/:item/buy` |
| Meta de sala con progreso | Chaturbate | `PUT/GET /rooms/:id/goal` |
| Propina libre | Todas | `POST /rooms/:id/tip` |
| Ranking de aportantes con opción anónima | Stripchat | `GET /rooms/:id/leaderboard` |
| Club de fans mensual (30 días, renovación suma) | Chaturbate | `PUT /fan-club`, `POST /creators/:id/fan-club/join` |
| Pago semanal con mínimo (vista previa, solo créditos TEST) | Stripchat | `GET /payouts/preview` |

Todo pasa por el ledger de doble entrada con idempotencia: repetir la misma clave no cobra ni cuenta dos veces.

## Pendiente, por prioridad
1. Shows grupales y por boleto, y "espiar" un privado (más baratos que el privado).
2. Paquetes de tokens, bono de bienvenida al verificar edad y programa de referidos.
3. Rol de estudio con subcuentas, comisiones y reportes (mercado colombiano).
4. Geobloqueo y anonimato para modelos (país/ciudad), botón de reporte.
5. Programa de afiliados (Amateur.tv/Chaturbate).
6. Juegos de propinas (ruleta), insignias y niveles, notificaciones de "modelo en vivo".
7. Cam2Cam, juguetes interactivos y VR: solo cuando el video real esté resuelto.
8. Pagos locales (PSE, Nequi, Daviplata) sujetos a que el procesador acepte el negocio.

## Decisión de negocio abierta: comisión
El ledger deja por defecto 80% a la modelo y 20% a la plataforma. Las plataformas grandes pagan alrededor del 50% al modelo según los comparativos consultados. Con 20% el modelo es muy atractivo pero puede no cubrir costos de video, pagos, moderación y KYC. Hay que decidirlo (`platformCommissionPercent`) con números reales.
