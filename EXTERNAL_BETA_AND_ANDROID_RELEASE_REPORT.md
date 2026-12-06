# EXTERNAL BETA AND ANDROID RELEASE REPORT (`RC-145-FINAL-CLOSURE`)

**Fecha:** 2026-12-06 | **Versión App:** `1.0.0-beta` (`com.liveluxury.beta`)

---

## 1. Estado de GitHub
- `.gitignore` actualizado para bloquear `.env*`, `*.keystore`, `*.jks`, `*.p12`, `android/.gradle/`, `android/app/build/`, `android/local.properties` y `*.apk`.
- `git remote -v`: vacío (sin remoto configurado ni modificado sin autorización).

## 2. Estado del Alojamiento Gratuito y Proveedor Verificado
- **Proveedor preparado:** **Render Free Web Service** mediante `render.yaml` + `Dockerfile` (`PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false`, `MAX_STREAM_RESOLUTION=1920x1080`, health check `/health`, `$0`).
- **Condiciones y límites:** `750 h/mes`, HTTPS, WebSockets, disco efímero, spin-down 15 min (~1 min cold start), Postgres gratuito expira a los 30 días. Válido únicamente para **beta sintética** (sin material adulto explícito ni TURN/SFU 24/7).
- **Oracle Cloud Always Free:** Descartado por AUP contra contenido adulto y requisito de tarjeta.
- **URL Pública:** No generada ni inventada (`publicUrlVerified: false`, pendiente de que el propietario conecte su repo GitHub en Render).

## 3. Estado de Frontend, Backend, Base de Datos y Chat
- **Frontend (`platform_showcase.html` / `index.html`) y Backend (`apps/api/src/main.ts`):** Operativos en staging local (`1,828` tests `npm test` + `5` tests Python AI).
- **Base de Datos y Chat:** Ledger/persistencia en memoria/PostgreSQL y WebSockets/chat verificados en pruebas locales; en Render Free la persistencia en disco es efímera tras reinicio/spin-down.

## 4. Estado del APK Android y Ruta
- **Estado:** `NOT_BUILT_MISSING_LOCAL_SDK` (no existe `.apk` generado ni firmado).
- **Causa comprobada:** La máquina actual solo tiene Java `1.8.0_491` y `ANDROID_HOME` vacío (Capacitor Android requiere **JDK 17+** y **Android SDK**).
- **Archivos preparados:** `capacitor.config.json` (`com.liveluxury.beta`, HTTPS, sin `cleartext` ni dependencia de `localhost`), `android/app/src/main/AndroidManifest.xml` (permisos mínimos `INTERNET`, `CAMERA` y `RECORD_AUDIO` bajo consentimiento) y `android/BUILD_INSTRUCTIONS.md`.
- **Ruta objetivo del APK cuando se compile:** `public/downloads/liveluxury-beta-v1.0.0.apk`.

## 5. Estado del Botón de Descarga en la Web
- Sección `#app-download-section` (**DESCARGA NUESTRA APLICACIÓN**) agregada en pie de página y accesible desde `#mobile-drawer`.
- Conectada a `GET /api/v1/app/release-info`: mientras `apkAvailable === false`, `#btn-download-android` permanece **deshabilitado** sin enlace falso; **Continuar en la web** e **Instalar versión web (PWA / guía iPhone Safari)** están activos.

## 6. Resultados de los Seis Roles y Pruebas Android
- **Seis Roles (`MODEL`, `STUDIO`, `VIEWER`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`):** `6/6 PASS` en staging local (pendiente prueba desde otra red al desplegar en Render).
- **Pruebas físicas en dispositivo Android:** `NOT TESTED` (pendiente compilación del APK con JDK 17 + Android SDK).

## 7. Streaming y Monetización
- **Streaming:** Tope `1920x1080`, `broadcast.manage_global` (`ADMIN`), `broadcast.security_lock` (`SUPER_ADMIN`), `broadcastEnabled = false`. Streaming público 24/7 `BLOCKED` hasta provisionar LiveKit/TURN dedicado.
- **Monetización:** `PAYMENT_MODE=sandbox`, `realMoneyEnabled=false`.

## 8. Errores Pendientes y Acciones Exactas del Propietario
1. Crear repositorio en GitHub y hacer `git push` (sin secretos gracias a `.gitignore`).
2. Conectar el repositorio en **Render Free** usando `render.yaml` + `Dockerfile` y verificar la URL HTTPS `/health`.
3. En un equipo/CI con **JDK 17+ y Android SDK**, seguir `android/BUILD_INSTRUCTIONS.md` para compilar y firmar `public/downloads/liveluxury-beta-v1.0.0.apk` y subirlo al hosting HTTPS.
4. Probar la URL HTTPS y el APK en celulares Android/iOS reales desde otra red con testers autorizados.
