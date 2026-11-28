import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { TicketGroupChartItem } from '../utils/ticketMetrics';

interface TicketsByGroupChartProps {
  data: TicketGroupChartItem[];
  developerName: string;
}

function TicketsByGroupChart({
  data,
  developerName,
}: TicketsByGroupChartProps) {
  return (
    <section className="chart-card">
      <div className="chart-heading">
        <div>
          <h2>Tickets by group</h2>

          <p>
            Work categories involving {developerName}
          </p>
        </div>
      </div>

      {data.length === 0 ? (
        <p className="empty-chart">
          No ticket-group data is available.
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
              dataKey="group"
              width={100}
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

export default TicketsByGroupChart;