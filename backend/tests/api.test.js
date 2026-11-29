const test = require("node:test");
const assert = require("node:assert");
const app = require("../server");

let server;
let base;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://localhost:${server.address().port}`;
});
test.after(() => server.close());

const postJson = (path, body) =>
  fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

async function expectError(res, status) {
  assert.strictEqual(res.status, status);
  const data = await res.json();
  assert.strictEqual(data.success, false);
  assert.strictEqual(typeof data.message, "string");
}

const audioForm = (blob, name, lang) => {
  const f = new FormData();
  f.append("audio", blob, name);
  if (lang) f.append("language", lang);
  return f;
};

test("health", async () => {
  const res = await fetch(base + "/api/health");
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { success: true, message: "Backend is running" });
});

test("cleanup: empty text -> 400", async () =>
  expectError(await postJson("/api/cleanup", { text: "  ", operation: "clean" }), 400));

test("cleanup: wrong operation -> 400", async () =>
  expectError(await postJson("/api/cleanup", { text: "hi", operation: "x" }), 400));

test("rewrite: empty text -> 400", async () =>
  expectError(await postJson("/api/rewrite", { text: "", tone: "casual" }), 400));

test("rewrite: missing tone -> 400", async () =>
  expectError(await postJson("/api/rewrite", { text: "hi" }), 400));

test("rewrite: invalid tone -> 400", async () =>
  expectError(await postJson("/api/rewrite", { text: "hi", tone: "angry" }), 400));

test("transcribe: no audio -> 400", async () =>
  expectError(await fetch(base + "/api/transcribe", { method: "POST", body: new FormData() }), 400));

test("transcribe: empty audio -> 400", async () =>
  expectError(
    await fetch(base + "/api/transcribe", {
      method: "POST",
      body: audioForm(new Blob([], { type: "audio/webm" }), "a.webm"),
    }),
    400
  ));

test("transcribe: invalid file type -> 415", async () =>
  expectError(
    await fetch(base + "/api/transcribe", {
      method: "POST",
      body: audioForm(new Blob(["hello"], { type: "text/plain" }), "a.txt"),
    }),
    415
  ));

test("transcribe: invalid language -> 400", async () =>
  expectError(
    await fetch(base + "/api/transcribe", {
      method: "POST",
      body: audioForm(new Blob(["abc"], { type: "audio/webm" }), "a.webm", "xx"),
    }),
    400
  ));

test("cleanup: real Gemini call", { skip: !process.env.GEMINI_API_KEY }, async () => {
  const res = await postJson("/api/cleanup", { text: "umm hello how are you", operation: "clean" });
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.ok(data.cleanedText && data.originalText);
});

test("rewrite: real Gemini call", { skip: !process.env.GEMINI_API_KEY }, async () => {
  const res = await postJson("/api/rewrite", { text: "hey i need leave tomorrow", tone: "professional" });
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.ok(data.rewrittenText);
});