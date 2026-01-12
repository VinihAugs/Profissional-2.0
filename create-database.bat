@echo off
echo ========================================
echo   Criar Banco de Dados
echo ========================================
echo.
echo Criando banco de dados: web_portfolio_builder
echo.
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -h localhost -p 5001 -U postgres -d postgres -c "CREATE DATABASE web_portfolio_builder;"
if %errorlevel% == 0 (
    echo.
    echo ✅ Banco de dados criado com sucesso!
) else (
    echo.
    echo ⚠️  Erro ao criar banco. Pode já existir.
)
echo.
pause


