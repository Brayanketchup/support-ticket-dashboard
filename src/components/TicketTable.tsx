import {
  useMemo,
  useState,
} from 'react';

import {
  format,
  isValid,
  parseISO,
} from 'date-fns';

import type { Ticket } from '../types/Ticket';

type SortDirection =
  | 'ascending'
  | 'descending';

type SortKey =
  | 'id'
  | 'key'
  | 'title'
  | 'status'
  | 'department'
  | 'category'
  | 'requester'
  | 'assignee'
  | 'lastEditor'
  | 'createdAt'
  | 'updatedAt';

interface TicketTableProps {
  tickets: Ticket[];
}

function parseDateTimestamp(
  value: unknown,
): number {
  const rawDate = String(value ?? '').trim();

  if (!rawDate) {
    return 0;
  }

  const parsedDate = parseISO(rawDate);

  return isValid(parsedDate)
    ? parsedDate.getTime()
    : 0;
}

function formatTicketDate(
  value: unknown,
): string {
  const rawDate = String(value ?? '').trim();

  if (!rawDate) {
    return '—';
  }

  const parsedDate = parseISO(rawDate);

  if (!isValid(parsedDate)) {
    return 'Invalid date';
  }

  return format(
    parsedDate,
    'MMM d, yyyy h:mm a',
  );
}

function getSortValue(
  ticket: Ticket,
  sortKey: SortKey,
): string | number {
  if (sortKey === 'id') {
    return Number(ticket.id) || 0;
  }

  if (
    sortKey === 'createdAt' ||
    sortKey === 'updatedAt'
  ) {
    return parseDateTimestamp(
      ticket[sortKey],
    );
  }

  return String(ticket[sortKey] ?? '')
    .trim()
    .toLowerCase();
}

function TicketTable({
  tickets,
}: TicketTableProps) {
  const [sortKey, setSortKey] =
    useState<SortKey>('updatedAt');

  const [sortDirection, setSortDirection] =
    useState<SortDirection>('descending');

  const [pageSize, setPageSize] =
    useState(25);

  const [currentPage, setCurrentPage] =
    useState(1);

  const [previousTickets, setPreviousTickets] =
    useState(tickets);

  // New filter results start again on the first page.
  if (tickets !== previousTickets) {
    setPreviousTickets(tickets);
    setCurrentPage(1);
  }

  const sortedTickets = useMemo(() => {
    return [...tickets].sort(
      (first, second) => {
        const firstValue = getSortValue(
          first,
          sortKey,
        );

        const secondValue = getSortValue(
          second,
          sortKey,
        );

        let comparison: number;

        if (
          typeof firstValue === 'number' &&
          typeof secondValue === 'number'
        ) {
          comparison =
            firstValue - secondValue;
        } else {
          comparison =
            String(firstValue).localeCompare(
              String(secondValue),
              undefined,
              {
                numeric: true,
                sensitivity: 'base',
              },
            );
        }

        return sortDirection === 'ascending'
          ? comparison
          : comparison * -1;
      },
    );
  }, [tickets, sortKey, sortDirection]);

  const pageCount = Math.max(
    1,
    Math.ceil(sortedTickets.length / pageSize),
  );

  const visibleTickets = useMemo(() => {
    const startIndex =
      (currentPage - 1) * pageSize;

    return sortedTickets.slice(
      startIndex,
      startIndex + pageSize,
    );
  }, [
    sortedTickets,
    currentPage,
    pageSize,
  ]);

  function handleSort(
    nextSortKey: SortKey,
  ) {
    setCurrentPage(1);

    if (sortKey === nextSortKey) {
      setSortDirection(
        (currentDirection) =>
          currentDirection === 'ascending'
            ? 'descending'
            : 'ascending',
      );

      return;
    }

    setSortKey(nextSortKey);
    setSortDirection('ascending');
  }

  function getSortIndicator(
    column: SortKey,
  ) {
    if (column !== sortKey) {
      return '';
    }

    return sortDirection === 'ascending'
      ? ' ↑'
      : ' ↓';
  }

  return (
    <section className="ticket-table-card">
      <div className="table-heading">
        <div>
          <h2>Ticket records</h2>

          <p>
            Showing{' '}
            {tickets.length.toLocaleString()}{' '}
            matching tickets
          </p>
        </div>

        <label className="page-size-field">
          <span>Rows</span>

          <select
            value={pageSize}
            onChange={(event) => {
              setPageSize(
                Number(event.target.value),
              );
              setCurrentPage(1);
            }}
          >
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </label>
      </div>

      {tickets.length === 0 ? (
        <p className="empty-table">
          No tickets match the current filters.
        </p>
      ) : (
        <>
          <div className="ticket-table-wrapper">
            <table className="ticket-table">
              <thead>
                <tr>
                  {[
                    ['id', 'ID'],
                    ['key', 'Key'],
                    [
                      'title',
                      'Description',
                    ],
                    ['status', 'Status'],
                    [
                      'department',
                      'Department',
                    ],
                    [
                      'category',
                      'Group',
                    ],
                    [
                      'requester',
                      'Created by',
                    ],
                    [
                      'assignee',
                      'Assigned to',
                    ],
                    [
                      'lastEditor',
                      'Last updated by',
                    ],
                    ['createdAt', 'Created'],
                    ['updatedAt', 'Modified'],
                  ].map(([key, label]) => (
                    <th key={key}>
                      <button
                        type="button"
                        onClick={() =>
                          handleSort(
                            key as SortKey,
                          )
                        }
                      >
                        {label}
                        {getSortIndicator(
                          key as SortKey,
                        )}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {visibleTickets.map(
                  (ticket) => (
                    <tr key={ticket.id}>
                      <td>{ticket.id}</td>

                      <td>
                        {ticket.key || '—'}
                      </td>

                      <td>
                        <span
                          className="ticket-description"
                          title={
                            ticket.title ||
                            ''
                          }
                        >
                          {ticket.title ||
                            '—'}
                        </span>
                      </td>

                      <td>
                        {ticket.status ||
                          'Unknown'}
                      </td>

                      <td>
                        {ticket.department ||
                          'Unknown'}
                      </td>

                      <td>
                        {ticket.category ||
                          'Unknown'}
                      </td>

                      <td>
                        {ticket.requester ||
                          '—'}
                      </td>

                      <td>
                        {ticket.assignee ||
                          'Unclaimed'}
                      </td>

                      <td>
                        {ticket.lastEditor ||
                          '—'}
                      </td>

                      <td>
                        {formatTicketDate(
                          ticket.createdAt,
                        )}
                      </td>

                      <td>
                        {formatTicketDate(
                          ticket.updatedAt,
                        )}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button
              type="button"
              className="secondary-button"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.max(1, page - 1),
                )
              }
            >
              Previous
            </button>

            <p>
              Page {currentPage} of {pageCount}
            </p>

            <button
              type="button"
              className="secondary-button"
              disabled={
                currentPage === pageCount
              }
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(
                    pageCount,
                    page + 1,
                  ),
                )
              }
            >
              Next
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export default TicketTable;