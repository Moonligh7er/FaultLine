jest.mock('react-native-webview', () => ({ WebView: () => null }));

import { CAPTCHA_URL, parseCaptchaMessage } from '../SignInCaptcha';

describe('SignInCaptcha', () => {
  it('loads the CAPTCHA page from the web app', () => {
    expect(CAPTCHA_URL).toBe('https://app.fault-line.dev/captcha/app');
  });

  it('accepts a token message', () => {
    expect(parseCaptchaMessage(JSON.stringify({ type: 'token', token: 'abc' }))).toBe('abc');
  });

  it('treats expiry, errors, junk and oversized tokens as no token', () => {
    expect(parseCaptchaMessage(JSON.stringify({ type: 'expired' }))).toBeNull();
    expect(parseCaptchaMessage(JSON.stringify({ type: 'error' }))).toBeNull();
    expect(parseCaptchaMessage('not json')).toBeNull();
    expect(parseCaptchaMessage(JSON.stringify({ type: 'token', token: 42 }))).toBeNull();
    expect(parseCaptchaMessage(JSON.stringify({ type: 'token', token: 'x'.repeat(2049) }))).toBeNull();
  });
});
