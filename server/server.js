import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
app.use(express.json());

// Serve os arquivos do Frontend (HTML, CSS, JS, PWA)
app.use(express.static(path.join(__dirname, "../public")));

// 1. Listar catálogo de moldes (suporta busca por nome para milhares de moldes)
app.get("/api/moldes", async (req, res) => {
  try {
    const busca = req.query.q ? `%${req.query.q}%` : "%";
    const result = await pool.query(
      `SELECT m.*, c.nome AS categoria_nome, c.icone 
       FROM moldes m 
       LEFT JOIN categorias c ON m.categoria_id = c.id 
       WHERE m.ativo = TRUE AND m.nome ILIKE $1 
       ORDER BY m.id ASC LIMIT 100`,
      [busca],
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// 2. Listar clientes salvas
app.get("/api/clientes", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM clientes ORDER BY nome ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// 3. Salvar ou atualizar ficha de medidas da cliente
app.post("/api/clientes", async (req, res) => {
  const { id, nome, telefone, medidas } = req.body;
  try {
    if (id) {
      const result = await pool.query(
        "UPDATE clientes SET nome=$1, telefone=$2, medidas=$3, atualizado_em=NOW() WHERE id=$4 RETURNING *",
        [nome, telefone, JSON.stringify(medidas), id],
      );
      return res.json(result.rows[0]);
    } else {
      const result = await pool.query(
        "INSERT INTO clientes (nome, telefone, medidas) VALUES ($1, $2, $3) RETURNING *",
        [nome, telefone, JSON.stringify(medidas)],
      );
      return res.json(result.rows[0]);
    }
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Ateliê by Graci rodando em http://localhost:${PORT}`);
});
