"""Consulta a sandbox da Plaid: contas, saldos, transacoes e padroes de gasto.

Uso:
    uv run --with requests scripts/consulta_plaid.py [--salvar-json]

As chaves vem das variaveis de ambiente PLAID_CLIENT_ID e PLAID_SECRET.
O access_token nunca e impresso nem salvo.
"""
import argparse
import json
import os
import sys
import time
from collections import defaultdict
from datetime import datetime

import requests

BASE_URL = "https://sandbox.plaid.com"
INSTITUICAO = "ins_109508"  # banco de teste da sandbox
DIAS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"]
# Gastos de consumo: ignora transferencias, pagamentos de fatura e entradas
IGNORAR_CATEGORIAS = ("Transfer", "Payment")
IGNORAR_DESCRICOES = ("ACH ELECTRONIC", "CD DEPOSIT", "PAYMENT", "INTRST")


class PlaidErro(Exception):
    def __init__(self, dados):
        super().__init__(dados.get("error_message", "erro na Plaid"))
        self.codigo = dados.get("error_code", "")


def credenciais():
    try:
        return os.environ["PLAID_CLIENT_ID"], os.environ["PLAID_SECRET"]
    except KeyError as e:
        sys.exit(
            f"Variável de ambiente ausente: {e}. "
            "Defina PLAID_CLIENT_ID e PLAID_SECRET e reabra o terminal."
        )


def chamar(caminho, corpo):
    resposta = requests.post(BASE_URL + caminho, json=corpo, timeout=30)
    dados = resposta.json()
    if resposta.status_code != 200:
        raise PlaidErro(dados)
    return dados


def criar_item(client_id, secret):
    base = {"client_id": client_id, "secret": secret}
    publico = chamar(
        "/sandbox/public_token/create",
        {**base, "institution_id": INSTITUICAO, "initial_products": ["transactions"]},
    )["public_token"]
    return chamar(
        "/item/public_token/exchange", {**base, "public_token": publico}
    )["access_token"]


def buscar_contas(auth):
    return chamar("/accounts/balance/get", auth)["accounts"]


def buscar_transacoes(auth):
    # Logo apos criar o Item, a Plaid responde PRODUCT_NOT_READY: espera e tenta de novo
    for _ in range(20):
        try:
            todas, cursor = [], ""
            while True:
                corpo = {**auth, "count": 500}
                if cursor:
                    corpo["cursor"] = cursor
                dados = chamar("/transactions/sync", corpo)
                todas += dados["added"]
                cursor = dados["next_cursor"]
                if not dados["has_more"]:
                    break
            if todas:
                return todas
        except PlaidErro as e:
            if e.codigo != "PRODUCT_NOT_READY":
                raise
        time.sleep(3)
    return []


def categoria(t):
    if t.get("category"):
        return ", ".join(t["category"])
    pfc = t.get("personal_finance_category") or {}
    return pfc.get("primary") or "OTHER"


def eh_consumo(t):
    if t["amount"] <= 0:
        return False
    if categoria(t).startswith(IGNORAR_CATEGORIAS):
        return False
    return not any(p in t["name"].upper() for p in IGNORAR_DESCRICOES)


def dinheiro(valor):
    return f"{valor:,.2f}"


def tabela(titulo, cabecalho, linhas):
    print(f"\n{titulo}")
    linhas = [[str(c) for c in l] for l in linhas]
    larg = [
        max(len(cabecalho[i]), *(len(l[i]) for l in linhas)) if linhas else len(cabecalho[i])
        for i in range(len(cabecalho))
    ]

    def fmt(l):
        return "| " + " | ".join(c.ljust(larg[i]) for i, c in enumerate(l)) + " |"

    print(fmt(cabecalho))
    print("| " + " | ".join("-" * w for w in larg) + " |")
    for l in linhas:
        print(fmt(l))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--salvar-json", action="store_true",
                        help="grava contas e transacoes em dados-sandbox.json")
    args = parser.parse_args()

    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    client_id, secret = credenciais()
    token = criar_item(client_id, secret)
    auth = {"client_id": client_id, "secret": secret, "access_token": token}

    contas = buscar_contas(auth)
    transacoes = sorted(buscar_transacoes(auth), key=lambda t: t["date"])
    nomes = {c["account_id"]: c["name"] for c in contas}

    tabela(
        "CONTAS E SALDOS (saldo de cartão de crédito representa dívida)",
        ["Conta", "Tipo", "Subtipo", "Saldo atual", "Disponível", "Moeda"],
        [
            [
                c["name"], c["type"], c.get("subtype") or "",
                dinheiro(c["balances"]["current"] or 0),
                dinheiro(c["balances"]["available"]) if c["balances"]["available"] is not None else "—",
                c["balances"].get("iso_currency_code") or "USD",
            ]
            for c in contas
        ],
    )

    tabela(
        "TRANSAÇÕES (valor positivo é saída)",
        ["Data", "Descrição", "Conta", "Categoria", "Valor", "Moeda"],
        [
            [t["date"], t["name"], nomes.get(t["account_id"], ""), categoria(t),
             dinheiro(t["amount"]), t.get("iso_currency_code") or "USD"]
            for t in transacoes
        ],
    )

    consumo = [t for t in transacoes if eh_consumo(t)]

    por_categoria = defaultdict(lambda: [0, 0.0])
    for t in consumo:
        por_categoria[categoria(t).replace(", ", " / ")][0] += 1
        por_categoria[categoria(t).replace(", ", " / ")][1] += t["amount"]
    tabela(
        "GASTOS DE CONSUMO — POR CATEGORIA",
        ["Categoria", "Transações", "Total de saídas"],
        [[c, n, dinheiro(v)] for c, (n, v) in sorted(por_categoria.items(), key=lambda x: -x[1][1])],
    )

    tabela(
        "GASTOS DE CONSUMO — MAIORES GASTOS INDIVIDUAIS",
        ["Data", "Descrição", "Categoria", "Valor"],
        [[t["date"], t["name"], categoria(t), dinheiro(t["amount"])]
         for t in sorted(consumo, key=lambda t: -t["amount"])[:10]],
    )

    por_dia = defaultdict(lambda: [0, 0.0])
    for t in consumo:
        dia = DIAS[datetime.strptime(t["date"], "%Y-%m-%d").weekday()]
        por_dia[dia][0] += 1
        por_dia[dia][1] += t["amount"]
    tabela(
        "GASTOS DE CONSUMO — POR DIA DA SEMANA",
        ["Dia", "Transações", "Total de saídas"],
        [[d, por_dia[d][0], dinheiro(por_dia[d][1])] for d in DIAS if d in por_dia],
    )

    if args.salvar_json:
        raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        caminho = os.path.join(raiz, "dados-sandbox.json")
        with open(caminho, "w", encoding="utf-8") as f:
            json.dump({"accounts": contas, "transactions": transacoes},
                      f, ensure_ascii=False, indent=2)
        print(f"\nDados salvos em {caminho} (sem access_token, sem chaves).")


if __name__ == "__main__":
    main()