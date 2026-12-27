// Inspetor Contextual: Drawer direito (desktop) / Bottom Sheet arrastável (mobile) + Follow Cam.
import { assinarEstadoHud, definirEstadoHud } from './estado-hud.js?v=e09862a';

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
