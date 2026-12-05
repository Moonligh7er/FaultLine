import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ContentReportModal } from '../ContentReportModal';

const ID = '3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e';

describe('ContentReportModal', () => {
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
  });

  it('labels every field and offers the six reasons as radio buttons', async () => {
    await render(<ContentReportModal reportId={ID} visible onClose={() => {}} />);
    expect(screen.getAllByRole('radio')).toHaveLength(6);
    expect(screen.getByLabelText('Details (optional)')).toBeTruthy();
    expect(screen.getByLabelText("Email (optional, if you'd like a reply)")).toBeTruthy();
  });

  it('asks for a reason before sending', async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    await render(<ContentReportModal reportId={ID} visible onClose={() => {}} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Send report' }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByText('Please choose a reason.')).toBeTruthy();
  });

  it('sends the flag and shows the thank-you message', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock as unknown as typeof fetch;
    await render(<ContentReportModal reportId={ID} visible onClose={() => {}} />);
    await fireEvent.press(screen.getByRole('radio', { name: 'Spam or fake' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Send report' }));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toMatchObject({ report_id: ID, reason: 'Spam or fake', source: 'mobile-app' });
    expect(await screen.findByText("Thanks, we'll review this report.")).toBeTruthy();
  });

  it('shows a plain failure message, not the raw error', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('TypeError: Network request failed')) as unknown as typeof fetch;
    await render(<ContentReportModal reportId={ID} visible onClose={() => {}} />);
    await fireEvent.press(screen.getByRole('radio', { name: 'Other' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Send report' }));
    expect(await screen.findByText("That didn't send. Please try again.")).toBeTruthy();
    expect(screen.queryByText(/Network request failed/)).toBeNull();
  });
});
