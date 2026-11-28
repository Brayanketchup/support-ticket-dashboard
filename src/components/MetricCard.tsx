interface MetricCardProps {
  label: string;
  value: string | number;
  description?: string;
}

function MetricCard({
  label,
  value,
  description,
}: MetricCardProps) {
  const formattedValue =
    typeof value === 'number'
      ? value.toLocaleString()
      : value;

  return (
    <article className="metric-card">
      <p className="metric-label">{label}</p>

      <p className="metric-value">
        {formattedValue}
      </p>

      {description && (
        <p className="metric-description">
          {description}
        </p>
      )}
    </article>
  );
}

export default MetricCard;