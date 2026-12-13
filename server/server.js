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

// 2. Listar APENAS as clientes da costureira logada
app.get("/api/clientes", async (req, res) => {
  const { usuario_id } = req.query;
  if (!usuario_id) return res.json([]);
  try {
    const result = await pool.query(
      "SELECT * FROM clientes WHERE usuario_id = $1 ORDER BY nome ASC",
      [usuario_id],
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// 3. Salvar ou atualizar cliente vinculada à costureira logada
app.post("/api/clientes", async (req, res) => {
  const { id, usuario_id, nome, telefone, medidas } = req.body;
  if (!usuario_id)
    return res.status(401).json({ erro: "Usuário não identificado." });
  try {
    if (id) {
      const result = await pool.query(
        "UPDATE clientes SET nome=$1, telefone=$2, medidas=$3, atualizado_em=NOW() WHERE id=$4 AND usuario_id=$5 RETURNING *",
        [nome, telefone, JSON.stringify(medidas), id, usuario_id],
      );
      return res.json(result.rows[0]);
    } else {
      const result = await pool.query(
        "INSERT INTO clientes (usuario_id, nome, telefone, medidas) VALUES ($1, $2, $3, $4) RETURNING *",
        [usuario_id, nome, telefone, JSON.stringify(medidas)],
      );
      return res.json(result.rows[0]);
    }
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

const ADMIN_USER = process.env.ADMIN_USER || "graci";
const SENHA_ADMIN = process.env.ADMIN_PASS || "graci2026";

// Validar login do Administrador
app.post("/api/admin/login", (req, res) => {
  const { usuario, senha } = req.body;
  if (usuario === ADMIN_USER && senha === SENHA_ADMIN) {
    return res.json({ autorizado: true });
  }
  return res
    .status(401)
    .json({ erro: "Usuário ou senha de administrador inválidos." });
});

// 4. Criar nova categoria no PostgreSQL
app.post("/api/admin/categorias", async (req, res) => {
  const { senha, nome, icone } = req.body;
  if (senha !== SENHA_ADMIN)
    return res.status(401).json({ erro: "Senha de administrador incorreta." });
  try {
    const result = await pool.query(
      "INSERT INTO categorias (nome, icone) VALUES ($1, $2) RETURNING *",
      [nome, icone || "✂️"],
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// 5. Cadastrar ou atualizar molde no catálogo do PostgreSQL
app.post("/api/admin/moldes", async (req, res) => {
  const {
    senha,
    categoria_id,
    codigo,
    nome,
    arquivo_motor,
    campos,
    parametros_padrao,
  } = req.body;
  if (senha !== SENHA_ADMIN)
    return res.status(401).json({ erro: "Senha de administrador incorreta." });
  try {
    const result = await pool.query(
      `INSERT INTO moldes (categoria_id, codigo, nome, arquivo_motor, campos, parametros_padrao, ativo)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, TRUE)
       ON CONFLICT (codigo) DO UPDATE SET
         categoria_id = EXCLUDED.categoria_id,
         nome = EXCLUDED.nome,
         arquivo_motor = EXCLUDED.arquivo_motor,
         campos = EXCLUDED.campos,
         parametros_padrao = EXCLUDED.parametros_padrao,
         ativo = TRUE
       RETURNING *`,
      [
        categoria_id,
        codigo.trim().toUpperCase(),
        nome.trim(),
        arquivo_motor,
        JSON.stringify(campos),
        JSON.stringify(parametros_padrao || {}),
      ],
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// 5B. Excluir molde do catálogo
app.delete("/api/admin/moldes/:id", async (req, res) => {
  const { senha } = req.body;
  if (senha !== SENHA_ADMIN)
    return res.status(401).json({ erro: "Senha de administrador incorreta." });
  try {
    await pool.query("DELETE FROM moldes WHERE id = $1", [req.params.id]);
    res.json({ sucesso: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// 6. Listar todas as categorias e estatísticas para o Painel Admin
app.get("/api/admin/resumo", async (req, res) => {
  try {
    const cats = await pool.query("SELECT * FROM categorias ORDER BY id ASC");
    const totalMoldes = await pool.query(
      "SELECT COUNT(*) FROM moldes WHERE ativo = TRUE",
    );
    const totalClientes = await pool.query("SELECT COUNT(*) FROM clientes");
    res.json({
      categorias: cats.rows,
      totalMoldes: Number(totalMoldes.rows[0].count),
      totalClientes: Number(totalClientes.rows[0].count),
    });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// --- SISTEMA DE CONTAS E ASSINATURAS ---

// 7. Cadastrar nova costureira (Plano Grátis inicial)
// 7. Cadastrar nova costureira (aceita Celular ou E-mail)
app.post("/api/auth/registrar", async (req, res) => {
  const { nome, contato, senha } = req.body;
  if (!nome || !contato || !senha) {
    return res
      .status(400)
      .json({ erro: "Preencha nome, celular/e-mail e senha." });
  }

  const valorLimpo = contato.trim().toLowerCase();
  const isEmail = valorLimpo.includes("@");
  const email = isEmail ? valorLimpo : null;
  const telefone = !isEmail ? valorLimpo.replace(/\D/g, "") : null;

  if (!isEmail && telefone.length < 10) {
    return res.status(400).json({
      erro: "Digite um celular com DDD (ex: 95991234567) ou um e-mail válido.",
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO usuarios (nome, email, telefone, senha, plano)
       VALUES ($1, $2, $3, $4, 'gratis') RETURNING id, nome, email, telefone, plano`,
      [nome.trim(), email, telefone, senha],
    );
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === "23505") {
      return res
        .status(400)
        .json({ erro: "Este celular ou e-mail já está cadastrado." });
    }
    res.status(500).json({ erro: err.message });
  }
});

// 8. Login da costureira (por Celular ou E-mail)
app.post("/api/auth/login", async (req, res) => {
  const { contato, senha } = req.body;
  if (!contato || !senha)
    return res
      .status(400)
      .json({ erro: "Informe seu celular/e-mail e senha." });

  const valorLimpo = contato.trim().toLowerCase();
  const apenasNumeros = valorLimpo.replace(/\D/g, "");

  try {
    const result = await pool.query(
      `SELECT id, nome, email, telefone, plano FROM usuarios 
       WHERE (email = $1 OR telefone = $2) AND senha = $3`,
      [valorLimpo, apenasNumeros, senha],
    );
    if (result.rows.length === 0) {
      return res
        .status(401)
        .json({ erro: "Celular/e-mail ou senha inválidos." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// 8. Login da costureira
app.post("/api/auth/login", async (req, res) => {
  const { email, senha } = req.body;
  try {
    const result = await pool.query(
      "SELECT id, nome, email, plano FROM usuarios WHERE email = $1 AND senha = $2",
      [email.trim().toLowerCase(), senha],
    );
    if (result.rows.length === 0)
      return res.status(401).json({ erro: "E-mail ou senha inválidos." });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// 9. Listar costureiras cadastradas no Painel Admin
app.get("/api/admin/usuarios", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, nome, email, telefone, plano, criado_em FROM usuarios ORDER BY id DESC",
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// 10. Alternar plano (Grátis <-> PRO) no Painel Admin
app.post("/api/admin/usuarios/plano", async (req, res) => {
  const { senha, usuario_id, plano } = req.body;
  if (senha !== SENHA_ADMIN)
    return res.status(401).json({ erro: "Senha de administrador incorreta." });
  try {
    await pool.query("UPDATE usuarios SET plano = $1 WHERE id = $2", [
      plano,
      usuario_id,
    ]);
    res.json({ sucesso: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Ateliê by Graci rodando em http://localhost:${PORT}`);
});
