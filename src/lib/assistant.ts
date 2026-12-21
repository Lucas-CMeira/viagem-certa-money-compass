import { RATE_DISCLAIMER, USD_TO_BRL } from "@/config";
import { accounts, DEMO_MONTH, DEMO_MONTH_LABEL, transactions, type Account } from "@/data/mock";
import {
  availableMoney,
  cardDebt,
  categoryLabel,
  consumo,
  consumoByCategory,
  formatDate,
  formatUSD,
  formatUSDasBRL,
  inMonth,
  investments,
  isConsumo,
  isDebt,
  loanDebt,
  moneyInAccounts,
  RATE_LABEL,
  topConsumo,
  total,
  totalDebt,
} from "@/lib/finance";

export type ReplyTable = { title?: string; headers: string[]; rows: string[][] };
export type Reply = { text: string; table?: ReplyTable; notes?: string[] };

export const SUGGESTIONS = [
  "Qual é o meu saldo?",
  "Quanto gastei este mês?",
  "Quais são meus 3 maiores gastos?",
  "Ver todas as transações",
  "O que é a dívida do cartão?",
  "Posso pagar uma viagem de R$ 2.000?",
];

const RATE_NOTE = `Conversão: ${RATE_LABEL} (${RATE_DISCLAIMER}).`;
const CONSUMO_NOTE =
  'Gastos de consumo: só saídas. Ficam de fora as entradas e as categorias que começam com "Transfer" ou "Payment".';
const SIGN_NOTE = "Sinais: valor positivo é saída de dinheiro; valor negativo é entrada.";

export const WELCOME: Reply = {
  text: "Olá! Sou o **ViajaCerto Assistente**. Ajudo você a entender seu dinheiro antes de decidir por uma viagem. Escolha uma sugestão abaixo ou escreva sua pergunta.",
  notes: ["Os dados aqui são de teste: vêm da sandbox da Plaid, não de clientes reais."],
};

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const monthTx = () => inMonth(transactions, DEMO_MONTH);

const KIND_LABEL: Record<Account["type"], string> = {
  depository: "Dinheiro em conta",
  investment: "Investimento",
  credit: "Dívida (valor devido)",
  loan: "Dívida (valor devido)",
};

const money = (usd: number) => `**${formatUSD(usd)}** (${formatUSDasBRL(usd)})`;

function balanceReply(): Reply {
  return {
    text: `Você tem ${money(moneyInAccounts(accounts))} em conta e ${money(investments(accounts))} em investimentos. Você deve ${money(cardDebt(accounts))} em cartões e ${money(loanDebt(accounts))} em empréstimos e financiamentos.`,
    table: {
      title: "Suas contas",
      headers: ["Conta", "O que é", "USD", "R$"],
      rows: accounts.map((a) => [
        a.name,
        KIND_LABEL[a.type],
        formatUSD(a.current),
        formatUSDasBRL(a.current),
      ]),
    },
    notes: [
      "O saldo de cartões (como o Plaid Credit Card) e de empréstimos é dívida: não é dinheiro que você pode gastar.",
      RATE_NOTE,
    ],
  };
}

function cardReply(): Reply {
  const debts = accounts.filter(isDebt);
  if (debts.length === 0) return { text: "Não encontrei cartões nem empréstimos nos dados." };
  return {
    text: `O saldo de um cartão de crédito, como o **Plaid Credit Card**, não é dinheiro seu: é o quanto você **deve** ao banco. Hoje você deve ${money(cardDebt(accounts))} em cartões e ${money(loanDebt(accounts))} em empréstimos e financiamentos. Dívida precisa ser paga, então ela diminui o que sobra para a viagem.`,
    table: {
      title: "Suas dívidas (valor devido)",
      headers: ["Conta", "Limite", "USD", "R$"],
      rows: [
        ...debts.map((a) => [
          a.name,
          a.limit === null ? "Sem limite informado" : `Limite: ${formatUSD(a.limit)}`,
          formatUSD(a.current),
          formatUSDasBRL(a.current),
        ]),
        ["Total", "", formatUSD(totalDebt(accounts)), formatUSDasBRL(totalDebt(accounts))],
      ],
    },
    notes: [RATE_NOTE],
  };
}

function spendingReply(): Reply {
  const list = monthTx();
  const sum = total(consumo(list));
  return {
    text: `Em ${DEMO_MONTH_LABEL}, seus **Gastos de consumo** somaram **${formatUSD(sum)}** (${formatUSDasBRL(sum)}).`,
    table: {
      title: "Gastos de consumo por categoria",
      headers: ["Categoria", "USD", "R$"],
      rows: [
        ...consumoByCategory(list).map((c) => [
          c.category,
          formatUSD(c.amount),
          formatUSDasBRL(c.amount),
        ]),
        ["Total", formatUSD(sum), formatUSDasBRL(sum)],
      ],
    },
    notes: [CONSUMO_NOTE, RATE_NOTE],
  };
}

function topReply(): Reply {
  const top = topConsumo(monthTx(), 3);
  return {
    text: `Estes são seus 3 maiores **Gastos de consumo** em ${DEMO_MONTH_LABEL}.`,
    table: {
      title: "3 maiores gastos de consumo",
      headers: ["Gasto", "Data", "USD", "R$"],
      rows: top.map((t) => [
        t.description,
        formatDate(t.date),
        formatUSD(t.amount),
        formatUSDasBRL(t.amount),
      ]),
    },
    notes: [CONSUMO_NOTE, RATE_NOTE],
  };
}

function listReply(): Reply {
  return {
    text: `Aqui está a lista completa, com ${transactions.length} transações. Nada foi retirado: entradas, transferências e pagamentos também aparecem.`,
    table: {
      title: "Todas as transações",
      headers: ["Data", "Transação", "USD", "R$"],
      rows: transactions.map((t) => [
        formatDate(t.date),
        `${t.description}\n${categoryLabel(t)}\n${t.account}\n${isConsumo(t) ? "Entra em Gastos de consumo" : "Fora de Gastos de consumo"}`,
        formatUSD(t.amount),
        formatUSDasBRL(t.amount),
      ]),
    },
    notes: [
      "Cada linha mostra descrição, categoria e conta. A última linha diz se ela entra em Gastos de consumo.",
      SIGN_NOTE,
      CONSUMO_NOTE,
      RATE_NOTE,
    ],
  };
}

function excludedReply(): Reply {
  const out = monthTx().filter((t) => !isConsumo(t));
  return {
    text: `**Gastos de consumo** mostram só o que você gastou de verdade. Entradas de dinheiro, transferências e pagamentos ficam de fora do resumo, mas continuam na lista completa.`,
    table: {
      title: `Fora do resumo em ${DEMO_MONTH_LABEL}`,
      headers: ["Descrição", "Categoria", "USD", "R$"],
      rows: out.map((t) => [
        t.description,
        categoryLabel(t),
        formatUSD(t.amount),
        formatUSDasBRL(t.amount),
      ]),
    },
    notes: [SIGN_NOTE, RATE_NOTE],
  };
}

function signReply(): Reply {
  const out = transactions.find((t) => t.amount > 0);
  const incoming = transactions.find((t) => t.amount < 0);
  const rows = [out, incoming].flatMap((t) =>
    t ? [[t.description, formatUSD(t.amount), t.amount > 0 ? "Saída" : "Entrada"]] : [],
  );
  return {
    text: "É simples: valor **positivo** é dinheiro que **saiu** da conta (um gasto). Valor **negativo** é dinheiro que **entrou** (um reembolso ou juros, por exemplo).",
    table: { headers: ["Exemplo", "Valor", "Significa"], rows },
  };
}

function rateReply(): Reply {
  return {
    text: `Os dados chegam em dólares (USD). Para facilitar, mostro também em reais usando **${RATE_LABEL}**. Atenção: é uma ${RATE_DISCLAIMER}.`,
    table: {
      headers: ["USD", "R$"],
      rows: [1, 10, 100].map((v) => [formatUSD(v), formatUSDasBRL(v)]),
    },
  };
}

/** Lê um valor como "R$ 2.000,50", "2000" ou "US$ 300" da pergunta. */
export function parseAmount(question: string): { usd: number } | null {
  const match = question.match(/\d[\d.,]*/);
  if (!match) return null;
  let raw = match[0].replace(/[.,]+$/, "");
  if (raw.includes(",")) raw = raw.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(raw)) raw = raw.replace(/\./g, "");
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) return null;
  const inUSD = /us\$|usd|dolar/.test(normalize(question));
  return { usd: inUSD ? value : value / USD_TO_BRL };
}

function tripReply(question: string): Reply {
  const available = availableMoney(accounts);
  const cards = cardDebt(accounts);
  const loans = loanDebt(accounts);
  const left = Math.round((available - cards) * 100) / 100;
  const spent = total(consumo(monthTx()));
  const rows = [
    ["Dinheiro disponível em conta", formatUSD(available), formatUSDasBRL(available)],
    ["Dívida de cartões", formatUSD(cards), formatUSDasBRL(cards)],
    ["Sobra depois de pagar os cartões", formatUSD(left), formatUSDasBRL(left)],
    [`Gastos de consumo em ${DEMO_MONTH_LABEL}`, formatUSD(spent), formatUSDasBRL(spent)],
    ["Dívida de empréstimos (não descontada)", formatUSD(loans), formatUSDasBRL(loans)],
  ];
  const trip = parseAmount(question);
  let text: string;
  if (trip) {
    rows.push(["Viagem informada", formatUSD(trip.usd), formatUSDasBRL(trip.usd)]);
    const gap = Math.round((trip.usd - left) * 100) / 100;
    text =
      gap <= 0
        ? `Pelos dados da sandbox, a viagem de **${formatUSDasBRL(trip.usd)}** cabe no que sobra depois de pagar os cartões. Lembre que você também tem empréstimos em aberto.`
        : `Pelos dados da sandbox, a viagem de **${formatUSDasBRL(trip.usd)}** ainda não cabe: faltariam **${formatUSDasBRL(gap)}** (${formatUSD(gap)}) depois de pagar os cartões.`;
  } else {
    text = `Para saber se a viagem cabe, compare o preço dela com o que sobra depois de pagar os cartões: ${money(left)}. Se quiser, me diga o valor da viagem.`;
  }
  return {
    text,
    table: { title: "Seu dinheiro para a viagem", headers: ["Item", "USD", "R$"], rows },
    notes: [
      "Dinheiro disponível: soma do valor disponível informado pela Plaid nas contas de depósito.",
      "Simulação com dados de teste da sandbox. Não é recomendação financeira.",
      RATE_NOTE,
    ],
  };
}

function helpReply(): Reply {
  return {
    text: "Ainda não sei responder isso. Posso ajudar com: saldo das contas, gastos do mês, maiores gastos, dívida do cartão, lista de transações e se uma viagem cabe no bolso.",
  };
}

export function answer(question: string): Reply {
  const q = normalize(question);
  if (/sinal|positivo|negativo/.test(q)) return signReply();
  if (/taxa|cotacao|cambio|dolar|convers/.test(q)) return rateReply();
  if (/viagem|viajar|posso pagar|consigo pagar|passagem|pacote/.test(q)) return tripReply(question);
  if (/cartao|credit card|divida|devo|fatura|emprestimo|financiamento/.test(q)) return cardReply();
  if (/maior|\btop\b|principais/.test(q)) return topReply();
  if (/transac|extrato|lista|historico|todas|moviment/.test(q)) return listReply();
  if (/fora|exclu|consumo|transfer|payment|pagamento/.test(q)) return excludedReply();
  if (/gast|despesa|categoria/.test(q)) return spendingReply();
  if (/saldo|conta|quanto tenho|dinheiro/.test(q)) return balanceReply();
  if (/^(oi|ola|bom dia|boa tarde|boa noite)\b/.test(q)) return WELCOME;
  return helpReply();
}
