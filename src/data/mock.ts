// Dados 100% fictícios, inspirados na sandbox da Plaid. Valores de origem em USD.
// Regra de sinais: valor POSITIVO = saída de dinheiro; valor NEGATIVO = entrada.

export type AccountName = "Checking" | "Saving" | "Credit Card";

export type Account = {
  name: AccountName;
  /** "deposit" = dinheiro disponível; "credit" = dívida (valor devido). */
  kind: "deposit" | "credit";
  /** Saldo em USD. Em contas de crédito, é o valor devido. */
  balance: number;
  /** Limite do cartão em USD, quando houver. */
  limit?: number;
};

export type Transaction = {
  id: string;
  /** Data no formato AAAA-MM-DD. */
  date: string;
  description: string;
  category: string;
  account: AccountName;
  /** USD. Positivo = saída; negativo = entrada. */
  amount: number;
};

/** Mês de exemplo usado quando o cliente pergunta por "este mês". */
export const DEMO_MONTH = "2026-12";
export const DEMO_MONTH_LABEL = "dezembro de 2026";

export const accounts: Account[] = [
  { name: "Checking", kind: "deposit", balance: 110 },
  { name: "Saving", kind: "deposit", balance: 210 },
  { name: "Credit Card", kind: "credit", balance: 410, limit: 2000 },
];

export const transactions: Transaction[] = [
  {
    id: "t01",
    date: "2026-12-19",
    description: "Uber",
    category: "Travel",
    account: "Credit Card",
    amount: 6.33,
  },
  {
    id: "t02",
    date: "2026-12-18",
    description: "Starbucks",
    category: "Food and Drink",
    account: "Credit Card",
    amount: 4.33,
  },
  {
    id: "t03",
    date: "2026-12-17",
    description: "McDonald's",
    category: "Food and Drink",
    account: "Checking",
    amount: 12,
  },
  {
    id: "t04",
    date: "2026-12-15",
    description: "United Airlines",
    category: "Travel",
    account: "Credit Card",
    amount: 500,
  },
  {
    id: "t05",
    date: "2026-12-14",
    description: "CREDIT CARD 3333 PAYMENT",
    category: "Payment > Credit Card",
    account: "Checking",
    amount: 25,
  },
  {
    id: "t06",
    date: "2026-12-12",
    description: "Touchstone Climbing",
    category: "Recreation",
    account: "Checking",
    amount: 78.5,
  },
  {
    id: "t07",
    date: "2026-12-10",
    description: "ACH Electronic Credit Gusto Pay",
    category: "Transfer > Payroll",
    account: "Checking",
    amount: -5850,
  },
  {
    id: "t08",
    date: "2026-12-09",
    description: "SparkFun",
    category: "Shops",
    account: "Credit Card",
    amount: 89.4,
  },
  {
    id: "t09",
    date: "2026-12-08",
    description: "CD DEPOSIT",
    category: "Transfer > Deposit",
    account: "Saving",
    amount: 1000,
  },
  {
    id: "t10",
    date: "2026-12-06",
    description: "Uber",
    category: "Travel",
    account: "Credit Card",
    amount: 5.4,
  },
  {
    id: "t11",
    date: "2026-12-05",
    description: "INTRST PYMNT",
    category: "Interest",
    account: "Saving",
    amount: -4.22,
  },
  {
    id: "t12",
    date: "2026-12-03",
    description: "KFC",
    category: "Food and Drink",
    account: "Checking",
    amount: 23.9,
  },
  {
    id: "t13",
    date: "2026-12-02",
    description: "Madison Bicycle Shop",
    category: "Shops",
    account: "Credit Card",
    amount: 120,
  },
  {
    id: "t14",
    date: "2026-12-01",
    description: "AUTOMATIC PAYMENT - THANK",
    category: "Payment",
    account: "Checking",
    amount: 2078.5,
  },
  {
    id: "t15",
    date: "2026-11-28",
    description: "United Airlines (reembolso)",
    category: "Travel",
    account: "Credit Card",
    amount: -500,
  },
  {
    id: "t16",
    date: "2026-11-22",
    description: "Starbucks",
    category: "Food and Drink",
    account: "Credit Card",
    amount: 4.33,
  },
  {
    id: "t17",
    date: "2026-11-20",
    description: "Uber",
    category: "Travel",
    account: "Credit Card",
    amount: 6.33,
  },
  {
    id: "t18",
    date: "2026-11-15",
    description: "McDonald's",
    category: "Food and Drink",
    account: "Checking",
    amount: 12,
  },
  {
    id: "t19",
    date: "2026-11-10",
    description: "ACH Electronic Credit Gusto Pay",
    category: "Transfer > Payroll",
    account: "Checking",
    amount: -5850,
  },
];
