import type { TicketFilterOptions } from '../utils/ticketFilters';

interface FilterPanelProps {
  filters: TicketFilterOptions;
  departments: string[];
  ticketGroups: string[];
  resultCount: number;
  onChange: (
    changes: Partial<TicketFilterOptions>,
  ) => void;
  onReset: () => void;
}

function FilterPanel({
  filters,
  departments,
  ticketGroups,
  resultCount,
  onChange,
  onReset,
}: FilterPanelProps) {
  return (
    <section className="filter-panel">
      <div className="filter-panel-heading">
        <div>
          <h2>Filters</h2>

          <p>
            {resultCount.toLocaleString()} matching
            tickets
          </p>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={onReset}
        >
          Reset filters
        </button>
      </div>

      <div className="filter-grid">
        <label className="filter-field search-field">
          <span>Search</span>

          <input
            type="search"
            value={filters.searchText}
            placeholder="Key, description, person..."
            onChange={(event) =>
              onChange({
                searchText: event.target.value,
              })
            }
          />
        </label>

        <label className="filter-field">
          <span>Status</span>

          <select
            value={filters.statusCategory}
            onChange={(event) =>
              onChange({
                statusCategory:
                  event.target
                    .value as TicketFilterOptions['statusCategory'],
              })
            }
          >
            <option value="all">
              All statuses
            </option>
            <option value="completed">
              Completed
            </option>
            <option value="open">Open</option>
            <option value="merged">
              Merged
            </option>
            <option value="not-solved">
              Not solved
            </option>
            <option value="unknown">
              Unknown
            </option>
          </select>
        </label>

        <label className="filter-field">
          <span>Department</span>

          <select
            value={filters.department}
            onChange={(event) =>
              onChange({
                department: event.target.value,
              })
            }
          >
            <option value="all">
              All departments
            </option>

            {departments.map((department) => (
              <option
                key={department}
                value={department}
              >
                {department}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span>Ticket group</span>

          <select
            value={filters.ticketGroup}
            onChange={(event) =>
              onChange({
                ticketGroup:
                  event.target.value,
              })
            }
          >
            <option value="all">
              All groups
            </option>

            {ticketGroups.map((group) => (
              <option
                key={group}
                value={group}
              >
                {group}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span>Created from</span>

          <input
            type="date"
            value={filters.createdFrom}
            onChange={(event) =>
              onChange({
                createdFrom:
                  event.target.value,
              })
            }
          />
        </label>

        <label className="filter-field">
          <span>Created to</span>

          <input
            type="date"
            value={filters.createdTo}
            onChange={(event) =>
              onChange({
                createdTo: event.target.value,
              })
            }
          />
        </label>

        <label className="filter-field">
          <span>Modified from</span>

          <input
            type="date"
            value={filters.modifiedFrom}
            onChange={(event) =>
              onChange({
                modifiedFrom:
                  event.target.value,
              })
            }
          />
        </label>

        <label className="filter-field">
          <span>Modified to</span>

          <input
            type="date"
            value={filters.modifiedTo}
            onChange={(event) =>
              onChange({
                modifiedTo:
                  event.target.value,
              })
            }
          />
        </label>
      </div>
    </section>
  );
}

export default FilterPanel;