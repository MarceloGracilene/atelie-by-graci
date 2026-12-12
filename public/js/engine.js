/**
 * Motor Paramétrico de Modelagem Plana — Ateliê by Graci (13 Bases)
 * Escala: 1 unidade = 1 milímetro (1cm = 10mm)
 */

export const CATALOGO_MOLDES = [
  {
    id: "saia",
    nome: "01. Saia Base (Reta / Evasê)",
    campos: ["cintura", "quadril", "altQuadril", "compSaia", "evase"],
  },
  {
    id: "saia_gode",
    nome: "02. Saia Meio Godê (1/2 Godê)",
    campos: ["cintura", "compSaia"],
  },
  {
    id: "saia_lapis",
    nome: "03. Saia Lápis Ajustada",
    campos: ["cintura", "quadril", "altQuadril", "compSaia"],
  },
  {
    id: "corpete",
    nome: "04. Corpo / Blusa Base",
    campos: ["busto", "cintura", "ombro", "compBlusa"],
  },
  {
    id: "vestido_tubinho",
    nome: "05. Vestido Tubinho Base",
    campos: [
      "busto",
      "cintura",
      "quadril",
      "altQuadril",
      "ombro",
      "compVestido",
    ],
  },
  {
    id: "vestido_evase",
    nome: "06. Vestido Evasê / A-Line",
    campos: ["busto", "cintura", "quadril", "ombro", "compVestido", "evase"],
  },
  {
    id: "calca",
    nome: "07. Calça Base / Alfaiataria",
    campos: [
      "cintura",
      "quadril",
      "altQuadril",
      "altGancho",
      "compCalca",
      "bocaCalca",
    ],
  },
  {
    id: "short",
    nome: "08. Short / Bermuda Base",
    campos: ["cintura", "quadril", "altQuadril", "altGancho", "compShort"],
  },
  {
    id: "manga",
    nome: "09. Manga Longa Base",
    campos: ["busto", "compManga", "punho"],
  },
  {
    id: "manga_curta",
    nome: "10. Manga Curta Básica",
    campos: ["busto", "compMangaCurta", "bocaManga"],
  },
  {
    id: "manga_bufante",
    nome: "11. Manga Bufante / Princesa",
    campos: ["busto", "compMangaCurta", "punho"],
  },
  {
    id: "gola_esporte",
    nome: "12. Gola Esporte / Colarinho",
    campos: ["pescoco", "larguraGola"],
  },
  {
    id: "blusa_infantil",
    nome: "13. Blusa Infantil Base",
    campos: [
      "toraxInfantil",
      "cinturaInfantil",
      "ombroInfantil",
      "compInfantil",
    ],
  },
];

export const LABELS_CAMPOS = {
  cintura: { label: "Cintura (cm)", padrao: 72 },
  quadril: { label: "Quadril (cm)", padrao: 98 },
  altQuadril: { label: "Altura Quadril (cm)", padrao: 20 },
  compSaia: { label: "Comp. Saia (cm)", padrao: 60 },
  evase: { label: "Abertura Evasê (cm)", padrao: 6 },
  busto: { label: "Busto (cm)", padrao: 92 },
  ombro: { label: "Ombro (cm)", padrao: 12 },
  compBlusa: { label: "Comp. Blusa (cm)", padrao: 58 },
  compVestido: { label: "Comp. Vestido (cm)", padrao: 98 },
  altGancho: { label: "Altura Gancho (cm)", padrao: 26 },
  compCalca: { label: "Comp. Calça (cm)", padrao: 102 },
  bocaCalca: { label: "Largura Boca (cm)", padrao: 40 },
  compShort: { label: "Comp. Short (cm)", padrao: 38 },
  compManga: { label: "Comp. Manga (cm)", padrao: 58 },
  punho: { label: "Punho (cm)", padrao: 22 },
  compMangaCurta: { label: "Comp. Manga Curta (cm)", padrao: 22 },
  bocaManga: { label: "Boca da Manga (cm)", padrao: 32 },
  pescoco: { label: "Contorno Pescoço (cm)", padrao: 38 },
  larguraGola: { label: "Largura da Gola (cm)", padrao: 7 },
  toraxInfantil: { label: "Tórax Infantil (cm)", padrao: 64 },
  cinturaInfantil: { label: "Cintura Infantil (cm)", padrao: 58 },
  ombroInfantil: { label: "Ombro Infantil (cm)", padrao: 9 },
  compInfantil: { label: "Comp. Blusa Inf. (cm)", padrao: 42 },
};

export function gerarMoldePorTipo(tipo, m) {
  switch (tipo) {
    case "saia":
      return calcularSaiaBase(m, 0);
    case "saia_lapis":
      return calcularSaiaBase(m, -25); // Afina 2.5cm na barra
    case "saia_gode":
      return calcularSaiaGode(m);
    case "corpete":
      return calcularCorpoBase(m);
    case "vestido_tubinho":
      return calcularVestidoBase(m, 0);
    case "vestido_evase":
      return calcularVestidoBase(m, (m.evase || 8) * 10);
    case "calca":
      return calcularCalcaBase(m, false);
    case "short":
      return calcularCalcaBase(m, true);
    case "manga":
      return calcularMangaBase(m, "longa");
    case "manga_curta":
      return calcularMangaBase(m, "curta");
    case "manga_bufante":
      return calcularMangaBase(m, "bufante");
    case "gola_esporte":
      return calcularGolaEsporte(m);
    case "blusa_infantil":
      return calcularBlusaInfantil(m);
    default:
      return calcularSaiaBase(m, 0);
  }
}

// --- 1 & 3. SAIA BASE / LÁPIS ---
function calcularSaiaBase(m, ajusteBarra) {
  const cintura = m.cintura * 10;
  const quadril = m.quadril * 10;
  const altQuadril = m.altQuadril * 10;
  const comprimento = m.compSaia * 10;
  const evase = ajusteBarra !== 0 ? ajusteBarra : (m.evase || 0) * 10;
  const margem = m.incluirMargem ? 15 : 0;
  const largQuad = quadril / 4 + 5;

  const costas = criarPecaSaia({
    nome: "SAIA COSTAS (2x)",
    x: 20,
    y: 20,
    largQuad,
    largCint: cintura / 4 + 30,
    altQuadril,
    comprimento,
    queda: 15,
    penceL: 30,
    penceC: 120,
    evase,
    margem,
    invertido: false,
  });
  const frente = criarPecaSaia({
    nome: "SAIA FRENTE (Dobra)",
    x: largQuad + Math.max(0, evase) + 90,
    y: 20,
    largQuad,
    largCint: cintura / 4 + 20,
    altQuadril,
    comprimento,
    queda: 10,
    penceL: 20,
    penceC: 100,
    evase,
    margem,
    invertido: true,
  });

  return {
    pecas: [costas, frente],
    resumo: `1/4 Quadril: ${(largQuad / 10).toFixed(1)}cm | Ajuste Barra: ${(evase / 10).toFixed(1)}cm`,
  };
}

function criarPecaSaia(c) {
  const {
    nome,
    x,
    y,
    largQuad,
    largCint,
    altQuadril,
    comprimento,
    queda,
    penceL,
    penceC,
    evase,
    margem,
    invertido,
  } = c;
  const pontos = !invertido
    ? {
        centroTopo: { x, y: y + queda },
        lateralTopo: { x: x + largCint, y },
        lateralQuad: { x: x + largQuad, y: y + altQuadril },
        lateralBarra: {
          x: Math.max(x + 40, x + largQuad + evase),
          y: y + comprimento,
        },
        centroBarra: { x, y: y + comprimento },
      }
    : {
        centroTopo: { x: x + largQuad, y: y + queda },
        lateralTopo: { x: x + largQuad - largCint, y },
        lateralQuad: { x, y: y + altQuadril },
        lateralBarra: {
          x: Math.min(x + largQuad - 40, x - evase),
          y: y + comprimento,
        },
        centroBarra: { x: x + largQuad, y: y + comprimento },
      };

  const peca = {
    nome,
    pontos,
    margem,
    pathContorno: "",
    pathPence: "",
    linhaAuxiliar: {},
    linhaFio: {},
    labelPos: {},
    recalcularPath() {
      const p = this.pontos;
      const meioCintX = (p.centroTopo.x + p.lateralTopo.x) / 2;
      const meioCintY = (p.centroTopo.y + p.lateralTopo.y) / 2;
      const ctrlQuadY =
        p.lateralTopo.y + (p.lateralQuad.y - p.lateralTopo.y) * 0.45;
      this.pathContorno = `M ${p.centroTopo.x} ${p.centroTopo.y} Q ${meioCintX} ${p.centroTopo.y}, ${p.lateralTopo.x} ${p.lateralTopo.y} Q ${p.lateralQuad.x} ${ctrlQuadY}, ${p.lateralQuad.x} ${p.lateralQuad.y} L ${p.lateralBarra.x} ${p.lateralBarra.y} L ${p.centroBarra.x} ${p.centroBarra.y} Z`;
      this.pathPence = `M ${meioCintX - penceL / 2} ${meioCintY} L ${meioCintX} ${meioCintY + penceC} L ${meioCintX + penceL / 2} ${meioCintY}`;
      this.linhaAuxiliar = {
        x1: p.centroTopo.x,
        y1: p.lateralQuad.y,
        x2: p.lateralQuad.x,
        y2: p.lateralQuad.y,
      };
      const fioX = (p.centroTopo.x + p.lateralQuad.x) / 2;
      this.linhaFio = {
        x: fioX,
        y1: p.centroTopo.y + 80,
        y2: p.centroBarra.y - 60,
      };
      this.labelPos = { x: fioX, y: (p.centroTopo.y + p.centroBarra.y) / 2 };
    },
  };
  peca.recalcularPath();
  return peca;
}

// --- 2. SAIA MEIO GODÊ ---
function calcularSaiaGode(m) {
  const cintura = m.cintura * 10;
  const comp = m.compSaia * 10;
  const margem = m.incluirMargem ? 15 : 0;
  const raioCintura = Math.round(cintura / Math.PI); // Fórmula 1/2 godê: C / Pi
  const raioTotal = raioCintura + comp;
  const x = 30,
    y = 30;

  const pontos = {
    cinturaTopo: { x, y: y + raioCintura },
    cinturaDir: { x: x + raioCintura, y },
    barraDir: { x: x + raioTotal, y },
    barraTopo: { x, y: y + raioTotal },
  };

  const peca = {
    nome: "SAIA 1/2 GODÊ (Dobra 2x)",
    pontos,
    margem,
    pathContorno: "",
    pathPence: "",
    linhaAuxiliar: {},
    linhaFio: {},
    labelPos: {},
    recalcularPath() {
      const p = this.pontos;
      const rC = Math.hypot(p.cinturaDir.x - x, p.cinturaTopo.y - y);
      const rB = Math.hypot(p.barraDir.x - x, p.barraTopo.y - y);
      this.pathContorno = `
        M ${p.cinturaTopo.x} ${p.cinturaTopo.y}
        A ${rC} ${rC} 0 0 0 ${p.cinturaDir.x} ${p.cinturaDir.y}
        L ${p.barraDir.x} ${p.barraDir.y}
        A ${rB} ${rB} 0 0 1 ${p.barraTopo.x} ${p.barraTopo.y}
        Z
      `;
      this.linhaAuxiliar = {
        x1: x,
        y1: y,
        x2: p.barraDir.x * 0.7,
        y2: p.barraTopo.y * 0.7,
      };
      this.linhaFio = {
        x: x + rB * 0.45,
        y1: y + rB * 0.25,
        y2: y + rB * 0.65,
      };
      this.labelPos = { x: x + rB * 0.45, y: y + rB * 0.45 };
    },
  };
  peca.recalcularPath();
  return {
    pecas: [peca],
    resumo: `Raio da Cintura (1/2 Godê): ${(raioCintura / 10).toFixed(1)}cm | Raio Total: ${(raioTotal / 10).toFixed(1)}cm`,
  };
}

// --- 4. CORPO / BLUSA BASE ---
function calcularCorpoBase(m) {
  const busto = m.busto * 10,
    cintura = m.cintura * 10,
    ombro = m.ombro * 10,
    compBlusa = m.compBlusa * 10;
  const margem = m.incluirMargem ? 15 : 0;
  const largBusto = busto / 4 + 15,
    largCint = cintura / 4 + 25,
    altCava = busto / 6 + 70,
    largDecote = busto / 12 + 10;

  const costas = criarPecaCorpo({
    nome: "BLUSA COSTAS (Dobra)",
    x: 20,
    y: 20,
    largBusto,
    largCint,
    ombro,
    compBlusa,
    altCava,
    largDecote,
    profDecote: 25,
    quedaOmbro: 30,
    margem,
    isFrente: false,
  });
  const frente = criarPecaCorpo({
    nome: "BLUSA FRENTE (Dobra)",
    x: largBusto + 90,
    y: 20,
    largBusto,
    largCint,
    ombro,
    compBlusa,
    altCava,
    largDecote,
    profDecote: largDecote + 10,
    quedaOmbro: 35,
    margem,
    isFrente: true,
  });

  return {
    pecas: [costas, frente],
    resumo: `1/4 Busto: ${(largBusto / 10).toFixed(1)}cm | Altura Cava: ${(altCava / 10).toFixed(1)}cm`,
  };
}

function criarPecaCorpo(c) {
  const {
    nome,
    x,
    y,
    largBusto,
    largCint,
    ombro,
    compBlusa,
    altCava,
    largDecote,
    profDecote,
    quedaOmbro,
    margem,
    isFrente,
  } = c;
  const cx = isFrente ? x + largBusto : x;
  const dir = isFrente ? -1 : 1;
  const pontos = {
    decoteCentro: { x: cx, y: y + profDecote },
    decoteOmbro: { x: cx + dir * largDecote, y },
    pontaOmbro: { x: cx + dir * (largDecote + ombro), y: y + quedaOmbro },
    cavaLateral: { x: cx + dir * largBusto, y: y + altCava },
    barraLateral: { x: cx + dir * largCint, y: y + compBlusa },
    barraCentro: { x: cx, y: y + compBlusa },
  };

  const peca = {
    nome,
    pontos,
    margem,
    pathContorno: "",
    pathPence: "",
    linhaAuxiliar: {},
    linhaFio: {},
    labelPos: {},
    recalcularPath() {
      const p = this.pontos;
      this.pathContorno = `M ${p.decoteCentro.x} ${p.decoteCentro.y} Q ${p.decoteOmbro.x} ${p.decoteCentro.y}, ${p.decoteOmbro.x} ${p.decoteOmbro.y} L ${p.pontaOmbro.x} ${p.pontaOmbro.y} Q ${p.pontaOmbro.x - dir * 15} ${p.cavaLateral.y}, ${p.cavaLateral.x} ${p.cavaLateral.y} L ${p.barraLateral.x} ${p.barraLateral.y} L ${p.barraCentro.x} ${p.barraCentro.y} Z`;
      const meioX = (p.barraCentro.x + p.barraLateral.x) / 2;
      this.pathPence = `M ${meioX - 10} ${p.barraCentro.y - 30} L ${meioX} ${p.cavaLateral.y + 35} L ${meioX + 10} ${p.barraCentro.y - 30} L ${meioX} ${p.barraCentro.y - 10} Z`;
      this.linhaAuxiliar = {
        x1: p.decoteCentro.x,
        y1: p.cavaLateral.y,
        x2: p.cavaLateral.x,
        y2: p.cavaLateral.y,
      };
      const fioX = (p.decoteCentro.x + p.cavaLateral.x) / 2;
      this.linhaFio = {
        x: fioX,
        y1: p.cavaLateral.y + 20,
        y2: p.barraCentro.y - 40,
      };
      this.labelPos = { x: fioX, y: (p.cavaLateral.y + p.barraCentro.y) / 2 };
    },
  };
  peca.recalcularPath();
  return peca;
}

// --- 5 & 6. VESTIDO TUBINHO / EVASÊ ---
function calcularVestidoBase(m, evase) {
  const busto = m.busto * 10,
    cintura = m.cintura * 10,
    quadril = m.quadril * 10,
    ombro = m.ombro * 10,
    comp = m.compVestido * 10;
  const altQuad = (m.altQuadril || 20) * 10;
  const margem = m.incluirMargem ? 15 : 0;
  const largBusto = busto / 4 + 15,
    largCint = cintura / 4 + 25,
    largQuad = quadril / 4 + 10;
  const altCava = busto / 6 + 70,
    altCintura = busto / 4 + 180,
    largDecote = busto / 12 + 10;

  const criarVestido = (nome, profDecote, isFrente, xOff) => {
    const cx = isFrente ? xOff + largQuad : xOff;
    const dir = isFrente ? -1 : 1;
    const pontos = {
      decoteCentro: { x: cx, y: 20 + profDecote },
      decoteOmbro: { x: cx + dir * largDecote, y: 20 },
      pontaOmbro: { x: cx + dir * (largDecote + ombro), y: 50 },
      cavaLateral: { x: cx + dir * largBusto, y: 20 + altCava },
      cinturaLateral: { x: cx + dir * largCint, y: 20 + altCintura },
      quadrilLateral: { x: cx + dir * largQuad, y: 20 + altCintura + altQuad },
      barraLateral: { x: cx + dir * (largQuad + evase), y: 20 + comp },
      barraCentro: { x: cx, y: 20 + comp },
    };
    const peca = {
      nome,
      pontos,
      margem,
      pathContorno: "",
      pathPence: "",
      linhaAuxiliar: {},
      linhaFio: {},
      labelPos: {},
      recalcularPath() {
        const p = this.pontos;
        this.pathContorno = `M ${p.decoteCentro.x} ${p.decoteCentro.y} Q ${p.decoteOmbro.x} ${p.decoteCentro.y}, ${p.decoteOmbro.x} ${p.decoteOmbro.y} L ${p.pontaOmbro.x} ${p.pontaOmbro.y} Q ${p.pontaOmbro.x - dir * 15} ${p.cavaLateral.y}, ${p.cavaLateral.x} ${p.cavaLateral.y} L ${p.cinturaLateral.x} ${p.cinturaLateral.y} Q ${p.quadrilLateral.x} ${p.cinturaLateral.y + altQuad * 0.4}, ${p.quadrilLateral.x} ${p.quadrilLateral.y} L ${p.barraLateral.x} ${p.barraLateral.y} L ${p.barraCentro.x} ${p.barraCentro.y} Z`;
        const meioX = (p.barraCentro.x + p.cinturaLateral.x) / 2;
        this.pathPence = `M ${meioX - 12} ${p.cinturaLateral.y} L ${meioX} ${p.cinturaLateral.y - 110} L ${meioX + 12} ${p.cinturaLateral.y} L ${meioX} ${p.cinturaLateral.y + 120} Z`;
        this.linhaAuxiliar = {
          x1: p.decoteCentro.x,
          y1: p.cinturaLateral.y,
          x2: p.cinturaLateral.x,
          y2: p.cinturaLateral.y,
        };
        const fioX = (p.decoteCentro.x + p.quadrilLateral.x) / 2;
        this.linhaFio = {
          x: fioX,
          y1: p.cavaLateral.y + 40,
          y2: p.barraCentro.y - 60,
        };
        this.labelPos = { x: fioX, y: p.quadrilLateral.y + 80 };
      },
    };
    peca.recalcularPath();
    return peca;
  };

  const costas = criarVestido("VESTIDO COSTAS (2x)", 25, false, 20);
  const frente = criarVestido(
    "VESTIDO FRENTE (Dobra)",
    largDecote + 15,
    true,
    largQuad + evase + 90,
  );
  return {
    pecas: [costas, frente],
    resumo: `Busto: ${busto / 10}cm | Cintura: ${cintura / 10}cm | Quadril: ${quadril / 10}cm`,
  };
}

// --- 7 & 8. CALÇA BASE / SHORT ---
function calcularCalcaBase(m, isShort) {
  const cintura = m.cintura * 10,
    quadril = m.quadril * 10,
    altQuad = m.altQuadril * 10,
    altGancho = m.altGancho * 10;
  const comp = (isShort ? m.compShort : m.compCalca) * 10;
  const boca = isShort ? quadril / 4 + 15 : (m.bocaCalca * 10) / 2;
  const margem = m.incluirMargem ? 15 : 0;

  const largFrente = quadril / 4;
  const saiGanchoF = quadril / 20;
  const largCostas = quadril / 4 + 15;
  const saiGanchoC = quadril / 10;

  const frente = criarPernaCalca({
    nome: isShort ? "SHORT FRENTE (2x)" : "CALÇA FRENTE (2x)",
    x: 30,
    y: 20,
    largQuad: largFrente,
    largCint: cintura / 4 + 15,
    altQuad,
    altGancho,
    saiGancho: saiGanchoF,
    comp,
    boca,
    elevacaoCint: 0,
    margem,
  });
  const costas = criarPernaCalca({
    nome: isShort ? "SHORT COSTAS (2x)" : "CALÇA COSTAS (2x)",
    x: largFrente + saiGanchoF + 120,
    y: 20,
    largQuad: largCostas,
    largCint: cintura / 4 + 30,
    altQuad,
    altGancho,
    saiGancho: saiGanchoC,
    comp,
    boca: boca + 20,
    elevacaoCint: 25,
    margem,
  });

  return {
    pecas: [frente, costas],
    resumo: `Altura Gancho: ${altGancho / 10}cm | Saída Gancho F/C: ${(saiGanchoF / 10).toFixed(1)}cm / ${(saiGanchoC / 10).toFixed(1)}cm`,
  };
}

function criarPernaCalca(c) {
  const {
    nome,
    x,
    y,
    largQuad,
    largCint,
    altQuad,
    altGancho,
    saiGancho,
    comp,
    boca,
    elevacaoCint,
    margem,
  } = c;
  const centroPerna = x + largQuad / 2;
  const pontos = {
    cinturaLat: { x: x, y: y + 25 },
    cinturaGancho: { x: x + largCint, y: y + 25 - elevacaoCint },
    curvaGancho: { x: x + largQuad, y: y + 25 + altQuad },
    pontaGancho: { x: x + largQuad + saiGancho, y: y + 25 + altGancho },
    barraInterna: { x: centroPerna + boca / 2, y: y + 25 + comp },
    barraExterna: { x: centroPerna - boca / 2, y: y + 25 + comp },
    quadrilLat: { x: x, y: y + 25 + altQuad },
  };

  const peca = {
    nome,
    pontos,
    margem,
    pathContorno: "",
    pathPence: "",
    linhaAuxiliar: {},
    linhaFio: {},
    labelPos: {},
    recalcularPath() {
      const p = this.pontos;
      this.pathContorno = `M ${p.cinturaLat.x} ${p.cinturaLat.y} L ${p.cinturaGancho.x} ${p.cinturaGancho.y} L ${p.curvaGancho.x} ${p.curvaGancho.y} Q ${p.curvaGancho.x} ${p.pontaGancho.y}, ${p.pontaGancho.x} ${p.pontaGancho.y} L ${p.barraInterna.x} ${p.barraInterna.y} L ${p.barraExterna.x} ${p.barraExterna.y} L ${p.quadrilLat.x} ${p.quadrilLat.y} Z`;
      this.linhaAuxiliar = {
        x1: p.quadrilLat.x,
        y1: p.pontaGancho.y,
        x2: p.pontaGancho.x,
        y2: p.pontaGancho.y,
      };
      const fioX = (p.barraInterna.x + p.barraExterna.x) / 2;
      this.linhaFio = {
        x: fioX,
        y1: p.cinturaLat.y + 40,
        y2: p.barraExterna.y - 30,
      };
      this.labelPos = { x: fioX, y: (p.pontaGancho.y + p.barraExterna.y) / 2 };
    },
  };
  peca.recalcularPath();
  return peca;
}

// --- 9, 10 & 11. MANGAS (LONGA, CURTA, BUFANTE) ---
function calcularMangaBase(m, estilo) {
  const busto = m.busto * 10;
  const comp = (estilo === "longa" ? m.compManga : m.compMangaCurta) * 10;
  const boca = (estilo === "curta" ? m.bocaManga : m.punho) * 10;
  const margem = m.incluirMargem ? 15 : 0;

  const extraBufante = estilo === "bufante" ? 70 : 0;
  const largManga = busto / 3 + 40 + extraBufante;
  const altCabeca = busto / 10 + 45 + (estilo === "bufante" ? 35 : 0);
  const x = 40,
    y = 30;
  const meioX = x + largManga / 2;
  const difPunho = Math.max(0, (largManga - boca) / 2);

  const pontos = {
    topoCabeca: { x: meioX, y },
    cavaEsq: { x, y: y + altCabeca },
    punhoEsq: { x: x + difPunho, y: y + comp },
    punhoDir: { x: x + largManga - difPunho, y: y + comp },
    cavaDir: { x: x + largManga, y: y + altCabeca },
  };

  const nomes = {
    longa: "MANGA LONGA (2x)",
    curta: "MANGA CURTA (2x)",
    bufante: "MANGA BUFANTE (2x)",
  };
  const peca = {
    nome: nomes[estilo],
    pontos,
    margem,
    pathContorno: "",
    pathPence: "",
    linhaAuxiliar: {},
    linhaFio: {},
    labelPos: {},
    recalcularPath() {
      const p = this.pontos;
      this.pathContorno = `M ${p.cavaEsq.x} ${p.cavaEsq.y} C ${p.cavaEsq.x + 30} ${p.topoCabeca.y}, ${p.topoCabeca.x - 40} ${p.topoCabeca.y}, ${p.topoCabeca.x} ${p.topoCabeca.y} C ${p.topoCabeca.x + 40} ${p.topoCabeca.y}, ${p.cavaDir.x - 30} ${p.topoCabeca.y}, ${p.cavaDir.x} ${p.cavaDir.y} L ${p.punhoDir.x} ${p.punhoDir.y} L ${p.punhoEsq.x} ${p.punhoEsq.y} Z`;
      this.linhaAuxiliar = {
        x1: p.cavaEsq.x,
        y1: p.cavaEsq.y,
        x2: p.cavaDir.x,
        y2: p.cavaDir.y,
      };
      this.linhaFio = {
        x: p.topoCabeca.x,
        y1: p.topoCabeca.y + 25,
        y2: p.punhoEsq.y - 20,
      };
      this.labelPos = {
        x: p.topoCabeca.x,
        y: (p.cavaEsq.y + p.punhoEsq.y) / 2,
      };
    },
  };
  peca.recalcularPath();
  return {
    pecas: [peca],
    resumo: `Largura Braço: ${(largManga / 10).toFixed(1)}cm | Cabeça Manga: ${(altCabeca / 10).toFixed(1)}cm`,
  };
}

// --- 12. GOLA ESPORTE / COLARINHO ---
function calcularGolaEsporte(m) {
  const metadePescoco = (m.pescoco * 10) / 2;
  const larg = m.larguraGola * 10;
  const margem = m.incluirMargem ? 10 : 0;
  const x = 40,
    y = 40;

  const pontos = {
    dobraTopo: { x, y },
    pontaExt: { x: x + metadePescoco + 25, y: y - 15 },
    pontaBase: { x: x + metadePescoco, y: y + larg },
    dobraBase: { x, y: y + larg },
  };

  const peca = {
    nome: "GOLA ESPORTE (Dobra 2x)",
    pontos,
    margem,
    pathContorno: "",
    pathPence: "",
    linhaAuxiliar: {},
    linhaFio: {},
    labelPos: {},
    recalcularPath() {
      const p = this.pontos;
      this.pathContorno = `M ${p.dobraTopo.x} ${p.dobraTopo.y} L ${p.pontaExt.x} ${p.pontaExt.y} L ${p.pontaBase.x} ${p.pontaBase.y} Q ${(p.dobraBase.x + p.pontaBase.x) / 2} ${p.dobraBase.y + 8}, ${p.dobraBase.x} ${p.dobraBase.y} Z`;
      this.linhaAuxiliar = {
        x1: p.dobraTopo.x,
        y1: p.dobraBase.y,
        x2: p.pontaBase.x,
        y2: p.pontaBase.y,
      };
      this.linhaFio = { x: x + 30, y1: y + 10, y2: y + larg - 10 };
      this.labelPos = { x: x + metadePescoco / 2, y: y + larg / 2 };
    },
  };
  peca.recalcularPath();
  return {
    pecas: [peca],
    resumo: `1/2 Pescoço: ${(metadePescoco / 10).toFixed(1)}cm | Largura Gola: ${(larg / 10).toFixed(1)}cm`,
  };
}

// --- 13. BLUSA INFANTIL BASE ---
function calcularBlusaInfantil(m) {
  return calcularCorpoBase({
    busto: m.toraxInfantil,
    cintura: m.cinturaInfantil,
    ombro: m.ombroInfantil,
    compBlusa: m.compInfantil,
    incluirMargem: m.incluirMargem,
  });
}
