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
            CREATE TABLE IF NOT EXISTS usuarios (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(150) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        senha VARCHAR(150) NOT NULL,
        plano VARCHAR(20) DEFAULT 'gratis', -- 'gratis' ou 'pro'
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
            
      ALTER TABLE usuarios ALTER COLUMN email DROP NOT NULL;
      ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS telefone VARCHAR(30) UNIQUE;
      ALTER TABLE clientes ADD COLUMN IF NOT EXISTS usuario_id INT REFERENCES usuarios(id);

    `);
    console.log("✅ Conectado ao PostgreSQL 18.7 e tabelas verificadas!");
    // Garante que a coluna de campos exista na tabela moldes
    await pool.query(
      `ALTER TABLE moldes ADD COLUMN IF NOT EXISTS parametros JSONB DEFAULT '{}';`,
    );
    await pool.query(
      `ALTER TABLE moldes ADD COLUMN IF NOT EXISTS receita_json JSONB DEFAULT NULL;`,
    );
    await pool.query(
      `ALTER TABLE moldes ADD COLUMN IF NOT EXISTS parametros_padrao JSONB DEFAULT '{}';`,
    );

    // 1. Cria as 7 categorias oficiais
    const categoriasIniciais = [
      ["Saias", "👗"],
      ["Blusas e Corpos", "👚"],
      ["Vestidos", "💃"],
      ["Calças e Shorts", "👖"],
      ["Mangas", "🦾"],
      ["Golas e Acabamentos", "👔"],
      ["Moda Infantil", "🧸"],
    ];

    for (const [nome, icone] of categoriasIniciais) {
      await pool.query(
        `INSERT INTO categorias (nome, icone)
         SELECT $1::varchar, $2::varchar
         WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nome = $1::varchar)`,
        [nome, icone],
      );
    }

    // 2. Vincula os 13 moldes às suas respectivas categorias
    const moldesIniciais = [
      [
        "SAIA-01",
        "Saias",
        "Saia Base (Reta / Evasê)",
        "saia",
        '["cintura", "quadril", "altQuadril", "compSaia", "evase"]',
      ],
      [
        "SAIA-02",
        "Saias",
        "Saia Meio Godê (1/2 Godê)",
        "saia_gode",
        '["cintura", "compSaia"]',
      ],
      [
        "SAIA-03",
        "Saias",
        "Saia Lápis Ajustada",
        "saia_lapis",
        '["cintura", "quadril", "altQuadril", "compSaia"]',
      ],
      [
        "BLUSA-01",
        "Blusas e Corpos",
        "Corpo / Blusa Base",
        "corpete",
        '["busto", "cintura", "ombro", "compBlusa"]',
      ],
      [
        "VEST-01",
        "Vestidos",
        "Vestido Tubinho Base",
        "vestido_tubinho",
        '["busto", "cintura", "quadril", "altQuadril", "ombro", "compVestido"]',
      ],
      [
        "VEST-02",
        "Vestidos",
        "Vestido Evasê / A-Line",
        "vestido_evase",
        '["busto", "cintura", "quadril", "ombro", "compVestido", "evase"]',
      ],
      [
        "CALCA-01",
        "Calças e Shorts",
        "Calça Base / Alfaiataria",
        "calca",
        '["cintura", "quadril", "altQuadril", "altGancho", "compCalca", "bocaCalca"]',
      ],
      [
        "SHORT-01",
        "Calças e Shorts",
        "Short / Bermuda Base",
        "short",
        '["cintura", "quadril", "altQuadril", "altGancho", "compShort"]',
      ],
      [
        "MANGA-01",
        "Mangas",
        "Manga Longa Base",
        "manga",
        '["busto", "compManga", "punho"]',
      ],
      [
        "MANGA-02",
        "Mangas",
        "Manga Curta Básica",
        "manga_curta",
        '["busto", "compMangaCurta", "bocaManga"]',
      ],
      [
        "MANGA-03",
        "Mangas",
        "Manga Bufante / Princesa",
        "manga_bufante",
        '["busto", "compMangaCurta", "punho"]',
      ],
      [
        "GOLA-01",
        "Golas e Acabamentos",
        "Gola Esporte / Colarinho",
        "gola_esporte",
        '["pescoco", "larguraGola"]',
      ],
      [
        "INF-01",
        "Moda Infantil",
        "Blusa Infantil Base",
        "blusa_infantil",
        '["toraxInfantil", "cinturaInfantil", "ombroInfantil", "compInfantil"]',
      ],
    ];

    for (const [codigo, catNome, nome, motor, campos] of moldesIniciais) {
      await pool.query(
        `INSERT INTO moldes (categoria_id, codigo, nome, arquivo_motor, campos)
         VALUES ((SELECT id FROM categorias WHERE nome = $2 LIMIT 1), $1, $3, $4, $5::jsonb)
         ON CONFLICT (codigo) DO UPDATE SET 
           categoria_id = EXCLUDED.categoria_id,
           nome = EXCLUDED.nome, 
           campos = EXCLUDED.campos`,
        [codigo, catNome, nome, motor, campos],
      );
    }
  } catch (err) {
    console.error("❌ Erro no PostgreSQL:", err.message);
  }
}

inicializarBanco();
