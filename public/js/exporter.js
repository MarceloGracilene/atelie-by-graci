/**
 * Exportador de Moldes em Escala Real (1:1)
 * Fatiamento automático para impressora doméstica (A4) e exportação vetorial (SVG).
 */

export async function exportarParaPDFA4(
  svgElement,
  nomeBase = "Molde_Atelie_by_Graci",
) {
  if (!window.jspdf) {
    const cdnUrl = [
      "https:/",
      "cdnjs" + ".cloudflare" + ".com",
      "ajax",
      "libs",
      "jspdf",
      "2.5.1",
      "jspdf.umd.min.js",
    ].join("/");
    await carregarScript(cdnUrl);
  }

  const { jsPDF } = window.jspdf;

  // Medidas da folha A4 em milímetros
  const A4_W = 210;
  const A4_H = 297;
  const MARGEM_COLA = 12; // 1.2 cm de borda de segurança/colagem
  const AREA_UTIL_W = A4_W - MARGEM_COLA * 2; // 186 mm
  const AREA_UTIL_H = A4_H - MARGEM_COLA * 2; // 273 mm

  // Descobre o tamanho exato ocupado pelos moldes na camada #layer-moldes
  const layerMoldes = svgElement.getElementById("layer-moldes");
  const bbox = layerMoldes.getBBox();

  if (bbox.width === 0 || bbox.height === 0) {
    alert("Gere um molde antes de exportar!");
    return;
  }

  // Margem de respiro ao redor do desenho
  const pad = 10;
  const minX = bbox.x - pad;
  const minY = bbox.y - pad;
  const totalW = bbox.width + pad * 2;
  const totalH = bbox.height + pad * 2;

  // Calcula quantas colunas e linhas de folhas A4 serão necessárias
  const cols = Math.ceil(totalW / AREA_UTIL_W);
  const rows = Math.ceil(totalH / AREA_UTIL_H);

  // Rasteriza o SVG em alta resolução (300 DPI equivalente) preservando a escala 1:1
  const escalaRender = 3; // 3 pixels por milímetro (~76 DPI base x 3 = alta nitidez)
  const canvasCompleto = await svgParaCanvas(
    svgElement,
    minX,
    minY,
    totalW,
    totalH,
    escalaRender,
  );

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  let paginaAtual = 1;
  const totalPaginas = cols * rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (paginaAtual > 1) doc.addPage();

      // Recorta apenas o pedaço do molde correspondente a esta folha A4
      const srcX = c * AREA_UTIL_W * escalaRender;
      const srcY = r * AREA_UTIL_H * escalaRender;
      const srcW = Math.min(
        AREA_UTIL_W * escalaRender,
        canvasCompleto.width - srcX,
      );
      const srcH = Math.min(
        AREA_UTIL_H * escalaRender,
        canvasCompleto.height - srcY,
      );

      if (srcW > 0 && srcH > 0) {
        const tileCanvas = document.createElement("canvas");
        tileCanvas.width = srcW;
        tileCanvas.height = srcH;
        const ctx = tileCanvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, srcW, srcH);
        ctx.drawImage(canvasCompleto, srcX, srcY, srcW, srcH, 0, 0, srcW, srcH);

        const imgData = tileCanvas.toDataURL("image/png");
        const destW = srcW / escalaRender;
        const destH = srcH / escalaRender;

        doc.addImage(imgData, "PNG", MARGEM_COLA, MARGEM_COLA, destW, destH);
      }

      // --- MARCAS DE CORTE, COLAGEM E IDENTIFICAÇÃO ---
      doc.setDrawColor(180, 180, 180);
      doc.setLineDashPattern([2, 2], 0);
      doc.rect(MARGEM_COLA, MARGEM_COLA, AREA_UTIL_W, AREA_UTIL_H);
      doc.setLineDashPattern([], 0);

      // Cruzetas nos 4 cantos para alinhar as folhas
      desenharCruzeta(doc, MARGEM_COLA, MARGEM_COLA);
      desenharCruzeta(doc, MARGEM_COLA + AREA_UTIL_W, MARGEM_COLA);
      desenharCruzeta(doc, MARGEM_COLA, MARGEM_COLA + AREA_UTIL_H);
      desenharCruzeta(
        doc,
        MARGEM_COLA + AREA_UTIL_W,
        MARGEM_COLA + AREA_UTIL_H,
      );

      // Cabeçalho técnico da folha
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Ateliê by Graci | ${nomeBase} | Folha ${paginaAtual}/${totalPaginas} (L${r + 1}, C${c + 1}) - Escala 100%`,
        MARGEM_COLA,
        8,
      );

      // --- QUADRADO DE TESTE 5x5 CM NA PRIMEIRA FOLHA ---
      if (paginaAtual === 1) {
        const qX = A4_W - MARGEM_COLA - 55;
        const qY = MARGEM_COLA + 5;
        doc.setDrawColor(190, 24, 93);
        doc.setLineWidth(0.5);
        doc.rect(qX, qY, 50, 50); // 50mm x 50mm = 5cm x 5cm
        doc.setFontSize(7);
        doc.setTextColor(190, 24, 93);
        doc.text("TESTE DE ESCALA", qX + 25, qY + 22, { align: "center" });
        doc.text("5,0 cm x 5,0 cm", qX + 25, qY + 28, { align: "center" });
        doc.text("(Confira com a régua)", qX + 25, qY + 34, {
          align: "center",
        });
      }

      paginaAtual++;
    }
  }

  doc.save(`${nomeBase}_A4_EscalaReal.pdf`);
}

export function exportarParaSVG(svgElement, nomeBase = "Molde_AtelieCAD") {
  const layerMoldes = svgElement.getElementById("layer-moldes");
  const bbox = layerMoldes.getBBox();
  const clone = svgElement.cloneNode(true);

  // Remove a grade de fundo para deixar o arquivo limpo para plotter
  const grid = clone.getElementById("cad-grid");
  if (grid) grid.remove();

  // Remove bolinhas azuis de edição se estiverem visíveis
  clone.querySelectorAll(".cad-handle").forEach((el) => el.remove());

  const pad = 15;
  clone.setAttribute(
    "viewBox",
    `${bbox.x - pad} ${bbox.y - pad} ${bbox.width + pad * 2} ${bbox.height + pad * 2}`,
  );
  clone.setAttribute("width", `${Math.round(bbox.width + pad * 2)}mm`);
  clone.setAttribute("height", `${Math.round(bbox.height + pad * 2)}mm`);

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `${nomeBase}_Plotter.svg`;
  link.click();
  URL.revokeObjectURL(url);
}

// --- Funções Auxiliares ---
function desenharCruzeta(doc, x, y) {
  doc.setDrawColor(190, 24, 93);
  doc.setLineWidth(0.3);
  doc.line(x - 3, y, x + 3, y);
  doc.line(x, y - 3, x, y + 3);
}

function carregarScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

function svgParaCanvas(svgElement, x, y, w, h, scale) {
  return new Promise((resolve) => {
    const clone = svgElement.cloneNode(true);
    const grid = clone.getElementById("cad-grid");
    if (grid) grid.remove();
    clone.querySelectorAll(".cad-handle").forEach((el) => el.remove());

    clone.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
    clone.setAttribute("width", w * scale);
    clone.setAttribute("height", h * scale);

    const xml = new XMLSerializer().serializeToString(clone);
    const svg64 = btoa(unescape(encodeURIComponent(xml)));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = w * scale;
      canvas.height = h * scale;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      resolve(canvas);
    };
    img.src = "data:image/svg+xml;base64," + svg64;
  });
}
