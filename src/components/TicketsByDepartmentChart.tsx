import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { DepartmentChartItem } from '../utils/ticketMetrics';

interface TicketsByDepartmentChartProps {
  data: DepartmentChartItem[];
  developerName: string;
}

function TicketsByDepartmentChart({
  data,
  developerName,
}: TicketsByDepartmentChartProps) {
  return (
    <section className="chart-card">
      <div className="chart-heading">
        <h2>Tickets by department</h2>

        <p>
          Department distribution for{' '}
          {developerName}
        </p>
      </div>

      {data.length === 0 ? (
        <p className="empty-chart">
          No department data is available.
        </p>
      ) : (
        <ResponsiveContainer
          width="100%"
          height={320}
        >
          <BarChart
            data={data}
            layout="vertical"
            margin={{
              top: 8,
              right: 24,
              bottom: 8,
              left: 24,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              horizontal={false}
            />

            <XAxis
              type="number"
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              type="category"
              dataKey="department"
              width={110}
              tickLine={false}
              axisLine={false}
            />

            <Tooltip />

            <Bar
              dataKey="count"
              name="Tickets"
              fill="#2563eb"
              radius={[0, 6, 6, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}

export default TicketsByDepartmentChart;