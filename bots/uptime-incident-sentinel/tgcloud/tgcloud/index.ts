export interface Env {
  BOT_TOKEN?: string;
}

const onCallTeam = ['primary-engineer', 'secondary-engineer', 'lead-responder'];
let rotationIndex = 0;

function getActiveOnCall(): string {
  const idx = Math.abs(rotationIndex) % onCallTeam.length;
  return onCallTeam[idx] ?? 'primary-engineer';
}

function rotateTeam(): string {
  rotationIndex = (rotationIndex + 1) % onCallTeam.length;
  return getActiveOnCall();
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return Response.json({
        ok: true,
        runtime: 'tgcloud',
        bot: 'uptime-incident-sentinel',
        task: 'WRK-04',
        onCall: getActiveOnCall(),
        hasBotToken: Boolean(env.BOT_TOKEN),
      });
    }

    if (request.method === 'POST') {
      const update = (await request.json().catch(() => null)) as
        | { message?: { text?: string }; text?: string }
        | null;
      const text = (update?.message?.text ?? update?.text ?? '/status').trim();

      if (text.startsWith('/rotate')) {
        const nextLead = rotateTeam();
        return Response.json({
          ok: true,
          task: 'WRK-04',
          reply: `Nöbetçi rotasyonu güncellendi. Yeni nöbetçi: ${nextLead}`,
        });
      }

      if (text.startsWith('/oncall')) {
        return Response.json({
          ok: true,
          task: 'WRK-04',
          reply: `Aktif nöbetçi: ${getActiveOnCall()}`,
        });
      }

      return Response.json({
        ok: true,
        task: 'WRK-04',
        reply: `WRK-04 tgcloud alındı (${text}). Aktif nöbetçi: ${getActiveOnCall()}`,
      });
    }

    return new Response('uptime-incident-sentinel tgcloud function active', {
      status: 200,
    });
  },
  async scheduled(event: { cron?: string; task?: string }): Promise<void> {
    const taskName = event.task ?? event.cron ?? 'scheduled';
    void taskName;
  },
};
