# Android Release APK Build & Signing Guide (`com.liveluxury.beta`)

## Requisitos previos (para compilación local o CI)
- **JDK 17+** (en el entorno local actual está instalado Java `1.8.0_491`).
- **Android SDK** (`ANDROID_HOME` con `platforms;android-34` y `build-tools;34.0.0`).
- **Capacitor CLI v6**: `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`.
- **Keystore de firma release** (NUNCA subir `.jks`/`.keystore` ni contraseñas al repositorio).

## Compilación recomendada (GitHub Actions)
Configura los siguientes secretos en **Settings → Secrets and variables → Actions**:
- `ANDROID_KEYSTORE_BASE64`: archivo `.jks` codificado en Base64.
- `ANDROID_KEYSTORE_PASSWORD`: contraseña del keystore.
- `ANDROID_KEY_ALIAS`: alias de la llave.
- `ANDROID_KEY_PASSWORD`: contraseña de la llave.

El workflow `.github/workflows/build-android-apk.yml`:
1. Ejecuta `npm test` antes de compilar.
2. Prepara `www/` incluyendo `index.html`, `platform_showcase.html`, `manifest.json`, `sw.js` y `assets/`.
3. Compila **exclusivamente** `./gradlew assembleRelease` (nunca distribuye APK debug como release).
4. Verifica la firma con `apksigner verify`.
5. Genera tamaño real, archivo `.sha256` y `public/downloads/release-meta.json`.

## Compilación local (opcional, requiere JDK 17 + Android SDK)
```bash
npm install --no-save @capacitor/core@6 @capacitor/cli@6 @capacitor/android@6
npx cap sync android
keytool -genkey -v -keystore /tmp/liveluxury-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias liveluxury
cd android && ./gradlew assembleRelease
```

Al publicar `public/downloads/liveluxury-beta-v1.0.0.apk` (y opcionalmente `release-meta.json`) en el servidor HTTPS:
- `GET /api/v1/app/release-info` detecta automáticamente el archivo, tamaño real y SHA-256.
- `GET /downloads/liveluxury-beta-v1.0.0.apk` entrega el APK con `Content-Type: application/vnd.android.package-archive`.
