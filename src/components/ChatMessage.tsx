import type { Reply, ReplyTable } from "@/lib/assistant";

const isMoney = (cell: string) => /^-?(US\$|R\$)/.test(cell);

function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold">
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** Junta as colunas "USD" e "R$" numa só, em duas linhas, para caber no celular. */
function compact(table: ReplyTable) {
  const usd = table.headers.indexOf("USD");
  const merge = usd >= 0 && table.headers[usd + 1] === "R$";
  if (!merge) return { headers: table.headers, rows: table.rows, valueCol: -1 };
  return {
    headers: [...table.headers.slice(0, usd), "Valor (USD e R$)", ...table.headers.slice(usd + 2)],
    rows: table.rows.map((row) => [
      ...row.slice(0, usd),
      `${row[usd] ?? ""}\n${row[usd + 1] ?? ""}`,
      ...row.slice(usd + 2),
    ]),
    valueCol: usd,
  };
}

function DataTable({ table }: { table: ReplyTable }) {
  const { headers, rows, valueCol } = compact(table);
  return (
    <div className="mt-3 overflow-hidden rounded-xl border bg-background">
      {table.title ? (
        <p className="border-b bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground">
          {table.title}
        </p>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="text-xs text-muted-foreground">
              {headers.map((h, c) => (
                <th
                  key={h}
                  scope="col"
                  className={`px-2.5 py-2 font-medium ${c === valueCol ? "text-right whitespace-nowrap" : ""}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => {
              const isTotal = row[0] === "Total";
              const isDebt = row.some((cell) => /d[ií]vida/i.test(cell));
              return (
                <tr key={r} className={`border-t ${isTotal ? "font-semibold" : ""}`}>
                  {row.map((cell, c) => {
                    const money = c === valueCol || isMoney(cell);
                    const [first, ...rest] = cell.split("\n");
                    return (
                      <td
                        key={c}
                        className={`px-2.5 py-2 align-top ${money ? "text-right whitespace-nowrap tabular-nums" : ""} ${isDebt ? "text-debt" : ""}`}
                      >
                        <span className={money || rest.length ? "block font-medium" : ""}>
                          {first}
                        </span>
                        {rest.map((line) => (
                          <span
                            key={line}
                            className={`block text-xs ${isDebt ? "" : "text-muted-foreground"}`}
                          >
                            {line}
                          </span>
                        ))}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ChatMessage({
  from,
  text,
  reply,
}: {
  from: "user" | "assistant";
  text?: string;
  reply?: Reply;
}) {
  if (from === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-3xl rounded-br-md bg-primary px-4 py-2.5 text-[15px] leading-relaxed text-primary-foreground">
          {text}
        </p>
      </div>
    );
  }
  if (!reply) return null;
  return (
    <div className="flex justify-start">
      <article className="w-full max-w-[min(100%,40rem)] rounded-3xl rounded-bl-md border bg-card px-4 py-3 text-card-foreground shadow-xs">
        <p className="text-[15px] leading-relaxed">
          <RichText text={reply.text} />
        </p>
        {reply.table ? <DataTable table={reply.table} /> : null}
        {reply.notes?.length ? (
          <ul className="mt-3 space-y-1 text-xs leading-relaxed text-muted-foreground">
            {reply.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        ) : null}
      </article>
    </div>
  );
}
