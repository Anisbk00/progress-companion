/**
 * Type declarations for the `pg` (node-postgres) module.
 * 
 * Used by API routes that need direct PostgreSQL access
 * (iron-coach/progress, migrate-user-files).
 * 
 * Only the subset of the API used by this codebase is declared.
 * Install @types/pg for full type coverage if needed.
 */
declare module 'pg' {
  interface PoolConfig {
    connectionString?: string;
    max?: number;
    idleTimeoutMillis?: number;
    connectionTimeoutMillis?: number;
    ssl?: boolean | { rejectUnauthorized?: boolean };
  }

  interface QueryResultRow {
    [column: string]: unknown;
  }

  interface QueryResult<T extends QueryResultRow = QueryResultRow> {
    rows: T[];
    rowCount: number | null;
    oid: number;
    fields: Array<{ name: string; dataTypeID: number }>;
  }

  class Pool {
    constructor(config?: PoolConfig);
    query<T extends QueryResultRow = QueryResultRow>(
      sql: string,
      params?: unknown[]
    ): Promise<QueryResult<T>>;
    end(): Promise<void>;
    on(event: string, callback: (...args: unknown[]) => void): this;
  }

  class Client {
    constructor(config?: PoolConfig | string);
    connect(): Promise<void>;
    query<T extends QueryResultRow = QueryResultRow>(
      sql: string,
      params?: unknown[]
    ): Promise<QueryResult<T>>;
    end(): Promise<void>;
    on(event: string, callback: (...args: unknown[]) => void): this;
  }

  export { Pool, Client };
  const _default = { Pool, Client };
  export default _default;
}
