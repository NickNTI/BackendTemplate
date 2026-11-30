import mariadb from 'mariadb';

// En pool återanvänder anslutningar istället för att öppna nya hela tiden
const pool = mariadb.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 5,
  insertIdAsNumber: true, // annars returneras insertId som BigInt
});

/**
 * Skapar tabellen "todos" om den inte redan finns.
 * Anropas en gång när servern startar. Om databasen inte går att nå
 * kastas ett fel, vilket server.js fångar upp.
 */
export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS todos (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      title      VARCHAR(200) NOT NULL,
      done       BOOLEAN      NOT NULL DEFAULT FALSE,
      created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

export default pool;