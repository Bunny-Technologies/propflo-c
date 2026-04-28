import { describe, it, expect, vi } from 'vitest';
import { errorReporter } from './error-reporter';

describe('ErrorReporter', () => {
  it('captures exception and logs to console', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const err = new Error('test error');
    errorReporter.captureException(err);
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining('test error'),
      expect.anything()
    );
    spy.mockRestore();
  });

  it('captures exception with context', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const err = new Error('route error');
    errorReporter.captureException(err, { route: '/dashboard', userId: 'u1' });
    expect(spy).toHaveBeenCalled();
    const loggedContext = spy.mock.calls[0][1] as string;
    expect(loggedContext).toContain('dashboard');
    spy.mockRestore();
  });

  it('captures message at info level', () => {
    const spy = vi.spyOn(console, 'info').mockImplementation(() => {});
    errorReporter.captureMessage('info message', 'info');
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining('info message'),
      expect.anything()
    );
    spy.mockRestore();
  });

  it('captures message at warning level', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    errorReporter.captureMessage('warning message', 'warning');
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining('warning message'),
      expect.anything()
    );
    spy.mockRestore();
  });
});
