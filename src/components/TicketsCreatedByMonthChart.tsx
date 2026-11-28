import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { MonthlyCreatedItem } from '../utils/ticketMetrics';

interface TicketsCreatedByMonthChartProps {
  data: MonthlyCreatedItem[];
  developerName: string;
}

function TicketsCreatedByMonthChart({
  data,
  developerName,
}: TicketsCreatedByMonthChartProps) {
  return (
    <section className="chart-card">
      <div className="chart-heading">
        <h2>Tickets created over time</h2>

        <p>
          Creation history for tickets owned by{' '}
          {developerName}
        </p>
      </div>

      {data.length === 0 ? (
        <p className="empty-chart">
          No creation dates are available.
        </p>
      ) : (
        <ResponsiveContainer
          width="100%"
          height={320}
        >
          <LineChart
            data={data}
            margin={{
              top: 16,
              right: 20,
              bottom: 8,
              left: 0,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              minTickGap={24}
            />

            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
            />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="count"
              name="Created tickets"
              stroke="#2563eb"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}

export default TicketsCreatedByMonthChart;