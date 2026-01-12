import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;

// Lê a DATABASE_URL do .env ou usa uma padrão para teste
const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:SUA_SENHA_AQUI@localhost:5001/postgres';

console.log('🔍 Testando conexão com PostgreSQL...\n');

const pool = new Pool({ 
  connectionString,
  connectionTimeoutMillis: 5000 
});

pool.query('SELECT version()', (err, res) => {
  if (err) {
    console.log('❌ ERRO na conexão:');
    console.log('   Mensagem:', err.message);
    console.log('\n💡 Dicas:');
    console.log('   1. Verifique se a senha no .env está correta');
    console.log('   2. Verifique se o usuário está correto (geralmente "postgres")');
    console.log('   3. Verifique se a porta está correta (5001)');
    process.exit(1);
  } else {
    console.log('✅ PostgreSQL conectado com sucesso!');
    console.log('📊 Versão:', res.rows[0].version);
    console.log('\n✅ O PostgreSQL está funcionando corretamente!');
    pool.end();
    process.exit(0);
  }
});

