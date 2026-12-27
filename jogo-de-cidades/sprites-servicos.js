// Sprites 2.5D de predios de servico (2 × 2) estilo Cities: Skylines.
import { chamineListrada, placa, desenhosIndustria } from './sprites-industria.js?v=fe5290f';
import { desenhosInfra } from './sprites-infra.js?v=fe5290f';

function cruz(ctx, cx, cy, r, cor = '#dc2626') {
  ctx.fillStyle = cor;
  ctx.fillRect(cx - r / 3, cy - r, (2 * r) / 3, 2 * r);
  ctx.fillRect(cx - r, cy - r / 3, 2 * r, (2 * r) / 3);
}

export function desenhosServicos({ caixa25d, telhadoDuasAguas, arvore, baseTerreno }) {
  return {
    ...desenhosIndustria({ caixa25d, telhadoDuasAguas, arvore, baseTerreno }),
    ...desenhosInfra({ caixa25d, arvore, baseTerreno }),
    srv_Prefeitura(ctx) {
      baseTerreno(ctx, '#cbd5e1');
      caixa25d(ctx, 22, 72, 116, 58, 42, { parede: '#f1f5f9', sombra: '#cbd5e1', teto: '#7c3aed', janelas: 6, corJanela: '#fde047' });
      ctx.fillStyle = '#6d28d9';
      ctx.beginPath();
      ctx.arc(80, 56, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(80, 54, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(80, 54, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(80, 54); ctx.lineTo(80, 47);
      ctx.moveTo(80, 54); ctx.lineTo(85, 57); ctx.stroke();
      ctx.fillStyle = '#475569'; ctx.fillRect(126, 30, 3, 44);
      ctx.fillStyle = '#16a34a'; ctx.fillRect(129, 30, 20, 12);
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(139, 36, 4, 0, Math.PI * 2); ctx.fill();
    },
    srv_Saude(ctx) {
      baseTerreno(ctx, '#cbd5e1');
      caixa25d(ctx, 22, 72, 116, 58, 44, { parede: '#ffffff', sombra: '#cbd5e1', teto: '#e2e8f0', janelas: 6, faixas: true, corJanela: '#7dd3fc' });
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(80, 56, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(74, 42, 12, 28);
      ctx.fillRect(66, 50, 28, 12);
    },
    srv_Educacao(ctx) {
      baseTerreno(ctx, '#699c58');
      ctx.fillStyle = '#2563eb'; ctx.fillRect(94, 60, 44, 78);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.strokeRect(98, 64, 36, 70);
      ctx.beginPath(); ctx.moveTo(98, 99); ctx.lineTo(134, 99); ctx.stroke();
      ctx.beginPath(); ctx.arc(116, 99, 9, 0, Math.PI * 2); ctx.stroke();
      caixa25d(ctx, 18, 72, 68, 62, 34, { parede: '#fef3c7', sombra: '#d6c38d', teto: '#c2410c', janelas: 3 });
      // Bandeira e placa da escola.
      ctx.fillStyle = '#475569'; ctx.fillRect(26, 52, 3, 34);
      ctx.fillStyle = '#16a34a'; ctx.fillRect(29, 52, 18, 11);
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(38, 57.5, 3.5, 0, Math.PI * 2); ctx.fill();
      // Placa com livro aberto (texto nao rasteriza na folha).
      ctx.fillStyle = '#fff7e0'; ctx.fillRect(40, 106, 36, 16);
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.6; ctx.strokeRect(40, 106, 36, 16);
      ctx.fillStyle = '#2563eb';
      ctx.beginPath(); ctx.moveTo(58, 110); ctx.lineTo(46, 108); ctx.lineTo(46, 119); ctx.lineTo(58, 121); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.moveTo(58, 110); ctx.lineTo(70, 108); ctx.lineTo(70, 119); ctx.lineTo(58, 121); ctx.closePath(); ctx.fill();
      arvore(ctx, 32, 136, 11);
    },
    srv_Policia(ctx) {
      baseTerreno(ctx, '#94a3b8');
      caixa25d(ctx, 24, 72, 112, 58, 40, { parede: '#1e3a8a', sombra: '#172554', teto: '#2563eb', janelas: 5, corJanela: '#93c5fd' });
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath(); ctx.arc(80, 54, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(80, 54, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 4.5 : 10;
        const [px, py] = [80 + Math.cos(a) * r, 54 + Math.sin(a) * r];
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(40, 122, 52, 14);
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(40, 128, 52, 5);
      ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(52, 138, 6, 0, Math.PI * 2); ctx.arc(80, 138, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dc2626'; ctx.fillRect(58, 116, 10, 6);
      ctx.fillStyle = '#2563eb'; ctx.fillRect(68, 116, 10, 6);
    },
    srv_Bombeiros(ctx) {
      baseTerreno(ctx, '#94a3b8');
      caixa25d(ctx, 22, 72, 116, 58, 36, { parede: '#b91c1c', sombra: '#7f1d1d', teto: '#dc2626', janelas: 4, corJanela: '#fef08a' });
      ctx.fillStyle = '#1e293b';
      for (let i = 0; i < 3; i++) ctx.fillRect(32 + i * 34, 108, 24, 22);
      ctx.fillStyle = '#991b1b'; ctx.fillRect(124, 34, 12, 72);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(122, 28, 16, 8);
    },
    srv_Parque(ctx) {
      baseTerreno(ctx, '#4ea349');
      // Caminhos curvos, lago com ponte, parquinho, bancos e arvores variadas.
      ctx.strokeStyle = '#e6dec8'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(80, 46); ctx.quadraticCurveTo(56, 94, 80, 148); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, 98); ctx.quadraticCurveTo(80, 76, 144, 98); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.ellipse(112, 126, 25, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.ellipse(103, 120, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(92, 116); ctx.quadraticCurveTo(112, 108, 132, 116); ctx.stroke();
      // Parquinho: escorregador, balanco e areia.
      ctx.fillStyle = '#fde68a'; ctx.fillRect(24, 108, 38, 30);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(28, 112, 10, 10);
      ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(38, 118); ctx.lineTo(52, 132); ctx.stroke();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(48, 112); ctx.lineTo(60, 112);
      ctx.moveTo(51, 112); ctx.lineTo(51, 124); ctx.moveTo(57, 112); ctx.lineTo(57, 124); ctx.stroke();
      ctx.fillStyle = '#2563eb'; ctx.fillRect(47, 124, 14, 4);
      arvore(ctx, 38, 66, 19);
      arvore(ctx, 122, 64, 18, ['#2b5c30', '#3f8041', '#60ab52']);
      arvore(ctx, 36, 92, 12);
      arvore(ctx, 134, 92, 11, ['#4b6b29', '#709638', '#9ec24e']);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(64, 64, 17, 5); ctx.fillRect(86, 140, 17, 5);
      ctx.fillStyle = '#f9a8d4';
      for (const [x, y] of [[58, 84], [96, 60], [70, 128], [128, 104]]) {
        ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
      }
    },
    srv_Praca(ctx) {
      baseTerreno(ctx, '#65a30d');
      // Calcadao claro com desenho radial, coreto, fonte em degraus e canteiros.
      ctx.fillStyle = '#efe9dc'; ctx.fillRect(22, 54, 116, 88);
      ctx.strokeStyle = 'rgba(146,64,14,0.4)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(80, 98, 34, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(80, 98, 20, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(80 + Math.cos(a) * 20, 98 + Math.sin(a) * 20);
        ctx.lineTo(80 + Math.cos(a) * 34, 98 + Math.sin(a) * 34);
        ctx.stroke();
      }
      // Fonte em degraus no centro.
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.arc(80, 98, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(80, 98, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.arc(80, 98, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.4;
        ctx.beginPath(); ctx.moveTo(80, 98);
        ctx.lineTo(80 + Math.cos(a) * 11, 98 + Math.sin(a) * 11); ctx.stroke();
      }
      // Coreto: piso, pilares brancos e telhado conico vermelho.
      ctx.fillStyle = '#d6cdb4';
      ctx.beginPath(); ctx.arc(116, 74, 23, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(116 + Math.cos(a) * 19, 74 + Math.sin(a) * 19, 2.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath(); ctx.arc(116, 74, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(127,29,29,0.8)'; ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(116, 74);
        ctx.lineTo(116 + Math.cos(a) * 16, 74 + Math.sin(a) * 16); ctx.stroke();
      }
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(116, 74, 3.6, 0, Math.PI * 2); ctx.fill();
      // Canteiros floridos e bancos.
      for (const [x, y] of [[34, 66], [34, 124], [116, 126]]) {
        ctx.fillStyle = '#4d7c0f';
        ctx.beginPath(); ctx.roundRect(x - 13, y - 8, 26, 16, 7); ctx.fill();
        ctx.fillStyle = '#f9a8d4';
        for (const [dx, dy] of [[-7, -2], [0, 3], [7, -2]]) {
          ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.8, 0, Math.PI * 2); ctx.fill();
        }
      }
      arvore(ctx, 44, 96, 12);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(58, 128, 18, 5); ctx.fillRect(96, 62, 5, 18);
    },
    srv_Garagem(ctx) {
      baseTerreno(ctx, '#475569');
      caixa25d(ctx, 22, 66, 114, 52, 28, { parede: '#334155', sombra: '#1e293b', teto: '#0ea5e9', janelas: 4, corJanela: '#bae6fd' });
      ctx.fillStyle = '#f59e0b'; ctx.fillRect(38, 112, 84, 22);
      ctx.fillStyle = '#164e63'; for (let i = 0; i < 5; i++) ctx.fillRect(44 + i * 16, 116, 12, 9);
      ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(56, 136, 7, 0, Math.PI * 2); ctx.arc(104, 136, 7, 0, Math.PI * 2); ctx.fill();
    },
    srv_Estacao(ctx) {
      // Do zero: predio com placa e relogio, plataforma, trem nos trilhos.
      // Tres faixas horizontais sem sobreposicao.
      baseTerreno(ctx, '#64748b');
      caixa25d(ctx, 20, 62, 120, 38, 26, { parede: '#fef3c7', sombra: '#d6c38d', teto: '#92400e', janelas: 5, corJanela: '#fef3c7' });
      // Placa com pictograma de trem (texto nao rasteriza na folha).
      ctx.fillStyle = '#fff7e0'; ctx.fillRect(52, 38, 56, 18);
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2; ctx.strokeRect(52, 38, 56, 18);
      ctx.fillStyle = '#0f766e'; ctx.fillRect(60, 43, 30, 8);
      ctx.fillStyle = '#b45309'; ctx.fillRect(90, 43, 12, 8);
      ctx.fillStyle = '#111827';
      for (const x of [66, 80, 96]) { ctx.beginPath(); ctx.arc(x, 53, 2.6, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(30, 48, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(30, 48, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(30, 48); ctx.lineTo(30, 42);
      ctx.moveTo(30, 48); ctx.lineTo(34, 51); ctx.stroke();
      // Marquise sobre a plataforma.
      ctx.fillStyle = '#b45309'; ctx.fillRect(18, 94, 124, 9);
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(18, 94, 124, 3);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(18, 103, 124, 10);
      ctx.fillStyle = '#facc15'; ctx.fillRect(18, 110, 124, 3);
      // Trilhos.
      ctx.fillStyle = '#44403c'; ctx.fillRect(16, 116, 128, 28);
      ctx.fillStyle = '#78716c';
      for (let x = 20; x <= 138; x += 9) ctx.fillRect(x, 118, 4, 24);
      ctx.fillStyle = '#d6d3d1'; ctx.fillRect(16, 122, 128, 3); ctx.fillRect(16, 136, 128, 3);
      // Trem de cima: vagoes com janelas e locomotiva.
      ctx.fillStyle = '#0f766e';
      ctx.beginPath(); ctx.roundRect(22, 120, 92, 21, 6); ctx.fill();
      ctx.fillStyle = '#134e4a'; ctx.fillRect(22, 120, 92, 5);
      ctx.fillStyle = '#fef9c3';
      for (let i = 0; i < 5; i++) ctx.fillRect(30 + i * 17, 128, 12, 8);
      ctx.strokeStyle = 'rgba(19,78,74,0.9)'; ctx.lineWidth = 2;
      for (const x of [52, 82]) {
        ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, 141); ctx.stroke();
      }
      ctx.fillStyle = '#b45309';
      ctx.beginPath(); ctx.roundRect(114, 120, 26, 21, 6); ctx.fill();
      ctx.fillStyle = '#111827'; ctx.fillRect(130, 126, 7, 9);
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(138, 130, 2.6, 0, Math.PI * 2); ctx.fill();
    },
    srv_Metro(ctx) {
      baseTerreno(ctx, '#334155');
      caixa25d(ctx, 26, 78, 108, 48, 22, { parede: '#1d4ed8', sombra: '#1e3a8a', teto: '#3b82f6', janelas: 4, corJanela: '#dbeafe' });
      // Boca do metro: escada descendo e totem com M.
      ctx.fillStyle = '#111827'; ctx.fillRect(48, 112, 64, 30);
      ctx.fillStyle = '#475569';
      for (let i = 0; i < 4; i++) ctx.fillRect(52, 116 + i * 7, 56, 3.5);
      ctx.fillStyle = '#facc15'; ctx.fillRect(48, 112, 64, 3);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(124, 84, 5, 44);
      placa(ctx, 80, 74, '#dc2626', 'M');
    },
    srv_Cemiterio(ctx) {
      baseTerreno(ctx, '#4b7a48');
      // Alameda central, lapides variadas, capela e portao.
      ctx.fillStyle = '#d6cdb4'; ctx.fillRect(72, 48, 16, 100);
      ctx.fillRect(18, 92, 124, 12);
      for (let r = 0; r < 3; r++) {
        for (const x of [28, 46, 98, 116]) {
          const y = 58 + r * 30;
          ctx.fillStyle = r % 2 ? '#cbd5e1' : '#e2e8f0';
          ctx.beginPath(); ctx.roundRect(x, y, 11, 15, 5); ctx.fill();
          ctx.strokeStyle = 'rgba(71,85,105,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
          ctx.fillStyle = 'rgba(71,85,105,0.7)'; ctx.fillRect(x + 3, y + 4, 5, 2);
        }
      }
      caixa25d(ctx, 62, 66, 36, 26, 16, { parede: '#f8fafc', sombra: '#cbd5e1', teto: '#7c2d12', janelas: 1 });
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(80, 40); ctx.lineTo(80, 52); ctx.moveTo(75, 45); ctx.lineTo(85, 45); ctx.stroke();
      arvore(ctx, 26, 132, 13);
      arvore(ctx, 134, 60, 13);
      ctx.fillStyle = '#334155'; ctx.fillRect(70, 142, 4, 8); ctx.fillRect(86, 142, 4, 8);
    },
    srv_EnsinoMedio(ctx) {
      baseTerreno(ctx, '#699c58'); caixa25d(ctx, 18, 70, 84, 60, 38, { parede: '#dbeafe', sombra: '#93c5fd', teto: '#1d4ed8', janelas: 4 });
      ctx.fillStyle = '#d97706'; ctx.fillRect(106, 78, 38, 58);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(110, 82, 30, 50);
      ctx.beginPath(); ctx.arc(125, 107, 8, 0, Math.PI * 2); ctx.stroke();
      arvore(ctx, 128, 62, 11);
    },
    srv_Faculdade(ctx) {
      baseTerreno(ctx, '#5e8f52'); caixa25d(ctx, 18, 72, 124, 58, 44, { parede: '#ede9fe', sombra: '#c4b5fd', teto: '#4c1d95', janelas: 6, corJanela: '#fde047' }); ctx.fillStyle = '#f8fafc';
      for (let i = 0; i < 5; i++) ctx.fillRect(34 + i * 22, 104, 8, 26);
      ctx.fillStyle = '#ede9fe';
      ctx.beginPath();
      ctx.moveTo(28, 104); ctx.lineTo(132, 104); ctx.lineTo(80, 88); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#4c1d95'; ctx.lineWidth = 2; ctx.stroke();
      placa(ctx, 80, 52, '#ede9fe', 'F');
    },
    srv_EscolaCompleta(ctx) {
      baseTerreno(ctx, '#699c58'); caixa25d(ctx, 16, 72, 62, 58, 34, { parede: '#fef3c7', sombra: '#d6c38d', teto: '#c2410c', janelas: 3 }); caixa25d(ctx, 84, 72, 62, 58, 42, { parede: '#dbeafe', sombra: '#93c5fd', teto: '#1d4ed8', janelas: 3 });
      arvore(ctx, 80, 132, 11);
    },
    srv_Crematorio(ctx) {
      baseTerreno(ctx, '#5e7263');
      // Capela com telhado de duas aguas, chamine, jardim e parede de urnas.
      caixa25d(ctx, 20, 70, 78, 52, 30, { parede: '#f5efe4', sombra: '#d8cbb2', teto: '#8d6e63', janelas: 3, corJanela: '#fdba74' });
      telhadoDuasAguas(ctx, 20, 70, 78, 52, 30, '#a1887f', '#6d4c41');
      ctx.strokeStyle = '#f5efe4'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(59, 30); ctx.lineTo(59, 44); ctx.moveTo(53, 36); ctx.lineTo(65, 36); ctx.stroke();
      chamineListrada(ctx, 116, 90, 56);
      // Chama memorial no jardim.
      ctx.fillStyle = '#d6cdb4'; ctx.fillRect(50, 108, 16, 38);
      ctx.fillStyle = '#a89a86';
      ctx.beginPath(); ctx.arc(58, 122, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.ellipse(58, 120, 5, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.ellipse(58, 122, 2.6, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      // Parede de urnas maior, com nichos.
      ctx.fillStyle = '#a89a86'; ctx.fillRect(100, 106, 42, 34);
      ctx.strokeStyle = 'rgba(70,58,44,0.6)'; ctx.lineWidth = 1.6;
      ctx.strokeRect(100, 106, 42, 34);
      ctx.fillStyle = '#f5efe4';
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) ctx.fillRect(104 + c * 10, 110 + r * 10, 7, 7);
      arvore(ctx, 32, 126, 14);
      arvore(ctx, 132, 58, 11);
      ctx.fillStyle = '#f9a8d4';
      for (const [x, y] of [[24, 108], [40, 140], [78, 132], [92, 116]]) {
        ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
      }
    },
    srv_TerminalDeCarga(ctx) {
      baseTerreno(ctx, '#6e6257'); caixa25d(ctx, 16, 70, 128, 58, 32, { parede: '#d7ccc8', sombra: '#a1887f', teto: '#4e342e', janelas: 4 });
      for (const [x, c] of [[28, '#2563eb'], [62, '#dc2626'], [96, '#16a34a']]) {
      ctx.fillStyle = c; ctx.fillRect(x, 112, 30, 18); ctx.fillStyle = 'rgba(255,255,255,0.35)';
        for (let i = 4; i < 30; i += 7) ctx.fillRect(x + i, 114, 3, 14);
      }
    },
    srv_PostoSaude(ctx) {
      baseTerreno(ctx, '#cbd5e1'); caixa25d(ctx, 36, 78, 88, 50, 32, { parede: '#ffffff', sombra: '#cbd5e1', teto: '#fca5a5', janelas: 4, faixas: true, corJanela: '#7dd3fc' }); cruz(ctx, 80, 71, 14);
    },
    srv_PostoPolicial(ctx) {
      baseTerreno(ctx, '#94a3b8'); caixa25d(ctx, 36, 78, 88, 50, 32, { parede: '#1e3a8a', sombra: '#172554', teto: '#2563eb', janelas: 4, corJanela: '#93c5fd' });
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath(); ctx.arc(80, 71, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(80, 71, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 4.5 : 10;
        const [px, py] = [80 + Math.cos(a) * r, 71 + Math.sin(a) * r];
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    },
    srv_PostoBombeiros(ctx) {
      baseTerreno(ctx, '#94a3b8'); caixa25d(ctx, 36, 78, 88, 50, 30, { parede: '#b91c1c', sombra: '#7f1d1d', teto: '#dc2626', janelas: 3, corJanela: '#fef08a' }); ctx.fillStyle = '#1e293b';
      ctx.fillRect(52, 106, 24, 22); ctx.fillRect(86, 106, 24, 22);
    },
      };
}
