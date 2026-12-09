import "./metric-card.css";

interface MetricCardProps {
  label: string;
  value: string | number;
  detail?: string;
}

export default function MetricCard({
  label,
  value,
  detail = '',
}: MetricCardProps) {
  return (
    <article className="metric-card">
      <p className="label">{label}</p>
      <p className="value">{value}</p>
      {detail && <p className="detail">{detail}</p>}
    </article>
  );
}
