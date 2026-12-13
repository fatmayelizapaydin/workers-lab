export interface MonitoredTarget {
  id: string;
  name: string;
  url: string;
  expectedStatus: number;
  lastStatus: 'up' | 'down' | 'unknown';
}

export interface OnCallRotation {
  teamName: string;
  members: string[];
  currentIndex: number;
}

export interface IncidentRecord {
  id: string;
  targetId: string;
  assignee: string;
  state: 'open' | 'acknowledged' | 'resolved';
}

export function rotateOnCall(rotation: OnCallRotation): OnCallRotation {
  if (rotation.members.length === 0) {
    return rotation;
  }
  return {
    ...rotation,
    currentIndex: (rotation.currentIndex + 1) % rotation.members.length,
  };
}

export function evaluateCheckResult(
  target: MonitoredTarget,
  observedStatus: number
): { status: 'up' | 'down'; shouldOpenIncident: boolean; shouldResolveIncident: boolean } {
  const isUp = observedStatus === target.expectedStatus;
  if (isUp) {
    return {
      status: 'up',
      shouldOpenIncident: false,
      shouldResolveIncident: target.lastStatus === 'down',
    };
  }
  return {
    status: 'down',
    shouldOpenIncident: target.lastStatus !== 'down',
    shouldResolveIncident: false,
  };
}

export function transitionIncident(
  incident: IncidentRecord,
  action: 'ack' | 'resolve'
): IncidentRecord {
  if (action === 'ack' && incident.state === 'open') {
    return { ...incident, state: 'acknowledged' };
  }
  if (action === 'resolve' && incident.state !== 'resolved') {
    return { ...incident, state: 'resolved' };
  }
  return incident;
}

export async function handleBotCommand(text: string): Promise<string> {
  const cmd = text.trim().split(/\s+/)[0] || '';
  if (cmd === '/status') return 'WRK-04 Uptime Sentinel aktif: hedefler ve nobet rotasyonu izleniyor.';
  if (cmd === '/incident') return 'Yeni olay kaydi (incident) olusturuldu ve nobetci kisiye atandi.';
  if (cmd === '/ack') return 'Olay kaydi onaylandi (acknowledged).';
  if (cmd === '/resolve') return 'Olay kaydi kapatildi (resolved).';
  if (cmd === '/oncall') return 'Aktif nobet listesi goruntuleniyor.';
  if (cmd === '/rotate') return 'Nobet rotasyonu siradaki kisiye devredildi.';
  return 'Komut kullan: /status, /incident, /ack, /resolve, /oncall, /rotate';
}
