import { USD_TO_BRL } from "@/config";
import type { Account, Transaction } from "@/data/mock";

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const clean = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

const usdFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD" });
const brlFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Converte USD para reais com a taxa fictícia definida em src/config.ts. */
export const toBRL = (usd: number) => round2(usd * USD_TO_BRL);
export const formatUSD = (usd: number) => clean(usdFormatter.format(usd));
export const formatBRL = (brl: number) => clean(brlFormatter.format(brl));
/** Valor em USD já convertido e formatado em reais. */
export const formatUSDasBRL = (usd: number) => formatBRL(toBRL(usd));
export const RATE_LABEL = `1 USD = ${formatBRL(USD_TO_BRL)}`;

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d ?? ""}/${m ?? ""}/${y ?? ""}`;
}

/** Categoria mostrada na tela; a Plaid nem sempre informa uma. */
export const categoryLabel = (t: Pick<Transaction, "category">) => t.category ?? "Sem categoria";

/**
 * "Gastos de consumo": só saídas (valor positivo) cuja categoria
 * não começa com "Transfer" nem "Payment". Sem categoria, vale a categoria principal da Plaid.
 */
export function isConsumo(t: { amount: number; category: string | null; plaidCategory?: string }) {
  if (t.amount <= 0) return false;
  const category = (t.category ?? t.plaidCategory ?? "").trim().toLowerCase();
  return !(category.startsWith("transfer") || category.startsWith("payment"));
}

export const inMonth = (list: Transaction[], month: string) =>
  list.filter((t) => t.date.startsWith(month));

export const consumo = (list: Transaction[]) => list.filter(isConsumo);

export const total = (list: Transaction[]) => round2(list.reduce((sum, t) => sum + t.amount, 0));

export function topConsumo(list: Transaction[], n: number) {
  return consumo(list)
    .toSorted((a, b) => b.amount - a.amount)
    .slice(0, n);
}

/** Soma os gastos de consumo pelo primeiro nível da categoria da Plaid. */
export function consumoByCategory(list: Transaction[]) {
  const map = new Map<string, number>();
  for (const t of consumo(list)) {
    const key = categoryLabel(t).split(" > ")[0] ?? "Sem categoria";
    map.set(key, (map.get(key) ?? 0) + t.amount);
  }
  return [...map.entries()]
    .map(([category, amount]) => ({ category, amount: round2(amount) }))
    .toSorted((a, b) => b.amount - a.amount);
}

const sumCurrent = (list: Account[], type: Account["type"]) =>
  round2(list.filter((a) => a.type === type).reduce((s, a) => s + a.current, 0));

/** Saldo em contas de depósito. Cartões, empréstimos e investimentos nunca entram aqui. */
export const moneyInAccounts = (list: Account[]) => sumCurrent(list, "depository");

/** Disponível para uso: só contas de depósito em que a Plaid informa o valor disponível. */
export const availableMoney = (list: Account[]) =>
  round2(list.filter((a) => a.type === "depository").reduce((s, a) => s + (a.available ?? 0), 0));

export const investments = (list: Account[]) => sumCurrent(list, "investment");

/** Dívida de cartão: valor devido nas contas de crédito. */
export const cardDebt = (list: Account[]) => sumCurrent(list, "credit");

/** Dívida de empréstimos e financiamentos. */
export const loanDebt = (list: Account[]) => sumCurrent(list, "loan");

export const totalDebt = (list: Account[]) => round2(cardDebt(list) + loanDebt(list));

export const isDebt = (a: Account) => a.type === "credit" || a.type === "loan";
