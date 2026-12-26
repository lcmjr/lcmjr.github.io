// Barra Tática Esquerda: popover de camadas em grade 2x2 e ações 1-toque.
import { assinarEstadoHud, definirEstadoHud } from './estado-hud.js?v=45ed9ef';

const $ = (id) => document.getElementById(id);

export function ligarCamadas() {
  const lista = $('lista-mapas');
  const botao = $('botao-mapas');
  if (!lista || !botao) return;

  lista.classList.add('grade-camadas');
  assinarEstadoHud((estado) => {
    for (const btn of lista.querySelectorAll('button[data-mapa]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.mapa === (estado.camada ?? '')));
    }
  });

  lista.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-mapa]');
    if (btn) definirEstadoHud({ camada: btn.dataset.mapa || null });
  });
}
