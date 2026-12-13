/**
 * Motor Paramétrico de Modelagem Plana — Ateliê by Graci (13 Bases)
 * Escala: 1 unidade = 1 milímetro (1cm = 10mm)
 */

export const CATALOGO_MOLDES = [
  {
    id: "saia",
    categoria: "Saias",
    nome: "Saia Base (Reta / Evasê)",
    campos: ["cintura", "quadril", "altQuadril", "compSaia", "evase"],
  },
  {
    id: "saia_gode",
    categoria: "Saias",
    nome: "Saia Meio Godê (1/2 Godê)",
    campos: ["cintura", "compSaia"],
  },
  {
    id: "saia_lapis",
    categoria: "Saias",
    nome: "Saia Lápis Ajustada",
    campos: ["cintura", "quadril", "altQuadril", "compSaia"],
  },
  {
    id: "corpete",
    categoria: "Blusas e Corpos",
    nome: "Corpo / Blusa Base",
    campos: [
      "busto",
      "cintura",
      "costas",
      "altBusto",
      "entreSeios",
      "compBlusa",
    ],
  },
  {
    id: "vestido_tubinho",
    categoria: "Vestidos",
    nome: "Vestido Tubinho Base",
    campos: [
      "busto",
      "cintura",
      "quadril",
      "altQuadril",
      "costas",
      "altBusto",
      "entreSeios",
      "compVestido",
    ],
  },
  {
    id: "vestido_evase",
    categoria: "Vestidos",
    nome: "Vestido Evasê / A-Line",
    campos: [
      "busto",
      "cintura",
      "quadril",
      "costas",
      "altBusto",
      "entreSeios",
      "compVestido",
      "evase",
    ],
  },

  {
    id: "calca",
    categoria: "Calças e Shorts",
    nome: "Calça Base / Alfaiataria",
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
    categoria: "Calças e Shorts",
    nome: "Short / Bermuda Base",
    campos: ["cintura", "quadril", "altQuadril", "altGancho", "compShort"],
  },
  {
    id: "manga",
    categoria: "Mangas",
    nome: "Manga Longa Base",
    campos: ["busto", "compManga", "punho"],
  },
  {
    id: "manga_curta",
    categoria: "Mangas",
    nome: "Manga Curta Básica",
    campos: ["busto", "compMangaCurta", "bocaManga"],
  },
  {
    id: "manga_bufante",
    categoria: "Mangas",
    nome: "Manga Bufante / Princesa",
    campos: ["busto", "compMangaCurta", "punho"],
  },
  {
    id: "gola_esporte",
    categoria: "Golas e Acabamentos",
    nome: "Gola Esporte / Colarinho",
    campos: ["pescoco", "larguraGola"],
  },
  {
    id: "blusa_infantil",
    categoria: "Moda Infantil",
    nome: "Blusa Infantil Base",
    campos: [
      "toraxInfantil",
      "cinturaInfantil",
      "ombroInfantil",
      "compInfantil",
    ],
  },
];

export const LABELS_CAMPOS = {
  // 1. PESCOÇO, OMBROS E TRONCO SUPERIOR (Horizontais de cima para baixo)
  pescoco: {
    label: "1. Contorno Pescoço (cm)",
    padrao: 38,
    dica: "Contorne a base do pescoço deixando 1 dedo de folga para não apertar.",
  },
  costas: {
    label: "2. Largura Costas (cm)",
    padrao: 36,
    dica: "Meça nas costas de um ossinho do ombro até o outro ossinho (peça ajuda se precisar).",
  },
  ombro: {
    label: "3. Ombro (cm)",
    padrao: 12,
    dica: "Meça da base do pescoço até o ossinho da ponta do ombro onde começa o braço.",
  },
  busto: {
    label: "4. Busto (cm)",
    padrao: 92,
    dica: "Use um sutiã firme e passe a fita reta nas costas e sobre a parte mais alta dos seios.",
  },
  entreSeios: {
    label: "5. Entre-Seios (cm)",
    padrao: 18,
    dica: "Meça na horizontal de um mamilo até o outro (define o lugar exato da pence).",
  },

  // 2. CINTURA E QUADRIL (Horizontais)
  cintura: {
    label: "6. Cintura (cm)",
    padrao: 72,
    dica: "Passe a fita na parte mais fina da cintura (2 dedos acima do umbigo), sem murchar a barriga.",
  },
  quadril: {
    label: "7. Quadril (cm)",
    padrao: 98,
    dica: "Contorne a parte mais larga do bumbum, mantendo a fita bem reta na frente e atrás.",
  },

  // 3. ALTURAS DO CORPO (Verticais a partir do ombro/pescoço)
  altBusto: {
    label: "8. Altura do Busto (cm)",
    padrao: 26,
    dica: "Do encontro do pescoço com o ombro descendo reto até a ponta do seio.",
  },
  compBlusa: {
    label: "9. Altura Cintura / Blusa (cm)",
    padrao: 42,
    dica: "Do ombro (ao lado do pescoço), passando pelo seio, até a linha marcada da cintura (ou barra da blusa).",
  },
  compVestido: {
    label: "10. Comp. Vestido (cm)",
    padrao: 98,
    dica: "Do ombro (ao lado do pescoço), passando pelo seio, até a altura desejada da barra.",
  },

  // 4. ALTURAS E COMPRIMENTOS INFERIORES (Verticais a partir da cintura)
  altQuadril: {
    label: "11. Altura Quadril (cm)",
    padrao: 20,
    dica: "Pela lateral do corpo, da linha da cintura até a parte mais alta/larga do quadril.",
  },
  altGancho: {
    label: "12. Altura Gancho (cm)",
    padrao: 26,
    dica: "Sentada em uma cadeira reta, meça na lateral da cintura até o assento da cadeira.",
  },
  compSaia: {
    label: "13. Comp. Saia (cm)",
    padrao: 60,
    dica: "Da cintura até o comprimento desejado da barra (ex: acima ou abaixo do joelho).",
  },
  compShort: {
    label: "14. Comp. Short (cm)",
    padrao: 38,
    dica: "Pela lateral, da cintura até a altura desejada na coxa.",
  },
  compCalca: {
    label: "15. Comp. Calça (cm)",
    padrao: 102,
    dica: "Pela lateral da perna, da cintura até o ossinho do tornozelo (ou barra desejada).",
  },
  bocaCalca: {
    label: "16. Largura Boca (cm)",
    padrao: 40,
    dica: "Contorno total da barra da calça (ex: 36cm ajustada, 42cm reta, 68cm pantalona).",
  },
  evase: {
    label: "17. Abertura Evasê (cm)",
    padrao: 6,
    dica: "Quanto abrir a mais na barra de cada lado para dar roda/movimento à peça.",
  },

  // 5. BRAÇOS E MANGAS
  largBraco: {
    label: "18. Contorno Braço (cm)",
    padrao: 30,
    dica: "Contorne a parte mais cheinha do braço (bíceps) com o braço relaxado.",
  },
  compManga: {
    label: "19. Comp. Manga Longa (cm)",
    padrao: 58,
    dica: "Com o braço levemente dobrado, meça do ossinho do ombro passando pelo cotovelo até o pulso.",
  },
  compMangaCurta: {
    label: "20. Comp. Manga Curta (cm)",
    padrao: 22,
    dica: "Do ossinho do ombro descendo pelo braço até o comprimento desejado.",
  },
  punho: {
    label: "21. Punho (cm)",
    padrao: 22,
    dica: "Contorne o pulso com folga confortável para passar a mão.",
  },
  bocaManga: {
    label: "22. Boca Manga Curta (cm)",
    padrao: 32,
    dica: "Contorne o braço onde a manga curta termina, deixando 2 dedos de folga.",
  },

  // 6. GOLAS E INFANTIL
  larguraGola: {
    label: "23. Largura Gola (cm)",
    padrao: 7,
    dica: "Altura da gola dobrada nas costas (padrão fica entre 6 cm e 8 cm).",
  },
  toraxInfantil: {
    label: "Tórax Infantil (cm)",
    padrao: 64,
    dica: "Contorne o peito da criança logo abaixo das axilas, sem apertar.",
  },
  cinturaInfantil: {
    label: "Cintura Infantil (cm)",
    padrao: 58,
    dica: "Contorne a cintura natural da criança na altura do umbigo.",
  },
  ombroInfantil: {
    label: "Ombro Infantil (cm)",
    padrao: 9,
    dica: "Da base do pescoço até o ossinho do ombro da criança.",
  },
  compInfantil: {
    label: "Comp. Blusa Inf. (cm)",
    padrao: 42,
    dica: "Do ombro ao lado do pescoço até a altura do quadril da criança.",
  },
};

export function gerarMoldePorTipo(tipo, m) {
  switch (tipo) {
    case "saia":
      return calcularSaiaBase(m, 0);
    case "saia_lapis":
      return calcularSaiaBase(m, -25); // Afina 2.5cm na barra
    case "saia_balao":
      return calcularSaiaBalao(m);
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
  const cintura = (m.cintura || 72) * 10;
  const quadril = (m.quadril || 98) * 10;
  const altQuadril = (m.altQuadril || 20) * 10;
  const comprimento = (m.compSaia || 60) * 10;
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
    x: 410 + Math.max(0, evase),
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

// --- 4. CORPO / BLUSA BASE (MODELAGEM PLANA BRASILEIRA — VÍDEO MINHA MÃE COSTURA) ---
function calcularCorpoBase(m) {
  const busto = (m.busto || 90) * 10;
  const cintura = (m.cintura || 72) * 10;
  const costas = (m.costas || Math.round((m.busto || 90) * 0.4)) * 10;
  const altBusto = (m.altBusto || 26) * 10;
  const entreSeios = (m.entreSeios || 18) * 10;
  const compBlusa = (m.compBlusa || 58) * 10;
  const margem = m.incluirMargem ? 15 : 0;

  const meioCostas = costas / 2;
  const altCava = meioCostas + 50; // Metade das costas + 5cm
  const largDecote = Math.round(meioCostas / 3); // 1/3 da metade das costas
  const largBusto = busto / 4;
  const largCint = cintura / 4 + 30; // +3cm para pence de cintura
  const xPence = entreSeios / 2;

  const costasPeca = criarPecaCorpoTradicional({
    nome: "BLUSA COSTAS (Dobra)",
    x: 20,
    y: 20,
    largBusto,
    largCint,
    meioCostas,
    compBlusa,
    altCava,
    largDecote,
    profDecote: 20, // 2cm decote costas
    quedaOmbro: 40, // 4cm caída de ombro
    xPence,
    altBusto,
    margem,
    isFrente: false,
  });

  const frentePeca = criarPecaCorpoTradicional({
    nome: "BLUSA FRENTE (Dobra)",
    x: largBusto + 100,
    y: 20,
    largBusto,
    largCint,
    meioCostas,
    compBlusa: compBlusa + 30, // +3cm na frente para compensar o fechamento da pence de busto!
    altCava,
    largDecote,
    profDecote: largDecote, // Decote redondo proporcional
    quedaOmbro: 40,
    xPence,
    altBusto,
    margem,
    isFrente: true,
  });

  return {
    pecas: [costasPeca, frentePeca],
    resumo: `1/4 Busto: ${(largBusto / 10).toFixed(1)}cm | Cava (1/2 Costas+5): ${(altCava / 10).toFixed(1)}cm | Pence Busto: 3cm`,
  };
}

function criarPecaCorpoTradicional(c) {
  const {
    nome,
    x,
    y,
    largBusto,
    largCint,
    meioCostas,
    compBlusa,
    altCava,
    largDecote,
    profDecote,
    quedaOmbro,
    xPence,
    altBusto,
    margem,
    isFrente,
  } = c;
  const cx = isFrente ? x + largBusto : x;
  const dir = isFrente ? -1 : 1;
  const pontos = {
    decoteCentro: { x: cx, y: y + profDecote },
    decoteOmbro: { x: cx + dir * largDecote, y },
    pontaOmbro: { x: cx + dir * meioCostas, y: y + quedaOmbro },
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
      // Na Frente, entra 1.5cm (15mm) no meio da cava para acomodar o seio
      const entradaCava = isFrente ? 15 : 0;
      const ctrlCavaX = p.pontaOmbro.x - dir * entradaCava;
      const ctrlCavaY = (p.pontaOmbro.y + p.cavaLateral.y) * 0.58;

      this.pathContorno = `
        M ${p.decoteCentro.x} ${p.decoteCentro.y}
        Q ${p.decoteOmbro.x} ${p.decoteCentro.y}, ${p.decoteOmbro.x} ${p.decoteOmbro.y}
        L ${p.pontaOmbro.x} ${p.pontaOmbro.y}
        Q ${ctrlCavaX} ${ctrlCavaY}, ${p.cavaLateral.x} ${p.cavaLateral.y}
        L ${p.barraLateral.x} ${p.barraLateral.y}
        L ${p.barraCentro.x} ${p.barraCentro.y}
        Z
      `;

      // Pence de cintura (3cm) posicionada na metade do entre-seios
      const px = p.barraCentro.x + dir * xPence;
      const yBustoReal = y + altBusto;
      const yTopoPence = isFrente
        ? Math.max(yBustoReal + 25, p.barraCentro.y - 110)
        : p.barraCentro.y - 135;

      let pences = `M ${px - 15} ${p.barraCentro.y} L ${px} ${yTopoPence} L ${px + 15} ${p.barraCentro.y}`;

      // Na Frente, adiciona também a Pence Lateral de Busto (3cm) apontando para o mamilo
      if (isFrente) {
        const yPenceBusto = p.cavaLateral.y + 30;
        const xPontaBusto = px - dir * 25; // Para 2.5cm antes do bico do busto
        pences += ` M ${p.cavaLateral.x} ${yPenceBusto} L ${xPontaBusto} ${yBustoReal} L ${p.cavaLateral.x - dir * 2} ${yPenceBusto + 30}`;
      }

      this.pathPence = pences;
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

// --- 5 & 6. VESTIDO TUBINHO / EVASÊ (USANDO A MESMA BASE SUPERIOR TRADICIONAL) ---
function calcularVestidoBase(m, evase) {
  const busto = (m.busto || 90) * 10;
  const cintura = (m.cintura || 72) * 10;
  const quadril = (m.quadril || 98) * 10;
  const costas = (m.costas || Math.round((m.busto || 90) * 0.4)) * 10;
  const altBusto = (m.altBusto || 26) * 10;
  const entreSeios = (m.entreSeios || 18) * 10;
  const comp = (m.compVestido || 98) * 10;
  const altQuad = (m.altQuadril || 20) * 10;
  const margem = m.incluirMargem ? 15 : 0;

  const meioCostas = costas / 2;
  const largBusto = busto / 4;
  const largCint = cintura / 4 + 30;
  const largQuad = quadril / 4;
  const altCava = meioCostas + 50;
  const altCintura = altBusto + 140;
  const largDecote = Math.round(meioCostas / 3);
  const xPence = entreSeios / 2;

  const criarVestido = (nome, profDecote, isFrente, xOff) => {
    const cx = isFrente ? xOff + largQuad : xOff;
    const dir = isFrente ? -1 : 1;
    const compFinal = isFrente ? comp + 30 : comp; // Compensa pence de busto na frente
    const cintY = 20 + (isFrente ? altCintura + 30 : altCintura);

    const pontos = {
      decoteCentro: { x: cx, y: 20 + profDecote },
      decoteOmbro: { x: cx + dir * largDecote, y: 20 },
      pontaOmbro: { x: cx + dir * meioCostas, y: 60 },
      cavaLateral: { x: cx + dir * largBusto, y: 20 + altCava },
      cinturaLateral: { x: cx + dir * largCint, y: cintY },
      quadrilLateral: { x: cx + dir * largQuad, y: cintY + altQuad },
      barraLateral: { x: cx + dir * (largQuad + evase), y: 20 + compFinal },
      barraCentro: { x: cx, y: 20 + compFinal },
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
        const entradaCava = isFrente ? 15 : 0;
        const ctrlCavaX = p.pontaOmbro.x - dir * entradaCava;
        const ctrlCavaY = (p.pontaOmbro.y + p.cavaLateral.y) * 0.58;

        this.pathContorno = `
          M ${p.decoteCentro.x} ${p.decoteCentro.y}
          Q ${p.decoteOmbro.x} ${p.decoteCentro.y}, ${p.decoteOmbro.x} ${p.decoteOmbro.y}
          L ${p.pontaOmbro.x} ${p.pontaOmbro.y}
          Q ${ctrlCavaX} ${ctrlCavaY}, ${p.cavaLateral.x} ${p.cavaLateral.y}
          L ${p.cinturaLateral.x} ${p.cinturaLateral.y}
          Q ${p.quadrilLateral.x} ${p.cinturaLateral.y + altQuad * 0.4}, ${p.quadrilLateral.x} ${p.quadrilLateral.y}
          L ${p.barraLateral.x} ${p.barraLateral.y}
          L ${p.barraCentro.x} ${p.barraCentro.y}
          Z
        `;
        const px = p.barraCentro.x + dir * xPence;
        let pences = `M ${px - 15} ${p.cinturaLateral.y} L ${px} ${p.cinturaLateral.y - 105} L ${px + 15} ${p.cinturaLateral.y} L ${px} ${p.cinturaLateral.y + 115} Z`;
        if (isFrente) {
          const yPenceBusto = p.cavaLateral.y + 30;
          pences += ` M ${p.cavaLateral.x} ${yPenceBusto} L ${px - dir * 25} ${20 + altBusto} L ${p.cavaLateral.x - dir * 2} ${yPenceBusto + 30}`;
        }
        this.pathPence = pences;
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

  const costasVestido = criarVestido("VESTIDO COSTAS (2x)", 20, false, 20);
  const frente = criarVestido(
    "VESTIDO FRENTE (Dobra)",
    largDecote,
    true,
    largQuad + evase + 160,
  );
  return {
    pecas: [costasVestido, frente],
    resumo: `Busto: ${busto / 10}cm | Cintura: ${cintura / 10}cm | Quadril: ${quadril / 10}cm | Pence Busto: 3cm`,
  };
}

// --- 7 & 8. CALÇA BASE / SHORT ---
function calcularCalcaBase(m, isShort) {
  const cintura = (m.cintura || 72) * 10,
    quadril = (m.quadril || 98) * 10,
    altQuad = (m.altQuadril || 20) * 10,
    altGancho = (m.altGancho || 26) * 10;
  const comp =
    ((isShort ? m.compShort : m.compCalca) || (isShort ? 38 : 102)) * 10;
  const boca = isShort ? quadril / 4 + 15 : ((m.bocaCalca || 40) * 10) / 2;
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
    x: largFrente + saiGanchoF + 180,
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
  const topoY = y + 30;
  const recuoCinturaLat = Math.max(8, (largQuad - largCint) * 0.45);

  const pontos = {
    cinturaLat: { x: x + recuoCinturaLat, y: topoY },
    cinturaGancho: {
      x: x + largCint + recuoCinturaLat,
      y: topoY - elevacaoCint,
    },
    inicioCurvaGancho: { x: x + largQuad, y: topoY + altQuad * 0.92 },
    pontaGancho: { x: x + largQuad + saiGancho, y: topoY + altGancho },
    joelhoInterno: {
      x: centroPerna + boca / 2 + 12,
      y: topoY + altGancho + (comp - altGancho) * 0.48,
    },
    barraInterna: { x: centroPerna + boca / 2, y: topoY + comp },
    barraExterna: { x: centroPerna - boca / 2, y: topoY + comp },
    joelhoExterno: {
      x: centroPerna - boca / 2 - 12,
      y: topoY + altGancho + (comp - altGancho) * 0.48,
    },
    quadrilLat: { x: x, y: topoY + altQuad },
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
      const ctrlGanchoX = p.inicioCurvaGancho.x;
      const ctrlGanchoY = p.pontaGancho.y;
      const ctrlQuadY =
        p.cinturaLat.y + (p.quadrilLat.y - p.cinturaLat.y) * 0.45;

      this.pathContorno = `
        M ${p.cinturaLat.x} ${p.cinturaLat.y}
        L ${p.cinturaGancho.x} ${p.cinturaGancho.y}
        L ${p.inicioCurvaGancho.x} ${p.inicioCurvaGancho.y}
        Q ${ctrlGanchoX} ${ctrlGanchoY}, ${p.pontaGancho.x} ${p.pontaGancho.y}
        Q ${p.joelhoInterno.x} ${(p.pontaGancho.y + p.joelhoInterno.y) / 2}, ${p.joelhoInterno.x} ${p.joelhoInterno.y}
        L ${p.barraInterna.x} ${p.barraInterna.y}
        L ${p.barraExterna.x} ${p.barraExterna.y}
        L ${p.joelhoExterno.x} ${p.joelhoExterno.y}
        Q ${p.quadrilLat.x} ${(p.quadrilLat.y + p.joelhoExterno.y) / 2}, ${p.quadrilLat.x} ${p.quadrilLat.y}
        Q ${p.quadrilLat.x} ${ctrlQuadY}, ${p.cinturaLat.x} ${p.cinturaLat.y}
        Z
      `;
      this.linhaAuxiliar = {
        x1: p.quadrilLat.x,
        y1: p.pontaGancho.y,
        x2: p.pontaGancho.x,
        y2: p.pontaGancho.y,
      };
      const fioX = (p.barraInterna.x + p.barraExterna.x) / 2;
      this.linhaFio = {
        x: fioX,
        y1: p.cinturaLat.y + 30,
        y2: p.barraExterna.y - 30,
      };
      this.labelPos = { x: fioX, y: (p.pontaGancho.y + p.barraExterna.y) / 2 };
    },
  };
  peca.recalcularPath();
  return peca;
}

// --- 9, 10 & 11. MANGAS (LONGA, CURTA, BUFANTE — PROPORCIONAL À CAVA DA BLUSA) ---
function calcularMangaBase(m, estilo) {
  const busto = (m.busto || 90) * 10;
  const costas = (m.costas || Math.round((m.busto || 90) * 0.4)) * 10;
  const comp =
    ((estilo === "longa" ? m.compManga : m.compMangaCurta) ||
      (estilo === "longa" ? 58 : 22)) * 10;
  const boca =
    ((estilo === "curta" ? m.bocaManga : m.punho) ||
      (estilo === "curta" ? 32 : 22)) * 10;
  const margem = m.incluirMargem ? 15 : 0;

  const extraBufante = estilo === "bufante" ? 70 : 0;
  const largManga =
    (m.largBraco ? m.largBraco * 10 + 40 : busto / 3 + 45) + extraBufante;
  const altCabeca = Math.round(costas / 3) + (estilo === "bufante" ? 35 : 0);
  const x = 40,
    y = 30;
  const meioX = x + largManga / 2;
  const difPunho = Math.max(0, (largManga - boca) / 2);

  const pontos = {
    topoCabeca: { x: meioX, y },
    cavaEsq: { x, y: y + altCabeca }, // Lado Frente (mais cavado)
    punhoEsq: { x: x + difPunho, y: y + comp },
    punhoDir: { x: x + largManga - difPunho, y: y + comp },
    cavaDir: { x: x + largManga, y: y + altCabeca }, // Lado Costas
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
      // Curva da cabeça da manga: Frente (esq) com leve concavidade embaixo e Costas (dir) mais cheia
      this.pathContorno = `
        M ${p.cavaEsq.x} ${p.cavaEsq.y}
        C ${p.cavaEsq.x + 35} ${p.cavaEsq.y + 5}, ${p.topoCabeca.x - 45} ${p.topoCabeca.y}, ${p.topoCabeca.x} ${p.topoCabeca.y}
        C ${p.topoCabeca.x + 45} ${p.topoCabeca.y}, ${p.cavaDir.x - 25} ${p.topoCabeca.y + 15}, ${p.cavaDir.x} ${p.cavaDir.y}
        L ${p.punhoDir.x} ${p.punhoDir.y}
        L ${p.punhoEsq.x} ${p.punhoEsq.y}
        Z
      `;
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
    resumo: `Largura Braço: ${(largManga / 10).toFixed(1)}cm | Cabeça Manga (1/3 Costas): ${(altCabeca / 10).toFixed(1)}cm`,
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

// --- MOTOR DE GRADAÇÃO INDUSTRIAL (P, M, G, GG) E CONSUMO DE TECIDO ---
export function gerarComGradacaoEConsumo(tipo, medidasBase, ativarGradacao) {
  const resultadoBase = gerarMoldePorTipo(tipo, medidasBase);
  const consumoTexto = calcularConsumoTecido(resultadoBase.pecas);

  if (!ativarGradacao) {
    return {
      pecas: resultadoBase.pecas,
      resumo: resultadoBase.resumo,
      consumo: consumoTexto,
      grades: [],
    };
  }

  // Tabela padrão ABNT/Industrial de salto entre tamanhos (em cm)
  const tamanhos = [
    { sigla: "P", cor: "#0284c7", deltaCirc: -4, deltaComp: -1.5 }, // Azul
    { sigla: "M (Base)", cor: "#be185d", deltaCirc: 0, deltaComp: 0 }, // Rosa Principal
    { sigla: "G", cor: "#16a34a", deltaCirc: +4, deltaComp: +1.5 }, // Verde
    { sigla: "GG", cor: "#ea580c", deltaCirc: +8, deltaComp: +3.0 }, // Laranja
  ];

  const gradesGeradas = tamanhos.map((tam) => {
    const medidasTam = { ...medidasBase, incluirMargem: false };
    // Aplica o salto proporcional nas circunferências e comprimentos
    [
      "cintura",
      "quadril",
      "busto",
      "pescoco",
      "toraxInfantil",
      "cinturaInfantil",
    ].forEach((k) => {
      if (medidasTam[k] !== undefined) medidasTam[k] += tam.deltaCirc;
    });
    [
      "compSaia",
      "compBlusa",
      "compVestido",
      "compCalca",
      "compShort",
      "compManga",
      "compInfantil",
    ].forEach((k) => {
      if (medidasTam[k] !== undefined) medidasTam[k] += tam.deltaComp;
    });

    const resTam = gerarMoldePorTipo(tipo, medidasTam);
    return {
      sigla: tam.sigla,
      cor: tam.cor,
      pecas: resTam.pecas,
    };
  });

  return {
    pecas: resultadoBase.pecas,
    resumo: `${resultadoBase.resumo} | Grade: P, M, G, GG`,
    consumo: consumoTexto,
    grades: gradesGeradas,
  };
}

function calcularConsumoTecido(pecas) {
  // Calcula a altura total ocupada pelas peças em milímetros e converte para metros com folga de encaixe (15%)
  let alturaTotalMM = 0;
  let larguraMaxMM = 0;

  pecas.forEach((p) => {
    const ys = Object.values(p.pontos).map((pt) => pt.y);
    const xs = Object.values(p.pontos).map((pt) => pt.x);
    const h = Math.max(...ys) - Math.min(...ys);
    const w = Math.max(...xs) - Math.min(...xs);
    alturaTotalMM += h;
    larguraMaxMM += w;
  });

  // Considera tecido padrão de 1,40m (1400mm) de largura dobrado (700mm úteis)
  const cabeLadoALado = larguraMaxMM <= 680;
  const metragemBruta = cabeLadoALado
    ? Math.max(
        ...pecas.map((p) => {
          const ys = Object.values(p.pontos).map((pt) => pt.y);
          return Math.max(...ys) - Math.min(...ys);
        }),
      )
    : alturaTotalMM;

  const metrosComFolga = ((metragemBruta * 1.15) / 1000).toFixed(2);
  return `${metrosComFolga.replace(".", ",")} metros (para tecido com 1,40 m de largura)`;
}
// --- 14. SAIA BALÃO PROFISSIONAL (PALA + PAINEL FRANZIDO + FORRO) ---
function calcularSaiaBalao(m) {
  const cintura = m.cintura * 10;
  const quadril = m.quadril * 10;
  const altPala = (m.altQuadril || 18) * 10; // Altura da pala (ex: 18cm)
  const compTotal = m.compSaia * 10;
  const compSaiaPala = Math.max(150, compTotal - altPala);
  const largFranzido = Math.round((quadril / 2) * 1.75); // 1.75x de volume para franzir
  const margem = m.incluirMargem ? 15 : 0;

  // Peça 1: Pala Anatômica (Frente e Costas - Cortar 2x Tecido + 2x Entretela)
  const pala = criarPecaSaia({
    nome: "1. PALA (2x + Entretela)",
    x: 20,
    y: 25,
    largQuad: quadril / 4 + 5,
    largCint: cintura / 4 + 20,
    altQuadril: altPala,
    comprimento: altPala,
    queda: 10,
    penceL: 20,
    penceC: 90,
    evase: 0,
    margem,
    invertido: false,
  });

  // Peça 2: Saia Externa Balão (Franzir topo e barra - +4cm para virar o balonê)
  const xPainel = quadril / 4 + 130;
  const compExterno = compSaiaPala + 40;
  const pontosExterno = {
    topoEsq: { x: xPainel, y: 25 },
    topoDir: { x: xPainel + largFranzido, y: 25 },
    barraDir: { x: xPainel + largFranzido, y: 25 + compExterno },
    barraEsq: { x: xPainel, y: 25 + compExterno },
  };
  const painelExterno = {
    nome: "2. SAIA BALÃO EXTERNA (2x - Franzir Topo e Barra)",
    pontos: pontosExterno,
    margem,
    pathContorno: "",
    pathPence: "",
    linhaAuxiliar: {},
    linhaFio: {},
    labelPos: {},
    recalcularPath() {
      const p = this.pontos;
      this.pathContorno = `M ${p.topoEsq.x} ${p.topoEsq.y} L ${p.topoDir.x} ${p.topoDir.y} L ${p.barraDir.x} ${p.barraDir.y} L ${p.barraEsq.x} ${p.barraEsq.y} Z`;
      this.linhaAuxiliar = {
        x1: p.topoEsq.x,
        y1: p.topoEsq.y + 15,
        x2: p.topoDir.x,
        y2: p.topoDir.y + 15,
      };
      const fioX = (p.topoEsq.x + p.topoDir.x) / 2;
      this.linhaFio = { x: fioX, y1: p.topoEsq.y + 35, y2: p.barraEsq.y - 25 };
      this.labelPos = { x: fioX, y: (p.topoEsq.y + p.barraEsq.y) / 2 };
    },
  };
  painelExterno.recalcularPath();

  // Peça 3: Forro Interno (Mais curto para criar o efeito balão)
  const yForro = 25 + compExterno + 90;
  const compForro = Math.max(120, compSaiaPala - 35); // 3,5cm menor que a medida final
  const largForro = Math.round((quadril / 2) * 1.25); // Leve folga no forro
  const pontosForro = {
    topoEsq: { x: xPainel, y: yForro },
    topoDir: { x: xPainel + largForro, y: yForro },
    barraDir: { x: xPainel + largForro, y: yForro + compForro },
    barraEsq: { x: xPainel, y: yForro + compForro },
  };
  const painelForro = {
    nome: "3. FORRO INTERNO EMBUTIDO (2x - Cria o Balonê)",
    pontos: pontosForro,
    margem,
    pathContorno: "",
    pathPence: "",
    linhaAuxiliar: {},
    linhaFio: {},
    labelPos: {},
    recalcularPath() {
      const p = this.pontos;
      this.pathContorno = `M ${p.topoEsq.x} ${p.topoEsq.y} L ${p.topoDir.x} ${p.topoDir.y} L ${p.barraDir.x} ${p.barraDir.y} L ${p.barraEsq.x} ${p.barraEsq.y} Z`;
      this.linhaAuxiliar = {
        x1: p.topoEsq.x,
        y1: p.topoEsq.y + 15,
        x2: p.topoDir.x,
        y2: p.topoDir.y + 15,
      };
      const fioX = (p.topoEsq.x + p.topoDir.x) / 2;
      this.linhaFio = { x: fioX, y1: p.topoEsq.y + 30, y2: p.barraEsq.y - 20 };
      this.labelPos = { x: fioX, y: (p.topoEsq.y + p.barraEsq.y) / 2 };
    },
  };
  painelForro.recalcularPath();

  return {
    pecas: [pala, painelExterno, painelForro],
    resumo: `Pala: ${(altPala / 10).toFixed(1)}cm | Saia Ext.: ${(largFranzido / 10).toFixed(1)}x${(compExterno / 10).toFixed(1)}cm | Forro: ${(largForro / 10).toFixed(1)}x${(compForro / 10).toFixed(1)}cm`,
  };
}
// --- 15. INTERPRETADOR UNIVERSAL DE RECEITAS DINÂMICAS DO POSTGRESQL ---
export function gerarMoldePorReceita(receita, m) {
  const margem = m.incluirMargem ? 15 : 0;
  const avaliarExpressao = (expr) => {
    if (typeof expr === "number") return expr;
    let formula = String(expr);
    for (const [chave, valor] of Object.entries(m)) {
      if (typeof valor === "number") {
        formula = formula.replace(
          new RegExp(`\\b${chave}\\b`, "g"),
          String(valor),
        );
      }
    }
    try {
      return Function(`"use strict"; return (${formula})`)();
    } catch {
      return 100;
    }
  };

  const pecas = (receita.pecas || []).map((pDef, idx) => {
    const pontos = {};
    const ordem = [];
    for (const [nomePt, coords] of Object.entries(pDef.pontos || {})) {
      pontos[nomePt] = {
        x: Math.round(avaliarExpressao(coords.x)),
        y: Math.round(avaliarExpressao(coords.y)),
      };
      ordem.push(nomePt);
    }

    const peca = {
      nome: pDef.nome || `PEÇA ${idx + 1}`,
      pontos,
      margem,
      pathContorno: "",
      pathPence: "",
      linhaAuxiliar: {},
      linhaFio: {},
      labelPos: {},
      recalcularPath() {
        const pts = ordem.map((k) => this.pontos[k]);
        if (pts.length === 0) return;
        this.pathContorno =
          pts
            .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
            .join(" ") + " Z";
        const xs = pts.map((p) => p.x);
        const ys = pts.map((p) => p.y);
        const minX = Math.min(...xs),
          maxX = Math.max(...xs);
        const minY = Math.min(...ys),
          maxY = Math.max(...ys);
        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;
        this.linhaAuxiliar = {
          x1: minX,
          y1: minY + (maxY - minY) * 0.25,
          x2: maxX,
          y2: minY + (maxY - minY) * 0.25,
        };
        this.linhaFio = { x: cx, y1: minY + 25, y2: maxY - 25 };
        this.labelPos = { x: cx, y: cy };
      },
    };
    peca.recalcularPath();
    return peca;
  });

  return {
    pecas,
    resumo:
      receita.resumo ||
      `Molde Dinâmico (${pecas.length} peça(s) gerada(s) do catálogo)`,
  };
}
