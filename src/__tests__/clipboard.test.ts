import { clipboard } from '../devLogger/clipboard';
import { resetConfigToDefaults, setConfig } from '../devLogger/config';

describe('DevLogger clipboard backend resolution', () => {
  afterEach(() => {
    resetConfigToDefaults();
    jest.restoreAllMocks();
  });

  it('uses a user-provided clipboard override', () => {
    const setString = jest.fn();
    setConfig({ clipboard: setString });

    clipboard.setString('hello');

    expect(setString).toHaveBeenCalledWith('hello');
  });

  it('swallows rejections from async overrides', async () => {
    const setString = jest.fn(() => Promise.reject(new Error('nope')));
    setConfig({ clipboard: setString });

    expect(() => clipboard.setString('x')).not.toThrow();
    // Let the rejected promise settle without an unhandled rejection.
    await Promise.resolve();
    expect(setString).toHaveBeenCalledWith('x');
  });

  it('is a safe no-op when no clipboard backend is available', () => {
    // No override, and neither optional clipboard package is installed in the
    // test environment, so auto-detection resolves to nothing.
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    expect(() => clipboard.setString('nothing')).not.toThrow();
  });
});
