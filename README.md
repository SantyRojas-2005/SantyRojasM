# Monopoly Deal — Edición Cuarzo & Oro

Juego de cartas multijugador en tiempo real en el navegador con cartas SVG de estética editorial clásica, tema visual **Cuarzo & Oro**, chat en vivo dentro de la sala/partida, modo contra bots y soporte para red local (LAN) y nube.

## Características
- **Cartas SVG editoriales (`250×350`)**: marco *guilloché*, rombos sobresalientes en las 4 esquinas, símbolo `M` de doble barra, ilustraciones vectoriales con *cel-shading* y piezas 3D isométricas para Casa y Hotel.
- **Chat en tiempo real**: disponible en sala de espera y durante la partida, con emojis rápidos y contador de no leídos.
- **Usabilidad mejorada**: pago inteligente automático (*Auto-Pick*), botón directo de *Agregar al Banco*, ordenamiento de mano, historial de actividad y galería interactiva de cartas en `/test/cards`.
- **Multijugador + Bots**: salas privadas por código/QR, partidas públicas y bots integrados.

## Ejecutar en local / Red Wi-Fi (LAN)

Requiere **Node.js 24+**:

```bash
# 1. Instalar dependencias
npm --prefix client install
npm --prefix server install

# 2. Compilar frontend y arrancar servidor (HTTP + WebSockets en puerto 3000)
npm run start:lan
```

El servidor imprimirá tu enlace local (`http://localhost:3000`) y el enlace de tu red Wi-Fi (`http://<TU-IP-LOCAL>:3000`) para que tus amigos se conecten desde el celular o PC.

## Deploy en Render

El repositorio incluye [render.yaml](./render.yaml) y [Dockerfile](./Dockerfile) listos para producción:
1. En [Render](https://render.com), selecciona **New → Blueprint** (o **New → Web Service**).
2. Conecta tu repositorio de GitHub.
3. Render detectará `render.yaml` / `Dockerfile`, compilará el cliente y levantará el servidor en el puerto asignado con WebSockets (`wss://`) y health check en `/health`.

---

*Proyecto personalizado basado en el motor open-source [coopoly-deal](https://github.com/alexwohlbruck/coopoly-deal).*
