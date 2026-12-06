from pathlib import Path

MAIN_PATH = Path("d:/proyectos/webcams/apps/api/src/main.ts")
TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")

main_src = MAIN_PATH.read_text(encoding="utf-8")
if "from 'node:fs'" not in main_src and "existsSync" not in main_src:
    main_src = "import { existsSync, statSync } from 'node:fs';\n" + main_src

ANCHOR = """          if (pathname === '/api/v1/external-beta-128/operational-closure' && req.method === 'GET') {"""
NEW_ROUTES = """          if (pathname === '/api/v1/app/release-info' && req.method === 'GET') {
            const apkPath = 'public/downloads/liveluxury-beta-v1.0.0.apk';
            const apkAvailable = existsSync(apkPath);
            const sizeBytes = apkAvailable ? statSync(apkPath).size : null;
            sendJson(200, {
              status: 'ok',
              data: {
                appId: 'com.liveluxury.beta',
                version: '1.0.0-beta',
                apkAvailable,
                apkUrl: apkAvailable ? '/downloads/liveluxury-beta-v1.0.0.apk' : null,
                sizeBytes,
                pwaSupported: true,
                iosNote: 'Para iPhone/iPad usa la versión web o PWA compatible (el archivo APK es exclusivo de Android).',
                buildRequirements: ['JDK 17+', 'Android SDK (ANDROID_HOME)', 'Capacitor Android'],
              },
            });
            return;
          }
""" + ANCHOR

if "/api/v1/app/release-info" not in main_src:
    assert ANCHOR in main_src, "ANCHOR not found in main.ts"
    main_src = main_src.replace(ANCHOR, NEW_ROUTES, 1)
    MAIN_PATH.write_text(main_src, encoding="utf-8")

test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('Operational Closure: BETA-01..02 & PROD-01..03 Resolution HTTP', async () => {"
TEST_BLOCK = """  await t.test('App Release Info: honest Android APK availability & PWA/iOS guidance', async () => {
    const res = await fetch(`${baseUrl}/api/v1/app/release-info`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.data.appId, 'com.liveluxury.beta');
    assert.equal(json.data.version, '1.0.0-beta');
    assert.equal(json.data.apkAvailable, false);
    assert.equal(json.data.apkUrl, null);
    assert.equal(json.data.pwaSupported, true);
  });

""" + TEST_ANCHOR

if "App Release Info: honest Android APK" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.ts and main.test.ts for /api/v1/app/release-info.")
