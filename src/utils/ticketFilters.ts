import {
  endOfDay,
  isValid,
  parseISO,
  startOfDay,
} from 'date-fns';

import type { Ticket } from '../types/Ticket';
import {
  classifyStatus,
  isOwnedByDeveloper,
  normalizeText,
  type StatusCategory,
} from './ticketTransformers';

export interface TicketFilterOptions {
  developerName: string;
  searchText: string;
  statusCategory: 'all' | StatusCategory;
  department: string;
  ticketGroup: string;
  createdFrom: string;
  createdTo: string;
  modifiedFrom: string;
  modifiedTo: string;
}

export function createDefaultTicketFilters(
  developerName: string,
): TicketFilterOptions {
  return {
    developerName,
    searchText: '',
    statusCategory: 'all',
    department: 'all',
    ticketGroup: 'all',
    createdFrom: '',
    createdTo: '',
    modifiedFrom: '',
    modifiedTo: '',
  };
}

function matchesDateRange(
  value: unknown,
  fromValue: string,
  toValue: string,
): boolean {
  if (!fromValue && !toValue) {
    return true;
  }

  const rawDate = String(value ?? '').trim();

  if (!rawDate) {
    return false;
  }

  const ticketDate = parseISO(rawDate);

  if (!isValid(ticketDate)) {
    return false;
  }

  if (fromValue) {
    const fromDate = parseISO(fromValue);

    if (
      isValid(fromDate) &&
      ticketDate < startOfDay(fromDate)
    ) {
      return false;
    }
  }

  if (toValue) {
    const toDate = parseISO(toValue);

    if (
      isValid(toDate) &&
      ticketDate > endOfDay(toDate)
    ) {
      return false;
    }
  }

  return true;
}

export function filterTickets(
  tickets: Ticket[],
  options: TicketFilterOptions,
): Ticket[] {
  const normalizedSearch = normalizeText(
    options.searchText,
  );

  return tickets.filter((ticket) => {
    if (
      !isOwnedByDeveloper(
        ticket,
        options.developerName,
      )
    ) {
      return false;
    }

    if (
      options.statusCategory !== 'all' &&
      classifyStatus(ticket) !==
        options.statusCategory
    ) {
      return false;
    }

    if (
      options.department !== 'all' &&
      normalizeText(
        ticket.department,
      ) !== normalizeText(options.department)
    ) {
      return false;
    }

    if (
      options.ticketGroup !== 'all' &&
      normalizeText(ticket.category) !==
        normalizeText(options.ticketGroup)
    ) {
      return false;
    }

    if (
      !matchesDateRange(
        ticket.createdAt,
        options.createdFrom,
        options.createdTo,
      )
    ) {
      return false;
    }

    if (
      !matchesDateRange(
        ticket.updatedAt,
        options.modifiedFrom,
        options.modifiedTo,
      )
    ) {
      return false;
    }

    if (!normalizedSearch) {
      return true;
    }

    const searchableValues = [
      ticket.id,
      ticket.key,
      ticket.title,
      ticket.notes,
      ticket.status,
      ticket.requester,
      ticket.assignee,
      ticket.lastEditor,
      ticket.department,
      ticket.category,
    ];

    return searchableValues.some((value) =>
      normalizeText(value).includes(
        normalizedSearch,
      ),
    );
  });
}

export function getDepartmentOptions(
  tickets: Ticket[],
): string[] {
  const departments = new Map<string, string>();

  for (const ticket of tickets) {
    const displayName = String(
      ticket.department ||
        '',
    ).trim();

    const normalizedName =
      normalizeText(displayName);

    if (
      normalizedName &&
      !departments.has(normalizedName)
    ) {
      departments.set(
        normalizedName,
        displayName,
      );
    }
  }

  return [...departments.values()].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function getTicketGroupOptions(
  tickets: Ticket[],
): string[] {
  const groups = new Map<string, string>();

  for (const ticket of tickets) {
    const displayName = String(
      ticket.category || '',
    ).trim();

    const normalizedName =
      normalizeText(displayName);

    if (
      normalizedName &&
      !groups.has(normalizedName)
    ) {
      groups.set(normalizedName, displayName);
    }
  }

  return [...groups.values()].sort((a, b) =>
    a.localeCompare(b),
  );
}