@echo off
echo ========================================
echo   Testar Conexão PostgreSQL
echo ========================================
echo.
echo Testando conexão...
echo.
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -h localhost -p 5001 -U postgres -d postgres -c "SELECT version();"
if %errorlevel% == 0 (
    echo.
    echo ✅ Conexão funcionando!
) else (
    echo.
    echo ❌ Erro na conexão. Verifique a senha.
)
echo.
pause


