import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { StatusChartItem } from '../utils/ticketMetrics';

interface StatusChartProps {
  data: StatusChartItem[];
  developerName: string;
}

function StatusChart({
  data,
  developerName,
}: StatusChartProps) {
  return (
    <section className="chart-card">
      <div className="chart-heading">
        <div>
          <h2>Tickets by status</h2>

          <p>
            Status distribution for {developerName}
          </p>
        </div>
      </div>

      {data.length === 0 ? (
        <p className="empty-chart">
          No ticket data is available for this developer.
        </p>
      ) : (
        <ResponsiveContainer
          width="100%"
          height={320}
        >
          <BarChart
            data={data}
            margin={{
              top: 16,
              right: 16,
              bottom: 8,
              left: 0,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="status"
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
            />

            <Tooltip />

            <Bar
              dataKey="count"
              name="Tickets"
              fill="#2563eb"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}

export default StatusChart;