@echo off
REM Script para limpar logs antigos (mais de 30 dias)

cd /d %~dp0\logs

echo Removendo logs com mais de 30 dias...
forfiles /p . /m *.txt /d -30 /c "cmd /c del @path" 2>nul

if %errorlevel% equ 0 (
    echo Logs antigos removidos com sucesso!
) else (
    echo Nenhum log antigo encontrado ou erro ao remover.
)

REM Pausar para ver resultado (remova em produção)
REM pause
