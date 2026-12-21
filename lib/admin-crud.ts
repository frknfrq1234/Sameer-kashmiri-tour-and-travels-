import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb, queryAll, queryOne, logAudit } from './db';
import { requireApiPermission } from './auth';
import type { Permission } from './permissions';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export interface CrudResource<TIn, TOut> {
  table: string;
  orderBy: string;
  entityLabel: string;
  schema: z.ZodType<TIn, unknown>;
  readPerm: Permission;
  writePerm: Permission;
  deletePerm: Permission;
  mapRow: (r: Row) => TOut;
  hasUpdatedAt?: boolean;
  toDb: (input: TIn) => Record<string, unknown>;
  getName?: (input: TIn) => string;
}

function toSqlValue(v: unknown): string | number | null {
  if (v === undefined || v === null) return null;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'number' || typeof v === 'string') return v;
  return JSON.stringify(v);
}

function checkDuplicate<TIn>(cfg: CrudResource<TIn, unknown>, obj: TIn): string | null {
  const db = cfg.toDb(obj);
  if (typeof db.slug === 'string' && db.slug) {
    const existing = queryOne('SELECT id FROM ' + cfg.table + ' WHERE slug = ? LIMIT 1', db.slug);
    if (existing) return 'Slug ' + db.slug + ' is already in use. Please edit the slug to make it unique.';
  }
  return null;
}

export function createCrudHandlers<TIn, TOut>(cfg: CrudResource<TIn, TOut>) {
  const getAll = async (req: Request) => {
    const gate = await requireApiPermission(req, cfg.readPerm);
    if (!gate.ok) return gate.response;
    const rows = queryAll<Row>(`SELECT * FROM ${cfg.table} ORDER BY ${cfg.orderBy}`);
    return NextResponse.json({ ok: true, items: rows.map(cfg.mapRow) });
  };

  const create = async (req: Request) => {
    const gate = await requireApiPermission(req, cfg.writePerm);
    if (!gate.ok) return gate.response;
    try {
      const raw = await req.json();
      const parsed = cfg.schema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json({ ok: false, error: firstError(parsed.error), issues: parsed.error.issues.slice(0, 8) }, { status: 400 });
      }
      const dup = checkDuplicate(cfg, parsed.data);
      if (dup) return NextResponse.json({ ok: false, error: dup }, { status: 409 });

      const dbMap = cfg.toDb(parsed.data);
      const cols = Object.keys(dbMap);
      const sql = `INSERT INTO ${cfg.table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`;
      const res = getDb().prepare(sql).run(...cols.map((c) => toSqlValue(dbMap[c])));
      const id = Number(res.lastInsertRowid);
      logAudit(gate.admin.id, gate.admin.name, 'CREATE', cfg.entityLabel, id, cfg.getName ? cfg.getName(parsed.data) : '');
      const row = queryOne<Row>(`SELECT * FROM ${cfg.table} WHERE id = ?`, id);
      return NextResponse.json({ ok: true, item: row ? cfg.mapRow(row) : null, id });
    } catch (e) {
      return NextResponse.json({ ok: false, error: cleanDbError(e) }, { status: 400 });
    }
  };

  const update = async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
    const gate = await requireApiPermission(req, cfg.writePerm);
    if (!gate.ok) return gate.response;
    const { id: rawId } = await ctx.params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ ok: false, error: 'Invalid ID.' }, { status: 400 });
    const existing = queryOne<Row>(`SELECT * FROM ${cfg.table} WHERE id = ?`, id);
    if (!existing) return NextResponse.json({ ok: false, error: 'Record not found.' }, { status: 404 });

    try {
      const raw = await req.json();
      // Quick toggle shortcut: { enabled: true/false } (or featured) alone
      if (raw && typeof raw === 'object' && Object.keys(raw).length === 1 && ('enabled' in raw || 'featured' in raw)) {
        const key = 'enabled' in raw ? 'enabled' : 'featured';
        const val = Boolean(raw[key]) ? 1 : 0;
        if (key === 'enabled' || key === 'featured') {
          getDb().prepare(`UPDATE ${cfg.table} SET ${key} = ? WHERE id = ?`).run(val, id);
          if (cfg.hasUpdatedAt) {
            getDb().prepare(`UPDATE ${cfg.table} SET updated_at = datetime('now') WHERE id = ?`).run(id);
          }
          logAudit(gate.admin.id, gate.admin.name, 'TOGGLE', cfg.entityLabel, id, `${key}=${val}`);
          const updated = queryOne<Row>(`SELECT * FROM ${cfg.table} WHERE id = ?`, id);
          return NextResponse.json({ ok: true, item: updated ? cfg.mapRow(updated) : null });
        }
      }

      // Partial patch or full payload: merge current row via mapper fields when body lacks most keys?
      // Keep predictable: validate full schema (forms send full object).
      const parsed = cfg.schema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json({ ok: false, error: firstError(parsed.error), issues: parsed.error.issues.slice(0, 8) }, { status: 400 });
      }
      const dbMap = cfg.toDb(parsed.data);
      if (dbMap.slug && String(dbMap.slug) !== String(existing.slug ?? '')) {
        const dup = queryOne('SELECT id FROM ' + cfg.table + ' WHERE slug = ? AND id != ?', dbMap.slug, id);
        if (dup) return NextResponse.json({ ok: false, error: 'Slug is already in use by another item.' }, { status: 409 });
      }
      const cols = Object.keys(dbMap);
      const hasUpdatedAt = Boolean(cfg.hasUpdatedAt);
      const setSql = cols.map((c) => `${c} = ?`).join(', ') + (hasUpdatedAt ? `, updated_at = datetime('now')` : '');
      getDb().prepare(`UPDATE ${cfg.table} SET ${setSql} WHERE id = ?`).run(...cols.map((c) => toSqlValue(dbMap[c])), id);
      logAudit(gate.admin.id, gate.admin.name, 'UPDATE', cfg.entityLabel, id, cfg.getName ? cfg.getName(parsed.data) : '');
      const updated = queryOne<Row>(`SELECT * FROM ${cfg.table} WHERE id = ?`, id);
      return NextResponse.json({ ok: true, item: updated ? cfg.mapRow(updated) : null });
    } catch (e) {
      return NextResponse.json({ ok: false, error: cleanDbError(e) }, { status: 400 });
    }
  };

  const remove = async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
    const gate = await requireApiPermission(req, cfg.deletePerm);
    if (!gate.ok) return gate.response;
    const { id: rawId } = await ctx.params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ ok: false, error: 'Invalid ID.' }, { status: 400 });
    const existing = queryOne<Row>(`SELECT * FROM ${cfg.table} WHERE id = ?`, id);
    if (!existing) return NextResponse.json({ ok: false, error: 'Already removed.' }, { status: 404 });
    getDb().prepare(`DELETE FROM ${cfg.table} WHERE id = ?`).run(id);
    logAudit(gate.admin.id, gate.admin.name, 'DELETE', cfg.entityLabel, id, String(existing.name || existing.title || existing.question || ''));
    return NextResponse.json({ ok: true, id });
  };

  return { getAll, create, update, remove };
}

export function firstError(err: z.ZodError): string {
  const first = err.issues[0];
  if (!first) return 'Please check the highlighted fields and try again.';
  const path = first.path.filter((p) => p !== undefined).join(' · ');
  return path ? `${path}: ${first.message}` : first.message;
}

function cleanDbError(e: unknown): string {
  const msg = e instanceof Error ? e.message : 'Operation failed.';
  if (msg.includes('UNIQUE constraint failed')) return 'A record with these details (slug or unique value) already exists.';
  return msg.slice(0, 260);
}
