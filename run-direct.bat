@echo off
REM Script alternativo usando caminho direto do Node.js
REM Use este script se o run.bat não funcionar

cd /d %~dp0

REM Definir caminho direto do Node.js instalado via NVM
REM Ajuste a versão conforme necessário (ex: v22.22.1)
set NODE_PATH=%APPDATA%\nvm\v22.22.1\node.exe

REM Verificar se o Node.js existe no caminho especificado
if not exist "%NODE_PATH%" (
    echo ERRO: Node.js nao encontrado em %NODE_PATH%
    echo.
    echo Para descobrir o caminho correto, execute no CMD:
    echo   where node
    echo.
    echo Ou liste as versoes instaladas:
    echo   dir %APPDATA%\nvm
    echo.
    pause
    exit /b 1
)

REM Exibir versão do Node
echo Usando Node.js:
"%NODE_PATH%" --version

REM Executar o script
"%NODE_PATH%" index.js

REM Pausar para ver resultado (descomente se necessário)
REM pause
