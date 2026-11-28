import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { WeekdayCompletionItem } from '../utils/ticketMetrics';

interface TicketsByWeekdayChartProps {
  data: WeekdayCompletionItem[];
  developerName: string;
}

function TicketsByWeekdayChart({
  data,
  developerName,
}: TicketsByWeekdayChartProps) {
  return (
    <section className="chart-card">
      <div className="chart-heading">
        <div>
          <h2>Completed tickets by weekday</h2>

          <p>
            Completion activity for {developerName}
          </p>
        </div>
      </div>

      <ResponsiveContainer
        width="100%"
        height={320}
      >
        <BarChart
          data={data}
          margin={{
            top: 16,
            right: 16,
            bottom: 24,
            left: 0,
          }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis
            dataKey="weekday"
            tickLine={false}
            axisLine={false}
            interval={0}
            angle={-20}
            textAnchor="end"
            height={60}
          />

          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
          />

          <Tooltip />

          <Bar
            dataKey="count"
            name="Completed tickets"
            fill="#2563eb"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}

export default TicketsByWeekdayChart;