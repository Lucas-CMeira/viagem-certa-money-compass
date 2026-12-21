# Viagem Certa Money Compass

## Contexto
Crie um web app em formato de chat chamado **ViajaCerto Assistente**, feito por **Lucas Campos Meira**. Ele funciona dentro do app de uma agência de viagens e ajuda o cliente a entender o próprio dinheiro ao decidir se pode pagar uma viagem.

## Aviso obrigatório
Mostre um banner fixo no topo: **"Ambiente de demonstração: todos os dados são fictícios (sandbox)."** Nunca apresente os dados como reais.

## Chat e dados locais
- Tela única de chat em português do Brasil, com campo de mensagem, histórico e sugestões clicáveis: "Qual é o meu saldo?", "Quanto gastei este mês?", "Quais são meus 3 maiores gastos?".
- Use dados locais fictícios em `src/data/mock.ts`, inspirados na sandbox da Plaid. Inclua contas chamadas **Checking**, **Saving** e **Credit Card**, com saldos e transações de exemplo.
- Inclua transações como Uber, McDonald's, United Airlines e Starbucks, com data, descrição, categoria, conta e valor. Os valores de origem estão em USD.
- **Regra de sinais:** valor positivo é **saída** de dinheiro; valor negativo é **entrada**. Explique isso em uma nota discreta.
- **Gastos de consumo:** exclua entradas (valores negativos ou zero) e categorias iniciadas por "Transfer" ou "Payment" dos resumos de consumo. Mantenha a lista completa de transações disponível.
- Mostre o saldo de **Credit Card** como **dívida (valor devido)**, não como dinheiro disponível. Se perguntarem, explique em linguagem simples.
- Mostre os valores também em reais (R$), usando uma taxa fixa de demonstração: **1 USD = R$ 5,50**. Marque na tela como "taxa fictícia de demonstração, não é cotação real" e guarde esse valor em um único arquivo de configuração (ex.: `src/config.ts`) para ser fácil de trocar. Não precisa de data de referência. Não trate a conversão como cotação em tempo real.
- Responda em linguagem simples e curta, usando tabelas para comparar valores.

## Etapa 2 (opcional, evolução)
Um backend simples (rota `/api/chat`) que guarda as chaves apenas no servidor e entrega os dados ao front. Nenhuma chave, token ou senha pode aparecer no código do front-end, no repositório ou em prints.

## Visual
Visual moderno e limpo, com tom de app de viagens e finanças, cores sóbrias, cartões arredondados e boa leitura no celular.

## Critérios de aceite
1. O banner de dados fictícios fica sempre visível.
2. As sugestões de pergunta funcionam.
3. O saldo do cartão aparece como dívida e há uma explicação.
4. Entradas e categorias Transfer/Payment ficam fora dos resumos chamados **Gastos de consumo**, mas permanecem na lista completa de transações.
5. Valores em USD também aparecem em reais com a taxa declarada (1 USD = R$ 5,50, taxa fictícia de demonstração, não é cotação real).
6. Nenhuma chave ou token aparece no código ou na interface.
7. O app funciona bem no celular.

## Melhoria escolhida
Exibir valores da sandbox que chegam em USD também em reais, com a taxa de conversão declarada na tela: 1 USD = R$ 5,50, marcada como "taxa fictícia de demonstração, não é cotação real", definida em `src/config.ts`.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://viagem-certa-money-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d3b3fb6f-fc27-431f-81e6-4dbfd47f8ca6).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```


# ViajaCerto Assistente: chat financeiro com MCP

Chat em português para ajudar clientes de uma agência de viagens a entender contas, saldos e transações ao decidir se podem pagar uma viagem. Projeto do desafio de bootcamp Bradesco (DIO), feito por **Lucas Campos Meira**.

> **Demonstração:** todos os dados são fictícios e vêm da sandbox da Plaid. A Plaid é usada como ambiente de teste, não como representação do Open Finance brasileiro.

**App publicado:** [PREENCHER: link do app no Lovable]
**Repositório:** [PREENCHER: link do repositório]

## 1. Onde o cliente já está e o que o assistente responde
- **Cenário:** cliente já está no app de uma agência de viagens e avalia se consegue pagar uma viagem.
- **App:** ViajaCerto Assistente.
- **O que responde:** saldo, gastos por período, maiores gastos, padrões de consumo e por que o saldo do cartão aparece como dívida.
- **De onde vem cada dado:**

| Dado | Fonte |
|---|---|
| Explicação da integração brasileira (Item e conceitos) | Documentação da Pluggy, consultada via MCP |
| Contas, saldos e transações de demonstração | Sandbox da Plaid; consulta via `scripts/consulta_plaid.py` |
| Respostas em linguagem simples | Chat construído no Lovable com dados locais fictícios |

Na Plaid, valor positivo é **saída** e negativo é **entrada**. O saldo do cartão de crédito representa **dívida**, não dinheiro disponível.

## 2. Como configurei os servidores MCP
Detalhes em [`configuracao-mcp.md`](configuracao-mcp.md).

- **Pluggy:** servidor Streamable HTTP em `https://mcp.pluggy.ai/mcp`, sem chave. Pedi uma explicação de Item com fontes.
- **Plaid:** servidor STDIO `mcp-server-plaid`, executado por `uvx`, com `plaid-python<30` fixado via `--with` e Client ID/secret de Sandbox definidos em variáveis de ambiente. O servidor MCP cria o banco fictício; contas, saldos e transações foram consultados diretamente pela API REST com [`scripts/consulta_plaid.py`](scripts/consulta_plaid.py).

## 3. Especificação enviada ao Lovable e ajustes
- Prompt/especificação: [`prompt-lovable.md`](prompt-lovable.md).
- Ajustes feitos no Lovable: [PREENCHER: descreva os ajustes realizados; por exemplo, layout mobile, banner ou formatação].
- O prompt especifica dados locais fictícios de Checking, Saving e Credit Card, exemplos como Uber, McDonald's, United Airlines e Starbucks, banner de sandbox e regras para entradas e dívida do cartão.
- O script da Plaid foi atualizado para produzir as tabelas de **gastos de consumo**, excluindo valores não positivos e categorias iniciadas por `Transfer` ou `Payment`; a lista completa de transações continua disponível.
- O script também aceita `--salvar-json` (ou `--save-json`) para salvar contas, saldos e transações em `dados-sandbox.json`, sem token nem credenciais. Esse arquivo está ignorado pelo Git.

## 4. Melhoria escolhida
Exibir valores que chegam em USD também em reais, com a taxa de conversão declarada na tela. **Taxa usada:** [PREENCHER: taxa USD→BRL e data de referência].

## 5. Evidências
Prints existentes em [`prints/`](prints/):

- `01-iten-criado.png` — Item criado.
- `02-transacoes.png` — transações consultadas.
- `03-gastos-consumo.png` — resumo de gastos de consumo.
- `04-gastos-consumo2.png` — continuação do resumo de gastos de consumo.
- `05-saldo-chat.png` — conversa sobre saldo.
- `06-gasto-mes-chat.png` — conversa sobre gastos do mês.
- `07-maiores-gastos-chat.png` — conversa sobre maiores gastos.
- `08-transacoes-chat.png` — conversa sobre transações.
- `09-divida-cartao-chat.png` — conversa sobre dívida do cartão.
- `10-viagem-chat.png` — conversa sobre a decisão de viagem.

Link do app publicado: [PREENCHER: link do app no Lovable].

## O que aprendi
O servidor `mcp-server-plaid` falhava com `No module named 'plaid.api'` porque `uvx` instalava `plaid-python` 49.0.0, que não contém mais esse módulo. Corrigi a inicialização fixando `plaid-python<30` com os argumentos `--with` de `uvx`. Também aprendi que as ferramentas desse MCP criam o banco fictício, mas não consultam contas, saldos e transações; para isso usei um script Python com `requests` chamando a API REST da Plaid Sandbox. O script aguarda e tenta novamente quando a Plaid responde `PRODUCT_NOT_READY`, e pode exportar os dados sem credenciais com `--salvar-json`.

## Segurança
O script lê `PLAID_CLIENT_ID` e `PLAID_SECRET` das variáveis de ambiente. Nenhuma chave, secret ou token deve ser gravado no repositório ou exibido nos prints. O `access_token` não é impresso pelo script.


