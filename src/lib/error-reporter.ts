type ErrorContext = {
  userId?: string;
  route?: string;
  action?: string;
  metadata?: Record<string, unknown>;
};

class ErrorReporter {
  private dsn: string | null = null;

  init(dsn?: string) {
    this.dsn = dsn || process.env.SENTRY_DSN || null;
  }

  captureException(error: Error, context?: ErrorContext) {
    console.error(
      `[ErrorReporter] ${error.message}`,
      context ? JSON.stringify(context) : ''
    );

    if (this.dsn) {
      fetch(this.dsn, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: { message: error.message, stack: error.stack },
          context,
          timestamp: new Date().toISOString(),
        }),
      }).catch(() => {});
    }
  }

  captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info', context?: ErrorContext) {
    const logFn = level === 'error' ? console.error : level === 'warning' ? console.warn : console.info;
    logFn(`[ErrorReporter:${level}] ${message}`, context ? JSON.stringify(context) : '');
  }
}

export const errorReporter = new ErrorReporter();
