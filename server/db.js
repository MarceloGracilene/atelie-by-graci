import pg from "pg";
import dotenv from "dotenv";

dotenv.config();
const { Pool } = pg;

export const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    })
  : new Pool({
      user: process.env.PG_USER || "postgres",
      host: process.env.PG_HOST || "localhost",
      database: process.env.PG_DATABASE || "atelie_graci",
      password: process.env.PG_PASSWORD || "",
      port: Number(process.env.PG_PORT) || 5432,
    });

// Cria as tabelas automaticamente se ainda não existirem
async function inicializarBanco() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS categorias (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(100) NOT NULL,
        icone VARCHAR(20) DEFAULT '✂️'
      );

      CREATE TABLE IF NOT EXISTS moldes (
        id SERIAL PRIMARY KEY,
        categoria_id INT REFERENCES categorias(id),
        codigo VARCHAR(50) UNIQUE NOT NULL,
        nome VARCHAR(150) NOT NULL,
        arquivo_motor VARCHAR(100) NOT NULL,
        ativo BOOLEAN DEFAULT TRUE
      );

      CREATE TABLE IF NOT EXISTS clientes (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(150) NOT NULL,
        telefone VARCHAR(30),
        medidas JSONB NOT NULL DEFAULT '{}',
        atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ Conectado ao PostgreSQL 18.7 e tabelas verificadas!");
    // Garante que a coluna de campos exista na tabela moldes
    await pool.query(
      `ALTER TABLE moldes ADD COLUMN IF NOT EXISTS campos JSONB DEFAULT '[]';`,
    );

    // Insere os 13 moldes iniciais caso ainda não estejam no banco
    const moldesIniciais = [
      [
        "SAIA-01",
        "01. Saia Base (Reta / Evasê)",
        "saia",
        '["cintura", "quadril", "altQuadril", "compSaia", "evase"]',
      ],
      [
        "SAIA-02",
        "02. Saia Meio Godê (1/2 Godê)",
        "saia_gode",
        '["cintura", "compSaia"]',
      ],
      [
        "SAIA-03",
        "03. Saia Lápis Ajustada",
        "saia_lapis",
        '["cintura", "quadril", "altQuadril", "compSaia"]',
      ],
      [
        "BLUSA-01",
        "04. Corpo / Blusa Base",
        "corpete",
        '["busto", "cintura", "ombro", "compBlusa"]',
      ],
      [
        "VEST-01",
        "05. Vestido Tubinho Base",
        "vestido_tubinho",
        '["busto", "cintura", "quadril", "altQuadril", "ombro", "compVestido"]',
      ],
      [
        "VEST-02",
        "06. Vestido Evasê / A-Line",
        "vestido_evase",
        '["busto", "cintura", "quadril", "ombro", "compVestido", "evase"]',
      ],
      [
        "CALCA-01",
        "07. Calça Base / Alfaiataria",
        "calca",
        '["cintura", "quadril", "altQuadril", "altGancho", "compCalca", "bocaCalca"]',
      ],
      [
        "SHORT-01",
        "08. Short / Bermuda Base",
        "short",
        '["cintura", "quadril", "altQuadril", "altGancho", "compShort"]',
      ],
      [
        "MANGA-01",
        "09. Manga Longa Base",
        "manga",
        '["busto", "compManga", "punho"]',
      ],
      [
        "MANGA-02",
        "10. Manga Curta Básica",
        "manga_curta",
        '["busto", "compMangaCurta", "bocaManga"]',
      ],
      [
        "MANGA-03",
        "11. Manga Bufante / Princesa",
        "manga_bufante",
        '["busto", "compMangaCurta", "punho"]',
      ],
      [
        "GOLA-01",
        "12. Gola Esporte / Colarinho",
        "gola_esporte",
        '["pescoco", "larguraGola"]',
      ],
      [
        "INF-01",
        "13. Blusa Infantil Base",
        "blusa_infantil",
        '["toraxInfantil", "cinturaInfantil", "ombroInfantil", "compInfantil"]',
      ],
    ];

    for (const [codigo, nome, motor, campos] of moldesIniciais) {
      await pool.query(
        `INSERT INTO moldes (codigo, nome, arquivo_motor, campos)
         VALUES ($1, $2, $3, $4::jsonb)
         ON CONFLICT (codigo) DO UPDATE SET nome = EXCLUDED.nome, campos = EXCLUDED.campos`,
        [codigo, nome, motor, campos],
      );
    }
  } catch (err) {
    console.error("❌ Erro no PostgreSQL:", err.message);
  }
}

inicializarBanco();
