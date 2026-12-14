/** Narrow layouts show each entry as one block. Keep column headings available to screen readers. */
export default function GuideTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return <div className="guide-table-wrap">
    <table className="guide-comparison">
      <thead><tr>{columns.map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={row.join('|')}>
        {row.map((value, index) => <td key={columns[index]}>
          {index > 0 && <span className="comparison-label" aria-hidden="true">{columns[index]}</span>}
          {value}
        </td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}
