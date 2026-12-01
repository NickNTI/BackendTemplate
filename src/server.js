import app from './app.js';
import pool, { initDb } from './db.js';

// Skapa tabellen om den saknas. Avslöjar också anslutningsfel direkt vid start.
try {
  await initDb();
} catch (err) {
  console.error('Kunde inte ansluta till databasen:', err.message);
  if (err.cause) console.error('Orsak:', err.cause.message ?? err.cause);
  process.exit(1);
}

const port = process.env.PORT || 3000;

/**
 * Callback som körs när servern har börjat lyssna på porten.
 */
const server = app.listen(port, () => {
  console.log(`Servern körs på http://localhost:${port}`);
});

/**
 * Körs vid Ctrl+C. Slutar ta emot nya anslutningar, stänger
 * databaspoolen och avslutar processen.
 */
process.on('SIGINT', () => {
  // Körs när alla pågående förfrågningar är klara
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
});