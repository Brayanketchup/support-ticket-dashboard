import type { Ticket } from '../types/Ticket';

interface UnknownRecord {
  [key: string]: unknown;
}

export interface TicketValidationResult {
  tickets: Ticket[];
  invalidRecordCount: number;
}

function isObjectRecord(
  value: unknown,
): value is UnknownRecord {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

export function validateTicketData(
  data: unknown,
): TicketValidationResult {
  if (!Array.isArray(data)) {
    throw new Error(
      'The ticket JSON root must be an array.',
    );
  }

  const tickets: Ticket[] = [];
  let invalidRecordCount = 0;

  for (const value of data) {
    if (!isObjectRecord(value)) {
      invalidRecordCount += 1;
      continue;
    }

    const numericId = Number(value.id);

    if (!Number.isFinite(numericId)) {
      invalidRecordCount += 1;
      continue;
    }

    tickets.push({
      ...value,
      id: numericId,
    } as Ticket);
  }

  return {
    tickets,
    invalidRecordCount,
  };
}