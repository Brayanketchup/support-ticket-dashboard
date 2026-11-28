import {
  describe,
  expect,
  it,
} from 'vitest';

import type { Ticket } from '../types/Ticket';

import {
  createDefaultTicketFilters,
  filterTickets,
} from './ticketFilters';

function createTicket(
  overrides: Partial<Ticket> = {},
): Ticket {
  return {
    id: 1,
    key: 'TEST-1',
    title: 'Monthly report',
    status: 'Resolved',
    department: 'IT',
    priority: 1,
    category: 'Improvement',
    assignee: 'Developer A',
    assignedAt: null,
    requester: 'Requester',
    requesterEmail: 'requester@example.com',
    createdAt: '2026-02-01T12:00:00.000Z',
    updatedAt: '2026-02-03T12:00:00.000Z',
    lastEditor: 'Developer A',
    replies: 1,
    notes: '',
    ...overrides,
  };
}

describe('filterTickets', () => {
  it('filters by owner and search text', () => {
    const tickets = [
      createTicket(),
      createTicket({
        id: 2,
        key: 'TEST-2',
        title: 'Contact form',
        assignee: 'Developer B',
      }),
    ];

    const filters =
      createDefaultTicketFilters(
        'Developer A',
      );

    filters.searchText = 'monthly';

    const result = filterTickets(
      tickets,
      filters,
    );

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  it('filters by normalized status', () => {
    const filters =
      createDefaultTicketFilters(
        'Developer A',
      );

    filters.statusCategory = 'open';

    const result = filterTickets(
      [
        createTicket(),
        createTicket({
          id: 2,
          status: 'In progress',
        }),
      ],
      filters,
    );

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });
});