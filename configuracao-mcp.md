# Configuração dos servidores MCP (Pluggy e Plaid)

> O guia foi feito num Mac. No seu computador, caminhos e atalhos podem mudar. Veja a página 23 do guia para erros comuns.

## 1. Pluggy (HTTP, sem chave)
- URL: `https://mcp.pluggy.ai/mcp`
- Tipo: **Streamable HTTP**
- Exemplo em formato TOML (Codex, arquivo `~/.codex/config.toml`):

```toml
[mcp_servers.pluggy]
url = "https://mcp.pluggy.ai/mcp"
```

**Teste:** digite `/mcp` na sua IA e confira se `pluggy` aparece como conectado.
Depois peça:
> Explique o que é um Item na Pluggy e cite as fontes da documentação.

## 2. Plaid (STDIO, com chaves)
1. Acesse o painel da Plaid > **Developers > Keys** e copie o **Client ID** e o **secret de Sandbox**.
2. Instale o `uv` (https://docs.astral.sh/uv/) e descubra o caminho do `uvx`:
   - Mac/Linux: `which uvx`
   - Windows (PowerShell): `where.exe uvx`
3. Adicione o servidor `mcp-server-plaid`:

```toml
[mcp_servers.plaid]
command = "/CAMINHO/COMPLETO/uvx"
args = ["--with", "plaid-python<30", "mcp-server-plaid"]

[mcp_servers.plaid.env]
PLAID_CLIENT_ID = "SEU_CLIENT_ID"
PLAID_SECRET = "SEU_SECRET_SANDBOX"
```

> `--with` e `plaid-python<30` são argumentos separados. A restrição evita a versão 49.0.0, que não contém `plaid.api`, módulo exigido pelo servidor `mcp-server-plaid` usado neste projeto.
> As variáveis `PLAID_CLIENT_ID` e `PLAID_SECRET` são configuradas no ambiente do processo MCP; os valores acima são marcadores e não devem ser substituídos por segredos em arquivos versionados. **Nunca** coloque chaves em arquivos do repositório, no README nem em prints.

O servidor MCP Plaid disponível aqui cria o banco fictício com ferramentas como `get_sandbox_access_token`, mas não lê contas, saldos ou transações. Para essas consultas use [`scripts/consulta_plaid.py`](scripts/consulta_plaid.py), que chama a API REST `https://sandbox.plaid.com`, lê `PLAID_CLIENT_ID` e `PLAID_SECRET` do ambiente e não grava nem imprime o `access_token`.

## 3. Prompts para consultar o banco fictício
Use na sua IA para a documentação da Pluggy e criação do Item de sandbox Plaid:

1. > Explique o que é um Item na Pluggy e cite fontes da documentação.
2. > Crie um Item de teste na sandbox da Plaid com produto transactions.

Para obter contas, saldos e transações, execute `uv run --with requests scripts/consulta_plaid.py` no diretório do projeto, com `PLAID_CLIENT_ID` e `PLAID_SECRET` presentes no ambiente. O script mostra três tabelas de **gastos de consumo**, excluindo entradas e categorias Transfer/Payment. Na Plaid, valor positivo é saída.

Tire print de cada tabela: é a evidência que mais pesa no portfólio.

## 4. Entendendo o caminho de uma pergunta (use o DIO Agent)
Cole no DIO Agent:

> Estou montando um chat financeiro com MCP, usando a documentação da Pluggy e os dados de sandbox da Plaid.
> Me ajude a entender o caminho de uma pergunta como "qual é o meu saldo?", da ferramenta chamada até a resposta.
> Quero entender também por que o saldo de um cartão aparece como dívida.
>
> Importante: não quero uma resposta pronta para copiar.
> Quero entender o processo e construir o meu assistente.

*Analogia para guardar:* o MCP é o garçom. Você (a pergunta) pede ao garçom, ele leva o pedido à cozinha certa (Pluggy ou Plaid), e volta com o prato (o dado). Você nunca entra na cozinha.
