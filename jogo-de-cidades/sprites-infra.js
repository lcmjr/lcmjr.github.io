// Sprites 2.5D de infraestrutura: energia, agua, esgoto e lixo.
import { chamineListrada, silo, tanque, placa } from './sprites-industria.js?v=6932ac9';

export function desenhosInfra({ caixa25d, arvore, baseTerreno }) {
  return {
    srv_Energia(ctx) {
      baseTerreno(ctx, '#57534e');
      caixa25d(ctx, 20, 74, 74, 56, 36, { parede: '#78716c', sombra: '#44403c', teto: '#ea580c', janelas: 3 });
      silo(ctx, 118, 74, 18, '#d6d3d1');
      silo(ctx, 118, 110, 18, '#d6d3d1');
    },
    srv_Eolica(ctx) {
      baseTerreno(ctx, '#56874a');
      // Turbina de cima: tres pas em volta do cubo, sombra deslocada.
      ctx.strokeStyle = 'rgba(8,16,10,0.28)';
      ctx.lineWidth = 9; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 3 + 0.5;
        ctx.beginPath(); ctx.moveTo(86, 98);
        ctx.lineTo(86 + Math.cos(a) * 46, 98 + Math.sin(a) * 46); ctx.stroke();
      }
      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 8;
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 3 + 0.5;
        ctx.beginPath(); ctx.moveTo(80, 92);
        ctx.lineTo(80 + Math.cos(a) * 48, 92 + Math.sin(a) * 48); ctx.stroke();
      }
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.arc(80, 92, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(80, 92, 11, 0, Math.PI * 2); ctx.stroke();
      arvore(ctx, 32, 128, 13);
      arvore(ctx, 130, 128, 12);
    },
    srv_Agua(ctx) {
      baseTerreno(ctx, '#64748b');
      // Estacao de tratamento: dois decantadores com passarela e canos.
      for (const [cx, cy, r] of [[52, 84, 30], [110, 104, 24]]) {
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0ea5e9';
        ctx.beginPath(); ctx.arc(cx, cy, r - 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.32, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
        ctx.fillStyle = '#334155';
        ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(76, 96); ctx.lineTo(92, 100); ctx.stroke();
      caixa25d(ctx, 96, 62, 44, 30, 18, { parede: '#f0f9ff', sombra: '#bae6fd', teto: '#0369a1', janelas: 2 });
    },
    srv_Lixo(ctx) {
      baseTerreno(ctx, '#6b5e47');
      caixa25d(ctx, 22, 68, 104, 52, 30, { parede: '#78716c', sombra: '#57534e', teto: '#4d7c0f', janelas: 3 });
      // Conteineres coloridos no patio.
      for (const [x, c] of [[30, '#65a30d'], [62, '#78716c'], [94, '#a16207']]) {
        ctx.fillStyle = c; ctx.fillRect(x, 116, 26, 16);
        ctx.strokeStyle = 'rgba(30,20,16,0.5)'; ctx.lineWidth = 1.4;
        ctx.strokeRect(x, 116, 26, 16);
        ctx.beginPath(); ctx.moveTo(x + 3, 116); ctx.lineTo(x + 3, 132);
        ctx.moveTo(x + 23, 116); ctx.lineTo(x + 23, 132); ctx.stroke();
      }
    },
    srv_Reciclagem(ctx) {
      baseTerreno(ctx, '#4b6b57');
      caixa25d(ctx, 20, 66, 120, 50, 30, { parede: '#e2e8f0', sombra: '#94a3b8', teto: '#16a34a', janelas: 3, corJanela: '#bbf7d0' });
      // Conteineres da coleta seletiva com simbolo de reciclagem.
      const cores = ['#2563eb', '#dc2626', '#16a34a', '#facc15', '#92400e'];
      cores.forEach((c, i) => {
        const x = 26 + i * 23;
        ctx.fillStyle = c; ctx.fillRect(x, 112, 19, 24);
        ctx.strokeStyle = 'rgba(30,20,16,0.5)'; ctx.lineWidth = 1.4;
        ctx.strokeRect(x, 112, 19, 24);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = -Math.PI / 2 + (k * Math.PI * 2) / 3;
          ctx.moveTo(x + 9.5 + Math.cos(a) * 5.5, 124 + Math.sin(a) * 5.5);
          ctx.arc(x + 9.5, 124, 5.5, a, a + 1.5);
        }
        ctx.stroke();
      });
      placa(ctx, 80, 58, '#16a34a', '♻');
    },
    srv_Carvao(ctx) {
      baseTerreno(ctx, '#4a4238'); caixa25d(ctx, 18, 74, 84, 56, 38, { parede: '#57534e', sombra: '#292524', teto: '#1c1917', janelas: 3, corJanela: '#facc15' }); chamineListrada(ctx, 116, 90, 62);
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(52, 132, 16, 0, Math.PI * 2); ctx.arc(84, 134, 13, 0, Math.PI * 2); ctx.fill();
    },
    srv_Subestacao(ctx) {
      baseTerreno(ctx, '#6b7280');
      for (const [x, y] of [[30, 66], [66, 66], [102, 66], [48, 104], [84, 104]]) {
      caixa25d(ctx, x, y, 26, 24, 16, { parede: '#9ca3af', sombra: '#6b7280', teto: '#4b5563', janelas: 0 }); ctx.fillStyle = '#facc15'; ctx.fillRect(x + 11, y - 22, 4, 8);
      }
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, 58); ctx.lineTo(140, 58); ctx.moveTo(20, 96); ctx.lineTo(140, 96); ctx.stroke();
    },
    srv_Captacao(ctx) {
      baseTerreno(ctx, '#5b7a6e');
      // Rio a direita e tres canos de captacao entrando na casa de bombas.
      ctx.fillStyle = '#0ea5e9'; ctx.fillRect(116, 48, 34, 100);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5;
      for (const y of [66, 92, 118]) {
        ctx.beginPath(); ctx.moveTo(120, y); ctx.quadraticCurveTo(132, y - 5, 146, y); ctx.stroke();
      }
      caixa25d(ctx, 16, 74, 66, 54, 30, { parede: '#ccfbf1', sombra: '#5eead4', teto: '#0f766e', janelas: 3 });
      ctx.fillStyle = '#475569';
      for (const y of [70, 94, 118]) ctx.fillRect(80, y, 42, 10);
      ctx.fillStyle = '#94a3b8';
      for (const y of [70, 94, 118]) ctx.fillRect(80, y, 42, 3.5);
    },
    srv_Reservatorio(ctx) {
      baseTerreno(ctx, '#64748b');
      // Caixa d'agua grande com tampa conica, escada e cano de saida.
      tanque(ctx, 58, 92, 36, '#0284c7');
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.5;
      for (const r of [26, 17]) {
        ctx.beginPath(); ctx.arc(58, 92, r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.arc(58, 92, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(88, 74); ctx.lineTo(88, 112); ctx.stroke();
      for (let y = 78; y <= 108; y += 7) {
        ctx.beginPath(); ctx.moveTo(84, y); ctx.lineTo(92, y); ctx.stroke();
      }
      tanque(ctx, 118, 112, 22, '#38bdf8');
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(90, 104); ctx.lineTo(100, 108); ctx.stroke();
      caixa25d(ctx, 100, 62, 42, 28, 16, { parede: '#f0f9ff', sombra: '#bae6fd', teto: '#0369a1', janelas: 2 });
    },
    srv_Despejo(ctx) {
      baseTerreno(ctx, '#5b7a6e');
      caixa25d(ctx, 18, 72, 62, 52, 28, { parede: '#d6c3a3', sombra: '#a98f68', teto: '#6d4c1d', janelas: 2 });
      // Cano grosso saindo pro rio, com a agua do rio a direita.
      ctx.fillStyle = '#0ea5e9'; ctx.fillRect(122, 48, 28, 100);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5;
      for (const y of [66, 92, 118]) {
        ctx.beginPath(); ctx.moveTo(126, y); ctx.quadraticCurveTo(136, y - 5, 146, y); ctx.stroke();
      }
      ctx.fillStyle = '#475569'; ctx.fillRect(78, 90, 48, 15);
      ctx.fillStyle = '#64748b'; ctx.fillRect(78, 90, 48, 5);
      ctx.fillStyle = '#8d6e3f';
      ctx.beginPath(); ctx.ellipse(132, 98, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
    },
    srv_Tratamento(ctx) {
      baseTerreno(ctx, '#5e7a5a'); tanque(ctx, 48, 82, 26, '#8d6e3f'); tanque(ctx, 104, 82, 26, '#38bdf8');
      caixa25d(ctx, 44, 116, 72, 26, 18, { parede: '#e7f5e9', sombra: '#a7c4a0', teto: '#3d6b3a', janelas: 3 });
    },
    srv_Manutencao(ctx) {
      baseTerreno(ctx, '#5f6b6e');
      caixa25d(ctx, 18, 70, 82, 54, 30, { parede: '#cffafe', sombra: '#67e8f9', teto: '#00838f', janelas: 3 });
      // Patio de canos empilhados e placa de ferramenta.
      ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (const y of [76, 92, 108]) {
        ctx.beginPath(); ctx.moveTo(108, y); ctx.lineTo(142, y); ctx.stroke();
      }
      placa(ctx, 58, 52, '#f9a825', '⚙');
    },
    srv_Aterro(ctx) {
      // Aterro sanitario como ele e: morro em degraus. Cada degrau tem
      // topo e face lateral; o topo ja esta gramado e fechado, a frente
      // ativa recebe o lixo, e a rampa sobe com o caminhao.
      baseTerreno(ctx, '#5d6b4a');
      const degraus = [
        // x, y, w, d, altura da face, cor do topo, cor da face
        [16, 78, 128, 52, 14, '#8a7a4a', '#6b5e3a'],
        [28, 62, 104, 42, 13, '#7d8f4e', '#5d6b3a'],
        [42, 48, 76, 32, 12, '#6da34a', '#4e7a36'],
      ];
      for (const [x, y, w, d, h, topo, face] of degraus) {
        ctx.fillStyle = 'rgba(10,16,22,0.25)';
        ctx.fillRect(x + 5, y + h + 4, w, d);
        ctx.fillStyle = face;
        ctx.fillRect(x, y + d, w, h);
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        for (let gx = x + 10; gx < x + w - 4; gx += 14) ctx.fillRect(gx, y + d, 5, h);
        ctx.fillStyle = topo;
        ctx.fillRect(x, y, w, d);
        ctx.strokeStyle = 'rgba(40,34,18,0.55)'; ctx.lineWidth = 1.8;
        ctx.strokeRect(x, y, w, d);
        ctx.strokeRect(x, y + d, w, h);
      }
      // Pocos de gas no topo gramado.
      for (const [x, y] of [[58, 58], [84, 54], [104, 62]]) {
        ctx.fillStyle = '#475569'; ctx.fillRect(x - 2, y - 6, 4, 10);
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.ellipse(x, y - 9, 3.4, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Frente ativa: lixo colorido sendo compactado no degrau de baixo.
      const lixo = ['#f8fafc', '#2563eb', '#dc2626', '#facc15', '#e2e8f0', '#16a34a', '#f8fafc', '#94a3b8'];
      lixo.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(24 + (i % 4) * 13, 88 + Math.floor(i / 4) * 12, 8, 6);
      });
      // Rampa de terra subindo pela direita, com caminhao nela.
      ctx.fillStyle = '#a08a5e';
      ctx.beginPath();
      ctx.moveTo(104, 140); ctx.lineTo(144, 140); ctx.lineTo(132, 82); ctx.lineTo(112, 82);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(90,72,40,0.6)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save();
      ctx.translate(120, 114); ctx.rotate(-0.30); ctx.scale(0.82, 0.82);
      ctx.fillStyle = '#365314';
      ctx.beginPath(); ctx.roundRect(-22, -8, 34, 16, 3); ctx.fill();
      ctx.fillStyle = '#4d7c0f'; ctx.fillRect(-19, -5, 26, 10);
      ctx.fillStyle = '#1c1917';
      ctx.beginPath(); ctx.roundRect(12, -7, 13, 14, 3); ctx.fill();
      ctx.fillStyle = '#7dd3fc'; ctx.fillRect(19, -4, 5, 8);
      ctx.fillStyle = '#111827';
      for (const [x, y] of [[-14, -10], [-14, 10], [6, -10], [6, 10], [18, -10], [18, 10]]) {
        ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // Lagoa de chorume no pe do morro.
      ctx.fillStyle = '#3f6212';
      ctx.beginPath(); ctx.ellipse(42, 134, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(190,242,100,0.5)';
      ctx.beginPath(); ctx.ellipse(36, 131, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    },
    srv_Incinerador(ctx) {
      baseTerreno(ctx, '#5c4a42'); caixa25d(ctx, 20, 74, 82, 56, 36, { parede: '#e7ddd5', sombra: '#b8a294', teto: '#b03a2e', janelas: 3, corJanela: '#fb923c' }); chamineListrada(ctx, 118, 90, 64);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(60, 118, 10, 0, Math.PI * 2); ctx.fill();
    },
  };
}
