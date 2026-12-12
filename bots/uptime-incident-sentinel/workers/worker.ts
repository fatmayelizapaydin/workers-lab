import {
  evaluateCheckResult,
  getCurrentOnCall,
  handleBotCommand,
  rotateOnCall,
  type MonitoredTarget,
  type OnCallRotation,
} from './module';

export interface Env {
  BOT_TOKEN?: string;
  DB?: {
    prepare: (sql: string) => {
      bind: (...values: unknown[]) => {
        run: () => Promise<unknown>;
        all: <T>() => Promise<{ results?: T[] }>;
      };
    };
  };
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
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      const currentLead = getCurrentOnCall(defaultRotation);
      return Response.json({
        ok: true,
        runtime: 'cloudflare-workers',
        bot: 'uptime-incident-sentinel',
        task: 'WRK-04',
        onCallLead: currentLead,
        hasBotToken: Boolean(env.BOT_TOKEN),
      });
    }

    if (request.method === 'POST') {
      const payload = (await request.json().catch(() => null)) as
        | { message?: { text?: string }; text?: string }
        | null;
      const incomingText =
        payload?.message?.text ?? payload?.text ?? '/status';
      const reply = await handleBotCommand(incomingText);

      return Response.json({
        ok: true,
        task: 'WRK-04',
        reply,
      });
    }

    return new Response('uptime-incident-sentinel worker active', {
      status: 200,
    });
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
