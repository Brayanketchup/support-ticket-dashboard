import type { Ticket } from '../types/Ticket';

export type StatusCategory =
  | 'completed'
  | 'open'
  | 'merged'
  | 'not-solved'
  | 'unknown';

export function normalizeText(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function getTicketStatus(ticket: Ticket): string {
  return String(
    ticket.status || '',
  ).trim();
}

export function classifyStatus(
  ticket: Ticket,
): StatusCategory {
  const status = normalizeText(
    getTicketStatus(ticket),
  );

  const completedStatuses = new Set([
    'resolved',
    'completed',
    'closed',
    'done',
  ]);

  const openStatuses = new Set([
    'new',
    'open',
    'assigned',
    'in progress',
    'in review',
    'pending',
    'waiting',
  ]);

  if (completedStatuses.has(status)) {
    return 'completed';
  }

  if (status === 'merged') {
    return 'merged';
  }

  if (status === 'not resolved') {
    return 'not-solved';
  }

  if (openStatuses.has(status)) {
    return 'open';
  }

  return 'unknown';
}

export function matchesDeveloper(
  value: unknown,
  developerName: string,
): boolean {
  return (
    normalizeText(value) ===
    normalizeText(developerName)
  );
}

export function isAssignedToDeveloper(
  ticket: Ticket,
  developerName: string,
): boolean {
  return matchesDeveloper(
    ticket.assignee,
    developerName,
  );
}

export function wasLastUpdatedByDeveloper(
  ticket: Ticket,
  developerName: string,
): boolean {
  return matchesDeveloper(
    ticket.lastEditor,
    developerName,
  );
}

export function wasCreatedByDeveloper(
  ticket: Ticket,
  developerName: string,
): boolean {
  return matchesDeveloper(
    ticket.requester,
    developerName,
  );
}

/**
 * Ownership rule:
 *
 * 1. When a ticket has a claimant/assignee, it belongs
 *    to that person regardless of the last updater.
 * 2. When it has no claimant, ownership falls back to
 *    the person who last updated it.
 */
export function getTicketOwnerName(
  ticket: Ticket,
): string {
  const assignedName = String(
    ticket.assignee ?? '',
  ).trim();

  if (assignedName) {
    return assignedName;
  }

  return String(
    ticket.lastEditor ?? '',
  ).trim();
}

export function isOwnedByDeveloper(
  ticket: Ticket,
  developerName: string,
): boolean {
  return matchesDeveloper(
    getTicketOwnerName(ticket),
    developerName,
  );
}

export function isUnassigned(
  ticket: Ticket,
): boolean {
  return (
    normalizeText(ticket.assignee) === ''
  );
}

export function getDeveloperOptions(
  tickets: Ticket[],
): string[] {
  const developers = new Map<string, string>();

  for (const ticket of tickets) {
    const ownerName = getTicketOwnerName(ticket);
    const normalizedName = normalizeText(ownerName);

    if (
      normalizedName &&
      !developers.has(normalizedName)
    ) {
      developers.set(normalizedName, ownerName);
    }
  }

  return [...developers.values()].sort((a, b) =>
    a.localeCompare(b),
  );
}