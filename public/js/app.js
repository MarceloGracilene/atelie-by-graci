import { EditorCAD } from "./editor.js";
import { exportarParaPDFA4, exportarParaSVG } from "./exporter.js";
import { CATALOGO_MOLDES, LABELS_CAMPOS, gerarMoldePorTipo } from "./engine.js";

const formMolde = document.getElementById("form-molde");
const baseTipo = document.getElementById("base-tipo");
const layerMoldes = document.getElementById("layer-moldes");
const resumoCalculo = document.getElementById("resumo-calculo");
const svg = document.getElementById("cad-svg");
const zoomLevelText = document.getElementById("zoom-level");
const SVG_NS = svg.namespaceURI;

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
  try {
    const res = await fetch("/api/clientes");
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

const camposDinamicos = document.getElementById("campos-dinamicos");
let listaMoldesBanco = [];

// Carrega o catálogo de moldes direto do PostgreSQL (com fallback local offline)
async function carregarCatalogoMoldes() {
  try {
    const res = await fetch("/api/moldes");
    if (res.ok) {
      const dados = await res.json();
      listaMoldesBanco = dados.map((m) => ({
        id: m.arquivo_motor,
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

  baseTipo.innerHTML = "";
  listaMoldesBanco.forEach((molde) => {
    const opt = document.createElement("option");
    opt.value = molde.id;
    opt.textContent = molde.nome;
    baseTipo.appendChild(opt);
  });

  renderizarCamposDoMolde();
  atualizarMolde();
}

function renderizarCamposDoMolde() {
  const moldeSelecionado =
    listaMoldesBanco.find((m) => m.id === baseTipo.value) ||
    listaMoldesBanco[0];
  const cliente = listaClientes.find((c) => c.id == selectCliente.value);
  const medidasSalvas = cliente ? cliente.medidas : {};

  camposDinamicos.innerHTML = "";
  moldeSelecionado.campos.forEach((campoKey) => {
    const info = LABELS_CAMPOS[campoKey];
    if (!info) return;
    const valorAtual = medidasSalvas[campoKey] ?? info.padrao;

    const div = document.createElement("div");
    div.className = "form-group";
    div.innerHTML = `
      <label for="campo-${campoKey}">${info.label}</label>
      <input type="number" id="campo-${campoKey}" data-key="${campoKey}" value="${valorAtual}" step="0.5">
    `;
    camposDinamicos.appendChild(div);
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

    try {
      const res = await fetch("/api/clientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectCliente.value || null,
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
  if (e) e.preventDefault();

  const medidas = {
    incluirMargem: document.getElementById("margem-costura").checked,
  };

  camposDinamicos.querySelectorAll("input").forEach((inp) => {
    medidas[inp.dataset.key] = parseFloat(inp.value) || 0;
  });

  const resultado = gerarMoldePorTipo(baseTipo.value, medidas);
  resumoCalculo.textContent = resultado.resumo;
  editor.setPecas(resultado.pecas);
  desenharNoSVG(resultado.pecas);

  if (window.innerWidth <= 768 && e) {
    ativarAbaMobile("panel-cad");
  }
}

carregarClientes();
carregarCatalogoMoldes();

function desenharNoSVG(pecas) {
  layerMoldes.innerHTML = "";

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

    const lFio = document.createElementNS(SVG_NS, "line");
    lFio.setAttribute("x1", peca.linhaFio.x);
    lFio.setAttribute("y1", peca.linhaFio.y1);
    lFio.setAttribute("x2", peca.linhaFio.x);
    lFio.setAttribute("y2", peca.linhaFio.y2);
    lFio.setAttribute("stroke", "#0284c7");
    lFio.setAttribute("stroke-width", "1.5");
    grupo.appendChild(lFio);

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

  // Desenha os pontos editáveis se o Modo Edição estiver ativo
  editor.renderizarAlcas(layerMoldes, SVG_NS);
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
  viewBox.w *= 0.85;
  viewBox.h *= 0.85;
  zoomPercent /= 0.85;
  aplicarViewBox();
});

document.getElementById("zoom-out").addEventListener("click", () => {
  viewBox.w *= 1.15;
  viewBox.h *= 1.15;
  zoomPercent /= 1.15;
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

formMolde.addEventListener("submit", atualizarMolde);
