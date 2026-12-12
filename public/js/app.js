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
        id: m.arquivo_motor,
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
    opt.value = molde.id;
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
  if (!isPro && !MOLDES_GRATUITOS.includes(baseTipo.value)) {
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

  camposDinamicos.querySelectorAll("input").forEach((inp) => {
    medidas[inp.dataset.key] = parseFloat(inp.value) || 0;
  });

  const ativarGradacao = document.getElementById("ativar-gradacao").checked;
  const resultado = gerarComGradacaoEConsumo(
    baseTipo.value,
    medidas,
    ativarGradacao,
  );
  resumoCalculo.textContent = resultado.resumo;
  document.getElementById("consumo-tecido").textContent = resultado.consumo;
  editor.setPecas(resultado.pecas);
  desenharNoSVG(resultado.pecas, resultado.grades);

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

  const legX = bbox.x;
  const legY = bbox.y + bbox.height + 25;

  const gLeg = document.createElementNS(SVG_NS, "g");

  const fundo = document.createElementNS(SVG_NS, "rect");
  fundo.setAttribute("x", legX);
  fundo.setAttribute("y", legY);
  fundo.setAttribute("width", "430");
  fundo.setAttribute("height", "58");
  fundo.setAttribute("rx", "6");
  fundo.setAttribute("fill", "#f8fafc");
  fundo.setAttribute("stroke", "#cbd5e1");
  fundo.setAttribute("stroke-width", "1");
  gLeg.appendChild(fundo);

  const itens = [
    {
      cor: "#be185d",
      texto:
        "━━ Linha Contínua Rosa: Costura (Linha líquida) + Pences internas",
    },
    {
      cor: "#f43f5e",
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
    t.setAttribute("x", legX + 12);
    t.setAttribute("y", legY + 18 + i * 15);
    t.setAttribute("font-size", "10");
    t.setAttribute("font-weight", "600");
    t.setAttribute("fill", item.cor);
    t.textContent = item.texto;
    gLeg.appendChild(t);
  });

  layerMoldes.appendChild(gLeg);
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
