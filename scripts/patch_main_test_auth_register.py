from pathlib import Path

TEST_PATH = Path("d:/proyectos/webcams/apps/api/src/main.test.ts")
test_src = TEST_PATH.read_text(encoding="utf-8")
TEST_ANCHOR = "  await t.test('App Release Info: honest Android APK availability & PWA/iOS guidance', async () => {"
TEST_BLOCK = """  await t.test('Auth Register & Login HTTP: blocks ADMIN escalation (403) & registers USER (201)', async () => {
    const denyAdmin = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'badadmin@test.local', password: 'Password1234', role: 'ADMIN', isAgeVerified: true }),
    });
    assert.equal(denyAdmin.status, 403);

    const uniqueEmail = `betauser_${Date.now()}@test.local`;
    const regOk = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: uniqueEmail, password: 'Password1234', role: 'USER', isAgeVerified: true }),
    });
    assert.equal(regOk.status, 201);
    const regJson = await regOk.json();
    assert.equal(regJson.success, true);
    assert.equal(regJson.data.user.email, uniqueEmail);
    assert.ok(regJson.data.token);
  });

""" + TEST_ANCHOR

if "Auth Register & Login HTTP" not in test_src:
    assert TEST_ANCHOR in test_src, "TEST_ANCHOR not found"
    test_src = test_src.replace(TEST_ANCHOR, TEST_BLOCK, 1)
    TEST_PATH.write_text(test_src, encoding="utf-8")

print("Patched main.test.ts for /api/v1/auth/register.")
