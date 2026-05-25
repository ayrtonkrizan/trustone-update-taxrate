# Instalação no Windows - Update Tax Rate

Guia completo para instalar e configurar o serviço de atualização de taxas de câmbio (USD e EUR) no Windows.

## Pré-requisitos

- Windows 10 ou superior
- Acesso de administrador
- Conexão com internet

## 1. Instalação do NVM para Windows

### 1.1. Download do NVM-Windows

1. Acesse: https://github.com/coreybutler/nvm-windows/releases
2. Baixe o instalador `nvm-setup.exe` da versão mais recente
3. Execute o instalador como Administrador
4. Siga o assistente de instalação (aceite as configurações padrão)

### 1.2. Verificar Instalação

Abra um novo **Prompt de Comando** ou **PowerShell** como Administrador e execute:

```cmd
nvm version
```

Deve exibir a versão do NVM instalada (ex: `1.1.12`)

## 2. Instalação do Node.js 22

### 2.1. Instalar Node.js 22 via NVM

No Prompt de Comando ou PowerShell (como Administrador):

```cmd
nvm install 22
```

Aguarde o download e instalação.

### 2.2. Ativar Node.js 22

```cmd
nvm use 22
```

### 2.3. Verificar Instalação

```cmd
node --version
npm --version
```

Deve exibir a versão do Node.js 22.x e npm 10.x

## 3. Instalação do Projeto

### 3.1. Copiar Arquivos do Projeto

1. Copie a pasta do projeto para um diretório no Windows, por exemplo:
   ```
   C:\Services\update-taxrate
   ```

### 3.2. Instalar Dependências

Abra o Prompt de Comando ou PowerShell na pasta do projeto:

```cmd
cd C:\Services\update-taxrate
npm install
```

## 4. Configuração

### 4.1. Criar Arquivo .env

1. Copie o arquivo de exemplo:
   ```cmd
   copy .env.example .env
   ```

2. Edite o arquivo `.env` com o Bloco de Notas ou editor de sua preferência:
   ```cmd
   notepad .env
   ```

3. Preencha as variáveis de ambiente:
   ```
   SAP_SERVER=seu-servidor-sap
   SAP_COMPANY=sua-empresa
   SAP_USER=seu-usuario
   SAP_PASS=sua-senha
   ```

4. Salve e feche o arquivo

## 5. Teste Manual

Execute o script manualmente para verificar se está funcionando:

```cmd
node index.js
```

Você deve ver os logs indicando:
- Busca da taxa de câmbio
- Login no SAP
- Atualização da taxa
- Logout do SAP

## 6. Configurar como Serviço do Windows (Opcional)

Para executar automaticamente, você pode configurar como Tarefa Agendada ou Serviço.

### Opção A: Tarefa Agendada (Recomendado)

#### 6.1. Preparar Script de Execução

O projeto já inclui dois scripts batch prontos:

**Opção 1: `run.bat` (Recomendado)**
- Usa NVM automaticamente
- Configura variáveis de ambiente
- Verifica se Node.js está disponível

**Opção 2: `run-direct.bat` (Alternativa)**
- Usa caminho direto do Node.js
- Mais simples, mas requer ajuste manual do caminho

#### 6.1.1. Descobrir o Caminho do Node.js

Abra o Prompt de Comando e execute:

```cmd
where node
```

Exemplo de saída:
```
C:\Program Files\nodejs\node.exe
C:\Users\SeuUsuario\AppData\Roaming\nvm\v22.22.1\node.exe
```

Use o caminho que contém `nvm\v22.22.1`.

#### 6.1.2. Ajustar o Script (se necessário)

Se o `run.bat` não funcionar, edite o `run-direct.bat`:

```cmd
notepad run-direct.bat
```

Localize a linha:
```batch
set NODE_PATH=%APPDATA%\nvm\v22.22.1\node.exe
```

Ajuste a versão conforme o caminho descoberto no passo anterior.

#### 6.1.3. Testar o Script

Execute o script manualmente:

```cmd
run.bat
```

ou

```cmd
run-direct.bat
```

Verifique se o script executa sem erros.

#### 6.2. Criar Tarefa Agendada

1. Abra o **Agendador de Tarefas** (Task Scheduler):
   - Pressione `Win + R`
   - Digite `taskschd.msc`
   - Pressione Enter

2. No painel direito, clique em **Criar Tarefa Básica...**

3. Configure a tarefa:
   - **Nome**: Update Tax Rate SAP
   - **Descrição**: Atualiza taxa de câmbio USD no SAP Service Layer
   - Clique em **Avançar**

4. **Gatilho** (quando executar):
   - Selecione **Diariamente**
   - Clique em **Avançar**
   - Configure o horário (ex: 09:00)
   - Clique em **Avançar**

5. **Ação**:
   - Selecione **Iniciar um programa**
   - Clique em **Avançar**
   - **Programa/script**: `C:\Services\update-taxrate\run.bat`
   - Clique em **Avançar**

6. Clique em **Concluir**

7. **Configurações Avançadas** (opcional):
   - Clique com botão direito na tarefa criada
   - Selecione **Propriedades**
   - Na aba **Geral**:
     - Marque **Executar estando o usuário conectado ou não**
     - Marque **Executar com privilégios mais altos**
   - Na aba **Configurações**:
     - Desmarque **Parar a tarefa se ela for executada por mais de**
   - Clique em **OK**

### Opção B: Serviço Windows com NSSM

#### 6.3. Instalar NSSM (Non-Sucking Service Manager)

1. Baixe o NSSM: https://nssm.cc/download
2. Extraia o arquivo ZIP
3. Copie `nssm.exe` (da pasta win64) para `C:\Windows\System32`

#### 6.4. Criar Serviço

Abra o Prompt de Comando como Administrador:

```cmd
nssm install UpdateTaxRate
```

Na janela que abrir, configure:

- **Path**: Caminho completo do node.exe (ex: `C:\Users\SeuUsuario\AppData\Roaming\nvm\v22.22.1\node.exe`)
- **Startup directory**: `C:\Services\update-taxrate`
- **Arguments**: `index.js`

Clique em **Install service**

#### 6.5. Configurar Agendamento do Serviço

Como o serviço deve executar periodicamente (não ficar rodando continuamente), use a Tarefa Agendada (Opção A) ao invés do serviço.

## 7. Logs

Os logs são salvos automaticamente em:
```
C:\Services\update-taxrate\logs\log_YYYYMMDD.txt
```

Para visualizar o log do dia:
```cmd
type logs\log_20260524.txt
```

## 8. Solução de Problemas

### Erro: "node não é reconhecido como comando" no script .bat

**Causa**: O NVM não está configurado corretamente no PATH ou o script não está inicializando o NVM.

**Soluções**:

#### Solução 1: Usar run-direct.bat

1. Descubra o caminho do Node.js:
   ```cmd
   where node
   ```

2. Edite o `run-direct.bat`:
   ```cmd
   notepad run-direct.bat
   ```

3. Ajuste a linha `set NODE_PATH=` com o caminho correto

4. Salve e teste:
   ```cmd
   run-direct.bat
   ```

#### Solução 2: Verificar instalação do NVM

1. Verifique se o NVM está instalado:
   ```cmd
   nvm version
   ```

2. Liste as versões do Node.js instaladas:
   ```cmd
   nvm list
   ```

3. Ative o Node.js 22:
   ```cmd
   nvm use 22
   ```

4. Teste manualmente:
   ```cmd
   node --version
   ```

#### Solução 3: Adicionar NVM ao PATH do Sistema

1. Pressione `Win + Pause` ou vá em **Sistema > Configurações Avançadas do Sistema**
2. Clique em **Variáveis de Ambiente**
3. Em **Variáveis do Sistema**, localize **Path** e clique em **Editar**
4. Adicione (se não existir):
   - `%APPDATA%\nvm`
   - `%ProgramFiles%\nodejs`
5. Clique em **OK** e reinicie o Prompt de Comando

### Erro: "node não é reconhecido" na Tarefa Agendada

**Causa**: A Tarefa Agendada executa em um contexto diferente sem as variáveis de ambiente do usuário.

**Solução**: Use sempre o `run-direct.bat` com caminho completo do Node.js para Tarefas Agendadas.

### Erro: "Certificado SSL"

**Solução**: O projeto já está configurado para aceitar certificados auto-assinados via `NODE_TLS_REJECT_UNAUTHORIZED = '0'`

### Erro: "Variáveis de ambiente não configuradas"

**Solução**: Verifique se o arquivo `.env` existe e está preenchido corretamente

### Tarefa Agendada não executa

**Solução**:
1. Verifique se o caminho do `run.bat` está correto
2. Execute o `run.bat` manualmente para testar
3. Verifique os logs do Agendador de Tarefas:
   - Agendador de Tarefas > Biblioteca do Agendador de Tarefas
   - Clique na tarefa > Aba **Histórico**

## 9. Manutenção

### Atualizar o Projeto

1. Substitua os arquivos do projeto
2. Execute novamente:
   ```cmd
   npm install
   ```

### Limpar Logs Antigos

Crie um script `cleanup-logs.bat`:

```batch
@echo off
cd /d C:\Services\update-taxrate\logs
forfiles /p . /m *.txt /d -30 /c "cmd /c del @path"
echo Logs com mais de 30 dias foram removidos
```

Execute periodicamente ou adicione à Tarefa Agendada.

## 10. Desinstalação

### Remover Tarefa Agendada

1. Abra o Agendador de Tarefas
2. Localize a tarefa "Update Tax Rate SAP"
3. Clique com botão direito > **Excluir**

### Remover Serviço (se instalado via NSSM)

```cmd
nssm remove UpdateTaxRate confirm
```

### Remover Projeto

```cmd
rmdir /s /q C:\Services\update-taxrate
```

## Suporte

Para problemas ou dúvidas, verifique:
- Logs do sistema em `./logs/`
- Documentação principal em `README.md`
