import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { MonthlyCompletionItem } from '../utils/ticketMetrics';

interface TicketsByMonthChartProps {
  data: MonthlyCompletionItem[];
  developerName: string;
}

function TicketsByMonthChart({
  data,
  developerName,
}: TicketsByMonthChartProps) {
  return (
    <section className="chart-card">
      <div className="chart-heading">
        <div>
          <h2>Completed tickets by month</h2>

          <p>
            Monthly completion history for {developerName}
          </p>
        </div>
      </div>

      {data.length === 0 ? (
        <p className="empty-chart">
          No completed ticket dates are available.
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
              name="Completed tickets"
              stroke="#2563eb"
              strokeWidth={3}
              dot={{
                r: 4,
              }}
              activeDot={{
                r: 6,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}

export default TicketsByMonthChart;