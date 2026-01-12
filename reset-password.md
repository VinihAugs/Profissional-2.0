# Como Redefinir a Senha do PostgreSQL

## Método 1: Pelo pgAdmin (se já estiver conectado)
1. Clique com botão direito no servidor PostgreSQL
2. Vá em "Properties" → "Connection"
3. Altere a senha e salve

## Método 2: Pelo arquivo pg_hba.conf (método avançado)
1. Encontre o arquivo `pg_hba.conf` (geralmente em `C:\Program Files\PostgreSQL\18\data\`)
2. Temporariamente altere a linha de autenticação para `trust`
3. Reinicie o PostgreSQL
4. Conecte sem senha e altere a senha
5. Reverta o arquivo `pg_hba.conf`

## Método 3: Usar o SQL diretamente (se conseguir conectar)
```sql
ALTER USER postgres WITH PASSWORD 'nova_senha';
```


