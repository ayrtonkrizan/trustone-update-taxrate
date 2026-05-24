# Update Tax Rate - Atualização de Taxa de Câmbio USD no SAP

Este projeto Node.js busca a taxa de câmbio do dólar (USD) da API do Banco Central do Brasil e atualiza no SAP Service Layer.

## Requisitos

- Node.js 22.x (gerenciado via NVM)
- Acesso à API do Banco Central do Brasil
- Acesso ao SAP Service Layer

## Instalação

### Linux / macOS

1. Clone o repositório e navegue até o diretório do projeto

2. Certifique-se de estar usando Node.js 22:
```bash
nvm use
```

3. Instale as dependências:
```bash
npm install
```

### Windows

Para instalação no Windows, consulte o guia completo: **[INSTALL_WINDOWS.md](INSTALL_WINDOWS.md)**

4. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas credenciais do SAP:
```
SAP_SERVER=seu-servidor-sap
SAP_COMPANY=sua-empresa
SAP_USER=seu-usuario
SAP_PASS=sua-senha
```

## Uso

Execute o script:
```bash
npm start
```

O script irá:
1. Buscar a taxa de câmbio do **último dia útil** na API do BCB
2. Fazer login no SAP Service Layer
3. Atualizar a taxa de câmbio USD no SAP com a **data atual**
4. Fazer logout do SAP
5. Registrar todas as operações em `./logs/log_YYYYMMDD.txt`

**Importante**: A taxa consultada é do último dia útil (dia anterior), mas é aplicada no SAP com a **data atual**.

## Logs

Os logs são salvos automaticamente no diretório `./logs/` com o formato `log_YYYYMMDD.txt`, onde um arquivo é criado por dia.

## Estrutura do Projeto

```
.
├── index.js              # Script principal
├── src/
│   ├── logger.js         # Sistema de logging
│   ├── bcb.js           # Integração com API do BCB
│   └── sap.js           # Integração com SAP Service Layer
├── logs/                # Diretório de logs (criado automaticamente)
├── .env                 # Variáveis de ambiente (não versionado)
├── .env.example         # Exemplo de variáveis de ambiente
├── .nvmrc              # Versão do Node.js
└── package.json        # Configuração do projeto
```

## API do Banco Central

O projeto utiliza a API PTAX do BCB para obter a taxa de câmbio:
- Endpoint: `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarDia(dataCotacao=@dataCotacao)?@dataCotacao='mm-dd-yyyy'&$format=json`
- Formato de data: **mm-dd-yyyy** (ex: 05-22-2026)
- Retorna: `cotacaoCompra`, `cotacaoVenda`, `dataHoraCotacao`
- O sistema busca automaticamente o **último dia útil** (ignora sábados e domingos)

## SAP Service Layer

### Configuração SSL
- ⚠️ **Verificação de certificado SSL desabilitada** 
- Configuração: `NODE_TLS_REJECT_UNAUTHORIZED = '0'`
- Permite conexões HTTPS com certificados auto-assinados ou inválidos
- Adequado para ambientes de desenvolvimento/teste
- **Atenção**: Use com cautela em produção por questões de segurança

### Login
- Endpoint: `POST https://<server>:50000/b1s/v1/Login`
- Body: `{ "CompanyDB": "...", "UserName": "...", "Password": "..." }`

### Atualização de Taxa
- Endpoint: `POST https://<server>:50000/b1s/v1/SBOBobService_SetCurrencyRate`
- Body: `{ "Currency": "USD", "Rate": "5.014", "RateDate": "20260522" }`
- **Nota**: O campo `Rate` deve ser enviado como **string**

## Licença

ISC
