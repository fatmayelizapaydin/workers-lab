export function parseTargets(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((t) => t && t.id && t.name);
    }
  } catch {
    // Virgülle ayrılmış hedef listesi
  }
  return String(raw)
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry, idx) => ({
      id: `tgc-target-${idx + 1}`,
      name: entry,
      url: entry.startsWith("http://") || entry.startsWith("https://") ? entry : undefined,
    }));
}

export async function runTgcloudSchedule(store, env = {}) {
  const targets = parseTargets(env.ALLOWED_TARGETS);
  if (!store || !store.checks || targets.length === 0) {
    return { checked: 0 };
  }

  const checkedAt = new Date().toISOString();
  for (const target of targets) {
    let ok = true;
    if (target.url) {
      try {
        const res = await fetch(target.url, { method: "GET" });
        ok = res.ok;
      } catch {
        ok = false;
      }
    }

    store.checks.set(target.id, {
      targetId: target.id,
      lastStatus: ok ? "up" : "down",
      checkedAt,
    });
  }

  return { checked: targets.length };
}
