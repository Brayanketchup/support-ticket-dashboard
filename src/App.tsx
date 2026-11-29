import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import './App.css';

import FilterPanel from './components/FilterPanel';
import MetricCard from './components/MetricCard';
import StatusChart from './components/StatusChart';
import TicketTable from './components/TicketTable';
import TicketsByDepartmentChart from './components/TicketsByDepartmentChart';
import TicketsByGroupChart from './components/TicketsByGroupChart';
import TicketsByMonthChart from './components/TicketsByMonthChart';
import TicketsByWeekdayChart from './components/TicketsByWeekdayChart';
import TicketsCreatedByMonthChart from './components/TicketsCreatedByMonthChart';

import type { Ticket } from './types/Ticket';

import {
  createDefaultTicketFilters,
  filterTickets,
  getDepartmentOptions,
  getTicketGroupOptions,
  type TicketFilterOptions,
} from './utils/ticketFilters';

import {
  calculateCompletedTicketsByMonth,
  calculateCompletedTicketsByWeekday,
  calculateCreatedTicketsByMonth,
  calculateDashboardMetrics,
  calculateStatusData,
  calculateTicketsByDepartment,
  calculateTicketsByGroup,
} from './utils/ticketMetrics';

import {
  getDeveloperOptions,
  isOwnedByDeveloper,
} from './utils/ticketTransformers';

import { validateTicketData } from './utils/ticketValidation';

const DEFAULT_DEVELOPER =
  'Alex Rivera';

type DataSource = 'private' | 'sample';

function App() {
  const [tickets, setTickets] = useState<
    Ticket[]
  >([]);

  const [filters, setFilters] =
    useState<TicketFilterOptions>(() =>
      createDefaultTicketFilters(
        DEFAULT_DEVELOPER,
      ),
    );

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] = useState('');

  const [
    invalidRecordCount,
    setInvalidRecordCount,
  ] = useState(0);

  const [dataSource, setDataSource] =
    useState<DataSource>('private');

  useEffect(() => {
    async function loadTickets() {
      try {
        let response = await fetch(
          '/data/tickets.json',
        );

        let source: DataSource = 'private';

        // Dev servers answer a missing file with the HTML page, so check the type too.
        const isJson = response.headers
          .get('content-type')
          ?.includes('json');

        if (!response.ok || !isJson) {
          response = await fetch(
            '/data/tickets.sample.json',
          );

          source = 'sample';
        }

        if (!response.ok) {
          throw new Error(
            `Unable to load ticket data. HTTP status: ${response.status}`,
          );
        }

        const data: unknown =
          await response.json();

        const validation =
          validateTicketData(data);

        const developers = getDeveloperOptions(
          validation.tickets,
        );

        if (
          developers.length > 0 &&
          !developers.includes(DEFAULT_DEVELOPER)
        ) {
          setFilters(
            createDefaultTicketFilters(
              developers[0],
            ),
          );
        }

        setTickets(validation.tickets);
        setInvalidRecordCount(
          validation.invalidRecordCount,
        );
        setDataSource(source);
      } catch (loadError) {
        const message =
          loadError instanceof Error
            ? loadError.message
            : 'An unknown error occurred while loading tickets.';

        setError(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadTickets();
  }, []);

  const developerOptions = useMemo(
    () => getDeveloperOptions(tickets),
    [tickets],
  );

  const ownedTickets = useMemo(
    () =>
      tickets.filter((ticket) =>
        isOwnedByDeveloper(
          ticket,
          filters.developerName,
        ),
      ),
    [tickets, filters.developerName],
  );

  const departmentOptions = useMemo(
    () => getDepartmentOptions(ownedTickets),
    [ownedTickets],
  );

  const ticketGroupOptions = useMemo(
    () =>
      getTicketGroupOptions(ownedTickets),
    [ownedTickets],
  );

  const filteredTickets = useMemo(
    () => filterTickets(tickets, filters),
    [tickets, filters],
  );

  const metrics = useMemo(
    () =>
      calculateDashboardMetrics(
        tickets,
        filteredTickets,
      ),
    [tickets, filteredTickets],
  );

  const statusChartData = useMemo(
    () => calculateStatusData(filteredTickets),
    [filteredTickets],
  );

  const monthlyCompletionData = useMemo(
    () =>
      calculateCompletedTicketsByMonth(
        filteredTickets,
      ),
    [filteredTickets],
  );

  const createdByMonthData = useMemo(
    () =>
      calculateCreatedTicketsByMonth(
        filteredTickets,
      ),
    [filteredTickets],
  );

  const ticketGroupData = useMemo(
    () =>
      calculateTicketsByGroup(
        filteredTickets,
      ),
    [filteredTickets],
  );

  const departmentData = useMemo(
    () =>
      calculateTicketsByDepartment(
        filteredTickets,
      ),
    [filteredTickets],
  );

  const weekdayCompletionData = useMemo(
    () =>
      calculateCompletedTicketsByWeekday(
        filteredTickets,
      ),
    [filteredTickets],
  );

  function updateFilters(
    changes: Partial<TicketFilterOptions>,
  ) {
    setFilters((currentFilters) => ({
      ...currentFilters,
      ...changes,
    }));
  }

  function resetFilters() {
    setFilters(
      createDefaultTicketFilters(
        filters.developerName,
      ),
    );
  }

  function changeDeveloper(
    developerName: string,
  ) {
    setFilters(
      createDefaultTicketFilters(
        developerName,
      ),
    );
  }

  if (isLoading) {
    return (
      <main className="dashboard">
        <div className="state-card">
          <h1>Ticket Analytics</h1>
          <p>Loading ticket data...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="dashboard">
        <div className="state-card">
          <h1>Ticket Analytics</h1>
          <p className="error-message">
            {error}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">
            Engineering productivity
          </p>

          <h1>Ticket Analytics</h1>

          <div className="header-meta">
            <span>
              Records loaded:{' '}
              {tickets.length.toLocaleString()}
            </span>

            <span
              className={`data-source-badge ${dataSource}`}
            >
              {dataSource === 'private'
                ? 'Local private data'
                : 'Fictional sample data'}
            </span>
          </div>
        </div>

        <label className="developer-filter">
          <span>Ticket owner</span>

          <select
            value={filters.developerName}
            onChange={(event) =>
              changeDeveloper(
                event.target.value,
              )
            }
          >
            {developerOptions.map(
              (developer) => (
                <option
                  key={developer}
                  value={developer}
                >
                  {developer}
                </option>
              ),
            )}
          </select>
        </label>
      </header>

      {invalidRecordCount > 0 && (
        <p className="status-warning">
          {invalidRecordCount.toLocaleString()}{' '}
          invalid records were skipped.
        </p>
      )}

      <FilterPanel
        filters={filters}
        departments={departmentOptions}
        ticketGroups={ticketGroupOptions}
        resultCount={filteredTickets.length}
        onChange={updateFilters}
        onReset={resetFilters}
      />

      <section className="metric-grid">
        <MetricCard
          label="Total records"
          value={metrics.totalRecords}
          description="All valid records loaded from the dataset"
        />

        <MetricCard
          label="Matching tickets"
          value={metrics.matchingTickets}
          description="Tickets matching the owner and active filters"
        />

        <MetricCard
          label="Completed"
          value={metrics.completedTickets}
          description="Completed tickets in the filtered results"
        />

        <MetricCard
          label="Open"
          value={metrics.openTickets}
          description="Active tickets in the filtered results"
        />

        <MetricCard
          label="Created this month"
          value={metrics.createdThisMonth}
          description="Matching tickets created during the current month"
        />

        <MetricCard
          label="Completed this month"
          value={metrics.completedThisMonth}
          description="Matching tickets completed during the current month"
        />

        <MetricCard
          label="Estimated duration"
          value={
            metrics.averageCompletionDays ===
            null
              ? '—'
              : `${metrics.averageCompletionDays.toFixed(
                  1,
                )} days`
          }
          description="Average time from created to last update, completed tickets"
        />

        <MetricCard
          label="Most productive month"
          value={metrics.mostProductiveMonth}
          description="Month with the most completed matching tickets"
        />

        <MetricCard
          label="Average per month"
          value={metrics.averageTicketsPerMonth.toFixed(
            1,
          )}
          description="Completed tickets per active completion month"
        />

        <MetricCard
          label="Unassigned"
          value={metrics.unassignedTickets}
          description="Unassigned tickets across the complete dataset"
        />
      </section>

      <section className="charts-grid">
        <StatusChart
          data={statusChartData}
          developerName={
            filters.developerName
          }
        />

        <TicketsByMonthChart
          data={monthlyCompletionData}
          developerName={
            filters.developerName
          }
        />

        <TicketsCreatedByMonthChart
          data={createdByMonthData}
          developerName={
            filters.developerName
          }
        />

        <TicketsByGroupChart
          data={ticketGroupData}
          developerName={
            filters.developerName
          }
        />

        <TicketsByDepartmentChart
          data={departmentData}
          developerName={
            filters.developerName
          }
        />

        <TicketsByWeekdayChart
          data={weekdayCompletionData}
          developerName={
            filters.developerName
          }
        />
      </section>

      {metrics.unknownStatusTickets > 0 && (
        <p className="status-warning">
          Unknown ticket statuses in the
          filtered results:{' '}
          {metrics.unknownStatusTickets.toLocaleString()}
        </p>
      )}

      <TicketTable
        tickets={filteredTickets}
      />
    </main>
  );
}

export default App;