# Guia Rápido - PostgreSQL sem Interface Gráfica

## ✅ O PostgreSQL está instalado e rodando na porta 5001!

## 📋 Opções para usar o PostgreSQL:

### Opção 1: Usar os Scripts .bat (Mais Fácil)

1. **Testar Conexão:**
   - Dê duplo clique em `test-connection-simple.bat`
   - Ele vai pedir a senha do PostgreSQL
   - Se conectar, está tudo OK!

2. **Criar o Banco de Dados:**
   - Dê duplo clique em `create-database.bat`
   - Ele vai criar o banco `web_portfolio_builder`
   - Vai pedir a senha do PostgreSQL

3. **Conectar ao Terminal:**
   - Dê duplo clique em `connect-postgres.bat`
   - Você pode executar comandos SQL diretamente

### Opção 2: Usar pelo Terminal (Git Bash)

```bash
# Adicionar PostgreSQL ao PATH (temporário)
export PATH="/c/Program Files/PostgreSQL/18/bin:$PATH"

# Testar conexão
psql -h localhost -p 5001 -U postgres -d postgres

# Criar banco de dados
psql -h localhost -p 5001 -U postgres -d postgres -c "CREATE DATABASE web_portfolio_builder;"
```

### Opção 3: Instalar pgAdmin (Interface Gráfica)

Se você quiser uma interface gráfica:

1. Baixe o pgAdmin em: https://www.pgadmin.org/download/
2. Instale normalmente
3. Abra o pgAdmin
4. Adicione um novo servidor:
   - Host: `localhost`
   - Port: `5001`
   - Username: `postgres`
   - Password: (a senha que você configurou)

## 🚀 Próximos Passos para o Projeto:

1. **Descobrir/Configurar a Senha:**
   - Execute `test-connection-simple.bat`
   - Digite a senha quando pedir
   - Se funcionar, anote essa senha!

2. **Atualizar o arquivo .env:**
   ```
   DATABASE_URL=postgresql://postgres:SUA_SENHA@localhost:5001/web_portfolio_builder
   PORT=5000
   ```

3. **Criar o banco de dados:**
   - Execute `create-database.bat`

4. **Criar as tabelas:**
   ```bash
   npm run db:push
   ```

5. **Rodar o projeto:**
   ```bash
   npm run dev
   ```

## 💡 Dica:

Se você esqueceu a senha do PostgreSQL, você pode redefini-la editando o arquivo `pg_hba.conf` (método avançado) ou reinstalando o PostgreSQL.


