/* Dibujos de muestra de los productos.
   En el sistema real cada tienda sube la foto de sus productos;
   en la muestra usamos estos dibujos para que se vea como quedaría. */
(function () {
  'use strict';
  const L = '#15215a'; // color de las líneas
  const svg = (c) => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${c}</svg>`;

  // Platos con granos, azúcar, etc.
  const plato = (relleno, puntos, borde) => svg(`
    <path d="M12 34c0-9 9-15 20-15s20 6 20 15z" fill="${relleno}" stroke="${L}" stroke-width="1.6"/>
    ${puntos.map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')}
    <path d="M7 33h50c-1 10-11 18-25 18S8 43 7 33z" fill="${borde}" stroke="${L}" stroke-width="1.6"/>
    <path d="M14 39c4 4 10 6 18 6" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>`);
  const salpicado = (c1, c2, r) => { const p = []; const pos = [[20, 30], [26, 26], [32, 24], [38, 26], [44, 30], [24, 31], [30, 29], [36, 30], [41, 32], [28, 33], [34, 33], [18, 33], [46, 33]]; pos.forEach(([x, y], i) => p.push([x, y, r, i % 2 ? c1 : c2])); return p; };

  const botella = (liquido, tapa, etiqueta, alta) => svg(`
    <rect x="27" y="${alta ? 4 : 7}" width="10" height="6" rx="1.5" fill="${tapa}" stroke="${L}" stroke-width="1.6"/>
    <path d="M28 ${alta ? 10 : 13}h8v4c5 3 7 7 7 12v22a5 5 0 01-5 5H26a5 5 0 01-5-5V29c0-5 2-9 7-12z" fill="${liquido}" stroke="${L}" stroke-width="1.6"/>
    <rect x="21" y="33" width="22" height="11" fill="${etiqueta}" stroke="${L}" stroke-width="1.4"/>
    <path d="M25 20c-1 2-1 5-1 8" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>`);

  const caja = (color, franja, ventana) => svg(`
    <path d="M18 16l7-8h14l7 8v40H18z" fill="#fff" stroke="${L}" stroke-width="1.6"/>
    <path d="M18 16h28" fill="none" stroke="${L}" stroke-width="1.6"/>
    <path d="M18 30h28v16H18z" fill="${color}" stroke="${L}" stroke-width="1.4"/>
    <path d="M18 22h28" stroke="${franja}" stroke-width="4"/>
    ${ventana || ''}`);

  const paquete = (color, oscuro, dibujo) => svg(`
    <path d="M14 10h36l-3 6 3 6v26l-3 6 3 6H14l3-6-3-6V22l3-6z" fill="${color}" stroke="${L}" stroke-width="1.6"/>
    <ellipse cx="32" cy="34" rx="11" ry="10" fill="#fff" stroke="${oscuro}" stroke-width="1.6"/>
    ${dibujo}`);

  const taza = (liquido, extra) => svg(`
    ${extra || ''}
    <path d="M13 28h32v8c0 9-7 16-16 16s-16-7-16-16z" fill="#fff" stroke="${L}" stroke-width="1.6"/>
    <ellipse cx="29" cy="28" rx="16" ry="4" fill="${liquido}" stroke="${L}" stroke-width="1.6"/>
    <path d="M45 32h3a6 6 0 010 12h-4" fill="none" stroke="${L}" stroke-width="2"/>
    <path d="M10 54h38" stroke="${L}" stroke-width="2"/>`);

  const vapor = '<path d="M22 22c-2-3 2-5 0-8M30 22c-2-3 2-5 0-8M38 22c-2-3 2-5 0-8" fill="none" stroke="#9aa6c8" stroke-width="1.8"/>';

  const D = {
    arroz: plato('#fffdf6', salpicado('#f1ece0', '#ffffff', 2.2), '#f6914f'),
    lenteja: plato('#e8a33d', salpicado('#d68a1e', '#f2bd5c', 2.4), '#f3b25b'),
    frijol: plato('#9c3d2a', salpicado('#7c2a1c', '#b85640', 2.8), '#f28a3c'),
    azucar: plato('#ffffff', salpicado('#eef3ff', '#ffffff', 1.6), '#4f9bea'),
    aceite: botella('#ffd23f', '#f6a21e', '#ffef9a'),
    pasta: svg(`<g stroke="${L}" stroke-width="1.5">${[[10, 40, -35], [18, 30, -35], [26, 44, -35], [30, 30, -35], [38, 42, -35]].map(([x, y, a]) => `<g transform="rotate(${a} ${x + 9} ${y + 4})"><rect x="${x}" y="${y}" width="20" height="9" rx="4" fill="#f7c25a"/><path d="M${x + 5} ${y + 1}v7M${x + 10} ${y + 1}v7M${x + 15} ${y + 1}v7" stroke="#d99a2b" stroke-width="1.2"/></g>`).join('')}</g>`),
    huevo: svg(`<ellipse cx="24" cy="38" rx="12" ry="15" fill="#f5c49a" stroke="${L}" stroke-width="1.6"/><ellipse cx="41" cy="40" rx="11" ry="13" fill="#f0b582" stroke="${L}" stroke-width="1.6"/><path d="M18 30c1-4 3-6 6-7" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.2"/>`),
    leche: caja('#e6f1ff', '#4f9bea', `<circle cx="32" cy="38" r="5" fill="#fff" stroke="${L}" stroke-width="1.3"/><circle cx="30" cy="37" r="1" fill="${L}"/><circle cx="34" cy="37" r="1" fill="${L}"/>`),
    queso: svg(`<path d="M8 40l30-20 18 12v14H8z" fill="#ffd54d" stroke="${L}" stroke-width="1.6"/><path d="M8 40h48" stroke="${L}" stroke-width="1.6"/><path d="M8 40v6h48" fill="#f6b92b" stroke="${L}" stroke-width="1.6"/><circle cx="24" cy="36" r="2.6" fill="#f2b326"/><circle cx="36" cy="30" r="2" fill="#f2b326"/><circle cx="44" cy="37" r="2.8" fill="#f2b326"/>`),
    yogur: svg(`<path d="M16 22h32l-4 32H20z" fill="#fff" stroke="${L}" stroke-width="1.6"/><ellipse cx="32" cy="22" rx="16" ry="4" fill="#f4f8ff" stroke="${L}" stroke-width="1.6"/><path d="M18 34h28l-1 8H19z" fill="#bfe4ff"/><path d="M36 21l12-14" stroke="${L}" stroke-width="2.2"/><ellipse cx="34" cy="22" rx="3" ry="1.6" fill="#d5e3f5" stroke="${L}" stroke-width="1.2"/>`),
    gaseosa: botella('#e2352b', '#b81e16', '#ffffff', true),
    gaseosaGrande: botella('#4b2717', '#e2352b', '#e2352b', true),
    agua: botella('#d7f0ff', '#2f7de1', '#4f9bea', true),
    jugo: svg(`<path d="M20 16h24v40H20z" fill="#ffb03a" stroke="${L}" stroke-width="1.6"/><path d="M20 16l4-6h16l4 6" fill="#ffd27a" stroke="${L}" stroke-width="1.6"/><circle cx="32" cy="36" r="8" fill="#ff7a1a" stroke="${L}" stroke-width="1.3"/><path d="M32 28c2-3 5-3 6-2" fill="none" stroke="#2f9d50" stroke-width="2"/><path d="M38 10l4-6" stroke="${L}" stroke-width="2"/>`),
    panTajado: svg(`<path d="M10 30c0-10 8-16 22-16s22 6 22 16v20H10z" fill="#e7a35a" stroke="${L}" stroke-width="1.6"/><path d="M16 32c0-7 6-11 16-11s16 4 16 11v18H16z" fill="#fbe6c0" stroke="#d58f45" stroke-width="1.4"/><path d="M22 36h2M30 40h2M38 35h2M26 45h2" stroke="#e0b47a" stroke-width="2"/>`),
    panBono: svg(`<ellipse cx="32" cy="40" rx="20" ry="13" fill="#f3c26b" stroke="${L}" stroke-width="1.6"/><path d="M14 38c5-12 31-12 36 0" fill="#e8a443"/><path d="M22 32c3-3 8-4 12-3" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.2"/>`),
    mogolla: svg(`<ellipse cx="32" cy="40" rx="21" ry="14" fill="#b9733a" stroke="${L}" stroke-width="1.6"/><path d="M22 34l6 10M32 32l4 12M40 34l2 9" stroke="#8a4f20" stroke-width="1.8"/><circle cx="26" cy="30" r="1" fill="#f3d9a6"/><circle cx="36" cy="29" r="1" fill="#f3d9a6"/><circle cx="44" cy="36" r="1" fill="#f3d9a6"/>`),
    papa: svg(`<path d="M12 36c0-11 9-18 21-18 12 0 19 7 19 16 0 11-9 18-21 18-11 0-19-6-19-16z" fill="#d9a35f" stroke="${L}" stroke-width="1.6"/><circle cx="24" cy="30" r="1.4" fill="#9c6a2e"/><circle cx="38" cy="38" r="1.4" fill="#9c6a2e"/><circle cx="30" cy="44" r="1.2" fill="#9c6a2e"/><circle cx="42" cy="28" r="1.2" fill="#9c6a2e"/>`),
    tomate: svg(`<circle cx="32" cy="37" r="18" fill="#ef3b2d" stroke="${L}" stroke-width="1.6"/><path d="M32 20l-6-4 3 6-7 0 6 3-3 5 7-4 7 4-3-5 6-3-7 0 3-6z" fill="#3aa356" stroke="${L}" stroke-width="1.2"/><path d="M21 32c1-4 4-7 8-8" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.4"/>`),
    cebolla: svg(`<path d="M32 12c2 6 18 12 18 26 0 10-8 16-18 16S14 48 14 38c0-14 16-20 18-26z" fill="#c76bb2" stroke="${L}" stroke-width="1.6"/><path d="M32 16c-4 10-8 18-8 26M32 16c4 10 8 18 8 26" fill="none" stroke="#9a4a88" stroke-width="1.4"/><path d="M28 54l4 4 4-4" fill="none" stroke="${L}" stroke-width="1.6"/>`),
    platano: svg(`<path d="M10 22c4 18 20 30 42 26l2-4c-18 2-32-8-38-24z" fill="#ffd84d" stroke="${L}" stroke-width="1.6"/><path d="M16 20l-6 2 2 4" fill="#4f7a2a" stroke="${L}" stroke-width="1.4"/><path d="M20 30c6 8 14 12 24 13" fill="none" stroke="#e8b81a" stroke-width="1.8"/>`),
    papas: paquete('#ffcf2e', '#e7a400', `<path d="M24 34c2-5 6-6 8-3 2-4 7-3 8 2-3 5-13 6-16 1z" fill="#f6b23b" stroke="${L}" stroke-width="1.2"/><path d="M14 16h36M14 52h36" stroke="#e7a400" stroke-width="1.4"/>`),
    chocolatina: svg(`<rect x="10" y="20" width="44" height="26" rx="3" fill="#6b3a1e" stroke="${L}" stroke-width="1.6"/><path d="M10 26h44v14H10z" fill="#e2352b"/><path d="M20 26v14M44 26v14" stroke="#b81e16" stroke-width="1.2"/><text x="32" y="36" font-size="7" font-family="sans-serif" font-weight="700" fill="#fff" text-anchor="middle">CHOCO</text>`),
    galletas: svg(`<rect x="10" y="22" width="44" height="22" rx="10" fill="#4f9bea" stroke="${L}" stroke-width="1.6"/><circle cx="24" cy="33" r="7" fill="#e8b06a" stroke="${L}" stroke-width="1.3"/><circle cx="40" cy="33" r="7" fill="#e8b06a" stroke="${L}" stroke-width="1.3"/><circle cx="22" cy="31" r="1" fill="#7a4a1d"/><circle cx="26" cy="35" r="1" fill="#7a4a1d"/><circle cx="40" cy="31" r="1" fill="#7a4a1d"/><circle cx="42" cy="35" r="1" fill="#7a4a1d"/>`),
    bombon: svg(`<path d="M32 40v20" stroke="${L}" stroke-width="2.4"/><circle cx="32" cy="26" r="15" fill="#ff6fa4" stroke="${L}" stroke-width="1.6"/><path d="M32 26m-9 0a9 9 0 0118 0 6 6 0 01-12 0 3 3 0 016 0" fill="none" stroke="#fff" stroke-width="2.2"/>`),
    jabon: svg(`<rect x="12" y="24" width="40" height="22" rx="10" fill="#9fe0d6" stroke="${L}" stroke-width="1.6"/><ellipse cx="32" cy="34" rx="11" ry="5" fill="#c9f1ea"/><circle cx="18" cy="18" r="4" fill="#fff" stroke="#9aa6c8" stroke-width="1.2"/><circle cx="27" cy="14" r="2.5" fill="#fff" stroke="#9aa6c8" stroke-width="1.2"/><circle cx="44" cy="18" r="3" fill="#fff" stroke="#9aa6c8" stroke-width="1.2"/>`),
    papel: svg(`<rect x="12" y="16" width="28" height="36" rx="4" fill="#fff" stroke="${L}" stroke-width="1.6"/><ellipse cx="26" cy="16" rx="14" ry="5" fill="#f2f5fb" stroke="${L}" stroke-width="1.6"/><ellipse cx="26" cy="16" rx="4" ry="1.6" fill="#c9d3e8"/><rect x="28" y="22" width="26" height="30" rx="4" fill="#e9f3ff" stroke="${L}" stroke-width="1.6"/><ellipse cx="41" cy="22" rx="13" ry="4.5" fill="#fff" stroke="${L}" stroke-width="1.6"/>`),
    detergente: svg(`<path d="M14 18h36v36H14z" fill="#2f7de1" stroke="${L}" stroke-width="1.6"/><path d="M14 18l4-8h28l4 8" fill="#5aa0f2" stroke="${L}" stroke-width="1.6"/><circle cx="32" cy="36" r="9" fill="#fff" stroke="${L}" stroke-width="1.3"/><circle cx="29" cy="34" r="2.5" fill="#bfe4ff"/><circle cx="35" cy="38" r="2" fill="#bfe4ff"/>`),
    tinto: taza('#5b3218', vapor),
    aromatica: taza('#f4c430', vapor + '<path d="M46 14l6-6M46 14l2 6" stroke="#3aa356" stroke-width="2"/>'),
    // Insumos
    sobre: svg(`<rect x="14" y="16" width="30" height="34" rx="3" fill="#dff3b0" stroke="${L}" stroke-width="1.6" transform="rotate(-10 29 33)"/><path d="M22 30l10 6 8-10" fill="none" stroke="#3aa356" stroke-width="2" transform="rotate(-10 29 33)"/><path d="M44 12l4-6" stroke="${L}" stroke-width="1.6"/>`),
    bolsa: svg(`<path d="M16 18l4-8 5 0 1 8h12l1-8 5 0 4 8v34a3 3 0 01-3 3H19a3 3 0 01-3-3z" fill="#fff" stroke="${L}" stroke-width="1.6"/><path d="M26 18c0 4 12 4 12 0" fill="none" stroke="${L}" stroke-width="1.6"/>`),
    cafe: svg(`<path d="M16 14h32l2 40H14z" fill="#c78a4a" stroke="${L}" stroke-width="1.6"/><path d="M16 14l4-6h24l4 6" fill="#a96c30" stroke="${L}" stroke-width="1.6"/><ellipse cx="32" cy="34" rx="6" ry="8" fill="#5b3218" stroke="${L}" stroke-width="1.3"/><path d="M32 27c-2 5 2 9 0 14" fill="none" stroke="#c78a4a" stroke-width="1.5"/>`),
    mezclador: svg(`<path d="M14 50L46 14" stroke="${L}" stroke-width="7"/><path d="M14 50L46 14" stroke="#e08a3a" stroke-width="4.4"/><path d="M22 54L54 18" stroke="${L}" stroke-width="7"/><path d="M22 54L54 18" stroke="#e08a3a" stroke-width="4.4"/>`),
    vaso: svg(`<path d="M17 16h30l-4 40H21z" fill="#fff" stroke="${L}" stroke-width="1.6"/><path d="M15 12h34v5H15z" fill="#fff" stroke="${L}" stroke-width="1.6"/><path d="M19 30h26l-1 10H20z" fill="#e9f3ff" stroke="${L}" stroke-width="1.2"/>`),
  };

  const PRODUCTOS = {
    'Arroz 500 g': 'arroz', 'Lenteja 500 g': 'lenteja', 'Fríjol 500 g': 'frijol', 'Azúcar 1 kg': 'azucar', 'Aceite 1 L': 'aceite', 'Pasta 250 g': 'pasta',
    'Huevo AA (unidad)': 'huevo', 'Leche entera 1 L': 'leche', 'Queso campesino 250 g': 'queso', 'Yogur 200 g': 'yogur',
    'Gaseosa 400 ml': 'gaseosa', 'Agua 600 ml': 'agua', 'Jugo en caja 200 ml': 'jugo', 'Gaseosa 1,5 L': 'gaseosaGrande',
    'Pan tajado': 'panTajado', 'Pan de bono': 'panBono', 'Mogolla': 'mogolla',
    'Papa pastusa (libra)': 'papa', 'Tomate (libra)': 'tomate', 'Cebolla cabezona (libra)': 'cebolla', 'Plátano (unidad)': 'platano',
    'Papas fritas 45 g': 'papas', 'Chocolatina': 'chocolatina', 'Galletas paquete': 'galletas', 'Bombón (unidad)': 'bombon',
    'Jabón de baño': 'jabon', 'Papel higiénico x4': 'papel', 'Detergente 500 g': 'detergente', 'Tinto': 'tinto', 'Aromática': 'aromatica',
    'Vaso desechable 7 oz': 'vaso', 'Mezclador': 'mezclador', 'Café molido': 'cafe', 'Aromática en sobre': 'sobre', 'Bolsa plástica': 'bolsa',
  };

  window.ILUS = { dibujo: (clave) => D[clave] || '', claveDe: (nombre) => PRODUCTOS[nombre] || '' };
})();
