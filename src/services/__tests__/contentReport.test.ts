import {
  CONTENT_REPORT_ENDPOINT,
  CONTENT_REPORT_REASONS,
  buildContentReportPayload,
  publicReportUrl,
  sendContentReport,
} from '../contentReport';

const ID = '3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e';

describe('content report', () => {
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
  });

  it('posts to the dedicated reports form, not the feedback form', () => {
    expect(CONTENT_REPORT_ENDPOINT).toBe('https://formspree.io/f/xkjonelw');
  });

  it('has the six reasons', () => {
    expect(CONTENT_REPORT_REASONS).toEqual([
      'Offensive or abusive',
      "Shows private information or people's faces",
      'Spam or fake',
      'Dangerous or illegal',
      'Wrong location or details',
      'Other',
    ]);
  });

  it('builds the public report URL', () => {
    expect(publicReportUrl(ID)).toBe(`https://app.fault-line.dev/report/${ID}`);
  });

  it('builds the POST body with source mobile-app', () => {
    expect(
      buildContentReportPayload({ reportId: ID, reason: 'Dangerous or illegal', details: ' x ', email: ' a@example.com ' }),
    ).toEqual({
      _subject: '[Fault Line content report] Dangerous or illegal',
      report_id: ID,
      report_url: `https://app.fault-line.dev/report/${ID}`,
      reason: 'Dangerous or illegal',
      details: 'x',
      email: 'a@example.com',
      source: 'mobile-app',
    });
  });

  it('sends JSON to the endpoint with nothing typed in the URL', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock as unknown as typeof fetch;
    await expect(sendContentReport({ reportId: ID, reason: 'Other', details: 'secret words' })).resolves.toBe(true);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(CONTENT_REPORT_ENDPOINT);
    expect(init.method).toBe('POST');
    expect(init.headers).toMatchObject({ Accept: 'application/json', 'Content-Type': 'application/json' });
    expect(JSON.parse(init.body).details).toBe('secret words');
  });

  it('returns false (never throws) on a failed or rejected request', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false }) as unknown as typeof fetch;
    await expect(sendContentReport({ reportId: ID, reason: 'Other' })).resolves.toBe(false);
    global.fetch = jest.fn().mockRejectedValue(new Error('boom')) as unknown as typeof fetch;
    await expect(sendContentReport({ reportId: ID, reason: 'Other' })).resolves.toBe(false);
  });
});
