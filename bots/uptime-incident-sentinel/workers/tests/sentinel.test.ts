import {
  evaluateCheckResult,
  getCurrentOnCall,
  handleBotCommand,
  rotateOnCall,
  transitionIncident,
  type IncidentRecord,
  type MonitoredTarget,
  type OnCallRotation,
} from '../module';

function assertEqual<T>(actual: T, expected: T, message: string): void {
  if (actual !== expected) {
    throw new Error(`${message}: expected=${String(expected)}, actual=${String(actual)}`);
  }
}

export async function runSentinelTests(): Promise<void> {
  const rotation: OnCallRotation = {
    teamName: 'firewall-oncall',
    members: ['alice', 'bob', 'carol'],
    currentIndex: 0,
  };

  assertEqual(getCurrentOnCall(rotation), 'alice', 'Initial on-call lead');
  const nextRotation = rotateOnCall(rotation);
  assertEqual(getCurrentOnCall(nextRotation), 'bob', 'Rotated on-call lead');

  const target: MonitoredTarget = {
    id: 'tgt-1',
    name: 'Gateway',
    url: 'https://example.invalid/health',
    expectedStatus: 200,
    lastStatus: 'up',
  };

  const downEval = evaluateCheckResult(target, 503);
  assertEqual(downEval.status, 'down', 'Status on 503');
  assertEqual(downEval.shouldOpenIncident, true, 'Should open incident on down');

  const incident: IncidentRecord = {
    id: 'inc-1',
    targetId: 'tgt-1',
    title: 'Gateway 503',
    severity: 'sev1',
    state: 'open',
    assignedTo: 'alice',
  };

  const acked = transitionIncident(incident, 'ack');
  assertEqual(acked.state, 'acknowledged', 'Ack transition');

  const resolved = transitionIncident(acked, 'resolve');
  assertEqual(resolved.state, 'resolved', 'Resolve transition');

  const cmdReply = await handleBotCommand('/status');
  assertEqual(cmdReply.includes('WRK-04'), true, 'Status command response');
}
