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

/**
 * "Gastos de consumo": só saídas (valor positivo) cuja categoria
 * não começa com "Transfer" nem "Payment".
 */
export function isConsumo(t: Pick<Transaction, "amount" | "category">) {
  if (t.amount <= 0) return false;
  const category = t.category.trim().toLowerCase();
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

export function consumoByCategory(list: Transaction[]) {
  const map = new Map<string, number>();
  for (const t of consumo(list)) map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  return [...map.entries()]
    .map(([category, amount]) => ({ category, amount: round2(amount) }))
    .toSorted((a, b) => b.amount - a.amount);
}

/** Dinheiro disponível: só contas de depósito. O cartão nunca entra aqui. */
export const availableMoney = (list: Account[]) =>
  round2(list.filter((a) => a.kind === "deposit").reduce((s, a) => s + a.balance, 0));

/** Dívida: soma do valor devido nas contas de crédito. */
export const totalDebt = (list: Account[]) =>
  round2(list.filter((a) => a.kind === "credit").reduce((s, a) => s + a.balance, 0));
