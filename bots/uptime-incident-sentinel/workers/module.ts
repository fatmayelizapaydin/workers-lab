export interface Env {
  DB: D1Database;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/health') {
      return Response.json({
        ok: true,
        bot: 'uptime-incident-sentinel',
        task: 'WRK-04',
      });
    }
    return new Response('uptime-incident-sentinel worker active', {
      status: 200,
    });
  },
};
