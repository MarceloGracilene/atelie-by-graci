import * as THREE from "./three.module.js";
import { EditorCAD } from "./editor.js";
import { exportarParaPDFA4, exportarParaSVG } from "./exporter.js";
import {
  CATALOGO_MOLDES,
  LABELS_CAMPOS,
  gerarComGradacaoEConsumo,
} from "./engine.js";

// Verifica sessão da costureira
const usuarioLogado = JSON.parse(
  localStorage.getItem("atelie_usuario") || "null",
);
if (!usuarioLogado) {
  window.location.href = "/login.html";
}
const isPro = usuarioLogado?.plano === "pro";
const MOLDES_GRATUITOS = ["saia", "corpete", "manga"];

const formMolde = document.getElementById("form-molde");
const baseTipo = document.getElementById("base-tipo");
const layerMoldes = document.getElementById("layer-moldes");
const resumoCalculo = document.getElementById("resumo-calculo");
const svg = document.getElementById("cad-svg");
const zoomLevelText = document.getElementById("zoom-level");
const SVG_NS = svg.namespaceURI;
const loaderCostura = document.getElementById("loader-costura");
const loaderTexto = document.getElementById("loader-costura-texto");

function mostrarMaquininha(
  texto = "Costurando seu molde sob medida...",
  ms = 650,
) {
  if (!loaderCostura) return;
  loaderTexto.textContent = texto;
  loaderCostura.classList.add("ativo");
  setTimeout(() => loaderCostura.classList.remove("ativo"), ms);
}

const TABELA_MEDIDAS_PADRAO = {
  36: {
    busto: 82,
    cintura: 64,
    quadril: 90,
    altQuadril: 18,
    compBlusa: 56,
    compSaia: 58,
    compVestido: 94,
    compCalca: 98,
    altGancho: 24,
    bocaCalca: 36,
    compManga: 56,
    largBraco: 26,
  },
  38: {
    busto: 86,
    cintura: 68,
    quadril: 94,
    altQuadril: 19,
    compBlusa: 57,
    compSaia: 59,
    compVestido: 96,
    compCalca: 100,
    altGancho: 25,
    bocaCalca: 38,
    compManga: 57,
    largBraco: 28,
  },
  40: {
    busto: 90,
    cintura: 72,
    quadril: 98,
    altQuadril: 20,
    compBlusa: 58,
    compSaia: 60,
    compVestido: 98,
    compCalca: 102,
    altGancho: 26,
    bocaCalca: 40,
    compManga: 58,
    largBraco: 30,
  },
  42: {
    busto: 96,
    cintura: 78,
    quadril: 104,
    altQuadril: 20,
    compBlusa: 60,
    compSaia: 62,
    compVestido: 100,
    compCalca: 103,
    altGancho: 27,
    bocaCalca: 42,
    compManga: 59,
    largBraco: 32,
  },
  44: {
    busto: 102,
    cintura: 84,
    quadril: 110,
    altQuadril: 21,
    compBlusa: 62,
    compSaia: 64,
    compVestido: 102,
    compCalca: 104,
    altGancho: 28,
    bocaCalca: 44,
    compManga: 60,
    largBraco: 34,
  },
  46: {
    busto: 108,
    cintura: 90,
    quadril: 116,
    altQuadril: 21,
    compBlusa: 64,
    compSaia: 65,
    compVestido: 104,
    compCalca: 105,
    altGancho: 29,
    bocaCalca: 46,
    compManga: 61,
    largBraco: 36,
  },
  48: {
    busto: 114,
    cintura: 96,
    quadril: 122,
    altQuadril: 22,
    compBlusa: 66,
    compSaia: 66,
    compVestido: 106,
    compCalca: 106,
    altGancho: 30,
    bocaCalca: 48,
    compManga: 62,
    largBraco: 38,
  },
};

document.getElementById("tabela-padrao")?.addEventListener("change", (e) => {
  const grade = TABELA_MEDIDAS_PADRAO[e.target.value];
  if (!grade) return;
  camposDinamicos.querySelectorAll("input").forEach((inp) => {
    if (grade[inp.dataset.key] !== undefined) {
      inp.value = grade[inp.dataset.key];
    }
  });
  mostrarMaquininha(`Aplicando medidas do Manequim ${e.target.value}...`, 500);
  atualizarMolde();
});

document.getElementById("ajuste-caimento")?.addEventListener("change", () => {
  mostrarMaquininha("Recalculando folga de vestibilidade...", 500);
  atualizarMolde();
});

let viewBox = { x: -30, y: -30, w: 680, h: 750 };
let isPanning = false;
let startPoint = { x: 0, y: 0 };
let zoomPercent = 100;

// Inicializa o Editor Interativo
const editor = new EditorCAD(svg, (pecasAtualizadas) => {
  desenharNoSVG(pecasAtualizadas);
});

// --- INTEGRAÇÃO POSTGRESQL (CLIENTES E CATÁLOGO) ---
const selectCliente = document.getElementById("select-cliente");
const inputClienteNome = document.getElementById("cliente-nome");
let listaClientes = [];

async function carregarClientes() {
  if (!usuarioLogado?.id) return;
  try {
    const res = await fetch(`/api/clientes?usuario_id=${usuarioLogado.id}`);
    if (!res.ok) return;
    listaClientes = await res.json();
    selectCliente.innerHTML =
      '<option value="">-- Nova Cliente / Avulsa --</option>';
    listaClientes.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.nome;
      selectCliente.appendChild(opt);
    });
  } catch (e) {
    console.log("Modo offline ativo (sem conexão com servidor PostgreSQL).");
  }
}

const categoriaTipo = document.getElementById("categoria-tipo");
const camposDinamicos = document.getElementById("campos-dinamicos");
let listaMoldesBanco = [];

async function carregarCatalogoMoldes() {
  try {
    const res = await fetch("/api/moldes");
    if (res.ok) {
      const dados = await res.json();
      listaMoldesBanco = dados.map((m) => ({
        uid: m.codigo || m.arquivo_motor,
        id: m.arquivo_motor,
        params: m.parametros_padrao || {},
        categoria:
          m.categoria_nome ||
          CATALOGO_MOLDES.find((c) => c.id === m.arquivo_motor)?.categoria ||
          "Outros",
        nome: m.nome,
        campos:
          m.campos && m.campos.length
            ? m.campos
            : CATALOGO_MOLDES.find((c) => c.id === m.arquivo_motor)?.campos ||
              [],
      }));
    }
  } catch (e) {
    console.log("Usando catálogo offline.");
  }

  if (listaMoldesBanco.length === 0) listaMoldesBanco = CATALOGO_MOLDES;

  const categoriasUnicas = [
    ...new Set(listaMoldesBanco.map((m) => m.categoria)),
  ];
  categoriaTipo.innerHTML = "";
  categoriasUnicas.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    categoriaTipo.appendChild(opt);
  });

  filtrarMoldesPorCategoria();
}

function filtrarMoldesPorCategoria() {
  const catSelecionada = categoriaTipo.value;
  const moldesFiltrados = listaMoldesBanco.filter(
    (m) => m.categoria === catSelecionada,
  );

  baseTipo.innerHTML = "";
  moldesFiltrados.forEach((molde) => {
    const opt = document.createElement("option");
    opt.value = molde.uid || molde.id;
    opt.dataset.motor = molde.id;
    opt.textContent =
      isPro || MOLDES_GRATUITOS.includes(molde.id)
        ? molde.nome
        : `🔒 ${molde.nome} (Plano PRO)`;
    baseTipo.appendChild(opt);
  });

  renderizarCamposDoMolde();
  atualizarMolde();
}

categoriaTipo.addEventListener("change", filtrarMoldesPorCategoria);

function renderizarCamposDoMolde() {
  const moldeSelecionado =
    listaMoldesBanco.find((m) => (m.uid || m.id) === baseTipo.value) ||
    listaMoldesBanco[0];
  const cliente = listaClientes.find((c) => c.id == selectCliente.value);
  const medidasSalvas = cliente ? cliente.medidas : {};

  camposDinamicos.innerHTML = "";
  const ordemUniversal = Object.keys(LABELS_CAMPOS);
  const camposOrdenados = [...moldeSelecionado.campos].sort(
    (a, b) => ordemUniversal.indexOf(a) - ordemUniversal.indexOf(b),
  );
  camposOrdenados.forEach((campoKey) => {
    const info = LABELS_CAMPOS[campoKey];
    if (!info) return;
    const valorAtual =
      medidasSalvas[campoKey] ??
      moldeSelecionado.params?.[campoKey] ??
      info.padrao;

    const div = document.createElement("div");
    div.className = "form-group";
    div.innerHTML = `
      <div class="label-row">
        <label for="campo-${campoKey}">${info.label}</label>
        <button type="button" class="btn-help" data-dica="${info.dica}" data-titulo="${info.label}" title="Como tirar essa medida">?</button>
      </div>
      <input type="number" id="campo-${campoKey}" data-key="${campoKey}" value="${valorAtual}" step="0.5">
    `;
    camposDinamicos.appendChild(div);
  });

  // Vincula o clique em TODOS os botões "?" depois que todos os campos já foram criados
  const guiaBox = document.getElementById("guia-medida-box");
  guiaBox.classList.remove("ativo");
  camposDinamicos.querySelectorAll(".btn-help").forEach((btn) => {
    btn.addEventListener("click", () => {
      guiaBox.innerHTML = `<strong>💡 Como medir — ${btn.dataset.titulo}:</strong><br>${btn.dataset.dica}`;
      guiaBox.classList.add("ativo");
    });
  });
}

// Preenche as medidas automaticamente ao escolher uma cliente salva
selectCliente.addEventListener("change", () => {
  const cliente = listaClientes.find((c) => c.id == selectCliente.value);
  inputClienteNome.value = cliente ? cliente.nome : "";
  renderizarCamposDoMolde();
  atualizarMolde();
});

// Salva todas as medidas visíveis na ficha da cliente no PostgreSQL
document
  .getElementById("btn-salvar-cliente")
  .addEventListener("click", async () => {
    const nome = inputClienteNome.value.trim();
    if (!nome) return alert("Digite o nome da cliente antes de salvar!");

    const clienteExistente = listaClientes.find(
      (c) => c.id == selectCliente.value,
    );
    const medidas = clienteExistente ? { ...clienteExistente.medidas } : {};

    camposDinamicos.querySelectorAll("input").forEach((inp) => {
      medidas[inp.dataset.key] = parseFloat(inp.value) || 0;
    });

    if (!isPro && !selectCliente.value && listaClientes.length >= 2) {
      return alert(
        "🎁 No Plano Grátis você pode salvar até 2 clientes.\n\nAssine o Plano PRO (R$ 19,90/mês) para clientes ilimitadas!",
      );
    }

    try {
      const res = await fetch("/api/clientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectCliente.value || null,
          usuario_id: usuarioLogado.id,
          nome,
          medidas,
        }),
      });

      if (res.ok) {
        alert("✅ Medidas de " + nome + " salvas no PostgreSQL!");
        await carregarClientes();
      }
    } catch (e) {
      alert("Erro ao conectar com o servidor PostgreSQL.");
    }
  });

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}

baseTipo.addEventListener("change", () => {
  renderizarCamposDoMolde();
  atualizarMolde();
});

function atualizarMolde(e) {
  const motorAtual =
    baseTipo.options[baseTipo.selectedIndex]?.dataset?.motor || baseTipo.value;

  if (!isPro && !MOLDES_GRATUITOS.includes(motorAtual)) {
    alert(
      "👑 Este molde faz parte do Plano PRO (R$ 19,90/mês)!\n\nFale com a Graci para liberar todos os moldes e a Grade P/M/G/GG.",
    );
    baseTipo.value = "saia";
    renderizarCamposDoMolde();
    return;
  }

  if (e) e.preventDefault();

  const medidas = {
    incluirMargem: document.getElementById("margem-costura").checked,
  };

  const folgaExtra = parseFloat(
    document.getElementById("ajuste-caimento")?.value || 0,
  );
  camposDinamicos.querySelectorAll("input").forEach((inp) => {
    const k = inp.dataset.key;
    const ehCircunferencia = [
      "busto",
      "cintura",
      "quadril",
      "largBraco",
      "bocaCalca",
    ].includes(k);
    medidas[k] =
      (parseFloat(inp.value) || 0) + (ehCircunferencia ? folgaExtra : 0);
  });
  if (e) mostrarMaquininha("Costurando seu molde sob medida...", 650);

  const ativarGradacao = document.getElementById("ativar-gradacao").checked;
  const resultado = gerarComGradacaoEConsumo(
    motorAtual,
    medidas,
    ativarGradacao,
  );

  resumoCalculo.textContent = resultado.resumo;
  document.getElementById("consumo-tecido").textContent = resultado.consumo;
  editor.setPecas(resultado.pecas);
  desenharNoSVG(resultado.pecas, resultado.grades);
  if (!document.body.classList.contains("modo-projetor")) {
    enquadrarMoldeNaTela();
  }

  if (window.innerWidth <= 768 && e) {
    ativarAbaMobile("panel-cad");
  }
}

carregarClientes();
carregarCatalogoMoldes();

function desenharNoSVG(pecas, grades = []) {
  layerMoldes.innerHTML = "";

  // Se a Grade P, M, G, GG estiver ativa, desenha os contornos coloridos sobrepostos
  if (grades && grades.length > 0) {
    grades.forEach((g, idx) => {
      g.pecas.forEach((pecaGrade) => {
        const pathG = document.createElementNS(SVG_NS, "path");
        pathG.setAttribute("d", pecaGrade.pathContorno);
        pathG.setAttribute("fill", "none");
        pathG.setAttribute("stroke", g.cor);
        pathG.setAttribute("stroke-width", "1.6");
        if (g.sigla !== "M (Base)")
          pathG.setAttribute("stroke-dasharray", "6,3");
        layerMoldes.appendChild(pathG);
      });

      // Legenda das cores no canto superior esquerdo
      const legenda = document.createElementNS(SVG_NS, "text");
      legenda.setAttribute("x", 20 + idx * 115);
      legenda.setAttribute("y", 10);
      legenda.setAttribute("font-size", "11");
      legenda.setAttribute("font-weight", "bold");
      legenda.setAttribute("fill", g.cor);
      legenda.textContent = `■ ${g.sigla}`;
      layerMoldes.appendChild(legenda);
    });
  }

  pecas.forEach((peca) => {
    const grupo = document.createElementNS(SVG_NS, "g");

    if (peca.margem > 0) {
      const margemPath = document.createElementNS(SVG_NS, "path");
      margemPath.setAttribute("d", peca.pathContorno);
      margemPath.setAttribute("fill", "none");
      margemPath.setAttribute("stroke", "#f43f5e");
      margemPath.setAttribute("stroke-width", peca.margem * 2);
      margemPath.setAttribute("stroke-linejoin", "round");
      margemPath.setAttribute("opacity", "0.25");
      grupo.appendChild(margemPath);
    }

    const contorno = document.createElementNS(SVG_NS, "path");
    contorno.setAttribute("d", peca.pathContorno);
    contorno.setAttribute("fill", "rgba(253, 242, 248, 0.85)");
    contorno.setAttribute("stroke", "#be185d");
    contorno.setAttribute("stroke-width", "2");
    grupo.appendChild(contorno);

    if (peca.pathPence) {
      const pence = document.createElementNS(SVG_NS, "path");
      pence.setAttribute("d", peca.pathPence);
      pence.setAttribute("fill", "none");
      pence.setAttribute("stroke", "#be185d");
      pence.setAttribute("stroke-width", "1.5");
      grupo.appendChild(pence);
    }

    const lAux = document.createElementNS(SVG_NS, "line");
    lAux.setAttribute("x1", peca.linhaAuxiliar.x1);
    lAux.setAttribute("y1", peca.linhaAuxiliar.y1);
    lAux.setAttribute("x2", peca.linhaAuxiliar.x2);
    lAux.setAttribute("y2", peca.linhaAuxiliar.y2);
    lAux.setAttribute("stroke", "#64748b");
    lAux.setAttribute("stroke-width", "1");
    lAux.setAttribute("stroke-dasharray", "5,5");
    grupo.appendChild(lAux);

    // 5. Sentido do Fio do Tecido (com pontas de seta e rótulo "FIO")
    const lFio = document.createElementNS(SVG_NS, "line");
    lFio.setAttribute("x1", peca.linhaFio.x);
    lFio.setAttribute("y1", peca.linhaFio.y1);
    lFio.setAttribute("x2", peca.linhaFio.x);
    lFio.setAttribute("y2", peca.linhaFio.y2);
    lFio.setAttribute("stroke", "#0284c7");
    lFio.setAttribute("stroke-width", "1.5");
    grupo.appendChild(lFio);

    const setaSup = document.createElementNS(SVG_NS, "polygon");
    setaSup.setAttribute(
      "points",
      `${peca.linhaFio.x},${peca.linhaFio.y1 - 4} ${peca.linhaFio.x - 4},${peca.linhaFio.y1 + 5} ${peca.linhaFio.x + 4},${peca.linhaFio.y1 + 5}`,
    );
    setaSup.setAttribute("fill", "#0284c7");
    grupo.appendChild(setaSup);

    const setaInf = document.createElementNS(SVG_NS, "polygon");
    setaInf.setAttribute(
      "points",
      `${peca.linhaFio.x},${peca.linhaFio.y2 + 4} ${peca.linhaFio.x - 4},${peca.linhaFio.y2 - 5} ${peca.linhaFio.x + 4},${peca.linhaFio.y2 - 5}`,
    );
    setaInf.setAttribute("fill", "#0284c7");
    grupo.appendChild(setaInf);

    const txtFio = document.createElementNS(SVG_NS, "text");
    txtFio.setAttribute("x", peca.linhaFio.x + 6);
    txtFio.setAttribute("y", peca.linhaFio.y1 + 25);
    txtFio.setAttribute("font-size", "9");
    txtFio.setAttribute("font-weight", "bold");
    txtFio.setAttribute("fill", "#0284c7");
    txtFio.textContent = "FIO";
    grupo.appendChild(txtFio);

    // 6. Rótulo da Peça
    const texto = document.createElementNS(SVG_NS, "text");
    texto.setAttribute("x", peca.labelPos.x);
    texto.setAttribute("y", peca.labelPos.y);
    texto.setAttribute("text-anchor", "middle");
    texto.setAttribute("font-size", "12");
    texto.setAttribute("font-weight", "bold");
    texto.setAttribute("fill", "#1e293b");
    texto.textContent = peca.nome;
    grupo.appendChild(texto);

    layerMoldes.appendChild(grupo);
  });

  // 7. Quadro de Legenda Técnica (sai na tela e no PDF A4)
  desenharLegendaTecnica();

  // Desenha os pontos editáveis se o Modo Edição estiver ativo
  editor.renderizarAlcas(layerMoldes, SVG_NS);
}

function desenharLegendaTecnica() {
  const bbox = layerMoldes.getBBox();
  if (!bbox || bbox.width === 0) return;

  const emProjetor = document.body.classList.contains("modo-projetor");
  const legX = bbox.x;
  const legY = bbox.y + bbox.height + 24;
  const legW = Math.max(430, bbox.width);

  const gLeg = document.createElementNS(SVG_NS, "g");
  gLeg.setAttribute("id", "legenda-tecnica-svg");

  const fundo = document.createElementNS(SVG_NS, "rect");
  fundo.setAttribute("x", legX);
  fundo.setAttribute("y", legY);
  fundo.setAttribute("width", legW);
  fundo.setAttribute("height", "64");
  fundo.setAttribute("rx", "8");
  fundo.setAttribute("fill", emProjetor ? "#18181b" : "#f8fafc");
  fundo.setAttribute("stroke", emProjetor ? "#3f3f46" : "#cbd5e1");
  fundo.setAttribute("stroke-width", "1.5");
  gLeg.appendChild(fundo);

  const itens = [
    {
      cor: emProjetor ? "#ffffff" : "#be185d",
      texto:
        "━━ Linha Contínua Rosa: Costura (Linha líquida) + Pences internas",
    },
    {
      cor: emProjetor ? "#facc15" : "#f43f5e",
      texto:
        "█ Faixa Externa Clara: Margem de Costura (Onde cortar com a tesoura)",
    },
    {
      cor: "#0284c7",
      texto: "↕ Linha Azul (FIO): Sentido do Fio do Tecido (Paralelo à ourela)",
    },
  ];

  itens.forEach((item, i) => {
    const t = document.createElementNS(SVG_NS, "text");
    t.setAttribute("x", legX + 14);
    t.setAttribute("y", legY + 20 + i * 16);
    t.setAttribute("font-size", "11");
    t.setAttribute("font-weight", "600");
    t.setAttribute("fill", item.cor);
    t.textContent = item.texto;
    gLeg.appendChild(t);
  });

  layerMoldes.appendChild(gLeg);

  if (emProjetor) {
    layerMoldes.querySelectorAll("path").forEach((p) => {
      if (p.getAttribute("stroke") === "#be185d") {
        p.setAttribute("stroke", "#ffffff");
        p.setAttribute("stroke-width", "2.6");
        p.setAttribute("fill", "rgba(255, 255, 255, 0.05)");
      } else if (p.getAttribute("stroke") === "#f43f5e") {
        p.setAttribute("stroke", "#facc15");
      }
    });
    layerMoldes.querySelectorAll("text").forEach((t) => {
      if (t.getAttribute("fill") === "#1e293b")
        t.setAttribute("fill", "#facc15");
    });

    // Aplica espelhamento horizontal se o botão 🔄 Espelhar estiver ligado
    const bboxAtual = layerMoldes.getBBox();
    if (moldeEspelhado && bboxAtual.width > 0) {
      const centroX = bboxAtual.x + bboxAtual.width / 2;
      layerMoldes.setAttribute(
        "transform",
        `translate(${centroX * 2}, 0) scale(-1, 1)`,
      );
    } else {
      layerMoldes.removeAttribute("transform");
    }

    // Desenha Quadrado de Calibração 10x10 cm à esquerda, fora do molde
    const gCalib = document.createElementNS(SVG_NS, "g");
    if (moldeEspelhado && bboxAtual.width > 0) {
      const centroX = bboxAtual.x + bboxAtual.width / 2;
      gCalib.setAttribute(
        "transform",
        `translate(${centroX * 2}, 0) scale(-1, 1)`,
      );
    }
    gCalib.innerHTML = `
      <rect x="-135" y="20" width="100" height="100" fill="none" stroke="#facc15" stroke-width="2.5" />
      <line x1="-135" y1="70" x2="-35" y2="70" stroke="#facc15" stroke-width="1" stroke-dasharray="4,4" />
      <line x1="-85" y1="20" x2="-85" y2="120" stroke="#facc15" stroke-width="1" stroke-dasharray="4,4" />
      <text x="-85" y="136" text-anchor="middle" font-size="10" font-weight="bold" fill="#facc15">CALIBRAÇÃO: 10x10 cm</text>
    `;
    layerMoldes.appendChild(gCalib);
  } else {
    layerMoldes.removeAttribute("transform");
  }
}

function enquadrarMoldeNaTela() {
  const bbox = layerMoldes.getBBox();
  if (!bbox || bbox.width === 0) return;
  const padX = 25;
  const padTop = window.innerWidth <= 768 ? 145 : 75;
  const padBottom = 35;
  viewBox = {
    x: bbox.x - padX,
    y: bbox.y - padTop,
    w: bbox.width + padX * 2,
    h: bbox.height + padTop + padBottom,
  };
  zoomPercent = Math.round((680 / viewBox.w) * 100);
  aplicarViewBox();
}

// Botão Modo Edição
document.getElementById("toggle-edit").addEventListener("click", function () {
  const ativo = this.classList.toggle("active");
  editor.ativarModoEdicao(ativo);
});

// Zoom e Arrasto
function aplicarViewBox() {
  svg.setAttribute(
    "viewBox",
    `${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`,
  );
  zoomLevelText.textContent = `${Math.round(zoomPercent)}%`;
}

document.getElementById("zoom-in").addEventListener("click", () => {
  const fator = document.body.classList.contains("modo-projetor") ? 0.98 : 0.85;
  viewBox.w *= fator;
  viewBox.h *= fator;
  zoomPercent /= fator;
  aplicarViewBox();
});

document.getElementById("zoom-out").addEventListener("click", () => {
  const fator = document.body.classList.contains("modo-projetor") ? 1.02 : 1.15;
  viewBox.w *= fator;
  viewBox.h *= fator;
  zoomPercent /= fator;
  aplicarViewBox();
});

document.getElementById("btn-reset-view").addEventListener("click", () => {
  viewBox = { x: -30, y: -30, w: 680, h: 750 };
  zoomPercent = 100;
  aplicarViewBox();
});

const iniciarArrasto = (clientX, clientY) => {
  isPanning = true;
  startPoint = { x: clientX, y: clientY };
};
const moverArrasto = (clientX, clientY) => {
  if (!isPanning) return;
  const dx = (clientX - startPoint.x) * (viewBox.w / svg.clientWidth);
  const dy = (clientY - startPoint.y) * (viewBox.h / svg.clientHeight);
  viewBox.x -= dx;
  viewBox.y -= dy;
  startPoint = { x: clientX, y: clientY };
  aplicarViewBox();
};

svg.addEventListener("mousedown", (e) => iniciarArrasto(e.clientX, e.clientY));
window.addEventListener("mousemove", (e) => moverArrasto(e.clientX, e.clientY));
window.addEventListener("mouseup", () => (isPanning = false));

svg.addEventListener("touchstart", (e) => {
  if (e.touches.length === 1)
    iniciarArrasto(e.touches[0].clientX, e.touches[0].clientY);
});
svg.addEventListener("touchmove", (e) => {
  if (e.touches.length === 1 && !editor.pontoAtivo) {
    e.preventDefault();
    moverArrasto(e.touches[0].clientX, e.touches[0].clientY);
  }
});
svg.addEventListener("touchend", () => (isPanning = false));

document.getElementById("toggle-grade").addEventListener("click", function () {
  const grid = document.getElementById("cad-grid");
  const ativo = this.classList.toggle("active");
  grid.style.display = ativo ? "block" : "none";
});

function ativarAbaMobile(targetId) {
  document
    .querySelectorAll(".nav-btn")
    .forEach((b) => b.classList.remove("active"));
  document
    .querySelectorAll(".panel, .cad-area")
    .forEach((p) => p.classList.remove("active"));
  document.querySelector(`[data-target="${targetId}"]`).classList.add("active");
  document.getElementById(targetId).classList.add("active");
  if (targetId === "panel-cad") {
    requestAnimationFrame(() => {
      atualizarMolde();
    });
  }
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => ativarAbaMobile(btn.dataset.target));
});

// Botões de Exportação (PDF A4 e SVG Plotter)
document
  .getElementById("btn-export-pdf")
  .addEventListener("click", async function () {
    const textoOriginal = this.textContent;
    this.textContent = "⏳ Gerando PDF...";
    this.disabled = true;
    try {
      mostrarMaquininha("Preparando folhas A4 para impressão...", 1100);
      const nomeBase =
        baseTipo.options[baseTipo.selectedIndex].text.split(" ")[0];
      await exportarParaPDFA4(svg, `Molde_${nomeBase}`);
    } finally {
      this.textContent = textoOriginal;
      this.disabled = false;
    }
  });

document.getElementById("btn-export-svg").addEventListener("click", () => {
  const nomeBase = baseTipo.options[baseTipo.selectedIndex].text.split(" ")[0];
  exportarParaSVG(svg, `Molde_${nomeBase}`);
});

// --- FITA MÉTRICA INTERATIVA NA MESA CAD ---
const btnRegua = document.getElementById("toggle-regua");
const reguaInfo = document.getElementById("regua-info");
let modoRegua = false;
let pontosRegua = [];

btnRegua.addEventListener("click", function () {
  modoRegua = this.classList.toggle("active");
  document.body.classList.toggle("modo-regua-ativo", modoRegua);
  pontosRegua = [];
  reguaInfo.style.display = modoRegua ? "block" : "none";
  reguaInfo.textContent = "📏 Clique/toque no 1º ponto do molde para medir";

  if (!modoRegua) {
    document.getElementById("guia-medida-box").classList.remove("ativo");
  }

  const linhaExistente = document.getElementById("linha-regua-ativa");
  if (linhaExistente) linhaExistente.remove();
});

svg.addEventListener("click", (e) => {
  if (!modoRegua) return;
  const pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const coord = pt.matrixTransform(svg.getScreenCTM().inverse());

  pontosRegua.push({ x: coord.x, y: coord.y });

  if (pontosRegua.length === 1) {
    reguaInfo.textContent = "📏 Agora toque no 2º ponto do molde...";
  } else if (pontosRegua.length === 2) {
    const [p1, p2] = pontosRegua;
    const distMM = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const distCM = (distMM / 10).toFixed(1).replace(".", ",");

    const antigo = document.getElementById("linha-regua-ativa");
    if (antigo) antigo.remove();

    const linha = document.createElementNS(SVG_NS, "line");
    linha.setAttribute("id", "linha-regua-ativa");
    linha.setAttribute("x1", p1.x);
    linha.setAttribute("y1", p1.y);
    linha.setAttribute("x2", p2.x);
    linha.setAttribute("y2", p2.y);
    linha.setAttribute("stroke", "#0f172a");
    linha.setAttribute("stroke-width", "2.5");
    linha.setAttribute("stroke-dasharray", "4,4");
    layerMoldes.appendChild(linha);

    reguaInfo.textContent = `📏 Distância medida: ${distCM} cm (Toque novamente para nova medição)`;
    pontosRegua = [];
  }
});

formMolde.addEventListener("submit", atualizarMolde);
document.getElementById("btn-sair")?.addEventListener("click", () => {
  localStorage.removeItem("atelie_usuario");
  window.location.href = "/login.html";
});
// --- PRÉVIA VIRTUAL NO MANEQUIM + ANÁLISE DE FOLGA ---
// --- PRÉVIA VIRTUAL 3D REAL (THREE.JS) GIRATÓRIA 360° ---
const modalPrevia = document.getElementById("modal-previa");
const palco3D = document.getElementById("palco-3d");
const etiquetasFolga = document.getElementById("etiquetas-folga");
const corTecidoInput = document.getElementById("cor-tecido-previa");

let cena3D, camera3D, renderer3D, grupoManequim3D;
let rotacaoAlvoY = 0;
let arrastando3D = false;
let mouseAnteriorX = 0;

function iniciarMotor3D() {
  if (renderer3D) return;

  cena3D = new THREE.Scene();
  camera3D = new THREE.PerspectiveCamera(32, 240 / 320, 0.1, 100);
  camera3D.position.set(0, 0.2, 6.2);

  renderer3D = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer3D.setSize(240, 320);
  renderer3D.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  palco3D.innerHTML = "";
  palco3D.appendChild(renderer3D.domElement);

  // Iluminação suave de estúdio (idêntica à referência)
  const luzAmbiente = new THREE.AmbientLight(0xffffff, 0.72);
  cena3D.add(luzAmbiente);

  const luzPrincipal = new THREE.DirectionalLight(0xffffff, 0.55);
  luzPrincipal.position.set(3, 5, 5);
  cena3D.add(luzPrincipal);

  const luzLateral = new THREE.DirectionalLight(0xfdf2f8, 0.35);
  luzLateral.position.set(-4, 2, 3);
  cena3D.add(luzLateral);

  // Arrastar com mouse ou dedo para girar 360°
  palco3D.addEventListener("pointerdown", (e) => {
    arrastando3D = true;
    mouseAnteriorX = e.clientX;
    palco3D.style.cursor = "grabbing";
  });

  window.addEventListener("pointermove", (e) => {
    if (!arrastando3D) return;
    const deltaX = e.clientX - mouseAnteriorX;
    mouseAnteriorX = e.clientX;
    rotacaoAlvoY += deltaX * 0.015;
  });

  window.addEventListener("pointerup", () => {
    arrastando3D = false;
    palco3D.style.cursor = "grab";
  });

  function animar3D() {
    requestAnimationFrame(animar3D);
    if (grupoManequim3D) {
      grupoManequim3D.rotation.y +=
        (rotacaoAlvoY - grupoManequim3D.rotation.y) * 0.14;

      // Sincroniza o botão ativo (Frente / Lado / Costas) conforme o ângulo atual
      const angNorm =
        ((grupoManequim3D.rotation.y % (Math.PI * 2)) + Math.PI * 2) %
        (Math.PI * 2);
      let abaAtiva = "frente";
      if (angNorm > Math.PI * 0.28 && angNorm < Math.PI * 0.72)
        abaAtiva = "lado";
      else if (angNorm >= Math.PI * 0.72 && angNorm <= Math.PI * 1.28)
        abaAtiva = "costas";
      else if (angNorm > Math.PI * 1.28 && angNorm < Math.PI * 1.72)
        abaAtiva = "lado";

      document.querySelectorAll(".btn-angulo").forEach((b) => {
        b.classList.toggle("active", b.dataset.angulo === abaAtiva);
      });
    }
    renderer3D.render(cena3D, camera3D);
  }
  animar3D();
}

document.getElementById("btn-abrir-previa")?.addEventListener("click", () => {
  modalPrevia.classList.add("ativo");
  iniciarMotor3D();
  renderizarPreviaManequim();
});

document.getElementById("fechar-previa")?.addEventListener("click", () => {
  modalPrevia.classList.remove("ativo");
});

corTecidoInput?.addEventListener("input", renderizarPreviaManequim);

document.querySelectorAll(".btn-angulo").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".btn-angulo")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const ang = btn.dataset.angulo;
    if (ang === "frente") rotacaoAlvoY = 0;
    if (ang === "lado") rotacaoAlvoY = -Math.PI / 2;
    if (ang === "costas") rotacaoAlvoY = Math.PI;
  });
});

function criarMalhaPerfil(pontos2D, escalaZ, material) {
  const geo = new THREE.LatheGeometry(pontos2D, 48);
  geo.scale(1, 1, escalaZ); // Dá proporção anatômica real (mais largo nos lados que frente/costas)
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

function renderizarPreviaManequim() {
  if (!cena3D) return;
  if (grupoManequim3D) cena3D.remove(grupoManequim3D);

  grupoManequim3D = new THREE.Group();
  grupoManequim3D.position.x = -0.68;
  grupoManequim3D.position.y = 0.05;

  const corHex = corTecidoInput.value || "#15803d";
  const tipo =
    baseTipo.options[baseTipo.selectedIndex]?.dataset?.motor || baseTipo.value;

  const inputs = camposDinamicos.querySelectorAll("input");
  const m = {};
  inputs.forEach((inp) => (m[inp.dataset.key] = parseFloat(inp.value) || 0));

  const cintura = m.cintura || 72;
  const quadril = m.quadril || 98;
  const busto = m.busto || 92;
  const compPeca =
    m.compVestido || m.compCalca || m.compSaia || m.compShort || 60;
  const evase =
    tipo === "saia_lapis"
      ? -3
      : tipo === "saia_gode"
        ? 22
        : tipo === "saia_balao"
          ? 14
          : m.evase || 4;

  // Escala enxuta para caber o corpo inteiro (dos ombros aos pés) na janela
  const rCint = (cintura / (2 * Math.PI)) * 0.023;
  const rQuad = (quadril / (2 * Math.PI)) * 0.0245;
  const rBusto = (busto / (2 * Math.PI)) * 0.0235;
  const rBarra = Math.max(rQuad * 0.88, rQuad + evase * 0.0028);

  const matManequim = new THREE.MeshStandardMaterial({
    color: 0xc9bfb5,
    roughness: 0.82,
    metalness: 0.02,
  });

  const matEscuro = new THREE.MeshStandardMaterial({
    color: 0x57534e,
    roughness: 0.9,
  });

  const matRoupa = new THREE.MeshStandardMaterial({
    color: new THREE.Color(corHex),
    roughness: 0.65,
    metalness: 0.03,
  });

  const matCos = new THREE.MeshStandardMaterial({
    color: new THREE.Color(corHex).multiplyScalar(0.8),
    roughness: 0.72,
  });

  function criarCurvaSuave(controles, escalaZ, mat) {
    const spline = new THREE.SplineCurve(controles);
    const pontos = spline.getPoints(48);
    return criarMalhaPerfil(pontos, escalaZ, mat);
  }

  // 1. MANEQUIM COMPLETO (Pescoço, Ombros Arredondados, Busto, Cintura, Quadril e Pernas até os pés)
  // 1. MANEQUIM COMPLETO ESCULPIDO (Sem degrau no quadril)
  const corpoCompleto = criarCurvaSuave(
    [
      new THREE.Vector2(rQuad * 0.58, 0.22), // Encaixe suave no gancho
      new THREE.Vector2(rQuad * 0.86, 0.42), // Quadril anatômico mais esguio

      new THREE.Vector2(rCint * 0.94, 0.66), // Cintura
      new THREE.Vector2(rBusto * 0.98, 0.96), // Busto
      new THREE.Vector2(rBusto * 0.92, 1.12), // Ombros arredondados
      new THREE.Vector2(rCint * 0.42, 1.21), // Base do pescoço
      new THREE.Vector2(rCint * 0.36, 1.32), // Topo do pescoço
    ],
    0.65,
    matManequim,
  );
  grupoManequim3D.add(corpoCompleto);

  // Tampo do pescoço
  const tampaPescoco = new THREE.Mesh(
    new THREE.CylinderGeometry(rCint * 0.36, rCint * 0.36, 0.015, 32),
    matEscuro,
  );
  tampaPescoco.position.y = 1.32;
  grupoManequim3D.add(tampaPescoco);

  // Pernas completas até o tornozelo/pé (integradas suavemente ao quadril)
  const ptsPerna = [
    new THREE.Vector2(rQuad * 0.2, -1.32), // Tornozelo
    new THREE.Vector2(rQuad * 0.28, -0.82), // Panturrilha
    new THREE.Vector2(rQuad * 0.26, -0.52), // Joelho
    new THREE.Vector2(rQuad * 0.41, 0.32), // Coxa alta integrada ao quadril
  ];
  const pernaEsq = criarCurvaSuave(ptsPerna, 0.85, matManequim);
  pernaEsq.position.x = -rQuad * 0.48;
  const pernaDir = criarCurvaSuave(ptsPerna, 0.85, matManequim);
  pernaDir.position.x = rQuad * 0.48;
  grupoManequim3D.add(pernaEsq, pernaDir);

  // Haste e base discreta no chão
  const haste = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.24, 16),
    matEscuro,
  );
  haste.position.y = -1.42;
  const baseChao = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.3, 0.025, 32),
    matEscuro,
  );
  baseChao.position.y = -1.54;
  grupoManequim3D.add(haste, baseChao);

  // 2. ROUPA VESTIDA SOB MEDIDA (Caimento contínuo sem pontas soltas)
  const yCint = 0.66;

  if (tipo.includes("calca") || tipo.includes("short")) {
    const cosCalca = criarMalhaPerfil(
      [
        new THREE.Vector2(rCint * 1.01, yCint - 0.04),
        new THREE.Vector2(rCint * 1.0, yCint),
      ],
      0.67,
      matCos,
    );
    grupoManequim3D.add(cosCalca);

    const isShort = tipo.includes("short");
    const yFimCalca = isShort ? -0.32 : -1.28;
    const rBoca = isShort
      ? rQuad * 0.46
      : Math.max(0.14, (m.bocaCalca || 40) * 0.0044);

    // Cada perna sobe contínua até o cós (sem nenhuma peça cortada no meio do quadril!)
    const ptsPernaContinua = [
      new THREE.Vector2(rBoca, yFimCalca),
      new THREE.Vector2((rBoca + rQuad * 0.49) / 2, (yFimCalca + 0.36) / 2),
      new THREE.Vector2(rQuad * 0.51, 0.36),
      new THREE.Vector2(rCint * 0.56, yCint - 0.02),
    ];

    const cEsq = criarCurvaSuave(ptsPernaContinua, 1.15, matRoupa);
    cEsq.position.x = -rQuad * 0.43;

    const cDir = criarCurvaSuave(ptsPernaContinua, 1.15, matRoupa);
    cDir.position.x = rQuad * 0.43;

    grupoManequim3D.add(cEsq, cDir);
    // Fecha apenas o triângulo central do zíper/gancho (estreito, nunca aparece nas laterais!)
    const fechoMeio = criarCurvaSuave(
      [
        new THREE.Vector2(rQuad * 0.42, 0.2),
        new THREE.Vector2(rQuad * 0.54, 0.44),
        new THREE.Vector2(rCint * 0.66, yCint - 0.02),
      ],
      1.26,
      matRoupa,
    );

    grupoManequim3D.add(fechoMeio);
  } else if (
    tipo.includes("corpete") ||
    tipo.includes("manga") ||
    tipo.includes("infantil")
  ) {
    // Blusa acompanhando a curva real do quadril na barra (zero pontinhas soltas!)
    const blusa = criarCurvaSuave(
      [
        new THREE.Vector2(rQuad * 0.88, 0.44), // Acompanha o início do quadril rente ao corpo
        new THREE.Vector2(rCint * 0.98, yCint),
        new THREE.Vector2(rBusto * 1.02, 0.96),
        new THREE.Vector2(rBusto * 0.95, 1.08),
      ],
      0.67,
      matRoupa,
    );
    grupoManequim3D.add(blusa);
  } else if (tipo.includes("vestido")) {
    const altSaiaVest = Math.min(1.85, Math.max(0.85, (compPeca - 40) * 0.02));
    const yBaseVest = yCint - altSaiaVest;
    const rBarraVest = tipo === "vestido_evase" ? rQuad * 1.22 : rQuad * 1.02;

    const vestido = criarCurvaSuave(
      [
        new THREE.Vector2(rBarraVest, yBaseVest),
        new THREE.Vector2(rQuad * 1.01, 0.4),
        new THREE.Vector2(rCint * 0.98, yCint),
        new THREE.Vector2(rBusto * 1.02, 0.96),
        new THREE.Vector2(rBusto * 0.95, 1.08),
      ],
      0.67,
      matRoupa,
    );
    grupoManequim3D.add(vestido);
  } else {
    // Saias com caimento fluido
    const altSaia = Math.min(1.65, Math.max(0.75, compPeca * 0.018));
    const yBase = yCint - altSaia;
    const meioQuad = tipo === "saia_balao" ? rQuad * 1.14 : rQuad * 1.01;

    const saia = criarCurvaSuave(
      [
        new THREE.Vector2(rBarra, yBase),
        new THREE.Vector2((meioQuad + rBarra) / 2, (yBase + 0.4) / 2),
        new THREE.Vector2(meioQuad, 0.4),
        new THREE.Vector2(rCint * 1.0, yCint - 0.04),
      ],
      0.67,
      matRoupa,
    );
    grupoManequim3D.add(saia);

    const cosSaia = criarMalhaPerfil(
      [
        new THREE.Vector2(rCint * 1.01, yCint - 0.04),
        new THREE.Vector2(rCint * 1.0, yCint),
      ],
      0.67,
      matCos,
    );
    grupoManequim3D.add(cosSaia);
  }

  cena3D.add(grupoManequim3D);

  // Etiquetas de folga
  // Etiquetas de folga reais calculadas a partir das medidas da cliente
  if (etiquetasFolga) {
    const fmt = (val) =>
      `${val >= 0 ? "+" : ""}${val.toFixed(1).replace(".", ",")} cm`;

    // Folgas técnicas reais aplicadas pelo motor CAD
    const fCintura = tipo.includes("vestido") ? 2.0 : 1.0;
    const fQuadAlto =
      tipo === "saia_balao"
        ? Math.round(quadril * 0.18 * 10) / 10
        : tipo === "saia_gode"
          ? 12.0
          : 6.0;
    const fQuadril =
      tipo === "saia_balao"
        ? Math.round(quadril * 0.35 * 10) / 10
        : tipo === "saia_gode"
          ? 24.0
          : tipo === "saia_lapis"
            ? 2.0
            : 4.0;

    if (
      tipo.includes("corpete") ||
      tipo.includes("manga") ||
      tipo.includes("infantil")
    ) {
      const fBusto = 4.0;
      const fCava = 2.5;
      etiquetasFolga.innerHTML = `
        <div class="tag-folga">busto: ${fmt(fBusto)} ✔</div>
        <div class="tag-folga">cava: ${fmt(fCava)} ✔</div>
        <div class="tag-folga">cintura: ${fmt(fCintura + 2)} ✔</div>
      `;
    } else if (tipo.includes("calca") || tipo.includes("short")) {
      const boca = m.bocaCalca || 40;
      const fCoxa = tipo.includes("short") ? 10.0 : 8.5;
      const fBarra = tipo.includes("short") ? 12.0 : Math.max(2, boca - 26);
      etiquetasFolga.innerHTML = `
        <div class="tag-folga">cintura: ${fmt(fCintura)} ✔</div>
        <div class="tag-folga">quadril alto: ${fmt(fQuadAlto)} ✔</div>
        <div class="tag-folga">quadril: ${fmt(fQuadril)} ✔</div>
        <div class="tag-folga">coxa: ${fmt(fCoxa)} ✔</div>
        <div class="tag-folga" style="margin-top: 18px;">boca: ${boca.toFixed(1).replace(".", ",")} cm (${fmt(fBarra)}) ✔</div>
      `;
    } else {
      // Saias e Vestidos
      const fCoxa =
        tipo === "saia_lapis"
          ? 1.5
          : tipo === "saia_gode"
            ? 36.0
            : tipo === "saia_balao"
              ? 28.0
              : Math.max(6, evase * 2.2);
      const fBarra =
        tipo === "saia_lapis"
          ? -3.0
          : tipo === "saia_gode"
            ? 58.0
            : tipo === "saia_balao"
              ? 22.0
              : Math.max(4, evase * 4);

      const topoExtra = tipo.includes("vestido")
        ? `<div class="tag-folga">busto: +4,0 cm ✔</div>`
        : "";

      etiquetasFolga.innerHTML = `
        ${topoExtra}
        <div class="tag-folga">cintura: ${fmt(fCintura)} ✔</div>
        <div class="tag-folga">quadril alto: ${fmt(fQuadAlto)} ✔</div>
        <div class="tag-folga">quadril: ${fmt(fQuadril)} ✔</div>
        <div class="tag-folga">coxa: ${fmt(fCoxa)} ✔</div>
        <div class="tag-folga ${fBarra < 0 ? "alerta" : ""}" style="margin-top: 14px;">
          barra: ${fmt(fBarra)} ${fBarra < 0 ? "(Ajustada)" : "✔"}
        </div>
      `;
    }
  }
}
// --- MODO PROJETOR DE MESA + CALIBRAÇÃO 1:1 + ESPELHAR ---
let moldeEspelhado = false;

document
  .getElementById("toggle-projetor")
  ?.addEventListener("click", function () {
    const ativo = document.body.classList.toggle("modo-projetor");
    this.classList.toggle("active", ativo);

    // Cria ou remove o botão Espelhar na barra quando o Projetor está ativo
    let btnEspelhar = document.getElementById("btn-espelhar-projetor");
    if (ativo && !btnEspelhar) {
      btnEspelhar = document.createElement("button");
      btnEspelhar.id = "btn-espelhar-projetor";
      btnEspelhar.className = "tool-btn";
      btnEspelhar.textContent = "🔄 Espelhar";
      btnEspelhar.title =
        "Inverter molde horizontalmente para cortar o outro lado";
      btnEspelhar.addEventListener("click", () => {
        moldeEspelhado = !moldeEspelhado;
        btnEspelhar.classList.toggle("active", moldeEspelhado);
        atualizarMolde();
      });
      this.insertAdjacentElement("afterend", btnEspelhar);
    } else if (!ativo && btnEspelhar) {
      moldeEspelhado = false;
      btnEspelhar.remove();
    }

    mostrarMaquininha(
      ativo
        ? "Ativando Modo Projetor (Calibração 10x10 cm)..."
        : "Voltando ao Modo Papel...",
      450,
    );
    atualizarMolde();
  });
