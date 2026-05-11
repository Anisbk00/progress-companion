/**
 * Local Cache - IndexedDB-based persistent cache
 * 
 * Provides offline-first data storage with:
 * - Persistent storage across sessions
 * - Table-based organization
 * - Automatic expiration support
 * 
 * @module lib/unified-data-service/local-cache
 */

import type { TableName } from './types';

const DB_NAME = 'progress-companion-cache';
const DB_VERSION = 1;
const CACHE_STORE = 'cache';
const META_STORE = 'meta';

// Default cache max age (24 hours)
const DEFAULT_MAX_AGE = 24 * 60 * 60 * 1000;

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  maxAge: number;
}

interface CacheMeta {
  table: string;
  lastUpdated: number;
}

/**
 * LocalCache - IndexedDB-backed cache for offline data
 */
export class LocalCache {
  private db: IDBDatabase | null = null;
  private dbInit: Promise<IDBDatabase> | null = null;
  private memoryCache: Map<string, Map<string, CacheEntry<unknown>>> = new Map();

  constructor() {
    this.initDB();
  }

  /**
   * Initialize IndexedDB
   */
  private async initDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;
    if (this.dbInit) return this.dbInit;

    this.dbInit = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        // Fallback to memory-only cache
        resolve(null as unknown as IDBDatabase);
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        resolve(null as unknown as IDBDatabase);
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve(request.result);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create cache store with table index
        if (!db.objectStoreNames.contains(CACHE_STORE)) {
          const cacheStore = db.createObjectStore(CACHE_STORE, { keyPath: ['table', 'id'] });
          cacheStore.createIndex('table', 'table', { unique: false });
          cacheStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // Create meta store for tracking
        if (!db.objectStoreNames.contains(META_STORE)) {
          db.createObjectStore(META_STORE, { keyPath: 'table' });
        }
      };
    });

    return this.dbInit;
  }

  /**
   * Get a single record from cache
   */
  async get<T>(table: TableName, id: string): Promise<T | null> {
    // Check memory cache first
    const tableCache = this.memoryCache.get(table);
    if (tableCache) {
      const entry = tableCache.get(id);
      if (entry && !this.isExpired(entry)) {
        return entry.data as T;
      }
    }

    // Check IndexedDB
    try {
      const db = await this.initDB();
      if (!db) return null;

      return new Promise((resolve) => {
        try {
          const tx = db.transaction(CACHE_STORE, 'readonly');
          const store = tx.objectStore(CACHE_STORE);
          const request = store.get([table, id]);

          request.onsuccess = () => {
            const entry = request.result as CacheEntry<T> | undefined;
            if (entry && !this.isExpired(entry)) {
              // Update memory cache
              this.setMemoryCache(table, id, entry);
              resolve(entry.data);
            } else {
              resolve(null);
            }
          };

          request.onerror = () => {
            resolve(null);
          };
        } catch {
          resolve(null);
        }
      });
    } catch {
      return null;
    }
  }

  /**
   * Get all records for a table from cache
   */
  async getAll<T>(table: TableName): Promise<T[]> {
    const results: T[] = [];

    // Check memory cache first
    const tableCache = this.memoryCache.get(table);
    if (tableCache) {
      for (const entry of tableCache.values()) {
        if (!this.isExpired(entry)) {
          results.push(entry.data as T);
        }
      }
      if (results.length > 0) {
        return results;
      }
    }

    // Check IndexedDB
    try {
      const db = await this.initDB();
      if (!db) return [];

      return new Promise((resolve) => {
        try {
          const tx = db.transaction(CACHE_STORE, 'readonly');
          const store = tx.objectStore(CACHE_STORE);
          const index = store.index('table');
          const request = index.getAll(table);

          request.onsuccess = () => {
            const entries = request.result as Array<CacheEntry<T>>;
            const validEntries = entries.filter(entry => !this.isExpired(entry));
            const data = validEntries.map(entry => entry.data);

            // Update memory cache
            for (const entry of validEntries) {
              this.setMemoryCache(table, (entry.data as any).id, entry);
            }

            resolve(data);
          };

          request.onerror = () => {
            resolve([]);
          };
        } catch {
          resolve([]);
        }
      });
    } catch {
      return [];
    }
  }

  /**
   * Set a single record in cache
   */
  async set<T>(table: TableName, data: T): Promise<void> {
    const id = (data as any).id;
    if (!id) {
      return;
    }

    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      maxAge: DEFAULT_MAX_AGE,
    };

    // Update memory cache
    this.setMemoryCache(table, id, entry);

    // Update IndexedDB
    try {
      const db = await this.initDB();
      if (!db) return;

      return new Promise((resolve) => {
        try {
          const tx = db.transaction(CACHE_STORE, 'readwrite');
          const store = tx.objectStore(CACHE_STORE);

          const dbEntry = { ...entry, table, id };
          store.put(dbEntry);

          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    } catch {
      // Silently fail
    }
  }

  /**
   * Set multiple records for a table
   */
  async setAll<T>(table: TableName, data: T[]): Promise<void> {
    if (!data.length) return;

    const now = Date.now();

    // Update memory cache
    const tableCache = new Map<string, CacheEntry<unknown>>();
    for (const item of data) {
      const id = (item as any).id;
      if (id) {
        tableCache.set(id, {
          data: item,
          timestamp: now,
          maxAge: DEFAULT_MAX_AGE,
        });
      }
    }
    this.memoryCache.set(table, tableCache);

    // Update IndexedDB
    try {
      const db = await this.initDB();
      if (!db) return;

      return new Promise((resolve) => {
        try {
          const tx = db.transaction(CACHE_STORE, 'readwrite');
          const store = tx.objectStore(CACHE_STORE);

          for (const item of data) {
            const id = (item as any).id;
            if (id) {
              const entry = {
                data: item,
                timestamp: now,
                maxAge: DEFAULT_MAX_AGE,
                table,
                id,
              };
              store.put(entry);
            }
          }

          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    } catch {
      // Silently fail
    }
  }

  /**
   * Remove a record from cache
   */
  async remove(table: TableName, id: string): Promise<void> {
    // Remove from memory cache
    const tableCache = this.memoryCache.get(table);
    if (tableCache) {
      tableCache.delete(id);
    }

    // Remove from IndexedDB
    try {
      const db = await this.initDB();
      if (!db) return;

      return new Promise((resolve) => {
        try {
          const tx = db.transaction(CACHE_STORE, 'readwrite');
          const store = tx.objectStore(CACHE_STORE);
          store.delete([table, id]);

          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    } catch {
      // Silently fail
    }
  }

  /**
   * Clear all records for a table
   */
  async clearTable(table: TableName): Promise<void> {
    // Clear memory cache
    this.memoryCache.delete(table);

    // Clear IndexedDB
    try {
      const db = await this.initDB();
      if (!db) return;

      return new Promise((resolve) => {
        try {
          const tx = db.transaction(CACHE_STORE, 'readwrite');
          const store = tx.objectStore(CACHE_STORE);
          const index = store.index('table');
          const request = index.openCursor(table);

          request.onsuccess = (event) => {
            const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
            if (cursor) {
              cursor.delete();
              cursor.continue();
            }
          };

          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    } catch {
      // Silently fail
    }
  }

  /**
   * Clear all cached data
   */
  async clearAll(): Promise<void> {
    // Clear memory cache
    this.memoryCache.clear();

    // Clear IndexedDB
    try {
      const db = await this.initDB();
      if (!db) return;

      return new Promise((resolve) => {
        try {
          const tx = db.transaction(CACHE_STORE, 'readwrite');
          const store = tx.objectStore(CACHE_STORE);
          store.clear();

          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    } catch {
      // Silently fail
    }
  }

  /**
   * Check if a cache entry is expired
   */
  private isExpired(entry: CacheEntry<unknown>): boolean {
    return Date.now() - entry.timestamp > entry.maxAge;
  }

  /**
   * Update memory cache
   */
  private setMemoryCache<T>(table: string, id: string, entry: CacheEntry<T>): void {
    let tableCache = this.memoryCache.get(table);
    if (!tableCache) {
      tableCache = new Map();
      this.memoryCache.set(table, tableCache);
    }
    tableCache.set(id, entry as CacheEntry<unknown>);
  }
}

// Export singleton instance
export const localCache = new LocalCache();
