import { describe, expect, it } from "vitest";

import { USD_TO_BRL } from "@/config";
import { accounts, DEMO_MONTH, transactions } from "@/data/mock";
import { answer, parseAmount } from "@/lib/assistant";
import {
  availableMoney,
  cardDebt,
  consumo,
  formatUSDasBRL,
  inMonth,
  isConsumo,
  loanDebt,
  moneyInAccounts,
  toBRL,
  topConsumo,
  total,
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
  it("soma só o consumo de dezembro e mantém a lista completa", () => {
    const month = inMonth(transactions, DEMO_MONTH);
    // Uber 5,40 + McDonald's 12 + Starbucks 4,33 + SparkFun 89,40 + Tectra 500
    // + Madison 500 + KFC 500 + Touchstone 78,50
    expect(total(consumo(month))).toBe(1689.63);
    expect(topConsumo(month, 3).map((t) => t.amount)).toEqual([500, 500, 500]);
    expect(transactions).toHaveLength(48);
    expect(answer("Ver todas as transações").table?.rows).toHaveLength(48);
  });
});

describe("dívidas", () => {
  it("cartões e empréstimos são dívida e nunca entram no dinheiro em conta", () => {
    expect(moneyInAccounts(accounts)).toBe(62589);
    expect(availableMoney(accounts)).toBe(61569);
    expect(cardDebt(accounts)).toBe(5430);
    expect(loanDebt(accounts)).toBe(158275.89);
    const card = answer("Qual é o meu saldo?").table?.rows.find(
      (r) => r[0] === "Plaid Credit Card",
    );
    expect(card?.[1]).toBe("Dívida (valor devido)");
    expect(card?.[2]).toBe("US$ 410,00");
    expect(card?.[3]).toBe("R$ 2.255,00");
  });
});

describe("valor da viagem", () => {
  it("lê reais por padrão e dólares quando indicado", () => {
    expect(parseAmount("Posso pagar uma viagem de R$ 2.000?")?.usd).toBeCloseTo(2000 / 5.5);
    expect(parseAmount("viagem de US$ 300")?.usd).toBe(300);
  });
});
