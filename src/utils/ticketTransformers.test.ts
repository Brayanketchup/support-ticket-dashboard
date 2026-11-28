import {
  describe,
  expect,
  it,
} from 'vitest';

import type { Ticket } from '../types/Ticket';

import {
  classifyStatus,
  getTicketOwnerName,
  isOwnedByDeveloper,
} from './ticketTransformers';

function createTicket(
  overrides: Partial<Ticket> = {},
): Ticket {
  return {
    id: 1,
    key: 'TEST-1',
    title: 'Test ticket',
    status: 'New',
    department: 'IT',
    priority: 1,
    category: 'Bug',
    assignee: '',
    assignedAt: null,
    requester: 'Requester',
    requesterEmail: 'requester@example.com',
    createdAt: '2026-01-01T12:00:00.000Z',
    updatedAt: '2026-01-02T12:00:00.000Z',
    lastEditor: '',
    replies: 1,
    notes: '',
    ...overrides,
  };
}

describe('ticket ownership', () => {
  it('uses the claimant when a claimant exists', () => {
    const ticket = createTicket({
      assignee: 'Developer A',
      lastEditor: 'Developer B',
    });

    expect(getTicketOwnerName(ticket)).toBe(
      'Developer A',
    );

    expect(
      isOwnedByDeveloper(
        ticket,
        'Developer A',
      ),
    ).toBe(true);

    expect(
      isOwnedByDeveloper(
        ticket,
        'Developer B',
      ),
    ).toBe(false);
  });

  it('uses the final updater when unclaimed', () => {
    const ticket = createTicket({
      assignee: '',
      lastEditor: 'Developer B',
    });

    expect(getTicketOwnerName(ticket)).toBe(
      'Developer B',
    );
  });
});

describe('status classification', () => {
  it('classifies solved tickets as completed', () => {
    const ticket = createTicket({
      status: 'Resolved',
    });

    expect(classifyStatus(ticket)).toBe(
      'completed',
    );
  });

  it('keeps merged tickets separate', () => {
    const ticket = createTicket({
      status: 'Merged',
    });

    expect(classifyStatus(ticket)).toBe(
      'merged',
    );
  });
});