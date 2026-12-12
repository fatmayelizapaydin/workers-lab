export interface Env {
  BOT_TOKEN?: string;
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
      });
    }

    if (request.method === 'POST') {
      const update = await request.json().catch(() => null);
      return Response.json({
        ok: true,
        received: Boolean(update),
        task: 'WRK-04',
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
