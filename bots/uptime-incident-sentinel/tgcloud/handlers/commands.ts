export type SentinelCommand = '/status' | '/oncall' | '/rotate' | '/incident' | '/ack' | '/resolve';

const supportedCommands: SentinelCommand[] = [
  '/status',
  '/oncall',
  '/rotate',
  '/incident',
  '/ack',
  '/resolve',
];

export function parseSentinelCommand(rawText: string): SentinelCommand | null {
  const token = rawText.trim().split(/\s+/)[0]?.toLowerCase();
  if (!token) return null;
  return supportedCommands.includes(token as SentinelCommand)
    ? (token as SentinelCommand)
    : null;
}

export function formatSentinelResponse(command: SentinelCommand | null, activeLead: string): string {
  if (!command) {
    return `Geçersiz veya yetkisiz komut. Desteklenenler: ${supportedCommands.join(', ')}`;
  }

  switch (command) {
    case '/status':
      return `Uptime Sentinel aktif | Aktif nöbetçi: ${activeLead}`;
    case '/oncall':
      return `Şu anki nöbetçi: ${activeLead}`;
    case '/rotate':
      return `Nöbetçi devredildi | Yeni nöbetçi: ${activeLead}`;
    case '/incident':
      return `Yeni olay kaydı açıldı | Atanan nöbetçi: ${activeLead}`;
    case '/ack':
      return `Olay onaylandı (acknowledged) | Nöbetçi: ${activeLead}`;
    case '/resolve':
      return `Olay kapatıldı (resolved) | Nöbetçi: ${activeLead}`;
  }
}
