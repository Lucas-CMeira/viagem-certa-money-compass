import { describe, expect, it } from "vitest";

import { USD_TO_BRL } from "@/config";
import { accounts, DEMO_MONTH, transactions } from "@/data/mock";
import { answer, parseAmount } from "@/lib/assistant";
import {
  availableMoney,
  consumo,
  formatUSDasBRL,
  inMonth,
  isConsumo,
  toBRL,
  topConsumo,
  total,
  totalDebt,
} from "@/lib/finance";

describe("taxa de demonstração", () => {
  it("usa 1 USD = R$ 5,50", () => {
    expect(USD_TO_BRL).toBe(5.5);
    expect(toBRL(100)).toBe(550);
    expect(formatUSDasBRL(1)).toBe("R$ 5,50");
  });
});

describe("gastos de consumo", () => {
  it("exclui entradas (valor negativo ou zero)", () => {
    expect(isConsumo({ amount: -500, category: "Travel" })).toBe(false);
    expect(isConsumo({ amount: 0, category: "Travel" })).toBe(false);
  });
  it("exclui categorias iniciadas por Transfer ou Payment", () => {
    expect(isConsumo({ amount: 1000, category: "Transfer > Deposit" })).toBe(false);
    expect(isConsumo({ amount: 25, category: "Payment > Credit Card" })).toBe(false);
    expect(isConsumo({ amount: 12, category: "Food and Drink" })).toBe(true);
  });
  it("soma só o consumo do mês de exemplo e mantém a lista completa", () => {
    const month = inMonth(transactions, DEMO_MONTH);
    expect(total(consumo(month))).toBe(839.86);
    expect(topConsumo(month, 3).map((t) => t.description)).toEqual([
      "United Airlines",
      "Madison Bicycle Shop",
      "SparkFun",
    ]);
    const list = answer("Ver todas as transações");
    expect(list.table?.rows).toHaveLength(transactions.length);
  });
});

describe("cartão de crédito", () => {
  it("é dívida e nunca entra no dinheiro disponível", () => {
    expect(availableMoney(accounts)).toBe(320);
    expect(totalDebt(accounts)).toBe(410);
    const card = answer("Qual é o meu saldo?").table?.rows.find((r) => r[0] === "Credit Card");
    expect(card?.[1]).toBe("Dívida (valor devido)");
  });
});

describe("valor da viagem", () => {
  it("lê reais por padrão e dólares quando indicado", () => {
    expect(parseAmount("Posso pagar uma viagem de R$ 2.000?")?.usd).toBeCloseTo(2000 / 5.5);
    expect(parseAmount("viagem de US$ 300")?.usd).toBe(300);
  });
});
