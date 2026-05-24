@echo off
REM Script para executar o Update Tax Rate

cd /d %~dp0

REM Definir variáveis de ambiente do NVM
set NVM_HOME=%APPDATA%\nvm
set NVM_SYMLINK=%ProgramFiles%\nodejs

REM Adicionar NVM ao PATH temporariamente
set PATH=%NVM_HOME%;%NVM_SYMLINK%;%PATH%

REM Ativar Node.js 22
call "%NVM_HOME%\nvm.exe" use 22.22.1

REM Verificar se Node foi encontrado
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo ERRO: Node.js nao encontrado!
    echo Verifique se o NVM esta instalado corretamente.
    pause
    exit /b 1
)

REM Exibir versão do Node (opcional, para debug)
echo Usando Node.js:
node --version

REM Executar o script
node index.js

REM Pausar para ver resultado (descomente se necessário)
REM pause
