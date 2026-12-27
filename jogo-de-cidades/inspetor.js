// Inspetor Contextual: Drawer direito (desktop) / Bottom Sheet arrastável (mobile) + Follow Cam.
import { assinarEstadoHud, definirEstadoHud } from './estado-hud.js?v=906accd';

const $ = (id) => document.getElementById(id);

export function ligarInspetor() {
  const painel = $('painel');
  if (!painel) return;

  painel.classList.add('inspetor');
  assinarEstadoHud((estado) => {
    painel.classList.toggle('follow-ativo', Boolean(estado.follow));
  });

  const fechar = $('fechar');
  if (fechar) {
    fechar.addEventListener('click', () => definirEstadoHud({ painel: null, follow: false }));
  }
}
