import {
  differenceInMinutes,
  format,
  isSameMonth,
  isValid,
  parseISO,
} from 'date-fns';

import type { Ticket } from '../types/Ticket';
import {
  classifyStatus,
  isUnassigned,
} from './ticketTransformers';

export interface DashboardMetrics {
  totalRecords: number;
  matchingTickets: number;
  completedTickets: number;
  openTickets: number;
  unassignedTickets: number;
  createdThisMonth: number;
  completedThisMonth: number;
  averageCompletionDays: number | null;
  mostProductiveMonth: string;
  averageTicketsPerMonth: number;
  unknownStatusTickets: number;
}

function parseTicketDate(
  value: unknown,
): Date | null {
  const rawDate = String(value ?? '').trim();

  if (!rawDate) {
    return null;
  }

  const parsedDate = parseISO(rawDate);

  return isValid(parsedDate)
    ? parsedDate
    : null;
}

function getMonthKey(
  value: unknown,
): string | null {
  const rawDate = String(value ?? '').trim();

  if (!rawDate) {
    return null;
  }

  const prefix =
    rawDate.match(/^\d{4}-\d{2}/)?.[0];

  if (prefix) {
    return prefix;
  }

  const parsedDate = parseTicketDate(rawDate);

  return parsedDate
    ? format(parsedDate, 'yyyy-MM')
    : null;
}

function formatMonthKey(
  monthKey: string,
): string {
  const [year, monthNumber] =
    monthKey.split('-');

  const date = new Date(
    Number(year),
    Number(monthNumber) - 1,
    1,
  );

  return format(date, 'MMM yyyy');
}

export function calculateDashboardMetrics(
  allTickets: Ticket[],
  filteredTickets: Ticket[],
): DashboardMetrics {
  const now = new Date();

  let completedTickets = 0;
  let openTickets = 0;
  let createdThisMonth = 0;
  let completedThisMonth = 0;
  let unknownStatusTickets = 0;
  let completionMinutes = 0;
  let completionDurationCount = 0;

  const completedMonths = new Map<
    string,
    number
  >();

  for (const ticket of filteredTickets) {
    const statusCategory =
      classifyStatus(ticket);

    const createdDate = parseTicketDate(
      ticket.createdAt,
    );

    const modifiedDate = parseTicketDate(
      ticket.updatedAt,
    );

    if (
      createdDate &&
      isSameMonth(createdDate, now)
    ) {
      createdThisMonth += 1;
    }

    if (statusCategory === 'completed') {
      completedTickets += 1;

      if (
        modifiedDate &&
        isSameMonth(modifiedDate, now)
      ) {
        completedThisMonth += 1;
      }

      const monthKey = getMonthKey(
        ticket.updatedAt,
      );

      if (monthKey) {
        completedMonths.set(
          monthKey,
          (completedMonths.get(monthKey) ?? 0) +
            1,
        );
      }

      if (
        createdDate &&
        modifiedDate &&
        modifiedDate >= createdDate
      ) {
        completionMinutes +=
          differenceInMinutes(
            modifiedDate,
            createdDate,
          );

        completionDurationCount += 1;
      }
    }

    if (statusCategory === 'open') {
      openTickets += 1;
    }

    if (statusCategory === 'unknown') {
      unknownStatusTickets += 1;
    }
  }

  const mostProductiveEntry = [
    ...completedMonths.entries(),
  ].sort((first, second) => {
    if (second[1] !== first[1]) {
      return second[1] - first[1];
    }

    return first[0].localeCompare(second[0]);
  })[0];

  const activeMonthCount =
    completedMonths.size;

  return {
    totalRecords: allTickets.length,
    matchingTickets: filteredTickets.length,
    completedTickets,
    openTickets,
    unassignedTickets: allTickets.filter(
      isUnassigned,
    ).length,
    createdThisMonth,
    completedThisMonth,
    averageCompletionDays:
      completionDurationCount > 0
        ? completionMinutes /
          completionDurationCount /
          60 /
          24
        : null,
    mostProductiveMonth: mostProductiveEntry
      ? formatMonthKey(mostProductiveEntry[0])
      : '—',
    averageTicketsPerMonth:
      activeMonthCount > 0
        ? completedTickets / activeMonthCount
        : 0,
    unknownStatusTickets,
  };
}

export interface StatusChartItem {
  status: string;
  count: number;
}

export function calculateStatusData(
  tickets: Ticket[],
): StatusChartItem[] {
  const counts: Record<
    ReturnType<typeof classifyStatus>,
    number
  > = {
    completed: 0,
    open: 0,
    merged: 0,
    'not-solved': 0,
    unknown: 0,
  };

  for (const ticket of tickets) {
    counts[classifyStatus(ticket)] += 1;
  }

  return [
    {
      status: 'Completed',
      count: counts.completed,
    },
    {
      status: 'Open',
      count: counts.open,
    },
    {
      status: 'Merged',
      count: counts.merged,
    },
    {
      status: 'Not solved',
      count: counts['not-solved'],
    },
    {
      status: 'Unknown',
      count: counts.unknown,
    },
  ].filter((item) => item.count > 0);
}

export interface MonthlyCompletionItem {
  monthKey: string;
  month: string;
  count: number;
}

export function calculateCompletedTicketsByMonth(
  tickets: Ticket[],
): MonthlyCompletionItem[] {
  const monthCounts = new Map<string, number>();

  for (const ticket of tickets) {
    if (
      classifyStatus(ticket) !== 'completed'
    ) {
      continue;
    }

    const monthKey = getMonthKey(
      ticket.updatedAt,
    );

    if (!monthKey) {
      continue;
    }

    monthCounts.set(
      monthKey,
      (monthCounts.get(monthKey) ?? 0) + 1,
    );
  }

  return [...monthCounts.entries()]
    .sort(([first], [second]) =>
      first.localeCompare(second),
    )
    .map(([monthKey, count]) => ({
      monthKey,
      month: formatMonthKey(monthKey),
      count,
    }));
}

export interface MonthlyCreatedItem {
  monthKey: string;
  month: string;
  count: number;
}

export function calculateCreatedTicketsByMonth(
  tickets: Ticket[],
): MonthlyCreatedItem[] {
  const monthCounts = new Map<string, number>();

  for (const ticket of tickets) {
    const monthKey = getMonthKey(
      ticket.createdAt,
    );

    if (!monthKey) {
      continue;
    }

    monthCounts.set(
      monthKey,
      (monthCounts.get(monthKey) ?? 0) + 1,
    );
  }

  return [...monthCounts.entries()]
    .sort(([first], [second]) =>
      first.localeCompare(second),
    )
    .map(([monthKey, count]) => ({
      monthKey,
      month: formatMonthKey(monthKey),
      count,
    }));
}

export interface TicketGroupChartItem {
  group: string;
  count: number;
}

export function calculateTicketsByGroup(
  tickets: Ticket[],
): TicketGroupChartItem[] {
  const groupCounts = new Map<string, number>();

  for (const ticket of tickets) {
    const groupName =
      String(
        ticket.category ||
          'Unknown',
      ).trim() || 'Unknown';

    groupCounts.set(
      groupName,
      (groupCounts.get(groupName) ?? 0) + 1,
    );
  }

  return [...groupCounts.entries()]
    .map(([group, count]) => ({
      group,
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

export interface DepartmentChartItem {
  department: string;
  count: number;
}

export function calculateTicketsByDepartment(
  tickets: Ticket[],
): DepartmentChartItem[] {
  const departmentCounts = new Map<
    string,
    number
  >();

  for (const ticket of tickets) {
    const department =
      String(
        ticket.department ||
          'Unknown',
      ).trim() || 'Unknown';

    departmentCounts.set(
      department,
      (departmentCounts.get(department) ?? 0) +
        1,
    );
  }

  return [...departmentCounts.entries()]
    .map(([department, count]) => ({
      department,
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

export interface WeekdayCompletionItem {
  weekday: string;
  count: number;
}

export function calculateCompletedTicketsByWeekday(
  tickets: Ticket[],
): WeekdayCompletionItem[] {
  const weekdays = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  const weekdayCounts = new Map(
    weekdays.map((weekday) => [weekday, 0]),
  );

  for (const ticket of tickets) {
    if (
      classifyStatus(ticket) !== 'completed'
    ) {
      continue;
    }

    const modifiedDate = parseTicketDate(
      ticket.updatedAt,
    );

    if (!modifiedDate) {
      continue;
    }

    const weekday = format(
      modifiedDate,
      'EEEE',
    );

    weekdayCounts.set(
      weekday,
      (weekdayCounts.get(weekday) ?? 0) + 1,
    );
  }

  return weekdays.map((weekday) => ({
    weekday,
    count: weekdayCounts.get(weekday) ?? 0,
  }));
}