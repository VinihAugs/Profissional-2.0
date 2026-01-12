@echo off
echo ========================================
echo   Conectar ao PostgreSQL
echo ========================================
echo.
echo Conectando ao PostgreSQL na porta 5001...
echo.
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -h localhost -p 5001 -U postgres -d postgres
pause

