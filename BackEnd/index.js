import express from 'express';
import cors from 'cors';
import { pool } from './db.js';

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// GET: obtener todos los posts
app.get('/posts', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM posts ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener posts' });
  }
});

// POST: crear un nuevo post
app.post('/posts', async (req, res) => {
  try {
    const { titulo, url, descripcion } = req.body;

    const query = `
      INSERT INTO posts (titulo, img, descripcion, likes)
      VALUES ($1, $2, $3, 0)
      RETURNING *
    `;

    const values = [titulo, url, descripcion];
    const result = await pool.query(query, values);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al crear post' });
  }
});

// PUT: dar like a un post
app.put('/posts/like/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      UPDATE posts
      SET likes = likes + 1
      WHERE id = $1
      RETURNING *
    `;

    const result = await pool.query(query, [id]);

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al dar like' });
  }
});

// DELETE: eliminar un post
app.delete('/posts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM posts WHERE id = $1', [id]);
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al eliminar post' });
  }
});

// Servidor
app.listen(3000, () => {
  console.log('🔥 Servidor corriendo en puerto 3000');
});
