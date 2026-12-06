# Android APK Build & Signing Guide (`com.liveluxury.beta`)

## Requisitos previos (no presentes en la máquina actual)
- **JDK 17+** (actualmente instalado: Java `1.8.0_491`).
- **Android SDK** (`ANDROID_HOME` configurado con `platforms;android-34` y `build-tools;34.0.0`).
- **Capacitor CLI**: `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`.

## Pasos reproducibles
1. Instalar Capacitor en entorno de build: `npm i @capacitor/core @capacitor/cli @capacitor/android`
2. Sincronizar web app: `npx cap sync android`
3. Generar keystore local (NUNCA subir a GitHub, protegido por `.gitignore`):
   `keytool -genkey -v -keystore release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias liveluxury`
4. Compilar APK firmado:
   `cd android && ./gradlew assembleRelease`
5. Copiar el APK firmado a `public/downloads/liveluxury-beta-v1.0.0.apk` y desplegar por HTTPS.
   El endpoint `/api/v1/app/release-info` detectará el archivo y habilitará automáticamente el botón de descarga en `platform_showcase.html`.
