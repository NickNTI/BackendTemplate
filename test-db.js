import mariadb from 'mariadb';

// Visa vilka inställningar som faktiskt lästs in (lösenordet visas inte)
console.log('Inställningar:', {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  database: process.env.DB_NAME,
  passwordSatt: Boolean(process.env.DB_PASSWORD),
});

try {
  const conn = await mariadb.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });
  console.log('Anslutningen fungerar! Version:', conn.serverVersion());
  await conn.end();
} catch (err) {
  console.error('Fel:', err.message);
  console.error('Kod:', err.code, '| errno:', err.errno);
}