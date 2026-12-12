export type IncidentState = 'open' | 'acknowledged' | 'resolved';

export interface MonitoredTarget {
  id: string;
  name: string;
  url: string;
  expectedStatus: number;
  lastStatus: 'up' | 'down' | 'unknown';
}

export interface IncidentRecord {
  id: string;
  targetId: string;
  title: string;
  severity: 'sev1' | 'sev2' | 'sev3';
  state: IncidentState;
  assignedTo: string | null;
}

export interface OnCallRotation {
  teamName: string;
  members: string[];
  currentIndex: number;
}

export function getCurrentOnCall(rotation: OnCallRotation): string | null {
  if (rotation.members.length === 0) return null;
  const idx = Math.abs(rotation.currentIndex) % rotation.members.length;
  return rotation.members[idx] ?? null;
}

export function rotateOnCall(rotation: OnCallRotation): OnCallRotation {
  if (rotation.members.length === 0) return rotation;
  const nextIndex = (rotation.currentIndex + 1) % rotation.members.length;
  return {
    ...rotation,
    currentIndex: nextIndex,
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
  const trimmed = text.trim();

  if (!trimmed.startsWith('/')) {
    return 'Komut kullan: /status, /incident, /ack, /resolve, /oncall, /rotate';
  }

  const [command] = trimmed.split(/\s+/);

  switch (command) {
    case '/status':
      return 'WRK-04 Uptime Sentinel aktif: hedefler ve nöbetçi rotasyonu izleniyor.';
    case '/incident':
      return 'Yeni olay kaydı (incident) oluşturuldu ve nöbetçi kişiye atandı.';
    case '/ack':
      return 'Olay kaydı onaylandı (acknowledged).';
    case '/resolve':
      return 'Olay kaydı kapatıldı (resolved).';
    case '/oncall':
      return 'Aktif nöbetçi listesi görüntüleniyor.';
    case '/rotate':
      return 'Nöbetçi rotasyonu sıradaki kişiye devredildi.';
    default:
      return `Bilinmeyen komut: ${command}. Kullanılabilir komutlar: /status, /incident, /ack, /resolve, /oncall, /rotate`;
  }
}
