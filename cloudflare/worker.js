import { mergeFamily as mergeFamilyV5, mergePending } from './merge-v5.mjs';

const LEGACY_KEY = 'family/sarina';
const FAMILY_ID = 'family/sarina';
const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

function corsHeaders() {
  return {
    ...JSON_HEADERS,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,PUT,PATCH,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Accept,Authorization',
    'Access-Control-Max-Age': '86400'
  };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders() });
}

function bearer(request) {
  const value = request.headers.get('Authorization') || '';
  const match = value.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function resolveRole(request, env) {
  const token = bearer(request);
  const parentToken = env.FAMILY_PARENT_TOKEN || '';
  const childToken = env.FAMILY_CHILD_TOKEN || '';
  if (parentToken.length < 48 || childToken.length < 48 || constantTimeEqual(parentToken, childToken)) return '';
  if (constantTimeEqual(token, parentToken)) return 'parent';
  if (constantTimeEqual(token, childToken)) return 'child';
  return '';
}

export function authDiagnostic(request, env) {
  const parentToken = env.FAMILY_PARENT_TOKEN || '';
  const childToken = env.FAMILY_CHILD_TOKEN || '';
  const parentPresent = parentToken.length > 0;
  const childPresent = childToken.length > 0;
  const tokensEqual = constantTimeEqual(parentToken, childToken);
  const configValid = parentToken.length >= 48 &&
    childToken.length >= 48 &&
    !tokensEqual;
  const role = resolveRole(request, env);
  return {
    ok: true,
    check: !configValid ? 'CONFIG_INVALID' : role ? 'MATCH' : 'NO_MATCH',
    matchedRole: role || null,
    authorizationReceived: !!bearer(request),
    parentPresent,
    childPresent,
    parentLength: parentToken.length,
    childLength: childToken.length,
    tokensEqual
  };
}

export function isWorkerReady(state, env) {
  if (!state || !state.initialized) return false;
  return env.REQUIRE_LEGACY_IMPORT !== 'true' || !!state.legacyImported;
}

export function mergeRolePayload(current, incoming, role) {
  current = current || {};
  incoming = incoming || {};
  const baseAt = Number(incoming._baseUpdatedAt);
  const curAt = Number(current._updatedAt) || 0;
  const baseVer = Number(incoming._baseServerVersion);
  const curVer = Number(current._serverVersion) || 0;
  const race = (Number.isFinite(baseVer) && curVer > 0 && baseVer !== curVer)
    || (!Number.isFinite(baseVer) && Number.isFinite(baseAt) && curAt > 0 && baseAt !== curAt);

  if (role === 'child') {
    if (!Array.isArray(incoming.pendingChanges)) throw new Error('child devices may only submit pendingChanges');
    const out = {
      ...current,
      pendingChanges: mergePending(current.pendingChanges || [], incoming.pendingChanges),
      _updatedAt: Date.now(),
      _serverVersion: (Number(current._serverVersion) || 0) + 1
    };
    if (race) out._conflictResolved = true;
    return out;
  }
  if (role !== 'parent') throw new Error('unauthorized');
  const clean = { ...incoming };
  delete clean._baseUpdatedAt;
  delete clean._baseServerVersion;
  delete clean._conflictResolved;
  const merged = mergeFamilyV5(current, clean);
  merged._updatedAt = Date.now();
  merged._serverVersion = (Number(current._serverVersion) || 0) + 1;
  if (race) merged._conflictResolved = true;
  else delete merged._conflictResolved;
  return merged;
}

function stripParentSecrets(value) {
  if (!value || typeof value !== 'object') return value;
  const safe = { ...value };
  delete safe.parentPin;
  delete safe._admin;
  return safe;
}

export class SarinaFamily {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS family_state (id TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at INTEGER NOT NULL)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS family_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
    this.ready = ctx.blockConcurrencyWhile(async () => {
      await this.importLegacyOnce();
    });
  }

  getMeta(key) {
    const row = this.sql.exec('SELECT value FROM family_meta WHERE key = ?', key).toArray()[0];
    return row ? row.value : null;
  }

  getPayload() {
    const row = this.sql.exec('SELECT payload FROM family_state WHERE id = ?', FAMILY_ID).toArray()[0];
    if (!row) return null;
    try { return JSON.parse(row.payload); } catch (_) { throw new Error('Stored family data is not valid JSON'); }
  }

  savePayload(payload) {
    const serialized = JSON.stringify(payload);
    const updatedAt = Number(payload && payload._updatedAt) || Date.now();
    this.sql.exec(
      'INSERT INTO family_state (id, payload, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at',
      FAMILY_ID, serialized, updatedAt
    );
  }

  async importLegacyOnce() {
    if (this.getMeta('legacy_imported') === '1') return;
    if (!this.env.SARINA_KV) {
      this.sql.exec('INSERT INTO family_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', 'legacy_imported', '0');
      return;
    }
    const raw = await this.env.SARINA_KV.get(LEGACY_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          parsed._updatedAt = Number(parsed._updatedAt) || Date.now();
          parsed._serverVersion = Number(parsed._serverVersion) || 1;
          this.savePayload(parsed);
        }
      } catch (_) {}
    }
    this.sql.exec('INSERT INTO family_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', 'legacy_imported', '1');
  }

  async fetch(request) {
    await this.ready;
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (path === '/_internal/status') {
      const current = this.getPayload();
      return json({
        initialized: !!current,
        legacyImported: this.getMeta('legacy_imported') === '1',
        updatedAt: current && current._updatedAt || null,
        serverVersion: current && current._serverVersion || 0
      });
    }

    if (request.method === 'GET') {
      const current = this.getPayload();
      if (!current) return json(null);
      const role = request.headers.get('X-Sarina-Authorized-Role');
      return json(role === 'child' ? stripParentSecrets(current) : current);
    }

    if (request.method === 'PUT' || request.method === 'PATCH') {
      let incoming;
      try { incoming = await request.json(); } catch (_) { return json({ error: 'invalid JSON body' }, 400); }
      if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
        return json({ error: 'family payload must be a JSON object' }, 400);
      }
      const role = request.headers.get('X-Sarina-Authorized-Role');
      if (role !== 'parent' && role !== 'child') return json({ error: 'unauthorized' }, 401);
      if (role === 'child' && !Array.isArray(incoming.pendingChanges)) return json({ error: 'child devices may only submit pendingChanges' }, 403);

      let saved;
      this.ctx.storage.transactionSync(() => {
        const current = this.getPayload() || {};
        saved = mergeRolePayload(current, incoming, role);
        this.savePayload(saved);
      });
      return json(role === 'child' ? { ok: true, pendingChanges: saved.pendingChanges, _updatedAt: saved._updatedAt, _serverVersion: saved._serverVersion, _conflictResolved: !!saved._conflictResolved } : saved);
    }

    return json({ error: 'method not allowed' }, 405);
  }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders() });
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (path === '/' || path === '/health') {
      if (!env.SARINA_FAMILY) return json({ ok: false, error: 'Durable Object binding SARINA_FAMILY is missing' }, 500);
      const healthId = env.SARINA_FAMILY.idFromName(FAMILY_ID);
      const healthStub = env.SARINA_FAMILY.get(healthId);
      const healthResponse = await healthStub.fetch(new Request(new URL('/_internal/status', url.origin)));
      const state = await healthResponse.json();
      const ready = isWorkerReady(state, env);
      return json({
        ok: ready,
        service: 'sarina-daftar',
        version: 9,
        storage: 'durable-object-sqlite',
        authRequired: true,
        initialized: !!(state && state.initialized),
        legacyImported: !!(state && state.legacyImported),
        testMode: env.REQUIRE_LEGACY_IMPORT !== 'true' && !state.legacyImported
      }, ready ? 200 : 503);
    }

    if (path === '/_diagnostics/auth-check') {
      if (request.method !== 'GET') return json({ error: 'method not allowed' }, 405);
      return json(authDiagnostic(request, env));
    }

    if (path !== '/family/sarina') return json({ error: 'not found' }, 404);
    if (!['GET', 'PUT', 'PATCH'].includes(request.method)) return json({ error: 'method not allowed' }, 405);

    const role = resolveRole(request, env);
    if (!role) return json({ error: 'unauthorized: valid family token required' }, 401);
    if (!env.SARINA_FAMILY) return json({ error: 'Durable Object binding SARINA_FAMILY is missing' }, 500);

    const id = env.SARINA_FAMILY.idFromName(FAMILY_ID);
    const stub = env.SARINA_FAMILY.get(id);
    const headers = new Headers(request.headers);
    headers.set('X-Sarina-Authorized-Role', role);
    const forwarded = new Request(request, { headers });
    return stub.fetch(forwarded);
  }
};
