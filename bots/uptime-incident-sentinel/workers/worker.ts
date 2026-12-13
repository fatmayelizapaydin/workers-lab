import {
  evaluateCheckResult,
  handleBotCommand,
  rotateOnCall,
  type MonitoredTarget,
  type OnCallRotation,
} from './module';

export interface Env {
  BOT_TOKEN?: string;
  TELEGRAM_BOT_TOKEN?: string;
}

const defaultRotation: OnCallRotation = {
  teamName: 'firewall-oncall',
  members: ['primary-engineer', 'secondary-engineer', 'lead-responder'],
  currentIndex: 0,
};

const defaultTargets: MonitoredTarget[] = [
  {
    id: 'tgt-gateway',
    name: 'Edge Gateway Health',
    url: 'https://example.invalid/health',
    expectedStatus: 200,
    lastStatus: 'unknown',
  },
];

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'GET') {
      return new Response('uptime-incident-sentinel worker active', { status: 200 });
    }

    const payload = (await request.json().catch(() => null)) as {
      message?: { text?: string; chat?: { id?: number | string } };
      text?: string;
    } | null;

    const incomingText = payload?.message?.text ?? payload?.text ?? '/status';
    const reply = await handleBotCommand(incomingText);
    const chatId = payload?.message?.chat?.id;
    const token = env.BOT_TOKEN ?? env.TELEGRAM_BOT_TOKEN;

    if (token && chatId !== undefined) {
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: reply }),
      }).catch(() => null);
    }

    return Response.json({ ok: true, task: 'WRK-04', reply });
  },

  async scheduled(): Promise<void> {
    let rotation = defaultRotation;
    for (const target of defaultTargets) {
      const evaluation = evaluateCheckResult(target, target.expectedStatus);
      if (evaluation.shouldOpenIncident) {
        rotation = rotateOnCall(rotation);
      }
      void evaluation;
    }
  },
};
