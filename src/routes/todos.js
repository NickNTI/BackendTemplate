import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// Express 5 skickar automatiskt fel i async-funktioner till felhanteraren,
// så vi behöver inga try/catch överallt.

/**
 * GET /api/todos
 * Hämtar alla uppgifter, nyaste först, och returnerar dem som JSON-lista.
 */
router.get('/', async (req, res) => {
  const rows = await pool.query('SELECT * FROM todos ORDER BY id DESC');
  res.json(rows);
});

/**
 * POST /api/todos
 * Skapar en ny uppgift. Förväntar sig JSON: { "title": "..." }.
 * Returnerar 400 om titeln saknas eller är längre än 200 tecken,
 * annars 201 med den nyskapade uppgiften.
 */
router.post('/', async (req, res) => {
  const title = String(req.body?.title ?? '').trim();
  if (!title || title.length > 200) {
    return res.status(400).json({ error: 'Titel krävs (max 200 tecken)' });
  }
  // ? -platshållare skyddar mot SQL-injektion
  const result = await pool.query('INSERT INTO todos (title) VALUES (?)', [title]);
  const [todo] = await pool.query('SELECT * FROM todos WHERE id = ?', [result.insertId]);
  res.status(201).json(todo);
});

/**
 * PATCH /api/todos/:id
 * Markerar en uppgift som klar eller ej. Förväntar sig JSON: { "done": true/false }.
 * Returnerar 400 vid ogiltigt id, 404 om uppgiften inte finns,
 * annars den uppdaterade uppgiften.
 */
router.patch('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Ogiltigt id' });
  }
  const [existing] = await pool.query('SELECT id FROM todos WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Hittades inte' });

  await pool.query('UPDATE todos SET done = ? WHERE id = ?', [req.body?.done ? 1 : 0, id]);
  const [todo] = await pool.query('SELECT * FROM todos WHERE id = ?', [id]);
  res.json(todo);
});

/**
 * DELETE /api/todos/:id
 * Tar bort en uppgift.
 * Returnerar 400 vid ogiltigt id, 404 om uppgiften inte finns,
 * annars 204 (ingen innehållsdel).
 */
router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Ogiltigt id' });
  }
  const result = await pool.query('DELETE FROM todos WHERE id = ?', [id]);
  if (!result.affectedRows) return res.status(404).json({ error: 'Hittades inte' });
  res.status(204).end();
});

export default router;