@echo off
REM Script para executar o Update Tax Rate
REM Ajuste os caminhos conforme sua instalação

cd /d %~dp0

REM Usar o Node.js via NVM
call nvm use 22

REM Executar o script
node index.js

REM Pausar para ver resultado (remova em produção)
REM pause
