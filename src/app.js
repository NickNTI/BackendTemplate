import express from 'express';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import todosRouter from './routes/todos.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(helmet());                        // Säkrare HTTP-headers
app.use(express.json({ limit: '10kb' })); // Läs JSON i request-body
app.use(express.static(path.join(__dirname, '../public'))); // Servera front-end

app.use('/api/todos', todosRouter);

/**
 * Fångar alla okända vägar under /api och svarar med 404 i JSON-format.
 */
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Okänd route' });
});

/**
 * Central felhanterare. Körs när någon route kastar ett fel.
 * Loggar felet i terminalen men visar inga detaljer för användaren.
 * (De fyra parametrarna krävs för att Express ska känna igen den som felhanterare.)
 */
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Något gick fel på servern' });
});

export default app;