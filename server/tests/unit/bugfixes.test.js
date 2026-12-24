const { EventEmitter } = require('events');

jest.mock('../../src/models/Server', () => Object.assign(jest.fn(), { findOne: jest.fn() }));
jest.mock('../../src/models/AlertRule', () => ({ find: jest.fn(), findOne: jest.fn() }));
jest.mock('../../src/models/MonitoringProfile', () => ({ findOne: jest.fn() }));
jest.mock('../../src/models/AuditEvent', () => ({ create: jest.fn().mockResolvedValue({}) }));
jest.mock('../../src/models/NotificationPreference', () => ({ findOne: jest.fn() }));
jest.mock('../../src/models/ScheduledReport', () => ({ findOne: jest.fn() }));
jest.mock('../../src/models/MaintenanceWindow', () => ({ findOne: jest.fn(), create: jest.fn() }));
jest.mock('../../src/models/Alert', () => ({}));
jest.mock('../../src/models/Metric', () => ({}));
jest.mock('../../src/models/AIInvestigation', () => ({}));
jest.mock('../../src/models/User', () => ({}));
jest.mock('../../src/models/NotificationDelivery', () => ({}));
jest.mock('../../src/security/networkValidator', () => ({ validateDestination: jest.fn() }));
jest.mock('../../src/security/crypto', () => ({ encrypt: jest.fn(() => 'encrypted') }));
jest.mock('../../src/security/tokenVerifier', () => ({}));
jest.mock('../../src/config/logger', () => ({ info: jest.fn(), warn: jest.fn(), error: jest.fn() }));
jest.mock('../../src/config/env', () => ({}));
jest.mock('../../src/services/sshService', () => ({}));
jest.mock('../../src/workers/monitoringWorker', () => ({}));
jest.mock('../../src/alerts/incidentService', () => ({}));
jest.mock('../../src/notifications/emailService', () => ({}));
jest.mock('../../src/notifications/notificationQueue', () => ({}));
jest.mock('../../src/services/reportService', () => ({}));

const Server = require('../../src/models/Server');
const AlertRule = require('../../src/models/AlertRule');
const MonitoringProfile = require('../../src/models/MonitoringProfile');
const NotificationPreference = require('../../src/models/NotificationPreference');
const ScheduledReport = require('../../src/models/ScheduledReport');
const MaintenanceWindow = require('../../src/models/MaintenanceWindow');
const { validateDestination } = require('../../src/security/networkValidator');
const { createServer, updateServer } = require('../../src/controllers/serverController');
const { updateRule } = require('../../src/controllers/alertController');
const alertService = require('../../src/alerts/alertService');
const sessions = require('../../src/services/consoleSessionManager');
const { initSocketHandlers } = require('../../src/sockets/socketHandler');
const logger = require('../../src/config/logger');
const { updatePreferences } = require('../../src/controllers/notificationPreferenceController');
const { updateReportConfig } = require('../../src/controllers/reportController');
const { createMaintenanceWindow, updateMaintenanceWindow } = require('../../src/controllers/maintenanceController');

const tenantId = 'tenant-a';

async function request(handler, body, status = 200, server) {
  const res = { status: jest.fn().mockReturnThis(), json: payload => payload };
  const req = { user: { tenantId }, params: { id: 'id' }, body, server };
  const result = await handler(req, res, err => { throw err; });
  expect(res.status).toHaveBeenCalledWith(status);
  return result.data;
}

afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
  sessions.sessions.clear();
});

describe('server destinations and credentials', () => {
  test('rejects a blocked destination before creating a server', async () => {
    validateDestination.mockResolvedValueOnce({ valid: false, error: 'blocked' });
    await request(createServer, { hostname: 'localhost', port: '2222' }, 400);
    expect(validateDestination).toHaveBeenCalledWith('localhost', 2222);
    expect(Server).not.toHaveBeenCalled();
  });

  test('checks a port-only change against the stored host', async () => {
    const server = { hostname: 'example.org', port: 22, save: jest.fn() };
    validateDestination.mockResolvedValueOnce({ valid: false });
    await request(updateServer, { port: 0 }, 400, server);
    expect(validateDestination).toHaveBeenCalledWith(server.hostname, 0);
    expect(server.save).not.toHaveBeenCalled();
  });

  test('initializes absent credentials and omits them from the response', async () => {
    const server = { _id: 'id', save: jest.fn(), toObject() { return { ...this }; } };
    const data = await request(updateServer, {
      osDistro: 'windows', authMethod: 'password', password: 'secret'
    }, 200, server);
    expect(server.credentials.encryptedPassword).toBe('encrypted');
    expect(server.os).toEqual({ distro: 'windows', distroName: 'Windows Server' });
    expect(data).not.toHaveProperty('credentials');
  });
});

describe('alert rule updates', () => {
  test('rejects a server outside the tenant', async () => {
    const rule = { save: jest.fn() };
    AlertRule.findOne.mockResolvedValueOnce(rule);
    Server.findOne.mockResolvedValueOnce(null);
    await request(updateRule, { serverId: 'foreign' }, 404);
    expect(Server.findOne).toHaveBeenCalledWith({ _id: 'foreign', tenantId });
    expect(rule.save).not.toHaveBeenCalled();
  });

  test.each(['owned', null])('allows serverId %p but protects rule identity', async serverId => {
    const rule = { _id: 'id', tenantId, save: jest.fn() };
    AlertRule.findOne.mockResolvedValueOnce(rule);
    if (serverId) Server.findOne.mockResolvedValueOnce({ _id: serverId });
    await request(updateRule, { serverId, tenantId: 'other', _id: 'other', isEnabled: false, threshold: 0 });
    expect(Server.findOne).toHaveBeenCalledTimes(serverId ? 1 : 0);
    expect(rule).toMatchObject({ _id: 'id', tenantId, serverId, isEnabled: false, threshold: 0 });
    expect(rule.save).toHaveBeenCalled();
  });
});

const metrics = {
  cpu: { usagePercent: 90 },
  memory: { usagePercent: 90 },
  disk: [{ usagePercent: 90, mount: '/' }]
};

test.each([
  ['gt', 90, true], ['gt', 91, false],
  ['lt', 91, true], ['lt', 90, false],
  ['eq', 90, true], ['eq', 89, false],
  ['ne', 90, false], ['ne', 91, true]
])('CPU, memory and disk evaluate 90 %s %i', async (condition, threshold, expected) => {
  AlertRule.find.mockResolvedValueOnce(Object.keys(metrics).map(metricType => ({ metricType, condition, threshold })));
  const handle = jest.spyOn(alertService, 'handleAlertState').mockResolvedValue();
  await alertService.evaluateMetrics({ tenantId }, metrics);
  expect(handle.mock.calls.map(call => call[2])).toEqual([expected, expected, expected]);
});

test.each([null, { thresholds: { cpu: { enabled: true, threshold: 90 } } }])(
  'implicit alert conditions include equality with profile %p', async profile => {
    MonitoringProfile.findOne.mockResolvedValueOnce(profile);
    AlertRule.find.mockResolvedValueOnce([]);
    const handle = jest.spyOn(alertService, 'handleAlertState').mockResolvedValue();
    await alertService.evaluateMetrics({ tenantId }, { cpu: metrics.cpu });
    expect(handle.mock.calls[0][2]).toBe(true);
  }
);

test('console close uses the authenticated socket tenant and ignores spoofed ownership', () => {
  const io = Object.assign(new EventEmitter(), { use: jest.fn() });
  const socket = Object.assign(new EventEmitter(), { user: { tenantId }, join: jest.fn() });
  initSocketHandlers(io);
  io.emit('connection', socket);
  const session = { tenantId: 'other', createdAt: new Date() };
  sessions.sessions.set('id', session);
  socket.emit('console:close', { sessionId: 'id', tenantId: 'other' });
  expect(sessions.sessions.get('id')).toBe(session);
  expect(logger.warn).toHaveBeenCalled();
  sessions.closeSession('id', 'owner closed', 'other');
  expect(sessions.sessions.has('id')).toBe(false);
  sessions.sessions.set('id', session);
  sessions.closeSession('id');
  expect(sessions.sessions.has('id')).toBe(false);
});

test('preference updates redact the stored SMTP password only in the response', async () => {
  const prefs = {
    customSmtp: { host: 'smtp.example.org', encryptedPass: 'stored' },
    save: jest.fn(),
    toObject() { return { customSmtp: { ...this.customSmtp } }; }
  };
  NotificationPreference.findOne.mockReturnValueOnce({ select: jest.fn().mockResolvedValue(prefs) });
  const data = await request(updatePreferences, { emailEnabled: true });
  expect(data.customSmtp).toEqual({ host: 'smtp.example.org' });
  expect(prefs.customSmtp.encryptedPass).toBe('stored');
});

test.each([[0, 0], ['0', 0], ['invalid', 8], [24, 23]])('report hour %p becomes %i', async (hour, expected) => {
  const config = { save: jest.fn() };
  ScheduledReport.findOne.mockResolvedValueOnce(config);
  await request(updateReportConfig, { hour });
  expect(config.hour).toBe(expected);
  expect(config.save).toHaveBeenCalled();
});

describe('maintenance ranges', () => {
  const startTime = '2030-01-01';
  const endTime = '2030-01-03';

  test.each([
    { startTime: 'bad' }, { endTime: 'bad' }, { startTime: endTime }, { endTime: '2029-12-31' }
  ])('rejects invalid creation and partial update with %p', async changes => {
    await request(createMaintenanceWindow, { title: 'Work', startTime, endTime, ...changes }, 400);
    expect(MaintenanceWindow.create).not.toHaveBeenCalled();

    const window = { startTime: new Date(startTime), endTime: new Date(endTime), save: jest.fn() };
    MaintenanceWindow.findOne.mockResolvedValueOnce(window);
    await request(updateMaintenanceWindow, changes, 400);
    expect(window.save).not.toHaveBeenCalled();
  });

  test('accepts a valid partial change', async () => {
    const window = { startTime: new Date(startTime), endTime: new Date(endTime), save: jest.fn() };
    MaintenanceWindow.findOne.mockResolvedValueOnce(window);
    await request(updateMaintenanceWindow, { endTime: '2030-01-02' });
    expect(window.endTime).toEqual(new Date('2030-01-02'));
    expect(window.save).toHaveBeenCalled();
  });
});
