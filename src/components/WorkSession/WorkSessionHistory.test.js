import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import WorkSessionHistory from './WorkSessionHistory';

jest.mock('./SingleEmployeeLiveTrackerModal', () => () => null);
jest.mock('../../utils/employeeAccess', () => ({
  hasEmployeePermission: () => true,
}));
jest.mock('../../utils/Auth', () => ({
  API_BASE_URL: 'https://example.test/api',
  getAuthHeaders: () => ({ Authorization: 'Bearer test-token' }),
}));

const getTodayIST = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

describe('WorkSessionHistory API fetching', () => {
  let fetchMock;

  beforeEach(() => {
    const today = getTodayIST();
    fetchMock = jest.fn((url) => {
      if (url.includes('/staff/all?')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              success: true,
              data: [
                { employeeId: 'EMP001', employeeName: 'Alice' },
                { employeeId: 'EMP002', employeeName: 'Bob' },
              ],
            }),
        });
      }

      if (url.includes('/staff/all-sessions')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              success: true,
              data: {
                sessions: [
                  {
                    _id: 's1',
                    employeeId: 'EMP001',
                    employeeName: 'Alice',
                    date: `${today}T04:00:00.000Z`,
                    startTime: `${today}T04:00:00.000Z`,
                    totalWorkDuration: 10,
                    totalIdleTime: 2,
                    status: 'working',
                  },
                  {
                    _id: 's2',
                    employeeId: 'EMP002',
                    employeeName: 'Bob',
                    date: `${today}T04:00:00.000Z`,
                    startTime: `${today}T04:00:00.000Z`,
                    endTime: `${today}T12:00:00.000Z`,
                    totalWorkDuration: 420,
                    totalIdleTime: 15,
                    lunchDuration: 45,
                    teaDuration: 15,
                    totalBreakDuration: 60,
                    status: 'completed',
                  },
                ],
                pagination: { pages: 1, total: 2 },
                statistics: { totalSessions: 2 },
              },
            }),
        });
      }

      if (url.includes('/work-session/active-employees')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              success: true,
              data: [
                {
                  employeeId: 'EMP001',
                  status: 'working',
                  workingSeconds: 7200,
                  delaySeconds: 600,
                  lunchTakenSec: 1800,
                  teaTakenSec: 600,
                },
              ],
            }),
        });
      }

      if (url.includes('/work-session/delay-request')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              success: true,
              summary: { pending: 3 },
              data: [],
            }),
        });
      }

      return Promise.reject(new Error(`Unexpected URL: ${url}`));
    });

    global.fetch = fetchMock;
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('uses bulk active-employees instead of N+1 per-employee tracking fetches', async () => {
    render(<WorkSessionHistory />);

    await waitFor(() => {
      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
    });

    const calledUrls = fetchMock.mock.calls.map(([url]) => url);

    // Must never fire per-employee tracking calls
    expect(calledUrls.some((u) => u.includes('/staff/employee-sessions/'))).toBe(false);

    // Should fetch bulk sessions and bulk active-employees once
    expect(calledUrls.filter((u) => u.includes('/staff/all-sessions'))).toHaveLength(1);
    expect(calledUrls.filter((u) => u.includes('/work-session/active-employees'))).toHaveLength(1);

    // Alice gets live duration (7200s = 2h 0m) from active-employees
    expect(screen.getByText('2h 0m')).toBeInTheDocument();
    // Bob keeps completed duration (420m = 7h 0m) from all-sessions
    expect(screen.getByText('7h 0m')).toBeInTheDocument();
  });

  it('skips active-employees fetch when viewing historical date ranges', async () => {
    const { container } = render(<WorkSessionHistory />);

    await waitFor(() => {
      expect(screen.getByText('Alice')).toBeInTheDocument();
    });

    fetchMock.mockClear();

    const dateInputs = container.querySelectorAll('input[type="date"]');
    fireEvent.change(dateInputs[1], { target: { value: '2026-01-10' } });
    fireEvent.change(dateInputs[0], { target: { value: '2026-01-01' } });

    await waitFor(() => {
      expect(
        fetchMock.mock.calls.some(([url]) => url.includes('endDate=2026-01-10'))
      ).toBe(true);
    });

    const calledUrls = fetchMock.mock.calls.map(([url]) => url);
    expect(calledUrls.some((u) => u.includes('/work-session/active-employees'))).toBe(false);
    expect(calledUrls.some((u) => u.includes('/staff/employee-sessions/'))).toBe(false);
  });
});
