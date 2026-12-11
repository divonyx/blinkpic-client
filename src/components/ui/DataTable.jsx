import React from "react";

const DataTable = ({ columns, data, emptyStateMessage = "No data available.", variant = "default" }) => {
  const isRose = variant === "rose";
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className={`border-b ${isRose ? "bg-rose-50/30 border-rose-100/40" : "bg-slate-50 border-slate-100"}`}>
            {columns.map((col, index) => (
              <th
                key={index}
                className={`px-6 py-4 text-sm font-semibold whitespace-nowrap ${isRose ? "text-rose-700/80" : "text-slate-600"
                  } ${col.align === "right" ? "text-right" : "text-left"
                  } ${col.className || ""}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((row, rowIndex) => (
              <tr
                key={row.id || rowIndex}
                className={`border-b last:border-0 transition-colors ${isRose
                  ? "border-rose-100/20 hover:bg-rose-50/20"
                  : "border-slate-100 hover:bg-slate-50"
                  }`}
              >
                {columns.map((col, colIndex) => (
                  <td
                    key={colIndex}
                    className={`px-6 py-4 text-sm text-slate-700 ${col.align === "right" ? "text-right" : "text-left"
                      } ${col.cellClassName || ""}`}
                  >
                    {col.render ? col.render(row, rowIndex) : row[col.accessor]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={columns.length}
                className="px-6 py-12 text-center text-slate-500 text-sm"
              >
                {emptyStateMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;