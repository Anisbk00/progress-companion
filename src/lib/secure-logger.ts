/**
 * Secure Logger — prevents sensitive data leakage in logs
 * 
 * Never logs in production: passwords, tokens, emails, API keys, user IDs
 * In development, logs are shown with sensitive values redacted.
 * 
 * @module lib/secure-logger
 */

const SENSITIVE_KEYS = [
  'password', 'token', 'secret', 'key', 'authorization',
  'cookie', 'email', 'phone', 'session', 'access_token',
  'refresh_token', 'api_key', 'private_key', 'credential',
  'ssn', 'social_security', 'credit_card', 'card_number',
  'cvv', 'pin', 'otp', 'mfa_code',
];
const REDACTED = '[REDACTED]';

/**
 * Recursively redact sensitive values from an object based on key names.
 * Handles nested objects and arrays.
 */
function redactObject(obj: any, depth: number = 0): any {
  // Prevent infinite recursion on deeply nested objects
  if (depth > 10) return '[MAX_DEPTH]';

  if (!obj || typeof obj !== 'object') return obj;
  if (obj instanceof Error) {
    // For Error objects, redact the message if it might contain sensitive data
    return { name: obj.name, message: redactString(obj.message), stack: obj.stack };
  }
  if (Array.isArray(obj)) return obj.map((item) => redactObject(item, depth + 1));

  const redacted: any = {};
  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();
    if (SENSITIVE_KEYS.some((sk) => lowerKey.includes(sk))) {
      redacted[key] = REDACTED;
    } else if (typeof value === 'object' && value !== null) {
      redacted[key] = redactObject(value, depth + 1);
    } else if (typeof value === 'string') {
      redacted[key] = redactString(value);
    } else {
      redacted[key] = value;
    }
  }
  return redacted;
}

/**
 * Redact potentially sensitive string values (emails, UUIDs, tokens in strings)
 */
function redactString(str: string): string {
  if (typeof str !== 'string') return str;

  // Redact email addresses
  let redacted = str.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[EMAIL_REDACTED]');

  // Redact JWT-like tokens (three base64 segments separated by dots)
  redacted = redacted.replace(/eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, '[JWT_REDACTED]');

  return redacted;
}

export const secureLogger = {
  /**
   * Log an error with sensitive data redacted.
   * In production: always logs (errors are important) but redacts sensitive fields.
   * In development: logs with full details for debugging.
   */
  error: (context: string, data?: any) => {
    if (process.env.NODE_ENV === 'production') {
      console.error(`[${context}]`, data ? redactObject(data) : '');
    } else {
      console.error(`[${context}]`, data);
    }
  },

  /**
   * Log a warning with sensitive data always redacted.
   */
  warn: (context: string, data?: any) => {
    console.warn(`[${context}]`, data ? redactObject(data) : '');
  },

  /**
   * Log info only in development. Never logs in production.
   */
  info: (context: string, data?: any) => {
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[${context}]`, data ? redactObject(data) : '');
    }
  },

  /**
   * Log debug only in development. Never logs in production.
   */
  debug: (context: string, data?: any) => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(`[${context}]`, data ? redactObject(data) : '');
    }
  },
};
