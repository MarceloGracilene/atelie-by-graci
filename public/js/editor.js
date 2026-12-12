/**
 * Editor CAD Interativo (Manipulação de Pontos na Tela)
 */

export class EditorCAD {
  constructor(svgElement, onUpdateCallback) {
    this.svg = svgElement;
    this.onUpdate = onUpdateCallback;
    this.modoEdicao = false;
    this.pontoAtivo = null;
    this.pecasAtuais = [];

    this._vincularEventos();
  }

  ativarModoEdicao(ativo) {
    this.modoEdicao = ativo;
    this.onUpdate(this.pecasAtuais);
  }

  setPecas(pecas) {
    this.pecasAtuais = pecas;
  }

  // Converte posição do mouse/dedo na tela para milímetros exatos dentro do SVG
  _telaParaSVG(clientX, clientY) {
    const pt = this.svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    return pt.matrixTransform(this.svg.getScreenCTM().inverse());
  }

  _vincularEventos() {
    const moverPonto = (clientX, clientY) => {
      if (!this.pontoAtivo || !this.modoEdicao) return;
      const coord = this._telaParaSVG(clientX, clientY);
      const { pecaIndex, pontoId } = this.pontoAtivo;

      const peca = this.pecasAtuais[pecaIndex];
      if (peca && peca.pontos[pontoId]) {
        peca.pontos[pontoId].x = Math.round(coord.x);
        peca.pontos[pontoId].y = Math.round(coord.y);
        peca.recalcularPath(); // Atualiza as curvas e linhas conectadas
        this.onUpdate(this.pecasAtuais);
      }
    };

    window.addEventListener("mousemove", (e) =>
      moverPonto(e.clientX, e.clientY),
    );
    window.addEventListener("mouseup", () => (this.pontoAtivo = null));

    window.addEventListener(
      "touchmove",
      (e) => {
        if (this.pontoAtivo && e.touches.length === 1) {
          e.preventDefault();
          moverPonto(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: false },
    );
    window.addEventListener("touchend", () => (this.pontoAtivo = null));
  }

  renderizarAlcas(layerGroup, SVG_NS) {
    if (!this.modoEdicao) return;

    this.pecasAtuais.forEach((peca, pecaIndex) => {
      Object.entries(peca.pontos).forEach(([pontoId, pt]) => {
        const handle = document.createElementNS(SVG_NS, "circle");
        handle.setAttribute("cx", pt.x);
        handle.setAttribute("cy", pt.y);
        handle.setAttribute("r", "7");
        handle.setAttribute("class", "cad-handle");

        const iniciar = (e) => {
          e.stopPropagation(); // Impede arrastar a mesa enquanto move o ponto
          this.pontoAtivo = { pecaIndex, pontoId };
        };

        handle.addEventListener("mousedown", iniciar);
        handle.addEventListener("touchstart", (e) => {
          if (e.touches.length === 1) iniciar(e);
        });

        layerGroup.appendChild(handle);
      });
    });
  }
}
