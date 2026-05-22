/**
 * db/sqljs-helpers.ts
 * Helper utilities for sql.js Database API.
 * sql.js uses exec() which returns [{columns, values}] arrays.
 * These helpers provide a better-sqlite3-like interface.
 */

import type { Database } from 'sql.js'

/** Execute a query returning an array of row objects */
export function queryAll(db: Database, sql: string, params: any[] = []): Record<string, any>[] {
  try {
    const result = db.exec(sql, params)
    if (!result.length || !result[0].values.length) return []
    const { columns, values } = result[0]
    return values.map(row => {
      const obj: Record<string, any> = {}
      columns.forEach((col, i) => { obj[col] = row[i] })
      return obj
    })
  } catch (err) {
    console.error('[DB] queryAll error:', sql, err)
    throw err
  }
}

/** Execute a query returning a single row object or null */
export function queryOne(db: Database, sql: string, params: any[] = []): Record<string, any> | null {
  const rows = queryAll(db, sql, params)
  return rows.length ? rows[0] : null
}

/** Execute a write query, returns last insert rowid */
export function run(db: Database, sql: string, params: any[] = []): number {
  try {
    db.run(sql, params)
    const result = db.exec('SELECT last_insert_rowid() as id')
    return (result[0]?.values[0]?.[0] as number) ?? 0
  } catch (err) {
    console.error('[DB] run error:', sql, err)
    throw err
  }
}

/** Execute multiple statements in a transaction */
export function transaction(db: Database, fn: () => any): any {
  db.run('BEGIN TRANSACTION')
  try {
    const result = fn()
    db.run('COMMIT')
    return result
  } catch (err) {
    db.run('ROLLBACK')
    throw err
  }
}
