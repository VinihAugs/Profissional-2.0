const readline = require('readline');
const pg = require('pg');
const { Pool } = pg;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🔍 Teste de Conexão PostgreSQL\n');
console.log('Este script vai testar diferentes senhas comuns.\n');

function testConnection(password) {
  return new Promise((resolve) => {
    const pool = new Pool({
      connectionString: `postgresql://postgres:${password}@localhost:5001/postgres`,
      connectionTimeoutMillis: 2000
    });

    pool.query('SELECT version()', (err, res) => {
      pool.end();
      if (err) {
        resolve({ success: false, error: err.message });
      } else {
        resolve({ success: true, version: res.rows[0].version });
      }
    });
  });
}

async function main() {
  // Senhas comuns para testar
  const commonPasswords = ['postgres', 'admin', '123456', 'password', ''];
  
  console.log('Testando senhas comuns...\n');
  
  for (const pwd of commonPasswords) {
    const displayPwd = pwd || '(vazio)';
    process.stdout.write(`Testando senha "${displayPwd}"... `);
    
    const result = await testConnection(pwd);
    
    if (result.success) {
      console.log('✅ SUCESSO!\n');
      console.log('✅ PostgreSQL conectado!');
      console.log('📊 Versão:', result.version);
      console.log(`\n💡 A senha é: "${displayPwd}"`);
      console.log('\n📝 Atualize o arquivo .env com:');
      console.log(`DATABASE_URL=postgresql://postgres:${pwd}@localhost:5001/web_portfolio_builder`);
      rl.close();
      return;
    } else {
      console.log('❌');
    }
  }
  
  console.log('\n❌ Nenhuma senha comum funcionou.\n');
  console.log('💡 Tente conectar manualmente pelo pgAdmin:');
  console.log('   1. Abra o pgAdmin');
  console.log('   2. Clique com botão direito no servidor PostgreSQL');
  console.log('   3. Selecione "Connect Server"');
  console.log('   4. Digite a senha quando solicitado');
  console.log('   5. Se conectar, use essa senha no arquivo .env\n');
  
  rl.question('Digite a senha que você quer testar (ou Enter para sair): ', async (password) => {
    if (!password) {
      rl.close();
      return;
    }
    
    process.stdout.write(`\nTestando senha "${password}"... `);
    const result = await testConnection(password);
    
    if (result.success) {
      console.log('✅ SUCESSO!\n');
      console.log('✅ PostgreSQL conectado!');
      console.log('📊 Versão:', result.version);
      console.log('\n📝 Atualize o arquivo .env com:');
      console.log(`DATABASE_URL=postgresql://postgres:${password}@localhost:5001/web_portfolio_builder`);
    } else {
      console.log('❌ FALHOU');
      console.log('   Erro:', result.error);
    }
    
    rl.close();
  });
}

main();


