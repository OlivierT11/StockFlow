
import "./data-table.css";

export interface DataTableColumn {
  key: string;
  label: string;
}

interface DataTableProps {
  columns?: DataTableColumn[];
  rows?: object[];
}

function cellValue(row: object, key: string): string {
  const value = (row as Record<string, unknown>)[key];
  return value === null || value === undefined ? '—' : String(value);
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}

export default function DataTable({
  columns = [],
  rows = [],
}: DataTableProps) {
  const safeRows = Array.isArray(rows) ? rows : [];

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th scope="col" key={column.key}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {safeRows.length > 0 ? (
            safeRows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((column) => {
                  const value = cellValue(row, column.key);

                  return (
                    <td key={column.key}>
                      {column.key === 'date' ? formatDate(value) : value}
                    </td>
                  );
                })}
              </tr>
            ))
          ) : (
            <tr>
              <td className="empty" colSpan={columns.length || 1}>
                Aucune donnée disponible.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
