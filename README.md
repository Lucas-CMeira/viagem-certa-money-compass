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
