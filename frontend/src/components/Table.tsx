import type { ReactNode } from 'react';

export type Column<T> = {
  key: string;
  title: string;
  width?: string;
  render?: (item: T) => ReactNode;
};

export function Table<T>({ data, columns, getKey, emptyText = 'No records found.' }: { data: T[]; columns: Column<T>[]; getKey: (item: T) => string; emptyText?: string }) {
  return (
    <div className="rf-table-wrap">
      <table className="rf-table">
        <thead>
          <tr>
            {columns.map((column) => <th key={column.key} style={{ width: column.width }}>{column.title}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr><td colSpan={columns.length} className="rf-table-empty">{emptyText}</td></tr>
          ) : (
            data.map((item) => (
              <tr key={getKey(item)}>
                {columns.map((column) => <td key={column.key}>{column.render ? column.render(item) : String((item as Record<string, unknown>)[column.key] ?? '')}</td>)}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
export const DataTable = Table;
