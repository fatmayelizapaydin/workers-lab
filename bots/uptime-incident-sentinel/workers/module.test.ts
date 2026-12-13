import assert from "node:assert/strict";
import test from "node:test";
import { getCurrentOnCall, type OnCallRotation } from "./module";
import { handleCommandText, runScheduledChecks, type Env } from "./worker";

test("getCurrentOnCall döngüsel nöbetçiyi döndürür ve boş listede null verir", () => {
  const rotation: OnCallRotation = {
    teamName: "sentinel",
    members: ["alice", "bob", "carol"],
    currentIndex: 4,
  };
  assert.equal(getCurrentOnCall(rotation), "bob");

  const empty: OnCallRotation = {
    teamName: "empty",
    members: [],
    currentIndex: 0,
  };
  assert.equal(getCurrentOnCall(empty), null);
});

test("yönetici olmayan kullanıcı /incident komutunu çalıştıramaz", async () => {
  const env: Env = { ADMIN_IDS: "1001" };
  const reply = await handleCommandText("/incident sev1 api-1 Kesinti", "9999", env);
  assert.match(reply, /Yetkisiz/);
});

test("/privacy ve /forget komutları yanıt üretir", async () => {
  const env: Env = { ADMIN_IDS: "1001" };
  const privacyReply = await handleCommandText("/privacy", "2002", env);
  assert.match(privacyReply, /Gizlilik/);

  const forgetReply = await handleCommandText("/forget", "2002", env);
  assert.match(forgetReply, /Veri silme/);
});

test("hedef listesi yokken zamanlanmış kontrol 0 döndürür", async () => {
  const res = await runScheduledChecks({});
  assert.equal(res.checked, 0);
});
