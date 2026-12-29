/* Sistema de inventario y ventas · Versión de muestra · Koru Studio
   Los datos se guardan solo en este navegador (localStorage). */
(function () {
  'use strict';

  const TIENDA = { nombre: 'Tienda Doña Rosa', ciudad: 'Bogotá', inicial: 'R', prefijo: 'DR' };
  const CLAVE = 'koru-inventario-demo-v5';
  const METODOS = ['Efectivo', 'Nequi', 'Daviplata', 'Transferencia', 'Tarjeta', 'Fiado'];
  const CATS = ['Granos', 'Lácteos y huevos', 'Bebidas', 'Panadería', 'Fruver', 'Mecato', 'Aseo', 'Cafetería'];
  const COLORES = { 'Granos': ['#fdf0dc', '#9a5b0b'], 'Lácteos y huevos': ['#e6f1ff', '#1f4fa8'], 'Bebidas': ['#e2f6f8', '#0d6c78'], 'Panadería': ['#fbe9de', '#a2471a'], 'Fruver': ['#e5f5e8', '#21733a'], 'Mecato': ['#f6e8fb', '#7a3896'], 'Aseo': ['#e9edfb', '#3b4bb0'], 'Cafetería': ['#f1e7df', '#6b4226'] };
  const MESES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const IMPRESORAS = ['Térmica de la caja', 'Térmica Bluetooth', 'Impresora normal'];
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  /* ---------- Utilidades ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plata = (n) => (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n || 0)).toLocaleString('es-CO');
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  function fechaISO(d) { const z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; }
  const hoyISO = () => fechaISO(new Date());
  const diaLocal = (iso) => fechaISO(new Date(iso));
  const hora = (iso) => new Date(iso).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
  const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const fechaLarga = (iso) => mayus(new Date(iso).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }));
  const diaCorto = (dia) => mayus(new Date(dia + 'T12:00').toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric' }));
  const num = (v) => { const n = Number(String(v).replace(/[^\d.-]/g, '')); return isFinite(n) ? n : 0; };

  const IC = {
    inicio: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    vender: '<path d="M3 4h2l2.4 11h11.2L21 7H6.2"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
    productos: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
    fiado: '<path d="M4 4h12l4 4v12H4z"/><path d="M8 11h8M8 15h5"/>',
    mas: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    caja: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
    reportes: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    movimientos: '<path d="M4 7h13l-3-3M20 17H7l3 3"/>',
    salir: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    buscar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
    mas2: '<path d="M12 5v14M5 12h14"/>',
    alerta: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
    dueno: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    empleado: '<path d="M7 7h10v4a5 5 0 01-10 0z"/><path d="M9 3h6l1 4H8z"/><path d="M5 21c1.2-3 3.8-5 7-5s5.8 2 7 5"/>',
    descarga: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    reiniciar: '<path d="M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5"/>',
    escanear: '<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/><path d="M8 8v8M11 8v8M14 8v8M17 8v8"/>',
    foto: '<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8 5l1.5-2h5L16 5"/>',
    candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    comprobantes: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    configuracion: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    imprimir: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    correo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    whatsapp: '<path d="M4 20l1.3-3.9A8 8 0 1112 20a8 8 0 01-4.1-1.1z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1a4 4 0 01-2-2l1-1-1-2z"/>',
    listo: '<path d="M5 12l5 5 9-10"/>',
    'bajo': '<path d="M6 9l6 6 6-6"/>',
    'arriba-chico': '<path d="M6 15l6-6 6 6"/>',
    'der': '<path d="M9 6l6 6-6 6"/>',
    'izq': '<path d="M15 6l-6 6 6 6"/>',
    'flecha': '<path d="M4 12h15M13 6l6 6-6 6"/>',
    'arriba': '<path d="M12 20V5M6 11l6-6 6 6"/>',
    'abajo': '<path d="M12 4v15M6 13l6 6 6-6"/>',
    'ajuste': '<path d="M12 4v8M8 8h8M8 18h8"/>',
    'archivo': '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9M10 13h4"/>',
    'ordenar': '<path d="M8 9l4-4 4 4M8 15l4 4 4-4"/>',
    'monedas': '<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v4c0 1.7 2.7 3 6 3s6-1.3 6-3V7M3 11v4c0 1.7 2.7 3 6 3 1 0 2-.1 2.8-.4"/><ellipse cx="17" cy="15" rx="4.5" ry="2.3"/><path d="M12.5 15v3c0 1.3 2 2.3 4.5 2.3s4.5-1 4.5-2.3v-3"/>',
    'billetera': '<path d="M4 7h15a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h11"/><path d="M16 12h5v4h-5a2 2 0 010-4z"/>',
    'canasta': '<path d="M3 10h18l-2 10H5z"/><path d="M8 10l4-6 4 6M9 14v3M12 14v3M15 14v3"/>',
    'check': '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    'caja-reg': '<rect x="4" y="12" width="16" height="8" rx="2"/><path d="M6 12l1-6h10l1 6M9 3h6v3H9zM8 16h2M14 16h2"/>',
    'numeral': '<path d="M9 4L7 20M17 4l-2 16M4 9h16M3 15h16"/>',
    'nota': '<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5M8 9h8M8 13h4"/>',
    'dolar': '<path d="M12 3v18M16.5 7.5c-1-1.5-2.6-2-4.5-2-2.5 0-4 1.3-4 3.2 0 4.5 9 2.5 9 7 0 2-1.8 3.3-4.5 3.3-2 0-3.8-.8-4.6-2.3"/>',
    'campana': '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 20a2 2 0 004 0"/>',
    'celular': '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
    'lapiz': '<path d="M4 20l4-1L19 8l-3-3L5 16z"/><path d="M14 7l3 3"/>',
    'caneca': '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    'excel': '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12l5 6M14 12l-5 6"/>',
    'pdf': '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 17v-5h1.5a1.5 1.5 0 010 3H9"/>',
  };
  const ic = (n) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

  /* Cuadrito del producto: foto si tiene, si no la inicial con el color de su categoría */
  function cuadro(p, grande) {
    const [fondo, letra] = COLORES[p.cat] || ['#eef5fb', '#253c96'];
    const cls = 'avatar' + (grande ? ' avatar--grande' : '');
    if (p.foto) return `<span class="${cls} avatar--foto"><img src="${p.foto}" alt=""></span>`;
    return `<span class="${cls}" style="background:${fondo};color:${letra}">${esc((p.nombre || '?').trim().charAt(0).toUpperCase())}</span>`;
  }

  /* ---------- Datos de muestra ---------- */
  function semilla() {
    const P = [
      ['Arroz 500 g', 'Granos', 2100, 2800, 34, 10, 'Distribuidora El Granero'],
      ['Lenteja 500 g', 'Granos', 2600, 3500, 18, 8, 'Distribuidora El Granero'],
      ['Fríjol 500 g', 'Granos', 4200, 5500, 6, 8, 'Distribuidora El Granero'],
      ['Azúcar 1 kg', 'Granos', 3600, 4600, 22, 8, 'Distribuidora El Granero'],
      ['Aceite 1 L', 'Granos', 7800, 9800, 12, 6, 'Distribuidora El Granero'],
      ['Pasta 250 g', 'Granos', 1300, 1900, 40, 12, 'Distribuidora El Granero'],
      ['Huevo AA (unidad)', 'Lácteos y huevos', 480, 700, 96, 30, 'Avícola San Juan'],
      ['Leche entera 1 L', 'Lácteos y huevos', 3400, 4300, 9, 12, 'Lácteos La Pradera'],
      ['Queso campesino 250 g', 'Lácteos y huevos', 4800, 6500, 7, 5, 'Lácteos La Pradera'],
      ['Yogur 200 g', 'Lácteos y huevos', 1700, 2500, 0, 6, 'Lácteos La Pradera'],
      ['Gaseosa 400 ml', 'Bebidas', 1600, 2500, 48, 12, 'Bebidas del Centro'],
      ['Agua 600 ml', 'Bebidas', 900, 1500, 30, 12, 'Bebidas del Centro'],
      ['Jugo en caja 200 ml', 'Bebidas', 1100, 1800, 26, 10, 'Bebidas del Centro'],
      ['Gaseosa 1,5 L', 'Bebidas', 3900, 5200, 4, 6, 'Bebidas del Centro'],
      ['Pan tajado', 'Panadería', 3800, 5000, 11, 5, 'Panadería La Espiga'],
      ['Pan de bono', 'Panadería', 600, 1000, 25, 10, 'Panadería La Espiga'],
      ['Mogolla', 'Panadería', 400, 700, 30, 10, 'Panadería La Espiga'],
      ['Papa pastusa (libra)', 'Fruver', 1100, 1600, 40, 15, 'Plaza de mercado'],
      ['Tomate (libra)', 'Fruver', 1800, 2600, 14, 8, 'Plaza de mercado'],
      ['Cebolla cabezona (libra)', 'Fruver', 1400, 2000, 3, 8, 'Plaza de mercado'],
      ['Plátano (unidad)', 'Fruver', 700, 1100, 24, 10, 'Plaza de mercado'],
      ['Papas fritas 45 g', 'Mecato', 1400, 2200, 35, 10, 'Distribuidora Pasabocas'],
      ['Chocolatina', 'Mecato', 800, 1300, 50, 15, 'Distribuidora Pasabocas'],
      ['Galletas paquete', 'Mecato', 1500, 2300, 21, 8, 'Distribuidora Pasabocas'],
      ['Bombón (unidad)', 'Mecato', 150, 300, 120, 30, 'Distribuidora Pasabocas'],
      ['Jabón de baño', 'Aseo', 2100, 3000, 15, 6, 'Aseo Total'],
      ['Papel higiénico x4', 'Aseo', 4900, 6500, 8, 6, 'Aseo Total'],
      ['Detergente 500 g', 'Aseo', 3800, 5200, 2, 5, 'Aseo Total'],
      ['Tinto', 'Cafetería', 300, 1000, 999, 0, ''],
      ['Aromática', 'Cafetería', 250, 1000, 999, 0, ''],
    ];
    const sinCodigo = ['Fruver', 'Panadería', 'Cafetería'];
    let n = 0;
    const productos = P.map((p, i) => ({ id: 'p' + (i + 1), nombre: p[0], cat: p[1], costo: p[2], precio: p[3], stock: p[4], min: p[5], proveedor: p[6], foto: '',
      codigo: sinCodigo.includes(p[1]) ? `${TIENDA.prefijo}-${String(++n).padStart(4, '0')}` : String(7702000000000 + i * 1371), receta: [], ilus: window.ILUS ? window.ILUS.claveDe(p[0]) : '' }));
    const insumos = [
      { id: 'i1', nombre: 'Vaso desechable 7 oz', unidad: 'und.', stock: 140, min: 50, costo: 60 },
      { id: 'i2', nombre: 'Mezclador', unidad: 'und.', stock: 35, min: 50, costo: 20 },
      { id: 'i3', nombre: 'Café molido', unidad: 'g', stock: 1800, min: 500, costo: 25 },
      { id: 'i4', nombre: 'Aromática en sobre', unidad: 'und.', stock: 22, min: 10, costo: 150 },
      { id: 'i5', nombre: 'Bolsa plástica', unidad: 'und.', stock: 600, min: 200, costo: 15 },
    ];
    insumos.forEach((i) => (i.ilus = window.ILUS ? window.ILUS.claveDe(i.nombre) : ''));
    productos.find((p) => p.nombre === 'Tinto').receta = [{ iid: 'i1', cant: 1 }, { iid: 'i2', cant: 1 }, { iid: 'i3', cant: 10 }];
    productos.find((p) => p.nombre === 'Aromática').receta = [{ iid: 'i1', cant: 1 }, { iid: 'i2', cant: 1 }, { iid: 'i4', cant: 1 }];
    const clientes = [
      { id: 'c1', nombre: 'Don Jaime', tel: '310 555 0101' },
      { id: 'c2', nombre: 'Señora Marta', tel: '311 555 0102' },
      { id: 'c3', nombre: 'Andrés (el del taller)', tel: '312 555 0103' },
      { id: 'c4', nombre: 'Luz Dary', tel: '313 555 0104' },
    ];
    let s = 42; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const ventas = [], fiados = [], movimientos = [], cajas = [];
    const ahora = new Date();
    const populares = [0, 5, 6, 7, 10, 11, 14, 15, 16, 17, 18, 20, 21, 22, 24, 28, 28, 29];
    for (let d = 364; d >= 0; d--) {
      const dia = new Date(ahora); dia.setDate(ahora.getDate() - d);
      const iso = fechaISO(dia);
      if (dia.getDay() === 0 && r() < 0.3) continue; // algunos domingos no abre
      const temporada = 1 + 0.25 * Math.sin((dia.getMonth() / 12) * Math.PI * 2) + (dia.getMonth() === 11 ? 0.35 : 0);
      const nVentas = Math.round((9 + Math.floor(r() * 10)) * temporada);
      const delDia = [];
      for (let v = 0; v < nVentas; v++) {
        const h = new Date(dia); h.setHours(7 + Math.floor(r() * 13), Math.floor(r() * 60), 0, 0);
        if (d === 0 && h > ahora) continue;
        const items = []; const nItems = 1 + Math.floor(r() * 3);
        for (let k = 0; k < nItems; k++) {
          const idx = r() < 0.75 ? populares[Math.floor(r() * populares.length)] : Math.floor(r() * productos.length);
          const p = productos[idx];
          if (p.nombre.startsWith('Yogur') && d < 4) continue;
          const cant = p.precio < 1200 ? 1 + Math.floor(r() * 4) : 1 + Math.floor(r() * 2);
          const ya = items.find((x) => x.pid === p.id);
          if (ya) ya.cant += cant; else items.push({ pid: p.id, nombre: p.nombre, cant, precio: p.precio, costo: p.costo });
        }
        if (!items.length) continue;
        const total = items.reduce((a, x) => a + x.cant * x.precio, 0);
        const x = r();
        let metodo = x < 0.55 ? 'Efectivo' : x < 0.75 ? 'Nequi' : x < 0.85 ? 'Daviplata' : x < 0.92 ? 'Tarjeta' : x < 0.96 ? 'Transferencia' : 'Fiado';
        if (metodo === 'Fiado' && d > 30) metodo = 'Efectivo';
        const ru = r();
        const venta = { id: uid(), fecha: h.toISOString(), items, total, metodo, usuario: ru < 0.5 ? 'Rosa' : ru < 0.78 ? 'Camila' : 'Sofía' };
        if (metodo === 'Efectivo') { const billetes = [2000, 5000, 10000, 20000, 50000, 100000]; venta.recibido = r() < 0.4 ? total : (billetes.find((b) => b >= total) || Math.ceil(total / 1000) * 1000); }
        if (metodo === 'Fiado') {
          const c = clientes[Math.floor(r() * clientes.length)]; venta.cliente = c.id;
          fiados.push({ id: uid(), cid: c.id, fecha: venta.fecha, tipo: 'cargo', monto: total, nota: 'Venta fiada' });
        }
        ventas.push(venta); delDia.push(venta);
      }
      // Caja del día: abre con base de $50.000
      const abre = new Date(dia); abre.setHours(6, 50, 0, 0);
      const caja = { dia: iso, abierta: abre.toISOString(), base: 50000, abrio: r() < 0.6 ? 'Rosa' : r() < 0.5 ? 'Camila' : 'Sofía' };
      if (d > 0) {
        const efectivo = delDia.filter((v) => v.metodo === 'Efectivo').reduce((a, v) => a + v.total, 0);
        const cierra = new Date(dia); cierra.setHours(21, 5, 0, 0);
        const dif = r() < 0.85 ? 0 : (r() < 0.5 ? -1 : 1) * (1 + Math.floor(r() * 5)) * 1000;
        Object.assign(caja, { cerrada: cierra.toISOString(), cerro: 'Rosa', esperado: caja.base + efectivo, contado: caja.base + efectivo + dif });
        if (d <= 30) { const e = 120 + Math.floor(r() * 60); const falta = r() < 0.8 ? 0 : 1 + Math.floor(r() * 3); caja.conteo = [{ iid: 'i1', nombre: 'Vaso desechable 7 oz', esperado: e, contado: e - falta }]; }
      }
      cajas.push(caja);
    }
    fiados.filter((f, i) => i % 3 === 0).forEach((f) => {
      const a = new Date(f.fecha); a.setDate(a.getDate() + 3);
      if (a < ahora) fiados.push({ id: uid(), cid: f.cid, fecha: a.toISOString(), tipo: 'abono', monto: Math.round(f.monto / 2 / 100) * 100, metodo: 'Efectivo', nota: 'Abono' });
    });
    const aj = new Date(ahora); aj.setDate(aj.getDate() - 2); aj.setHours(18, 5);
    movimientos.push({ id: uid(), fecha: aj.toISOString(), tipo: 'ajuste', pid: 'p7', nombre: 'Huevo AA (unidad)', cant: -3, nota: 'Se partieron', usuario: 'Rosa' });
    const ei = new Date(ahora); ei.setDate(ei.getDate() - 5); ei.setHours(9, 0);
    movimientos.push({ id: uid(), fecha: ei.toISOString(), tipo: 'entrada', insumo: true, pid: 'i1', nombre: 'Vaso desechable 7 oz', cant: 100, nota: 'Paquete de 100', usuario: 'Rosa' });
    // Número de comprobante consecutivo, en orden de fecha
    ventas.sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach((v, i) => { v.num = i + 1; });
    // Unos ajustes de inventario de muestra
    [['Leche entera 1 L', -1, 'Se venció', 6, 'Camila'], ['Pan de bono', -2, 'Consumo de la casa', 9, 'Rosa'], ['Tomate (libra)', -1, 'Se dañó', 12, 'Sofía']].forEach(([nm, c, nota, dd, u]) => {
      const p = productos.find((x) => x.nombre === nm); const f = new Date(ahora); f.setDate(f.getDate() - dd); f.setHours(19, 40, 0, 0);
      movimientos.push({ id: uid(), fecha: f.toISOString(), tipo: 'ajuste', pid: p.id, nombre: p.nombre, cant: c, nota, usuario: u });
    });
    // Entradas de mercancía: se calculan hacia atrás desde lo que hay hoy, para que el inventario de cada movimiento cuadre
    const salidas = {};
    ventas.forEach((v) => v.items.forEach((x) => (salidas[x.pid] = salidas[x.pid] || []).push({ fecha: v.fecha, cant: x.cant })));
    movimientos.filter((m) => m.tipo === 'ajuste' && !m.insumo).forEach((m) => (salidas[m.pid] = salidas[m.pid] || []).push({ fecha: m.fecha, cant: -m.cant }));
    productos.forEach((p) => {
      if (p.cat === 'Cafetería') return;
      const tope = Math.max(p.min * 3, p.stock, 24) + 6;
      const lote = Math.max(12, Math.floor((tope - p.min) / 12) * 12);
      let s = p.stock;
      (salidas[p.id] || []).sort((a, b) => b.fecha.localeCompare(a.fecha)).forEach((it) => {
        s += it.cant;
        if (s > tope) { const f = new Date(it.fecha); f.setMinutes(f.getMinutes() - 20); movimientos.push({ id: uid(), fecha: f.toISOString(), tipo: 'entrada', pid: p.id, nombre: p.nombre, cant: lote, nota: 'Pedido a ' + p.proveedor, usuario: r() < 0.7 ? 'Rosa' : 'Camila' }); s -= lote; }
      });
    });
    // Algunas ventas a nombre de un cliente (pidieron comprobante con sus datos)
    const conDatos = [['Ferretería El Tornillo', '900.456.789-1', 'compras@eltornillo.co', '315 555 0144'], ['Carolina Méndez', '1.020.456.789', 'caro.mendez@correo.com', '316 555 0155'], ['Jardín Infantil Pasitos', '901.234.567-8', 'pasitos.jardin@correo.com', '317 555 0166']];
    ventas.forEach((v, i) => { if (!v.cliente && v.total > 12000 && i % 23 === 0) { const c = conDatos[i % conDatos.length]; v.comprador = { nombre: c[0], doc: c[1], correo: c[2], tel: c[3] }; } });
    const config = {
      negocio: { nombre: TIENDA.nombre, nit: '52.345.678-9', direccion: 'Calle 63 # 24-15, Bogotá', tel: '310 555 0199', correo: 'tiendadonarosa@correo.com', pie: '¡Gracias por su compra! Vuelva pronto' },
      impresora: { formato: '80', preguntar: true, auto: false, nombre: 'Térmica de la caja' },
      usuarios: [{ nombre: 'Rosa', rol: 'dueno' }, { nombre: 'Camila', rol: 'empleado' }, { nombre: 'Sofía', rol: 'empleado' }],
    };
    return { productos, insumos, clientes, ventas, fiados, movimientos, cajas, config };
  }

  let db = cargar();
  function cargar() { try { const t = localStorage.getItem(CLAVE); if (t) return JSON.parse(t); } catch (e) {} const d = semilla(); try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) {} return d; }
  function guardar() { cache = null; try { localStorage.setItem(CLAVE, JSON.stringify(db)); } catch (e) { toast('No se pudo guardar en este navegador', true); } }
  let sesion = null;
  try { sesion = JSON.parse(localStorage.getItem(CLAVE + '-sesion')); } catch (e) {}
  const esDueno = () => sesion && sesion.rol === 'dueno';

  /* ---------- Cálculos ---------- */
  const prod = (id) => db.productos.find((p) => p.id === id);
  const insumo = (id) => db.insumos.find((i) => i.id === id);
  const cliente = (id) => db.clientes.find((c) => c.id === id);
  const numComp = (n) => 'N.º ' + String(n || 0).padStart(6, '0');
  const ventaPorId = (id) => db.ventas.find((v) => v.id === id);
  /* Si una venta fiada ya se pagó: los abonos de cada cliente van pagando sus fiados del más viejo al más nuevo */
  function estadoFiados() {
    if (cache && cache.fiados) return cache.fiados;
    const out = {}; const porCli = {};
    db.ventas.filter((v) => v.metodo === 'Fiado' && v.cliente).sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach((v) => (porCli[v.cliente] = porCli[v.cliente] || []).push(v));
    Object.keys(porCli).forEach((cid) => {
      let abonado = db.fiados.filter((f) => f.cid === cid && f.tipo === 'abono').reduce((a, f) => a + f.monto, 0);
      porCli[cid].forEach((v) => { const pago = Math.min(abonado, v.total); abonado -= pago; out[v.id] = { pagada: pago >= v.total, debe: v.total - pago }; });
    });
    indice().fiados = out;
    return out;
  }
  function etqComp(v) {
    if (v.metodo !== 'Fiado') return '<span class="etq etq--ok">Pagado</span>';
    const e = estadoFiados()[v.id];
    return e && e.pagada ? '<span class="etq etq--ok">Fiado · pagado</span>' : '<span class="etq etq--bajo">Fiado · pendiente</span>';
  }
  const nombreComprador = (v) => (v.comprador && v.comprador.nombre) || (v.cliente && (cliente(v.cliente) || {}).nombre) || '';
  const estado = (p) => p.stock <= 0 ? 'agotado' : p.stock <= p.min ? 'bajo' : 'ok';
  const etqEstado = (p) => ({ agotado: '<span class="etq etq--agotado">Agotado</span>', bajo: '<span class="etq etq--bajo">Por acabarse</span>', ok: '<span class="etq etq--ok">Bien</span>' }[estado(p)]);
  const saldo = (cid) => db.fiados.filter((f) => f.cid === cid).reduce((a, f) => a + (f.tipo === 'cargo' ? f.monto : -f.monto), 0);
  const ganancia = (v) => v.items.reduce((a, x) => a + x.cant * (x.precio - x.costo), 0);
  const sinStock = (p) => p.cat === 'Cafetería' && p.stock >= 999; // se prepara, no se cuenta
  let cache = null;
  function indice() {
    if (cache) return cache;
    const ventasDia = {}, abonosDia = {};
    db.ventas.forEach((v) => { const d = diaLocal(v.fecha); (ventasDia[d] = ventasDia[d] || []).push(v); });
    db.fiados.forEach((f) => { if (f.tipo === 'abono') { const d = diaLocal(f.fecha); (abonosDia[d] = abonosDia[d] || []).push(f); } });
    cache = { ventasDia, abonosDia };
    return cache;
  }
  const ventasDe = (dia) => indice().ventasDia[dia] || [];
  const abonosDe = (dia) => indice().abonosDia[dia] || [];
  function ventasEntre(desde, hasta) { const out = []; const idx = indice().ventasDia; Object.keys(idx).forEach((d) => { if (d >= desde && d <= hasta) out.push(...idx[d]); }); return out; }
  function rango(per) {
    const h = new Date(); const fin = fechaISO(h); const ini = new Date(h);
    if (per === 'hoy') return [fin, fin];
    if (per === '7') { ini.setDate(h.getDate() - 6); return [fechaISO(ini), fin]; }
    if (per === 'mes') { ini.setDate(1); return [fechaISO(ini), fin]; }
    ini.setDate(h.getDate() - 29); return [fechaISO(ini), fin];
  }
  function resumenDia(dia) {
    const vs = ventasDe(dia), ab = abonosDe(dia);
    const por = {}; METODOS.forEach((m) => (por[m] = 0));
    vs.forEach((v) => (por[v.metodo] += v.total));
    ab.forEach((a) => (por[a.metodo || 'Efectivo'] += a.monto));
    const entro = METODOS.filter((m) => m !== 'Fiado').reduce((a, m) => a + por[m], 0);
    const caja = db.cajas.find((c) => c.dia === dia);
    return { vs, ab, por, entro, vendido: vs.reduce((a, v) => a + v.total, 0), ganancia: vs.reduce((a, v) => a + ganancia(v), 0), caja, esperado: (caja ? caja.base : 0) + por.Efectivo };
  }
  const cajaHoy = () => db.cajas.find((c) => c.dia === hoyISO());
  /* Gasto de insumos de uno o varios días: lo que se descontó por ventas + lo que se registró a mano */
  function gastoInsumos(dias) {
    const g = {}; db.insumos.forEach((i) => (g[i.id] = { ventas: 0, mano: 0, falto: 0 }));
    const set = new Set(dias);
    dias.forEach((d) => ventasDe(d).forEach((v) => {
      if (v.insumos) v.insumos.forEach((x) => { if (g[x.iid]) g[x.iid].ventas += x.cant; });
      else v.items.forEach((it) => { const p = prod(it.pid); (p && p.receta || []).forEach((rc) => { if (g[rc.iid]) g[rc.iid].ventas += rc.cant * it.cant; }); });
    }));
    db.movimientos.forEach((m) => { if (m.insumo && m.tipo === 'salida' && set.has(diaLocal(m.fecha)) && g[m.pid]) g[m.pid].mano += -m.cant; });
    db.cajas.forEach((c) => { if (set.has(c.dia) && c.conteo) c.conteo.forEach((x) => { if (g[x.iid]) g[x.iid].falto += Math.max(0, x.esperado - x.contado); }); });
    return g;
  }
  function tablaGasto(dias, titulo) {
    const g = gastoInsumos(dias);
    const filas = db.insumos.filter((i) => g[i.id].ventas || g[i.id].mano || g[i.id].falto);
    return `<section class="caja"><div class="caja__cab"><h2>${titulo}</h2></div>${filas.length ? `<div class="tabla-scroll"><table class="tabla"><thead><tr><th>Insumo</th><th>Por ventas</th><th>A mano</th><th>Faltó al contar</th><th>Total</th></tr></thead><tbody>${filas.map((i) => { const x = g[i.id]; return `<tr><td>${esc(i.nombre)}</td><td>${x.ventas} ${esc(i.unidad)}</td><td>${x.mano || '—'}</td><td>${x.falto ? `<span class="etq etq--agotado">${x.falto} ${esc(i.unidad)}</span>` : '—'}</td><td><strong>${x.ventas + x.mano + x.falto} ${esc(i.unidad)}</strong></td></tr>`; }).join('')}</tbody></table></div>` : '<p class="vacio">No se han gastado insumos</p>'}</section>`;
  }
  function siguienteCodigo() {
    const usados = db.productos.map((p) => p.codigo).filter((c) => c && c.startsWith(TIENDA.prefijo + '-')).map((c) => num(c.split('-')[1]));
    return `${TIENDA.prefijo}-${String((usados.length ? Math.max(...usados) : 0) + 1).padStart(4, '0')}`;
  }

  /* ---------- Estado de pantalla ---------- */
  let carrito = [];
  let filtro = { texto: '', cat: 'Todas' };
  let filtroProd = { texto: '', cat: 'Todas', estado: 'todos', pestana: 'productos' };
  let periodo = '7';
  let venta = { metodo: 'Efectivo', recibido: '', cliente: '' };
  const hoyD = new Date();
  let cajaVista = { pestana: 'hoy', mes: `${hoyD.getFullYear()}-${String(hoyD.getMonth() + 1).padStart(2, '0')}`, anio: String(hoyD.getFullYear()) };
  let compVista = { per: 'hoy', texto: '', estado: 'todos', limite: 40 };
  let movVista = { texto: '', tipo: 'todos', per: 'mes', usuario: 'todos', orden: 'fecha', dir: -1, pag: 1 };
  let movPagina = [];
  let verTodasCats = false;
  let fotoNueva = null; // foto del formulario de producto (null = sin cambios, '' = quitar)

  /* ---------- Render principal ---------- */
  const app = $('#app');
  function ruta() { return (location.hash.replace('#', '') || 'inicio').split('/'); }
  function render() {
    if (!sesion) { app.innerHTML = vistaIngreso(); return; }
    const [r] = ruta();
    const vistas = { inicio: vistaInicio, vender: vistaVender, productos: vistaProductos, fiado: vistaFiado, caja: vistaCaja, comprobantes: vistaComprobantes, reportes: vistaReportes, movimientos: vistaMovimientos, configuracion: vistaConfiguracion, mas: vistaMas };
    let v = vistas[r] || vistaInicio;
    if ((r === 'reportes' || r === 'configuracion') && !esDueno()) v = vistaInicio;
    app.innerHTML = aviso() + `<div class="marco">${lateral(r)}<div class="cuerpo"><div class="fondo-deco" aria-hidden="true"><span class="onda onda--arriba"></span><span class="onda onda--abajo"></span><span class="puntos-deco puntos-deco--izq"></span><span class="puntos-deco puntos-deco--der"></span><span class="esquina-naranja"></span></div>${barra()}<main class="contenido">${v()}</main><p class="firma">Hecho por <strong>Koru Studio</strong></p></div></div>${nav(r)}`;
    ['buscar-venta', 'buscar-prod', 'buscar-comp', 'buscar-mov'].forEach((id) => { const b = document.getElementById(id); if (b && b.value && b.dataset.foco === '1') { b.focus(); b.setSelectionRange(b.value.length, b.value.length); } });
  }
  const ENLACES = [['inicio', 'Inicio'], ['vender', 'Vender'], ['productos', 'Productos'], ['fiado', 'Fiado'], ['caja', 'Caja'], ['comprobantes', 'Comprobantes'], ['reportes', 'Reportes'], ['movimientos', 'Movimientos'], ['configuracion', 'Configuración']];
  function lateral(r) {
    const items = ENLACES.filter(([k]) => !['reportes', 'configuracion'].includes(k) || esDueno()).map(([k, t]) => `<a href="#${k}" class="${r === k ? 'activo' : ''}">${ic(k)} ${t}</a>`).join('');
    return `<aside class="lateral">${marcaTienda()}<nav class="lateral__menu">${items}<a href="#" data-a="salir">${ic('salir')} Cambiar usuario</a></nav><p class="lateral__pie">Hecho por <strong>Koru Studio</strong>${chispas('chispas--neon')}</p><span class="lateral__onda" aria-hidden="true"></span></aside>`;
  }
  function nav(r) {
    const k = ['inicio', 'vender', 'productos', 'fiado', 'mas'], t = ['Inicio', 'Vender', 'Productos', 'Fiado', 'Más'];
    const act = ['caja', 'comprobantes', 'reportes', 'movimientos', 'configuracion'].includes(r) ? 'mas' : r;
    return `<nav class="nav" aria-label="Menú">${k.map((x, i) => `<a href="#${x}" class="${act === x ? 'activo' : ''}">${ic(x)}${t[i]}</a>`).join('')}</nav>`;
  }

  /* ---------- Ingreso ---------- */
  function vistaIngreso() {
    const cls = ['rol--duena', 'rol--emp1', 'rol--emp2'];
    return `<div class="ingreso"><span class="ingreso__onda ingreso__onda--1"></span><span class="ingreso__onda ingreso__onda--2"></span><span class="ingreso__puntos ingreso__puntos--1"></span><span class="ingreso__puntos ingreso__puntos--2"></span>
    <div class="ingreso__caja">
      <div class="ingreso__cab">
        <div class="ingreso__logo">${logo()}</div>
        <h1><span>Tienda</span><strong>Doña Rosa</strong></h1>
        <div class="ingreso__tienda">${chispas('chispas--neon')}<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 30v22h40V30" fill="#fff" stroke="#15215a" stroke-width="3.4" stroke-linejoin="round"/><path d="M27 52V38h10v14" fill="none" stroke="#15215a" stroke-width="3.4" stroke-linejoin="round"/><path d="M8 22l5-10h38l5 10" fill="#f36b2e" stroke="#15215a" stroke-width="3.4" stroke-linejoin="round"/><path d="M8 22c0 5 4 8 8 8s8-3 8-8c0 5 4 8 8 8s8-3 8-8c0 5 4 8 8 8s8-3 8-8z" fill="#f36b2e" stroke="#15215a" stroke-width="3.4" stroke-linejoin="round"/><path d="M24 22l2-10M40 22l-2-10" stroke="#15215a" stroke-width="3"/></svg></div>
      </div>
      <p class="ingreso__pildora">Inventario y ventas.</p>
      <p class="ingreso__texto">Escoge cómo quieres entrar a la muestra:</p>
      <div class="ingreso__roles">
        ${db.config.usuarios.map((u, i) => `<button class="rol ${u.rol === 'dueno' ? 'rol--duena' : cls[1 + ((i + 1) % 2)]}" data-a="entrar" data-rol="${u.rol}" data-nombre="${esc(u.nombre)}"><span class="rol__ic">${ic('dueno')}</span><span class="rol__txt"><strong>${esc(u.nombre)} · ${u.rol === 'dueno' ? 'Dueña' : 'Empleada'}</strong><span>${u.rol === 'dueno' ? 'Ve todo: costos, ganancias, reportes y configuración.' : 'Abre la caja, vende, imprime comprobantes y registra fiado.'}</span></span><span class="rol__flecha">${ic('der')}</span></button>`).join('')}
      </div>
      <p class="ingreso__firma">Versión de muestra hecha por <strong>Koru Studio</strong>${chispas('chispas--neon')}</p>
    </div></div>`;
  }
  /* ---------- Inicio ---------- */
  function vistaInicio() {
    const hoy = hoyISO(); const R = resumenDia(hoy);
    const porCobrar = db.clientes.reduce((a, c) => a + Math.max(0, saldo(c.id)), 0);
    const bajos = db.productos.filter((p) => !sinStock(p) && estado(p) !== 'ok').sort((a, b) => a.stock - b.stock);
    const insBajos = db.insumos.filter((i) => estado(i) !== 'ok');
    const ult = [...R.vs].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 5);
    const caja = R.caja;
    const saludo = `<div class="titulo titulo--hola"><div class="titulo__txt"><h1>¡Hola, <span class="subrayado">${esc(sesion.nombre)}!</span>${chispas('chispas--neon')}</h1><p>${fechaLarga(new Date().toISOString())}</p></div><div class="titulo__acciones"><a class="boton boton--naranja" href="#vender">${chispas('chispas--neon chispas--boton')}${ic('vender')} Nueva venta</a></div></div>`;
    return `${saludo}
    ${!caja ? `<div class="aviso-caja">${ic('candado')}<span><strong>La caja de hoy está cerrada.</strong> Ábrela con la base inicial para empezar a vender.</span><a class="boton boton--marino boton--chico" href="#vender">Abrir caja</a></div>` : ''}
    <div class="tarjetas">
      <div class="dato dato--azul dato--ic"><span class="dato__ic dato__ic--canasta">${ic('canasta')}${chispas('chispas--neon')}</span><div><span>Vendido hoy</span><strong>${plata(R.vendido)}</strong><small>${R.vs.length} ventas</small></div></div>
      ${esDueno() ? `<div class="dato dato--ic"><span class="dato__ic">${ic('monedas')}</span><div><span>Ganancia hoy</span><strong>${plata(R.ganancia)}</strong><small>precio − costo</small></div></div>` : `<div class="dato dato--ic"><span class="dato__ic">${ic('monedas')}</span><div><span>Efectivo en caja</span><strong>${plata(R.esperado)}</strong><small>con la base</small></div></div>`}
      <div class="dato dato--ic"><span class="dato__ic">${ic('billetera')}</span><div><span>Fiado por cobrar</span><strong>${plata(porCobrar)}</strong><small>${db.clientes.filter((c) => saldo(c.id) > 0).length} clientes</small></div></div>
      <div class="dato dato--ic"><span class="dato__ic">${ic('productos')}</span><div><span>Hay que pedir</span><strong>${bajos.length + insBajos.length}</strong><small>${bajos.length} producto${bajos.length === 1 ? '' : 's'} · ${insBajos.length} insumo${insBajos.length === 1 ? '' : 's'}</small></div></div>
    </div>
    <div class="dos-col">
      <section class="caja"><div class="caja__cab"><h2>${ic('alerta')} Hay que pedir</h2><a href="#productos" data-a="ver-bajos">Ver todos ${ic('der')}</a></div>
        <ul class="lista">${bajos.slice(0, 4).map((p) => `<li class="fila">${cuadro(p)}<div class="fila__info"><strong>${esc(p.nombre)}</strong><small>${esc(p.proveedor)}</small></div><div class="fila__valor">${p.stock} und.<small>${etqEstado(p)}</small></div></li>`).join('')}
        ${insBajos.map((i) => `<li class="fila"><span class="avatar avatar--insumo">${esc(i.nombre.charAt(0))}</span><div class="fila__info"><strong>${esc(i.nombre)}</strong><small>Insumo</small></div><div class="fila__valor">${i.stock} ${esc(i.unidad)}<small>${etqEstado(i)}</small></div></li>`).join('')}
        ${!bajos.length && !insBajos.length ? '<li class="vacio">Todo está bien surtido</li>' : ''}</ul></section>
      <section class="caja"><div class="caja__cab"><h2>${ic('reportes')} Últimas ventas de hoy</h2><a href="#caja">Ver caja ${ic('der')}</a></div>
        ${ult.length ? `<ul class="lista">${ult.map(filaVenta).join('')}</ul>` : vacio('carrito', 'Todavía no hay ventas hoy')}</section>
    </div>`;
  }
  function filaVenta(v) {
    const n = v.items.reduce((a, x) => a + x.cant, 0);
    const c = v.cliente ? ' · ' + esc((cliente(v.cliente) || {}).nombre || '') : '';
    return `<li><button class="fila" data-a="ver-venta" data-id="${v.id}"><span class="avatar">${n}</span><div class="fila__info"><strong>${esc(v.items.map((x) => x.nombre).join(', '))}</strong><small>${numComp(v.num)} · ${fechaCorta(v.fecha)} · ${esc(v.metodo)}${c}</small></div><div class="fila__valor">${plata(v.total)}</div></button></li>`;
  }

  /* ---------- Vender ---------- */
  function totalCarrito() { return carrito.reduce((a, x) => { const p = prod(x.pid); return a + (p ? p.precio * x.cant : 0); }, 0); }
  function formAbrirCaja(titulo2) {
    return `<form id="form-abrir" class="abrir-caja"><div class="abrir-caja__ic">${ic('caja')}</div><h2>${titulo2 || 'Abre la caja para <em>empezar a vender</em>'}</h2><p>¿Con cuánto efectivo arrancas el cajón hoy?</p>
      <div class="campo"><label for="base">Base inicial</label>${conIc('monedas', '<input id="base" inputmode="numeric" placeholder="Ej: 50000" value="50000" required>')}</div>
      <button class="boton boton--naranja boton--bloque" type="submit">${chispas('chispas--neon chispas--boton')}Abrir caja ${ic('flecha')}</button></form>`;
  }
  function vistaVender() {
    const caja = cajaHoy();
    if (!caja) return `<div class="titulo"><div class="titulo__txt"><h1><span class="subrayado subrayado--neon">Vender</span>${chispas('chispas--neon')}</h1></div></div><section class="caja caja--centro">${formAbrirCaja()}</section>`;
    if (caja.cerrada) return titulo('Vender') + `<section class="caja caja--centro abrir-caja"><div class="abrir-caja__ic">${ic('candado')}</div><h2>La caja de hoy <em>ya se cerró</em></h2><p>Se cerró a las ${hora(caja.cerrada)}. ${esDueno() ? 'Si necesitas seguir vendiendo, vuelve a abrirla.' : 'Pídele a la dueña que la vuelva a abrir.'}</p>${esDueno() ? `<button class="boton boton--naranja boton--bloque" data-a="reabrir-caja">Volver a abrir la caja ${ic('flecha')}</button>` : ''}</section>`;
    const t = filtro.texto.toLowerCase();
    const lista = db.productos.filter((p) => (filtro.cat === 'Todas' || p.cat === filtro.cat) && (!t || p.nombre.toLowerCase().includes(t) || (p.codigo || '').toLowerCase().includes(t)));
    const n = carrito.reduce((a, x) => a + x.cant, 0);
    const visibles = verTodasCats ? CATS : CATS.slice(0, 5).concat(CATS.slice(5).includes(filtro.cat) ? [filtro.cat] : []);
    return titulo('Vender', 'Toca un producto o escanea su código') + `
    <div class="vender-layout"><div class="vender-prods">
      <div class="buscador-fila"><label class="buscador">${ic('buscar')}<input id="buscar-venta" type="search" placeholder="Buscar producto o código" value="${esc(filtro.texto)}" aria-label="Buscar producto"></label><button class="boton-escanear" data-a="escanear" data-para="vender" aria-label="Escanear código de barras">${ic('escanear')}<span>Escanear</span></button></div>
      <div class="chips">${['Todas', ...visibles].map((c) => `<button class="chip ${filtro.cat === c ? 'activo' : ''}" data-a="cat-venta" data-cat="${c}">${c}</button>`).join('')}<button class="chip chip--mas" data-a="mas-cats">${verTodasCats ? 'Menos' : 'Más'} ${ic(verTodasCats ? 'arriba-chico' : 'bajo')}</button></div>
      <div class="productos-grid">${lista.map((p) => { const enC = carrito.find((x) => x.pid === p.id); const ago = !sinStock(p) && p.stock <= 0; return `<button class="prod ${ago ? 'prod--agotado' : ''} ${enC ? 'prod--en' : ''}" data-a="agregar" data-id="${p.id}" ${ago ? 'disabled' : ''}>${enC ? `<span class="prod__cant">${enC.cant}</span>` : ''}<span class="prod__info">${cuadro(p)}<span class="prod__nombre">${esc(p.nombre)}</span><span class="prod__precio">${plata(p.precio)}</span><span class="prod__stock">${sinStock(p) ? 'Se prepara' : ago ? 'Agotado' : 'Quedan ' + p.stock}</span></span>${foto(p)}</button>`; }).join('') || '<p class="vacio">No encontramos ese producto</p>'}</div>
      <div class="caja-abierta">${chispas('chispas--neon')}${ic('productos')} Caja abierta con base de ${plata(caja.base)}</div>
    </div>
    <aside class="panel-venta caja">${detalleCarrito()}</aside></div>
    ${n ? `<div class="carrito-barra"><div><small>${n} producto${n > 1 ? 's' : ''}</small><strong>${plata(totalCarrito())}</strong></div><button class="boton boton--naranja" data-a="cobrar">Cobrar ${ic('flecha')}</button></div>` : ''}`;
  }
  function detalleCarrito(enModal) {
    if (!carrito.length) return `<div class="caja__cab"><h2>${ic('vender')} Venta actual</h2></div>${vacio('carrito', 'Aún no has agregado productos')}`;
    const total = totalCarrito();
    const recibido = num(venta.recibido);
    const clientesOpt = db.clientes.map((c) => `<option value="${c.id}" ${venta.cliente === c.id ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('');
    return `${enModal ? '' : '<div class="caja__cab caja__cab--venta"><h2>Venta actual</h2><button class="enlace" data-a="vaciar">Vaciar</button></div>'}
      ${carrito.map((x) => { const p = prod(x.pid); return `<div class="item-venta">${cuadro(p)}<div class="item-venta__info"><strong>${esc(p.nombre)}</strong><small>${plata(p.precio)} c/u · ${plata(p.precio * x.cant)}</small></div><div class="contador"><button data-a="menos" data-id="${p.id}" aria-label="Quitar uno">−</button><span>${x.cant}</span><button data-a="mas" data-id="${p.id}" aria-label="Agregar uno">+</button></div></div>`; }).join('')}
      <div class="total-linea"><span>Total</span><strong>${plata(total)}</strong></div>
      <p class="pregunta">¿Cómo pagó?</p>
      <div class="metodos">${METODOS.map((m) => `<button class="metodo ${venta.metodo === m ? 'activo' : ''}" data-a="metodo" data-m="${m}">${m}</button>`).join('')}</div>
      ${venta.metodo === 'Efectivo' ? `<div class="campo"><label for="recibido">¿Con cuánto pagó?</label><input id="recibido" inputmode="numeric" placeholder="Ej: 20000" value="${esc(venta.recibido)}"></div><div class="cambio ${recibido >= total ? '' : 'oculto'}"><span>Cambio</span><span class="cambio__valor">${plata(recibido - total)}</span></div>` : ''}
      ${venta.metodo === 'Fiado' ? `<div class="campo"><label for="cli-venta">¿A quién se le fía?</label><select id="cli-venta"><option value="">Escoge el cliente</option>${clientesOpt}</select><button class="enlace" style="justify-self:start" data-a="nuevo-cliente" data-desde="venta">+ Cliente nuevo</button></div>` : ''}
      <div class="acciones"><button class="boton boton--naranja boton--bloque" data-a="guardar-venta">Guardar venta</button></div>`;
  }
  function agregar(id) {
    const p = prod(id); if (!p) return;
    if (!sinStock(p) && p.stock <= 0) return toast(p.nombre + ' está agotado', true);
    const x = carrito.find((c) => c.pid === id);
    if (x) { if (!sinStock(p) && x.cant >= p.stock) return toast('No hay más unidades de ' + p.nombre, true); x.cant++; } else carrito.push({ pid: id, cant: 1 });
    render(); refrescarModalVenta();
  }
  function guardarVenta() {
    if (!carrito.length) return;
    if (venta.metodo === 'Fiado' && !venta.cliente) return toast('Escoge a quién se le fía', true);
    const total = totalCarrito();
    if (venta.metodo === 'Efectivo' && venta.recibido && num(venta.recibido) < total) return toast('El pago es menor que el total', true);
    const ultimo = db.ventas.reduce((a, x) => Math.max(a, x.num || 0), 0);
    const v = { id: uid(), num: ultimo + 1, fecha: new Date().toISOString(), items: carrito.map((x) => { const p = prod(x.pid); return { pid: p.id, nombre: p.nombre, cant: x.cant, precio: p.precio, costo: p.costo }; }), total, metodo: venta.metodo, usuario: sesion.nombre };
    if (venta.metodo === 'Efectivo') v.recibido = num(venta.recibido) || total;
    if (venta.metodo === 'Fiado') { v.cliente = venta.cliente; db.fiados.push({ id: uid(), cid: venta.cliente, fecha: v.fecha, tipo: 'cargo', monto: total, nota: 'Venta fiada' }); }
    const gastados = {};
    v.items.forEach((x) => {
      const p = prod(x.pid);
      if (!sinStock(p)) p.stock -= x.cant;
      (p.receta || []).forEach((rc) => { const i = insumo(rc.iid); if (i) { i.stock = Math.max(0, i.stock - rc.cant * x.cant); gastados[rc.iid] = (gastados[rc.iid] || 0) + rc.cant * x.cant; } });
    });
    if (Object.keys(gastados).length) v.insumos = Object.entries(gastados).map(([iid, cant]) => ({ iid, cant }));
    db.ventas.push(v); guardar();
    const cambio = venta.metodo === 'Efectivo' && num(venta.recibido) > total ? ' · Cambio ' + plata(num(venta.recibido) - total) : '';
    carrito = []; venta = { metodo: 'Efectivo', recibido: '', cliente: '' };
    cerrarModal(); render();
    if (db.config.impresora.auto) { imprimir(v); toast('Venta guardada · ' + plata(total) + cambio); } else modalVentaLista(v);
  }
  function refrescarModalVenta() { const m = $('#modal-venta'); if (m) { if (!carrito.length) return cerrarModal(); m.innerHTML = detalleCarrito(true); } }

  /* ---------- Productos e insumos ---------- */
  function vistaProductos() {
    const ins = filtroProd.pestana === 'insumos';
    const pest = `<div class="pestanas"><button class="pestana ${!ins ? 'activa' : ''}" data-a="pestana-prod" data-p="productos">Productos</button><button class="pestana ${ins ? 'activa' : ''}" data-a="pestana-prod" data-p="insumos">Insumos</button></div>`;
    if (ins) return vistaInsumos(pest);
    const t = filtroProd.texto.toLowerCase();
    const lista = db.productos.filter((p) => (filtroProd.cat === 'Todas' || p.cat === filtroProd.cat) && (filtroProd.estado === 'todos' || (filtroProd.estado === 'bajos' && !sinStock(p) && estado(p) !== 'ok')) && (!t || p.nombre.toLowerCase().includes(t) || (p.codigo || '').toLowerCase().includes(t))).sort((a, b) => a.nombre.localeCompare(b.nombre));
    const valor = valorInventario().costoProd;
    return titulo('Productos', `${db.productos.length} productos${esDueno() ? ' · Inventario a costo: ' + plata(valor) : ''}`, { acciones: `<button class="boton boton--borde boton--chico" data-a="entrada">${ic('mas2')} Entrada de mercancía</button>${esDueno() ? `<button class="boton boton--naranja boton--chico" data-a="nuevo-prod">${ic('mas2')} Nuevo producto</button>` : ''}` }) + `
      ${pest}
      <div class="buscador-fila"><label class="buscador">${ic('buscar')}<input id="buscar-prod" type="search" placeholder="Buscar producto o código" value="${esc(filtroProd.texto)}" aria-label="Buscar producto"></label><button class="boton-escanear" data-a="escanear" data-para="buscar" aria-label="Escanear código de barras">${ic('escanear')}<span>Escanear</span></button></div>
      <div class="chips"><button class="chip ${filtroProd.estado === 'bajos' ? 'activo' : ''}" data-a="solo-bajos">Por acabarse</button>${['Todas', ...CATS].map((c) => `<button class="chip ${filtroProd.cat === c && filtroProd.estado !== 'bajos' ? 'activo' : ''}" data-a="cat-prod" data-cat="${c}">${c}</button>`).join('')}</div>
      <section class="caja caja--lista"><ul class="lista">${lista.map((p) => `<li><button class="fila fila--prod" data-a="ver-prod" data-id="${p.id}">${cuadro(p)}<span class="fila__sep"></span><div class="fila__info"><strong>${esc(p.nombre)}</strong><small>${esc(p.codigo || '')} · ${plata(p.precio)}${esDueno() ? ' · costo ' + plata(p.costo) : ''}</small></div>${foto(p) ? `<span class="fila__ilus">${foto(p)}${chispas('chispas--neon')}</span>` : ''}<div class="fila__valor">${sinStock(p) ? '—' : p.stock + ' und.'}<small>${sinStock(p) ? '<span class="etq etq--azul">Se prepara</span>' : etqEstado(p)}</small></div><span class="fila__ir">${ic('der')}</span></button></li>`).join('') || '<li class="vacio">No hay productos con ese filtro</li>'}</ul></section>`;
  }
  function vistaInsumos(pest) {
    const g = gastoInsumos([hoyISO()]);
    const gastados = db.insumos.filter((i) => g[i.id].ventas || g[i.id].mano || g[i.id].falto);
    return titulo('Insumos', 'Lo que usas pero no vendes solo: vasos, bolsas, café…', { acciones: `<button class="boton boton--borde boton--chico" data-a="mov-insumo" data-tipo="entrada">${ic('mas2')} Entrada</button><button class="boton boton--borde boton--chico" data-a="mov-insumo" data-tipo="salida">${ic('reiniciar')} Registrar gasto</button>${esDueno() ? `<button class="boton boton--naranja boton--chico" data-a="nuevo-insumo">${ic('mas2')} Nuevo insumo</button>` : ''}` }) + `
      ${pest}
      <section class="caja caja--lista"><ul class="lista">${db.insumos.slice().sort((a, b) => a.nombre.localeCompare(b.nombre)).map((i) => { const usado = db.productos.filter((p) => (p.receta || []).some((r) => r.iid === i.id)).map((p) => p.nombre); return `<li><button class="fila fila--prod" data-a="ver-insumo" data-id="${i.id}"><span class="avatar avatar--insumo">${esc(i.nombre.charAt(0).toUpperCase())}</span><div class="fila__info"><strong>${esc(i.nombre)}</strong><small>${usado.length ? 'Se descuenta al vender: ' + esc(usado.join(', ')) : 'Se descuenta a mano'}</small></div>${foto(i) ? `<span class="fila__ilus">${foto(i)}${chispas('chispas--neon')}</span>` : ''}<div class="fila__valor">${i.stock} ${esc(i.unidad)}<small>${etqEstado(i)}</small></div><span class="fila__ir">${ic('der')}</span></button></li>`; }).join('') || '<li class="vacio">Aún no hay insumos</li>'}</ul></section>
      ${gastados.length ? tablaGasto([hoyISO()], `${ic('monedas')} Gasto de insumos de hoy`) : `<section class="caja"><div class="caja__cab"><h2>${ic('monedas')} Gasto de insumos de hoy</h2></div>${vacio('caja', 'No se han gastado insumos hoy')}</section>`}
      <p class="nota-suave">Para que un insumo se descuente solo, ábrelo, dale "Editar" y en "¿Cuándo se descuenta?" escoge los productos y cuánto gasta cada uno. Por ejemplo, el vaso se descuenta 1 por cada tinto y 1 por cada aromática.</p>`;
  }
  function modalProducto(id) {
    const p = prod(id); if (!p) return;
    const vendidos = ventasEntre(rango('30')[0], hoyISO()).reduce((a, v) => a + v.items.filter((x) => x.pid === id).reduce((b, x) => b + x.cant, 0), 0);
    const receta = (p.receta || []).map((r) => { const i = insumo(r.iid); return i ? `${r.cant} ${esc(i.unidad)} de ${esc(i.nombre)}` : ''; }).filter(Boolean);
    abrirModal(esc(p.nombre), `
      <div class="producto-cab">${foto(p) ? foto(p).replace('class="ilus', 'class="ilus ilus--grande') : cuadro(p, true)}<div><span class="etq etq--azul">${esc(p.cat)}</span><p class="producto-cab__codigo">Código: <strong>${esc(p.codigo || '—')}</strong></p></div></div>
      <div class="tarjetas" style="grid-template-columns:repeat(2,minmax(0,1fr))">
        <div class="dato"><span>Quedan</span><strong>${sinStock(p) ? 'Se prepara' : p.stock + ' und.'}</strong><small>${sinStock(p) ? 'no se cuenta' : etqEstado(p) + ' · mínimo ' + p.min}</small></div>
        <div class="dato"><span>Precio de venta</span><strong>${plata(p.precio)}</strong>${esDueno() ? `<small>costo ${plata(p.costo)} · gana ${plata(p.precio - p.costo)}</small>` : ''}</div>
        <div class="dato"><span>Vendidos (30 días)</span><strong>${vendidos}</strong></div>
        <div class="dato"><span>Proveedor</span><strong style="font-size:1rem">${esc(p.proveedor || '—')}</strong></div>
      </div>
      ${receta.length ? `<div class="receta-info"><strong>Cada vez que se vende gasta:</strong> ${receta.join(' · ')}</div>` : ''}
      <div class="acciones ${esDueno() ? 'acciones--2' : ''}">
        ${sinStock(p) ? '' : `<button class="boton" data-a="entrada" data-id="${p.id}">${ic('mas2')} Entrada</button>`}
        ${esDueno() ? `${sinStock(p) ? '' : `<button class="boton boton--claro" data-a="ajuste" data-id="${p.id}">Ajuste</button>`}<button class="boton boton--borde" data-a="editar-prod" data-id="${p.id}">Editar</button><button class="boton boton--peligro" data-a="borrar-prod" data-id="${p.id}">Eliminar</button>` : ''}
      </div>`);
  }
  function filaReceta(r) {
    return `<div class="receta-fila"><select class="r-insumo" aria-label="Insumo"><option value="">Escoge</option>${db.insumos.map((i) => `<option value="${i.id}" ${r && r.iid === i.id ? 'selected' : ''}>${esc(i.nombre)} (${esc(i.unidad)})</option>`).join('')}</select><input class="r-cant" inputmode="decimal" placeholder="Cant." value="${r ? esc(r.cant) : ''}" aria-label="Cantidad"><button type="button" class="cerrar" data-a="quitar-receta" aria-label="Quitar">${ic('cerrar')}</button></div>`;
  }
  function modalFormProducto(id) {
    const p = id ? prod(id) : { nombre: '', cat: CATS[0], costo: '', precio: '', stock: '', min: 5, proveedor: '', codigo: '', foto: '', receta: [] };
    fotoNueva = null;
    abrirModal(id ? 'Editar producto' : 'Nuevo producto', `
      <form id="form-prod" data-id="${id || ''}">
        <div class="foto-campo"><div id="foto-vista">${cuadro({ ...p, nombre: p.nombre || '?' }, true)}</div><div><label class="boton boton--claro boton--chico" for="f-foto">${ic('foto')} ${p.foto ? 'Cambiar foto' : 'Agregar foto'}</label><input id="f-foto" type="file" accept="image/*" class="oculto">${p.foto ? '<button type="button" class="enlace" data-a="quitar-foto" style="display:block;margin-top:6px">Quitar foto</button>' : ''}<small style="display:block;color:var(--suave);margin-top:4px">Opcional. Si no hay foto, sale la inicial.</small></div></div>
        <div class="campo"><label for="f-nombre">Nombre</label><input id="f-nombre" required value="${esc(p.nombre)}" placeholder="Ej: Arroz 500 g"></div>
        <div class="campos-2"><div class="campo"><label for="f-cat">Categoría</label><select id="f-cat">${CATS.map((c) => `<option ${p.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="campo"><label for="f-codigo">Código</label><div class="con-boton"><input id="f-codigo" value="${esc(p.codigo)}" placeholder="Vacío = automático"><button type="button" class="boton-escanear boton-escanear--chico" data-a="escanear" data-para="codigo" aria-label="Escanear código">${ic('escanear')}</button></div></div></div>
        <div class="campos-2"><div class="campo"><label for="f-costo">Costo</label><input id="f-costo" inputmode="numeric" required value="${esc(p.costo)}" placeholder="Lo que te cuesta"></div>
        <div class="campo"><label for="f-precio">Precio de venta</label><input id="f-precio" inputmode="numeric" required value="${esc(p.precio)}" placeholder="A cómo lo vendes"></div></div>
        <div class="campos-2"><div class="campo"><label for="f-stock">${id ? 'Cantidad actual' : 'Cantidad inicial'}</label><input id="f-stock" inputmode="numeric" required value="${esc(p.stock)}" ${id ? 'disabled' : ''}>${id ? '<small>Se cambia con entradas o ajustes</small>' : ''}</div>
        <div class="campo"><label for="f-min">Avisarme cuando queden</label><input id="f-min" inputmode="numeric" value="${esc(p.min)}"></div></div>
        <div class="campo"><label for="f-prov">Proveedor</label><input id="f-prov" value="${esc(p.proveedor)}"></div>
        <fieldset class="receta"><legend>¿Qué insumos gasta? <span>(opcional)</span></legend><p>Cada vez que se venda, se descuentan solos.</p><div id="receta-filas">${(p.receta || []).map(filaReceta).join('')}</div><button type="button" class="enlace" data-a="agregar-receta">+ Agregar insumo</button></fieldset>
        <div class="acciones"><button class="boton boton--naranja boton--bloque" type="submit">Guardar</button></div>
      </form>`);
  }
  function modalMovimiento(tipo, id) {
    const opciones = db.productos.filter((p) => !sinStock(p)).sort((a, b) => a.nombre.localeCompare(b.nombre)).map((p) => `<option value="${p.id}" ${p.id === id ? 'selected' : ''}>${esc(p.nombre)} (quedan ${p.stock})</option>`).join('');
    const ent = tipo === 'entrada';
    abrirModal(ent ? 'Entrada de mercancía' : 'Ajuste de inventario', `
      <form id="form-mov" data-tipo="${tipo}">
        <div class="campo"><label for="m-prod">Producto</label>${conIc('productos', `<select id="m-prod" required><option value="">Escoge el producto</option>${opciones}</select>`)}</div>
        ${ent ? `<div class="campos-2"><div class="campo"><label for="m-cant">¿Cuántas unidades llegaron?</label>${conIc('numeral', '<input id="m-cant" inputmode="numeric" required placeholder="Ej: 24">')}</div>${esDueno() ? `<div class="campo"><label for="m-costo">Costo por unidad</label>${conIc('dolar', '<input id="m-costo" inputmode="numeric" placeholder="Igual que antes">')}</div>` : ''}</div>`
          : `<div class="campo"><label for="m-cant">¿Cuántas unidades salen?</label>${conIc('numeral', '<input id="m-cant" inputmode="numeric" required placeholder="Ej: 2">')}</div><div class="campo"><label for="m-motivo">Motivo</label><select id="m-motivo"><option>Se dañó</option><option>Se venció</option><option>Se perdió</option><option>Consumo de la casa</option><option>El conteo no cuadró</option></select></div>`}
        <div class="campo"><label for="m-nota">Nota (opcional)</label>${conIc('nota', `<input id="m-nota" placeholder="${ent ? 'Ej: Pedido de la distribuidora' : 'Ej: Se partieron 2'}">`)}</div>
        <div class="acciones"><button class="boton boton--naranja boton--bloque" type="submit">${ent ? 'Sumar al inventario' : 'Restar del inventario'} ${ic('flecha')}</button></div>
      </form>`, null, ent ? 'productos' : 'ajuste');
  }
  function modalInsumo(id) {
    const i = insumo(id); if (!i) return;
    const usado = db.productos.filter((p) => (p.receta || []).some((r) => r.iid === id));
    abrirModal(esc(i.nombre), `
      <div class="tarjetas" style="grid-template-columns:repeat(2,minmax(0,1fr))">
        <div class="dato"><span>Quedan</span><strong>${i.stock} ${esc(i.unidad)}</strong><small>${etqEstado(i)} · mínimo ${i.min}</small></div>
        ${esDueno() ? `<div class="dato"><span>Costo por ${esc(i.unidad)}</span><strong>${plata(i.costo)}</strong></div>` : '<div class="dato"><span>Unidad</span><strong>' + esc(i.unidad) + '</strong></div>'}
      </div>
      <div class="receta-info">${usado.length ? `<strong>Se descuenta solo al vender:</strong> ${usado.map((p) => { const r = p.receta.find((x) => x.iid === id); return esc(p.nombre) + ' (' + r.cant + ' ' + esc(i.unidad) + ')'; }).join(' · ')}` : 'Ningún producto lo descuenta solo. Regístralo a mano con "Registrar gasto".'}</div>
      <div class="acciones acciones--2">
        <button class="boton" data-a="mov-insumo" data-tipo="entrada" data-id="${i.id}">${ic('mas2')} Entrada</button>
        <button class="boton boton--claro" data-a="mov-insumo" data-tipo="salida" data-id="${i.id}">Registrar gasto</button>
        ${esDueno() ? `<button class="boton boton--borde" data-a="editar-insumo" data-id="${i.id}">Editar</button><button class="boton boton--peligro" data-a="borrar-insumo" data-id="${i.id}">Eliminar</button>` : ''}
      </div>`);
  }
  function modalFormInsumo(id) {
    const i = id ? insumo(id) : { nombre: '', unidad: 'und.', stock: '', min: '', costo: '' };
    abrirModal(id ? 'Editar insumo' : 'Nuevo insumo', `<form id="form-insumo" data-id="${id || ''}">
      <div class="campo"><label for="n-nombre">Nombre</label>${conIc('productos', `<input id="n-nombre" required value="${esc(i.nombre)}" placeholder="Ej: Vaso desechable 7 oz">`)}</div>
      <div class="campos-2"><div class="campo"><label for="n-unidad">Se cuenta en</label><select id="n-unidad">${['und.', 'g', 'ml', 'kg', 'L'].map((u) => `<option ${i.unidad === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div>
      <div class="campo"><label for="n-costo">Costo por unidad</label>${conIc('dolar', `<input id="n-costo" inputmode="decimal" value="${esc(i.costo)}" placeholder="Opcional">`)}</div></div>
      <div class="campos-2"><div class="campo"><label for="n-stock">${id ? 'Cantidad actual' : 'Cantidad inicial'}</label>${conIc('numeral', `<input id="n-stock" inputmode="decimal" required value="${esc(i.stock)}" ${id ? 'disabled' : ''}>`)}</div>
      <div class="campo"><label for="n-min">Avisarme cuando queden</label>${conIc('campana', `<input id="n-min" inputmode="decimal" value="${esc(i.min)}">`)}</div></div>
      <fieldset class="receta"><legend>¿Cuándo se descuenta? <span>(opcional)</span></legend><p>Escoge los productos que gastan este insumo y cuánto usa cada uno. Al venderlos, se descuenta solo.</p><div id="usos-filas">${(id ? db.productos.filter((p) => (p.receta || []).some((r) => r.iid === id)).map((p) => filaUso(p.id, p.receta.find((r) => r.iid === id).cant)) : []).join('')}</div><button type="button" class="enlace" data-a="agregar-uso">+ Agregar producto</button></fieldset>
      <div class="acciones"><button class="boton boton--naranja boton--bloque" type="submit">Guardar ${ic('flecha')}</button></div></form>`, null, 'productos');
  }
  function filaUso(pid, cant) {
    return `<div class="receta-fila uso-fila"><select class="u-prod" aria-label="Producto"><option value="">Escoge el producto</option>${db.productos.slice().sort((a, b) => a.nombre.localeCompare(b.nombre)).map((p) => `<option value="${p.id}" ${p.id === pid ? 'selected' : ''}>${esc(p.nombre)}</option>`).join('')}</select><input class="u-cant" inputmode="decimal" placeholder="Cant." value="${cant != null ? esc(cant) : ''}" aria-label="Cantidad que gasta"><button type="button" class="cerrar" data-a="quitar-receta" aria-label="Quitar">${ic('cerrar')}</button></div>`;
  }
  function modalMovInsumo(tipo, id) {
    const ent = tipo === 'entrada';
    abrirModal(ent ? 'Entrada de insumos' : 'Registrar gasto de insumos', `<form id="form-mov-insumo" data-tipo="${tipo}">
      <div class="campo"><label for="mi-insumo">Insumo</label>${conIc('productos', `<select id="mi-insumo" required><option value="">Escoge el insumo</option>${db.insumos.map((i) => `<option value="${i.id}" ${i.id === id ? 'selected' : ''}>${esc(i.nombre)} (quedan ${i.stock} ${esc(i.unidad)})</option>`).join('')}</select>`)}</div>
      <div class="campo"><label for="mi-cant">${ent ? '¿Cuánto llegó?' : '¿Cuánto se gastó?'}</label>${conIc('numeral', '<input id="mi-cant" inputmode="decimal" required placeholder="Ej: 100">')}</div>
      <div class="campo"><label for="mi-nota">Nota (opcional)</label>${conIc('nota', `<input id="mi-nota" placeholder="${ent ? 'Ej: Paquete de 100' : 'Ej: Se usaron para el evento'}">`)}</div>
      <div class="acciones"><button class="boton boton--naranja boton--bloque" type="submit">${ent ? 'Sumar' : 'Restar'} ${ic('flecha')}</button></div></form>`, null, ent ? 'productos' : 'monedas');
  }
  /* ---------- Fiado ---------- */
  function vistaFiado() {
    const lista = db.clientes.map((c) => ({ ...c, saldo: saldo(c.id) })).sort((a, b) => b.saldo - a.saldo);
    const total = lista.reduce((a, c) => a + Math.max(0, c.saldo), 0);
    return titulo('Fiado', `Te deben en total <strong>${plata(total)}</strong>`, { acciones: `<button class="boton boton--marino" data-a="nuevo-cliente">${ic('mas2')} Cliente</button>` }) + `
      <section class="caja caja--lista"><ul class="lista">${lista.map((c) => `<li><button class="fila" data-a="ver-cliente" data-id="${c.id}"><span class="avatar">${esc(c.nombre.charAt(0))}</span><div class="fila__info"><strong>${esc(c.nombre)}</strong><small>${esc(c.tel || '')}</small></div><div class="fila__valor">${c.saldo > 0 ? plata(c.saldo) : ''}<small>${c.saldo > 0 ? '<span class="etq etq--debe">Debe</span>' : '<span class="etq etq--ok">Al día</span>'}</small></div></button></li>`).join('')}</ul></section>`;
  }
  function modalCliente(id) {
    const c = cliente(id); if (!c) return;
    const movs = db.fiados.filter((f) => f.cid === id).sort((a, b) => b.fecha.localeCompare(a.fecha));
    abrirModal(esc(c.nombre), `
      <div class="dato dato--azul" style="margin-bottom:14px"><span>Debe</span><strong>${plata(saldo(id))}</strong><small>${esc(c.tel || '')}</small></div>
      <form id="form-abono" data-id="${id}" class="campos-2" style="align-items:end">
        <div class="campo"><label for="a-monto">Registrar abono</label><input id="a-monto" inputmode="numeric" placeholder="Ej: 10000" required></div>
        <div class="campo"><label for="a-metodo">Cómo pagó</label><select id="a-metodo">${METODOS.filter((m) => m !== 'Fiado').map((m) => `<option>${m}</option>`).join('')}</select></div>
        <button class="boton boton--naranja boton--bloque" type="submit" style="grid-column:1/-1">Guardar abono</button>
      </form>
      <h3 style="margin:18px 0 4px;font-size:1rem">Historial</h3>
      <ul class="lista">${movs.map((f) => `<li class="fila"><div class="fila__info"><strong>${f.tipo === 'cargo' ? 'Fió' : 'Abonó'}</strong><small>${fechaCorta(f.fecha)}${f.metodo ? ' · ' + esc(f.metodo) : ''}</small></div><div class="fila__valor" style="color:${f.tipo === 'cargo' ? 'var(--rojo)' : 'var(--verde)'}">${f.tipo === 'cargo' ? '+' : '−'}${plata(f.monto)}</div></li>`).join('') || '<li class="vacio">Sin movimientos</li>'}</ul>`);
  }
  function modalNuevoCliente(desde) {
    abrirModal('Cliente nuevo', `<form id="form-cliente" data-desde="${desde || ''}">
      <div class="campo"><label for="c-nombre">Nombre</label>${conIc('dueno', '<input id="c-nombre" required placeholder="Ej: Doña Gloria">')}</div>
      <div class="campo"><label for="c-tel">Celular (opcional)</label>${conIc('celular', '<input id="c-tel" inputmode="tel">')}</div>
      <div class="acciones"><button class="boton boton--naranja boton--bloque" type="submit">Guardar cliente ${ic('flecha')}</button></div></form>`, null, 'dueno');
  }
  /* ---------- Caja ---------- */
  function vistaCaja() {
    const pestanas = esDueno() ? `<div class="pestanas">${[['hoy', 'Hoy'], ['mes', 'Por mes'], ['anio', 'Por año']].map(([k, t]) => `<button class="pestana ${cajaVista.pestana === k ? 'activa' : ''}" data-a="pestana-caja" data-p="${k}">${t}</button>`).join('')}</div>` : '';
    if (esDueno() && cajaVista.pestana === 'mes') return cajaMes(pestanas);
    if (esDueno() && cajaVista.pestana === 'anio') return cajaAnio(pestanas);
    const hoy = hoyISO(); const R = resumenDia(hoy); const caja = R.caja;
    const acc = caja && !caja.cerrada ? `<button class="boton boton--naranja" data-a="cerrar-caja">Cerrar caja</button>` : caja && caja.cerrada && esDueno() ? '<button class="boton boton--borde" data-a="reabrir-caja">Volver a abrir</button>' : '';
    const cab = titulo('Caja', fechaLarga(new Date().toISOString()), { icono: 'caja-reg', acciones: acc });
    if (!caja) return cab + pestanas + `<section class="caja caja--centro">${formAbrirCaja('Abre la caja <em>de hoy</em>')}</section>`;
    const ult = [...R.vs].sort((a, b) => b.fecha.localeCompare(a.fecha));
    return cab + pestanas + `
      <div class="estado-caja ${caja.cerrada ? 'estado-caja--cerrada' : ''}">${ic(caja.cerrada ? 'candado' : 'check')}<span>${caja.cerrada ? `Caja cerrada a las ${hora(caja.cerrada)} por ${esc(caja.cerro)}${caja.contado != null ? ' · contó ' + plata(caja.contado) + (caja.contado !== caja.esperado ? ` (${caja.contado > caja.esperado ? 'sobraron' : 'faltaron'} ${plata(Math.abs(caja.contado - caja.esperado))})` : ' · cuadró exacto') : ''}` : `Caja abierta a las ${hora(caja.abierta)} por ${esc(caja.abrio)} con base de ${plata(caja.base)}`}</span></div>
      <div class="tarjetas">
        <div class="dato dato--azul"><span>Entró hoy</span><strong>${plata(R.entro)}</strong><small>${R.vs.length} ventas${R.ab.length ? ' + ' + R.ab.length + (R.ab.length === 1 ? ' abono' : ' abonos') : ''}</small></div>
        <div class="dato"><span>Debe haber en efectivo</span><strong>${plata(R.esperado)}</strong><small>base ${plata(caja.base)} + ventas ${plata(R.por.Efectivo)}</small></div>
        <div class="dato"><span>Por app y tarjeta</span><strong>${plata(R.por.Nequi + R.por.Daviplata + R.por.Transferencia + R.por.Tarjeta)}</strong></div>
        <div class="dato"><span>Fiado hoy</span><strong>${plata(R.por.Fiado)}</strong><small>no entró plata</small></div>
      </div>
      <div class="dos-col">
        <section class="caja"><div class="caja__cab"><h2>Por medio de pago</h2></div><ul class="lista lista--pagos"><li class="fila"><div class="fila__info"><strong>Base inicial</strong><small>efectivo con el que abrió</small></div><div class="fila__valor">${plata(caja.base)}</div></li>${METODOS.map((m) => `<li class="fila"><div class="fila__info"><strong>${m}</strong></div><div class="fila__valor">${plata(R.por[m])}</div></li>`).join('')}</ul></section>
        <section class="caja"><div class="caja__cab"><h2>Ventas de hoy</h2></div>${ult.length ? `<ul class="lista">${ult.map(filaVenta).join('')}</ul>` : vacio('recibo', 'Todavía no hay ventas hoy')}</section>
      </div>
      ${tablaGasto([hoy], 'Gasto de insumos de hoy')}
      ${caja.conteo ? `<section class="caja"><div class="caja__cab"><h2>Conteo de insumos al cerrar</h2></div><ul class="lista">${caja.conteo.map((x) => `<li class="fila"><div class="fila__info"><strong>${esc(x.nombre)}</strong><small>Debía quedar ${x.esperado} · contaron ${x.contado}</small></div><div class="fila__valor">${x.contado === x.esperado ? '<span class="etq etq--ok">Cuadró</span>' : `<span class="etq ${x.contado < x.esperado ? 'etq--agotado' : 'etq--bajo'}">${x.contado < x.esperado ? 'Faltan' : 'Sobran'} ${Math.abs(x.contado - x.esperado)}</span>`}</div></li>`).join('')}</ul></section>` : ''}`;
  }
  function selectorMes() {
    const mesesCon = [...new Set(db.cajas.map((c) => c.dia.slice(0, 7)))].sort().reverse();
    return `<select id="sel-mes" aria-label="Escoge el mes">${mesesCon.map((m) => `<option value="${m}" ${m === cajaVista.mes ? 'selected' : ''}>${MESES[num(m.slice(5)) - 1]} ${m.slice(0, 4)}</option>`).join('')}</select>`;
  }
  function cajaMes(pestanas) {
    const m = cajaVista.mes;
    const dias = db.cajas.filter((c) => c.dia.startsWith(m)).map((c) => c.dia).sort();
    const res = dias.map((d) => ({ d, ...resumenDia(d) }));
    const tot = { vendido: 0, entro: 0, ganancia: 0, ventas: 0 }; const por = {}; METODOS.forEach((x) => (por[x] = 0));
    res.forEach((r) => { tot.vendido += r.vendido; tot.entro += r.entro; tot.ganancia += r.ganancia; tot.ventas += r.vs.length; METODOS.forEach((x) => (por[x] += r.por[x])); });
    const difTotal = res.reduce((a, r) => a + (r.caja && r.caja.contado != null ? r.caja.contado - r.caja.esperado : 0), 0);
    const max = Math.max(1, ...res.map((r) => r.vendido));
    return titulo('Caja por mes', 'Escoge el mes que quieres ver', { icono: 'caja-reg', acciones: `<div class="selector selector--grande">${selectorMes()}</div>` }) + pestanas + `
      <div class="tarjetas">
        <div class="dato dato--azul"><span>Vendido en el mes</span><strong>${plata(tot.vendido)}</strong><small>${tot.ventas.toLocaleString('es-CO')} ventas · ${dias.length} días abiertos</small></div>
        <div class="dato"><span>Ganancia</span><strong>${plata(tot.ganancia)}</strong><small>${tot.vendido ? Math.round((tot.ganancia / tot.vendido) * 100) : 0}% de lo vendido</small></div>
        <div class="dato"><span>Promedio por día</span><strong>${plata(dias.length ? tot.vendido / dias.length : 0)}</strong></div>
        <div class="dato"><span>Cuadre de caja</span><strong style="color:${difTotal < 0 ? 'var(--rojo)' : 'inherit'}">${difTotal === 0 ? 'Exacto' : plata(difTotal)}</strong><small>${difTotal < 0 ? 'faltó en total' : difTotal > 0 ? 'sobró en total' : 'todos los cierres cuadraron'}</small></div>
      </div>
      <section class="caja"><div class="caja__cab"><h2>Ventas de cada día</h2></div><div class="barras" role="img" aria-label="Ventas por día del mes">${res.map((r) => `<div style="height:${Math.round((r.vendido / max) * 100)}%" title="${diaCorto(r.d)}: ${plata(r.vendido)}"></div>`).join('')}</div><div class="barras-eje"><span>${res[0] ? diaCorto(res[0].d) : ''}</span><span>${res.length ? diaCorto(res[res.length - 1].d) : ''}</span></div></section>
      <div class="dos-col">
        <section class="caja"><div class="caja__cab"><h2>Por medio de pago</h2></div><ul class="lista lista--pagos">${METODOS.map((x) => `<li class="fila"><div class="fila__info"><strong>${x}</strong></div><div class="fila__valor">${plata(por[x])}</div></li>`).join('')}</ul></section>
        ${tablaGasto(dias, 'Gasto de insumos del mes').replace('class="caja"', 'class="caja caja--ancha"')}
        <section class="caja"><div class="caja__cab"><h2>Día por día</h2><button class="enlace" data-a="csv-mes">${ic('descarga')} Excel</button></div><div class="tabla-scroll"><table class="tabla"><thead><tr><th>Día</th><th>Base</th><th>Vendido</th><th>Estado</th></tr></thead><tbody>${res.slice().reverse().map((r) => `<tr><td>${diaCorto(r.d)}</td><td>${plata(r.caja.base)}</td><td>${plata(r.vendido)}</td><td>${r.caja.cerrada ? (r.caja.contado === r.caja.esperado ? '<span class="etq etq--ok">Cuadró</span>' : `<span class="etq ${r.caja.contado < r.caja.esperado ? 'etq--agotado' : 'etq--bajo'}">${r.caja.contado < r.caja.esperado ? 'Faltó' : 'Sobró'} ${plata(Math.abs(r.caja.contado - r.caja.esperado))}</span>`) : '<span class="etq etq--azul">Abierta</span>'}</td></tr>`).join('')}</tbody></table></div></section>
      </div>`;
  }
  function cajaAnio(pestanas) {
    const anios = [...new Set(db.cajas.map((c) => c.dia.slice(0, 4)))].sort().reverse();
    const a = cajaVista.anio;
    const filas = MESES.map((nombre, i) => {
      const m = `${a}-${String(i + 1).padStart(2, '0')}`;
      const dias = db.cajas.filter((c) => c.dia.startsWith(m)).map((c) => c.dia);
      const r = dias.map(resumenDia);
      return { m, nombre, dias: dias.length, vendido: r.reduce((x, y) => x + y.vendido, 0), ganancia: r.reduce((x, y) => x + y.ganancia, 0), ventas: r.reduce((x, y) => x + y.vs.length, 0) };
    });
    const tot = filas.reduce((x, f) => ({ vendido: x.vendido + f.vendido, ganancia: x.ganancia + f.ganancia, ventas: x.ventas + f.ventas }), { vendido: 0, ganancia: 0, ventas: 0 });
    const conVentas = filas.filter((f) => f.vendido > 0);
    const mejor = conVentas.slice().sort((x, y) => y.vendido - x.vendido)[0];
    const max = Math.max(1, ...filas.map((f) => f.vendido));
    return titulo('Caja por año', 'Resumen de los 12 meses', { icono: 'caja-reg', acciones: `<div class="selector selector--grande"><select id="sel-anio" aria-label="Escoge el año">${anios.map((x) => `<option ${x === a ? 'selected' : ''}>${x}</option>`).join('')}</select></div>` }) + pestanas + `
      <div class="tarjetas">
        <div class="dato dato--azul"><span>Vendido en ${a}</span><strong>${plata(tot.vendido)}</strong><small>${tot.ventas.toLocaleString('es-CO')} ventas</small></div>
        <div class="dato"><span>Ganancia del año</span><strong>${plata(tot.ganancia)}</strong></div>
        <div class="dato"><span>Promedio por mes</span><strong>${plata(conVentas.length ? tot.vendido / conVentas.length : 0)}</strong><small>${conVentas.length} meses con ventas</small></div>
        <div class="dato"><span>Mejor mes</span><strong>${mejor ? mejor.nombre : '—'}</strong><small>${mejor ? plata(mejor.vendido) : ''}</small></div>
      </div>
      <section class="caja"><div class="caja__cab"><h2>Ventas por mes</h2></div><div class="barras barras--meses" role="img" aria-label="Ventas por mes">${filas.map((f) => `<div style="height:${Math.round((f.vendido / max) * 100)}%" title="${f.nombre}: ${plata(f.vendido)}"></div>`).join('')}</div><div class="barras-meses-eje">${filas.map((f) => `<span>${f.nombre.slice(0, 3)}</span>`).join('')}</div></section>
      <section class="caja"><div class="caja__cab"><h2>Mes por mes</h2><button class="enlace" data-a="csv-anio">${ic('descarga')} Excel</button></div><div class="tabla-scroll"><table class="tabla"><thead><tr><th>Mes</th><th>Días</th><th>Vendido</th><th>Ganancia</th><th></th></tr></thead><tbody>${filas.map((f) => `<tr><td>${f.nombre}</td><td>${f.dias || '—'}</td><td>${f.vendido ? plata(f.vendido) : '—'}</td><td>${f.ganancia ? plata(f.ganancia) : '—'}</td><td>${f.dias ? `<button class="enlace" data-a="ver-mes" data-m="${f.m}">Ver ${ic('der')}</button>` : ''}</td></tr>`).join('')}<tr class="tabla__total"><td>Total</td><td></td><td>${plata(tot.vendido)}</td><td>${plata(tot.ganancia)}</td><td></td></tr></tbody></table></div></section>`;
  }
  /* ---------- Reportes ---------- */
  function vistaReportes() {
    const D = datosReporte();
    const max = Math.max(1, ...D.porDia);
    const P = [['hoy', 'Hoy'], ['7', '7 días'], ['mes', 'Este mes'], ['30', '30 días']];
    const etiquetas = D.dias.length <= 10 ? D.dias.map((d) => `<span>${diaCorto(d)}</span>`).join('') : `<span>${diaCorto(D.ini)}</span><span>${diaCorto(D.fin)}</span>`;
    return titulo('Reportes', 'Solo lo ve la dueña · El resumen por mes y por año está en Caja', { icono: 'reportes', acciones: `<div class="descargas-top"><button class="boton boton--borde boton--chico boton--descarga" data-a="csv-reporte">${ic('excel')} Excel</button><button class="boton boton--borde boton--chico boton--descarga" data-a="pdf-reporte">${ic('pdf')} PDF</button></div>` }) + `
      <div class="pestanas">${P.map(([k, t]) => `<button class="pestana ${periodo === k ? 'activa' : ''}" data-a="periodo" data-p="${k}">${t}</button>`).join('')}</div>
      <div class="tarjetas">
        <div class="dato dato--azul"><span>Ventas</span><strong>${plata(D.total)}</strong><small>${D.vs.length.toLocaleString('es-CO')} ventas</small></div>
        <div class="dato"><span>Ganancia</span><strong>${plata(D.gan)}</strong><small>${D.total ? Math.round((D.gan / D.total) * 100) : 0}% de lo vendido</small></div>
        <div class="dato"><span>Venta promedio</span><strong>${plata(D.vs.length ? D.total / D.vs.length : 0)}</strong></div>
        <div class="dato"><span>Inventario</span><strong>${plata(D.inv.costoProd)}</strong><small>a costo · ${plata(D.inv.precio)} a precio</small></div>
      </div>
      ${D.dias.length > 1 ? `<section class="caja"><div class="caja__cab"><h2>Ventas por día</h2></div><div class="barras" role="img" aria-label="Ventas por día">${D.porDia.map((v, i) => `<div style="height:${Math.round((v / max) * 100)}%" title="${diaCorto(D.dias[i])}: ${plata(v)}"></div>`).join('')}</div><div class="barras-eje ${D.dias.length <= 10 ? 'barras-eje--todos' : ''}">${etiquetas}</div></section>` : ''}
      <div class="dos-col">
        <section class="caja"><div class="caja__cab"><h2>Lo que más se vende</h2></div>${D.top.length ? `<ul class="lista">${D.top.map((t, i) => `<li class="fila"><span class="avatar avatar--puesto">${i + 1}</span><div class="fila__info"><strong>${esc(t.nombre)}</strong><small>${t.cant} unidades</small></div><div class="fila__valor">${plata(t.total)}</div></li>`).join('')}</ul>` : vacio('recibo', 'Sin ventas en este periodo')}</section>
        <section class="caja"><div class="caja__cab"><h2>No se ha vendido</h2></div><ul class="lista">${D.quietos.slice(0, 6).map((p) => `<li class="fila">${cuadro(p)}<div class="fila__info"><strong>${esc(p.nombre)}</strong><small>${sinStock(p) ? 'Se prepara' : 'Quedan ' + p.stock}</small></div></li>`).join('') || '<li class="vacio">Todos los productos se movieron</li>'}</ul></section>
      </div>`;
  }
  function descargarCSV(nombre, filas) {
    const t = '﻿' + filas.map((f) => f.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' })); a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- Movimientos ---------- */
  function vistaMovimientos() {
    const base = movimientosFiltrados();
    let lista = movVista.tipo === 'todos' ? base : base.filter((m) => m.tipo === movVista.tipo);
    const k = movVista.orden, dir = movVista.dir;
    const val = (m) => k === 'nombre' ? m.nombre.toLowerCase() : k === 'tipo' ? m.tipo : k === 'cant' ? m.cant : k === 'res' ? (m.res == null ? -1 : m.res) : k === 'usuario' ? m.usuario : m.fecha;
    lista = lista.slice().sort((a, b) => { const x = val(a), y = val(b); return (x < y ? -1 : x > y ? 1 : 0) * dir; });
    const suma = (arr) => arr.reduce((a, m) => a + m.cant, 0);
    const ent = base.filter((m) => m.tipo === 'entrada'), sal = base.filter((m) => m.tipo === 'venta' || m.tipo === 'salida'), aj = base.filter((m) => m.tipo === 'ajuste');
    const neto = suma(base);
    const porPag = 8; const paginas = Math.max(1, Math.ceil(lista.length / porPag));
    movVista.pag = Math.min(Math.max(1, movVista.pag), paginas);
    const pag = lista.slice((movVista.pag - 1) * porPag, movVista.pag * porPag);
    movPagina = pag;
    const unid = (n) => `${n.toLocaleString('es-CO')} unidades`;
    const usuarios = [...new Set(db.config.usuarios.map((u) => u.nombre).concat(todosMovimientos().slice(0, 400).map((m) => m.usuario)))];
    const th = (key, t) => `<th><button class="ordenar ${movVista.orden === key ? 'activo' : ''}" data-a="mov-orden" data-k="${key}">${t} ${ic('ordenar')}</button></th>`;
    const numPags = []; const P = movVista.pag;
    for (let i = 1; i <= paginas; i++) { if (i === 1 || i === paginas || Math.abs(i - P) <= 1 || (P <= 3 && i <= 3)) numPags.push(i); else if (numPags[numPags.length - 1] !== '…') numPags.push('…'); }
    return titulo('Movimientos', 'Todo lo que entra y sale del inventario, con quién y cuándo', { icono: 'movimientos' }) + `
      <div class="tarjetas">
        <div class="dato dato--azul dato--ic"><span class="dato__ic">${ic('arriba')}</span><div><span>Entradas</span><strong>${ent.length.toLocaleString('es-CO')}</strong><small>+${unid(suma(ent))}</small></div></div>
        <div class="dato dato--ic"><span class="dato__ic dato__ic--claro">${ic('abajo')}</span><div><span>Salidas</span><strong>${sal.length.toLocaleString('es-CO')}</strong><small>−${unid(Math.abs(suma(sal)))}</small></div></div>
        <div class="dato dato--ic"><span class="dato__ic dato__ic--claro">${ic('productos')}</span><div><span>Ajustes</span><strong>${aj.length.toLocaleString('es-CO')}</strong><small>±${unid(aj.reduce((a, m) => a + Math.abs(m.cant), 0))}</small></div></div>
        <div class="dato dato--ic"><span class="dato__ic dato__ic--claro">${ic('archivo')}</span><div><span>Movimiento neto</span><strong>${neto > 0 ? '+' : neto < 0 ? '−' : ''}${Math.abs(neto).toLocaleString('es-CO')}</strong><small>unidades</small></div></div>
      </div>
      <div class="filtros-mov">
        <label class="buscador">${ic('buscar')}<input id="buscar-mov" type="search" placeholder="Buscar por producto" value="${esc(movVista.texto)}" aria-label="Buscar por producto"></label>
        <div class="selector"><select id="mov-tipo" aria-label="Tipo de movimiento">${[['todos', 'Todos los movimientos'], ['entrada', 'Entradas'], ['venta', 'Ventas'], ['ajuste', 'Ajustes'], ['salida', 'Gastos de insumos']].map(([v, t]) => `<option value="${v}" ${movVista.tipo === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="selector"><select id="mov-per" aria-label="Periodo">${[['hoy', 'Hoy'], ['7', 'Últimos 7 días'], ['mes', 'Este mes'], ['anio', 'Este año']].map(([v, t]) => `<option value="${v}" ${movVista.per === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="selector"><select id="mov-usuario" aria-label="Usuario"><option value="todos">Todos los usuarios</option>${usuarios.map((u) => `<option ${movVista.usuario === u ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></div>
        <button class="boton boton--borde boton--chico boton--exportar" data-a="mov-exportar">${ic('descarga')} Exportar</button>
      </div>
      <section class="caja caja--tabla">
        ${lista.length ? `<table class="tabla-mov"><thead><tr>${th('nombre', 'Producto')}${th('tipo', 'Movimiento')}${th('cant', 'Cantidad')}${th('res', 'Inventario resultante')}${th('fecha', 'Fecha y hora')}${th('usuario', 'Usuario')}<th></th></tr></thead><tbody>
        ${pag.map((m, i) => { const p = m.insumo ? insumo(m.pid) : prod(m.pid); const tp = TIPOS_MOV[m.tipo] || TIPOS_MOV.ajuste; const letra = cuadro(p && !m.insumo ? p : { nombre: m.nombre, cat: '' }); return `<tr>
          <td class="tm-prod">${m.insumo ? `<span class="avatar avatar--insumo">${esc(m.nombre.charAt(0).toUpperCase())}</span>` : letra}<strong>${esc(m.nombre)}${m.insumo ? ' <span class="etq etq--azul">Insumo</span>' : ''}</strong></td>
          <td class="tm-tipo"><span class="etq ${tp[1]}">${ic(tp[2])} ${tp[0]}</span></td>
          <td class="tm-cant ${m.cant > 0 ? 'positivo' : ''}">${m.cant > 0 ? '+' : '−'}${Math.abs(m.cant)}</td>
          <td class="tm-res">${m.res == null ? '—' : m.res}<small> quedan</small></td>
          <td class="tm-fecha">${fechaCorta(m.fecha)}</td>
          <td class="tm-usuario">${esc(m.usuario)}</td>
          <td class="tm-mas"><button class="puntos" data-a="mov-ver" data-i="${i}" aria-label="Ver detalle">${ic('mas')}</button></td></tr>`; }).join('')}
        </tbody></table>
        <div class="paginacion"><span>Mostrando ${pag.length} de ${lista.length.toLocaleString('es-CO')} movimientos</span><div class="paginas">
          <button data-a="mov-pag" data-p="${P - 1}" ${P <= 1 ? 'disabled' : ''} aria-label="Anterior">${ic('izq')}</button>
          ${numPags.map((n) => n === '…' ? '<span>…</span>' : `<button class="${n === P ? 'activo' : ''}" data-a="mov-pag" data-p="${n}">${n}</button>`).join('')}
          <button data-a="mov-pag" data-p="${P + 1}" ${P >= paginas ? 'disabled' : ''} aria-label="Siguiente">${ic('der')}</button></div></div>`
        : vacio('caja', 'No hay movimientos con ese filtro')}
      </section>`;
  }
  /* ---------- Más ---------- */
  function vistaMas() {
    return `<div class="titulo"><div><h1>Más</h1></div></div><div class="menu-mas">
      <a href="#caja"><span class="avatar">${ic('caja')}</span><span>Caja<small>Abrir y cerrar caja${esDueno() ? ', resumen por mes y por año' : ''}</small></span></a>
      <a href="#comprobantes"><span class="avatar">${ic('comprobantes')}</span><span>Comprobantes<small>Imprimir o enviar el comprobante de cada venta</small></span></a>
      ${esDueno() ? `<a href="#reportes"><span class="avatar">${ic('reportes')}</span><span>Reportes<small>Ventas, ganancia y lo que más se vende</small></span></a>` : ''}
      <a href="#movimientos"><span class="avatar">${ic('movimientos')}</span><span>Movimientos<small>Entradas, ajustes, gastos y ventas</small></span></a>
      ${esDueno() ? `<a href="#configuracion"><span class="avatar">${ic('configuracion')}</span><span>Configuración<small>Datos del negocio, impresora y usuarios</small></span></a>` : ''}
      <button data-a="salir"><span class="avatar">${ic('salir')}</span><span>Cambiar usuario<small>Entrar con otro de los 3 usuarios</small></span></button>
      <button data-a="reiniciar"><span class="avatar">${ic('reiniciar')}</span><span>Reiniciar la muestra<small>Vuelve a los datos inventados del inicio</small></span></button>
    </div>`;
  }

  /* ---------- Comprobantes ---------- */
  const FORMATOS = { '58': 'Tirilla 58 mm', '80': 'Tirilla 80 mm', carta: 'Hoja carta' };
  /* El comprobante como se imprime. formato: '58', '80' o 'carta' */
  function ticket(v, formato) {
    const N = db.config.negocio; const f = formato || db.config.impresora.formato;
    const cli = v.cliente ? cliente(v.cliente) : null;
    const comp = v.comprador || (cli ? { nombre: cli.nombre, tel: cli.tel } : null);
    const est = v.metodo === 'Fiado' ? estadoFiados()[v.id] : null;
    const d = new Date(v.fecha);
    const fecha = d.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' + hora(v.fecha);
    const items = f === 'carta'
      ? `<table class="tk__tabla"><thead><tr><th>Cant.</th><th>Producto</th><th>Precio</th><th>Total</th></tr></thead><tbody>${v.items.map((x) => `<tr><td>${x.cant}</td><td>${esc(x.nombre)}</td><td>${plata(x.precio)}</td><td>${plata(x.cant * x.precio)}</td></tr>`).join('')}</tbody></table>`
      : `<div class="tk__items">${v.items.map((x) => `<div class="tk__item"><span>${x.cant} x ${esc(x.nombre)}</span><span>${plata(x.cant * x.precio)}</span></div>${x.cant > 1 ? `<div class="tk__sub">${plata(x.precio)} c/u</div>` : ''}`).join('')}</div>`;
    const n = v.items.reduce((a, x) => a + x.cant, 0);
    return `<div class="tk tk--${f}">
      <div class="tk__cab"><strong class="tk__negocio">${esc(N.nombre)}</strong>${N.nit ? `<span>NIT ${esc(N.nit)}</span>` : ''}${N.direccion ? `<span>${esc(N.direccion)}</span>` : ''}${N.tel ? `<span>Tel. ${esc(N.tel)}</span>` : ''}</div>
      <div class="tk__linea"></div>
      <div class="tk__titulo">COMPROBANTE DE VENTA<br><strong>${numComp(v.num)}</strong></div>
      <div class="tk__datos"><div><span>Fecha</span><span>${fecha}</span></div><div><span>Atendió</span><span>${esc(v.usuario)}</span></div>${comp && comp.nombre ? `<div><span>Cliente</span><span>${esc(comp.nombre)}</span></div>` : ''}${comp && comp.doc ? `<div><span>C.C. / NIT</span><span>${esc(comp.doc)}</span></div>` : ''}</div>
      <div class="tk__linea"></div>
      ${items}
      <div class="tk__linea"></div>
      <div class="tk__total"><span>TOTAL</span><span>${plata(v.total)}</span></div>
      <div class="tk__datos"><div><span>Productos</span><span>${n}</span></div><div><span>Pagó con</span><span>${esc(v.metodo)}</span></div>${v.metodo === 'Efectivo' && v.recibido ? `<div><span>Recibido</span><span>${plata(v.recibido)}</span></div><div><span>Cambio</span><span>${plata(Math.max(0, v.recibido - v.total))}</span></div>` : ''}${est ? `<div><span>Estado</span><span>${est.pagada ? 'Pagado' : 'Debe ' + plata(est.debe)}</span></div>` : ''}</div>
      <div class="tk__linea"></div>
      ${N.pie ? `<p class="tk__pie">${esc(N.pie)}</p>` : ''}
      <p class="tk__legal">Comprobante interno de venta. No es factura electrónica.</p>
      <p class="tk__koru">Sistema hecho por Koru Studio</p>
    </div>`;
  }
  function imprimir(v, formato) {
    const f = formato || db.config.impresora.formato;
    const caja = $('#impresion');
    caja.innerHTML = ticket(v, f);
    caja.className = 'impresion impresion--' + f;
    let st = document.getElementById('estilo-pagina');
    if (!st) { st = document.createElement('style'); st.id = 'estilo-pagina'; document.head.appendChild(st); }
    st.textContent = f === 'carta' ? '@page { size: letter; margin: 14mm; }' : `@page { size: ${f}mm auto; margin: 0; }`;
    document.body.classList.add('imprimiendo');
    const fin = () => { document.body.classList.remove('imprimiendo'); caja.innerHTML = ''; window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    setTimeout(() => { try { window.print(); } catch (e) {} setTimeout(fin, 500); }, 60);
  }
  function textoWhatsApp(v) {
    const N = db.config.negocio;
    const lineas = v.items.map((x) => `${x.cant} x ${x.nombre}: ${plata(x.cant * x.precio)}`);
    const est = v.metodo === 'Fiado' ? estadoFiados()[v.id] : null;
    return [`*${N.nombre}*`, `Comprobante de venta ${numComp(v.num)}`, fechaCorta(v.fecha), '', ...lineas, '', `*Total: ${plata(v.total)}*`, `Pagó con: ${v.metodo}${est ? (est.pagada ? ' (pagado)' : ' · debe ' + plata(est.debe)) : ''}`, '', N.pie || ''].join('\n').trim();
  }
  function enviarWhatsApp(v) {
    const tel = ((v.comprador && v.comprador.tel) || (v.cliente && (cliente(v.cliente) || {}).tel) || '').replace(/\D/g, '');
    const url = `https://wa.me/${tel ? (tel.length === 10 ? '57' + tel : tel) : ''}?text=${encodeURIComponent(textoWhatsApp(v))}`;
    window.open(url, '_blank', 'noopener');
  }
  function botonesComp(v) {
    return `<div class="comp-botones">
      <button class="boton" data-a="comp-imprimir" data-id="${v.id}">${ic('imprimir')} Imprimir</button>
      <button class="boton boton--claro" data-a="comp-correo" data-id="${v.id}">${ic('correo')} Correo</button>
      <button class="boton boton--claro" data-a="comp-whatsapp" data-id="${v.id}">${ic('whatsapp')} WhatsApp</button>
    </div>`;
  }
  function modalVentaLista(v) {
    const cambio = v.metodo === 'Efectivo' && v.recibido > v.total ? v.recibido - v.total : 0;
    abrirModal('Venta guardada', `<div class="venta-lista">
      <div class="venta-lista__ic">${ic('listo')}</div>
      <p class="venta-lista__total">${plata(v.total)}</p>
      <p class="venta-lista__info">${numComp(v.num)} · ${esc(v.metodo)}${cambio ? ` · <strong>Cambio ${plata(cambio)}</strong>` : ''}</p>
      <p class="venta-lista__preg">¿Quieres imprimir o enviar el comprobante?</p>
      ${botonesComp(v)}
      <button class="boton boton--naranja boton--bloque" data-a="cerrar-modal" style="margin-top:10px">No, seguir vendiendo</button>
    </div>`);
  }
  function modalComprobante(id) {
    const v = ventaPorId(id); if (!v) return;
    const envios = v.envios || [];
    abrirModal('Comprobante', `
      <div class="comp-cab"><div><strong>${numComp(v.num)}</strong><small>${fechaCorta(v.fecha)} · registró ${esc(v.usuario)}</small></div>${etqComp(v)}</div>
      <div class="comp-vista">${ticket(v, '80')}</div>
      ${botonesComp(v)}
      ${envios.length ? `<p class="comp-envios">${ic('correo')} Enviado a ${envios.map((e) => `${esc(e.correo)} (${fechaCorta(e.fecha)})`).join(', ')}</p>` : ''}
      <div class="comp-extra">
        <button class="enlace" data-a="comp-cliente" data-id="${v.id}">${v.comprador && v.comprador.nombre ? 'Cambiar datos del cliente' : '+ Poner a nombre de un cliente'}</button>
        ${esDueno() ? `<span>Ganancia: <strong style="color:var(--verde)">${plata(ganancia(v))}</strong></span>` : ''}
      </div>`);
  }
  function camposComprador(c, conCorreo) {
    c = c || {};
    return `<div class="campo"><label for="cp-nombre">Nombre o razón social${conCorreo ? ' (opcional)' : ''}</label><input id="cp-nombre" value="${esc(c.nombre || '')}" placeholder="Ej: Carolina Méndez" ${conCorreo ? '' : 'required'}></div>
      <div class="campos-2"><div class="campo"><label for="cp-doc">Cédula o NIT (opcional)</label><input id="cp-doc" value="${esc(c.doc || '')}" inputmode="numeric"></div>
      <div class="campo"><label for="cp-tel">Celular (opcional)</label><input id="cp-tel" value="${esc(c.tel || '')}" inputmode="tel"></div></div>`;
  }
  function modalDatosCliente(id) {
    const v = ventaPorId(id); if (!v) return;
    const base = v.comprador || (v.cliente ? { nombre: (cliente(v.cliente) || {}).nombre, tel: (cliente(v.cliente) || {}).tel } : {});
    abrirModal('Datos del cliente', `<form id="form-comprador" data-id="${id}"><p class="nota-suave" style="margin:0 0 12px">Para cuando el cliente pide el comprobante a su nombre.</p>
      ${camposComprador(base)}
      <div class="campo"><label for="cp-correo">Correo (opcional)</label><input id="cp-correo" type="email" value="${esc(base.correo || '')}"></div>
      <div class="acciones acciones--2"><button type="button" class="boton boton--borde" data-a="ver-venta" data-id="${id}">Volver</button><button class="boton boton--naranja" type="submit">Guardar</button></div></form>`);
  }
  function modalCorreo(id) {
    const v = ventaPorId(id); if (!v) return;
    const c = v.comprador || {};
    abrirModal('Enviar por correo', `<form id="form-correo" data-id="${id}">
      <div class="campo"><label for="cp-correo">Correo del cliente</label><input id="cp-correo" type="email" required value="${esc(c.correo || '')}" placeholder="cliente@correo.com"></div>
      <details class="comp-mas" ${c.nombre ? 'open' : ''}><summary>Poner el comprobante a su nombre (opcional)</summary>${camposComprador(c, true)}</details>
      <div class="acciones acciones--2"><button type="button" class="boton boton--borde" data-a="ver-venta" data-id="${id}">Volver</button><button class="boton boton--naranja" type="submit">${ic('correo')} Enviar</button></div></form>`);
  }
  function modalCorreoEnviado(v, correo) {
    const N = db.config.negocio;
    abrirModal('Correo enviado', `<p class="nota-suave" style="margin:0 0 12px">Así le llega al cliente. <strong>En la muestra el correo no sale de verdad</strong>; en el sistema real sí se envía.</p>
      <div class="correo-vista">
        <div class="correo-vista__cab"><div><span>De</span><strong>${esc(N.nombre)}</strong></div><div><span>Para</span>${esc(correo)}</div><div><span>Asunto</span>Tu comprobante de compra ${numComp(v.num)}</div></div>
        <div class="correo-vista__cuerpo"><p>Hola${v.comprador && v.comprador.nombre ? ' ' + esc(v.comprador.nombre.split(' ')[0]) : ''}, gracias por tu compra en <strong>${esc(N.nombre)}</strong>. Aquí está tu comprobante:</p>${ticket(v, '80')}</div>
      </div>
      <div class="acciones"><button class="boton boton--naranja boton--bloque" data-a="ver-venta" data-id="${v.id}">Listo</button></div>`);
  }
  function rangoComp() {
    const h = new Date(); const fin = fechaISO(h);
    if (compVista.estado === 'pendientes') return [fin.slice(0, 5) + '01-01', fin];
    if (compVista.per === 'hoy') return [fin, fin];
    if (compVista.per === 'mes') return [fin.slice(0, 8) + '01', fin];
    return [fin.slice(0, 5) + '01-01', fin];
  }
  function vistaComprobantes() {
    const [ini, fin] = rangoComp();
    const t = compVista.texto.trim().toLowerCase();
    const est = estadoFiados();
    const pendiente = (v) => v.metodo === 'Fiado' && est[v.id] && !est[v.id].pagada;
    let lista = ventasEntre(ini, fin);
    if (compVista.estado === 'pendientes') lista = lista.filter(pendiente);
    if (t) { const tn = t.replace(/\D/g, ''); lista = lista.filter((v) => (tn && String(v.num).includes(String(Number(tn)))) || nombreComprador(v).toLowerCase().includes(t) || v.items.some((x) => x.nombre.toLowerCase().includes(t))); }
    lista.sort((a, b) => b.fecha.localeCompare(a.fecha));
    const total = lista.reduce((a, v) => a + v.total, 0);
    const pend = db.ventas.filter(pendiente);
    const pendEst = compVista.estado === 'pendientes';
    const P = [['hoy', 'Hoy'], ['mes', 'Este mes'], ['anio', 'Este año']];
    const nombrePer = pendEst ? 'este año' : { hoy: 'hoy', mes: 'este mes', anio: 'este año' }[compVista.per];
    return titulo('Comprobantes', 'Cada venta queda con su comprobante para imprimir o enviar', { icono: 'comprobantes', acciones: esDueno() ? `<a class="boton boton--borde boton--chico" href="#configuracion">${ic('imprimir')} Impresora: <strong>${FORMATOS[db.config.impresora.formato]}</strong></a>` : '' }) + `
      <div class="chips chips--sueltos">${P.map(([k, n]) => `<button class="chip ${!pendEst && compVista.per === k ? 'activo' : ''}" data-a="comp-per" data-p="${k}">${n}</button>`).join('')}<button class="chip ${pendEst ? 'activo' : ''}" data-a="comp-pend">Fiados pendientes</button></div>
      <div class="buscador-fila"><label class="buscador">${ic('buscar')}<input id="buscar-comp" type="search" placeholder="Buscar por número, cliente o producto" value="${esc(compVista.texto)}" aria-label="Buscar comprobante"></label></div>
      <div class="tarjetas tarjetas--3">
        <div class="dato dato--azul"><span>Comprobantes</span><strong>${lista.length.toLocaleString('es-CO')}</strong><small>${nombrePer}</small></div>
        <div class="dato"><span>Total</span><strong>${plata(total)}</strong></div>
        <div class="dato"><span>Fiados pendientes</span><strong>${pend.length}</strong><small>${plata(pend.reduce((a, v) => a + est[v.id].debe, 0))} por cobrar</small></div>
      </div>
      <section class="caja caja--lista">${lista.length ? `<ul class="lista">${lista.slice(0, compVista.limite).map((v) => { const nm = nombreComprador(v); return `<li><button class="fila" data-a="ver-venta" data-id="${v.id}"><span class="avatar avatar--comp">${ic('comprobantes')}</span><div class="fila__info"><strong>${numComp(v.num)}${nm ? ' · ' + esc(nm) : ''}</strong><small>${fechaCorta(v.fecha)} · ${esc(v.metodo)} · ${esc(v.usuario)}${v.envios && v.envios.length ? ' · enviado' : ''}</small></div><div class="fila__valor">${plata(v.total)}<small>${etqComp(v)}</small></div></button></li>`; }).join('')}</ul>
      ${lista.length > compVista.limite ? `<button class="boton boton--claro boton--bloque" data-a="comp-mas" style="margin-top:12px">Ver más (${(lista.length - compVista.limite).toLocaleString('es-CO')} más)</button>` : ''}` : vacio('recibo', 'No hay comprobantes con ese filtro')}</section>`;
  }
  /* ---------- Configuración (solo la dueña) ---------- */
  function vistaConfiguracion() {
    const N = db.config.negocio; const I = db.config.impresora;
    const muestra = db.ventas.slice().sort((a, b) => b.fecha.localeCompare(a.fecha)).find((v) => v.items.length >= 2) || db.ventas[db.ventas.length - 1];
    const tonos = ['rol--duena', 'rol--emp1', 'rol--emp2'];
    return titulo('Configuración', 'Administra los datos de tu negocio, la impresora y los usuarios', { icono: 'configuracion' }) + `
    <div class="config">
      <div class="config__col">
        <form id="form-negocio" class="caja">
          <div class="caja__cab caja__cab--col"><h2>Datos del negocio</h2><p>Información que se muestra en los comprobantes de venta.</p></div>
          <div class="campo"><label for="cf-nombre">Nombre del negocio</label><input id="cf-nombre" required value="${esc(N.nombre)}"></div>
          <div class="campos-2"><div class="campo"><label for="cf-dir">Dirección</label><input id="cf-dir" value="${esc(N.direccion)}"></div><div class="campo"><label for="cf-tel">Teléfono</label><input id="cf-tel" value="${esc(N.tel)}"></div></div>
          <div class="campos-2"><div class="campo"><label for="cf-nit">NIT</label><input id="cf-nit" value="${esc(N.nit)}"></div><div class="campo"><label for="cf-moneda">Moneda</label><select id="cf-moneda"><option selected>Peso colombiano (COP)</option></select></div></div>
          <div class="campos-2"><div class="campo"><label for="cf-correo">Correo del negocio</label><input id="cf-correo" type="email" value="${esc(N.correo)}"></div><div class="campo"><label for="cf-pie">Mensaje al final</label><input id="cf-pie" value="${esc(N.pie)}" placeholder="Ej: ¡Gracias por su compra!"></div></div>
          <button class="boton boton--marino boton--bloque" type="submit">Guardar cambios</button>
        </form>
        <form id="form-impresora" class="caja">
          <div class="caja__cab caja__cab--col"><h2>Configuración de impresora</h2><p>Ajusta las opciones de impresión de los comprobantes.</p></div>
          <div class="campos-2"><div class="campo"><label for="cf-impresora">Impresora predeterminada</label><select id="cf-impresora">${IMPRESORAS.map((x) => `<option ${I.nombre === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
          <div class="campo"><label for="cf-papel">Tamaño de papel</label><select id="cf-papel">${Object.keys(FORMATOS).map((k) => `<option value="${k}" ${I.formato === k ? 'selected' : ''}>${FORMATOS[k]}</option>`).join('')}</select></div></div>
          <label class="interruptor"><input type="checkbox" id="cf-auto" ${I.auto ? 'checked' : ''}><span class="interruptor__bola"></span><span><strong>Imprimir automáticamente</strong><small>Imprime el comprobante al finalizar cada venta.</small></span></label>
          <div class="acciones acciones--imp"><button type="button" class="boton boton--borde" data-a="cf-prueba">${ic('imprimir')} Imprimir prueba</button><button class="boton boton--marino" type="submit">Guardar configuración</button></div>
        </form>
      </div>
      <div class="config__col">
        <section class="caja config__vista"><div class="caja__cab"><h2>Vista previa del comprobante</h2><span class="etq etq--azul" id="cf-etq-papel">${FORMATOS[I.formato]}</span></div><div class="comp-vista comp-vista--${I.formato}" id="cf-vista">${muestra ? ticket(muestra, I.formato) : ''}</div></section>
        <section class="caja">
          <div class="caja__cab"><h2>Usuarios</h2><button class="boton boton--borde boton--chico" data-a="usuario-nuevo">${ic('mas2')} Agregar usuario</button></div>
          <table class="tabla-usuarios"><thead><tr><th>Usuario</th><th>Rol</th><th></th></tr></thead><tbody>${db.config.usuarios.map((u, i) => `<tr><td><span class="usu"><span class="usu__ic ${u.rol === 'dueno' ? 'rol--duena' : tonos[1 + ((i + 1) % 2)]}">${ic('dueno')}</span><strong>${esc(u.nombre)}</strong></span></td><td>${u.rol === 'dueno' ? 'Dueña' : 'Empleada'}</td><td class="usu__acc"><button class="icono-btn" data-a="usuario-editar" data-i="${i}" aria-label="Editar a ${esc(u.nombre)}">${ic('lapiz')}</button>${u.rol === 'dueno' && db.config.usuarios.filter((x) => x.rol === 'dueno').length === 1 ? '<span class="icono-btn icono-btn--vacio"></span>' : `<button class="icono-btn icono-btn--rojo" data-a="usuario-borrar" data-i="${i}" aria-label="Borrar a ${esc(u.nombre)}">${ic('caneca')}</button>`}</td></tr>`).join('')}</tbody></table>
        </section>
      </div>
    </div>`;
  }
  /* ---------- Escáner de códigos ---------- */
  const escaner = $('#escaner');
  let flujo = null, lectorZX = null, buscando = false;
  async function escanear(alLeer) {
    escaner.innerHTML = `<div class="escaner__caja"><div class="modal__cab"><h2>Escanear código</h2><button class="cerrar" data-a="cerrar-escaner" aria-label="Cerrar">${ic('cerrar')}</button></div><div class="escaner__video"><video id="cam" playsinline muted></video><div class="escaner__marco"></div></div><p id="escaner-msg">Apunta la cámara al código de barras del empaque</p><div class="campo"><label for="codigo-manual">O escríbelo</label><div class="con-boton"><input id="codigo-manual" inputmode="numeric" placeholder="Código"><button type="button" class="boton boton--chico" data-a="codigo-manual">Usar</button></div></div></div>`;
    escaner.hidden = false;
    escaner._alLeer = alLeer;
    const video = $('#cam');
    const msg = $('#escaner-msg');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg.textContent = 'Este navegador no deja usar la cámara. Escribe el código.'; return; }
    try {
      if ('BarcodeDetector' in window) {
        flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        video.srcObject = flujo; await video.play();
        const det = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code'] });
        buscando = true;
        const ciclo = async () => { if (!buscando) return; try { const c = await det.detect(video); if (c.length) return leido(c[0].rawValue); } catch (e) {} setTimeout(ciclo, 250); };
        ciclo();
      } else {
        msg.textContent = 'Cargando el lector…';
        await cargarZXing();
        lectorZX = new window.ZXing.BrowserMultiFormatReader();
        await lectorZX.decodeFromConstraints({ video: { facingMode: 'environment' } }, video, (res) => { if (res) leido(res.getText()); });
        msg.textContent = 'Apunta la cámara al código de barras del empaque';
      }
    } catch (e) {
      msg.textContent = 'No se pudo abrir la cámara. Revisa que le diste permiso, o escribe el código.';
    }
  }
  function cargarZXing() {
    return new Promise((ok, mal) => { if (window.ZXing) return ok(); const s = document.createElement('script'); s.src = 'https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js'; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });
  }
  function leido(codigo) { const f = escaner._alLeer; cerrarEscaner(); if (navigator.vibrate) navigator.vibrate(80); if (f) f(String(codigo).trim()); }
  function cerrarEscaner() {
    buscando = false;
    if (flujo) { flujo.getTracks().forEach((t) => t.stop()); flujo = null; }
    if (lectorZX) { try { lectorZX.reset(); } catch (e) {} lectorZX = null; }
    escaner.hidden = true; escaner.innerHTML = '';
  }
  function alLeerPara(para) {
    if (para === 'vender') return (c) => { const p = db.productos.find((x) => (x.codigo || '').toLowerCase() === c.toLowerCase()); if (p) { agregar(p.id); toast('Agregado: ' + p.nombre); } else toast('No hay un producto con el código ' + c, true); };
    if (para === 'buscar') return (c) => { filtroProd.texto = c; render(); const p = db.productos.find((x) => (x.codigo || '').toLowerCase() === c.toLowerCase()); if (p) modalProducto(p.id); };
    return (c) => { const i = $('#f-codigo'); if (i) i.value = c; };
  }

  /* ---------- Fotos ---------- */
  function reducirFoto(archivo) {
    return new Promise((ok, mal) => {
      const lector = new FileReader();
      lector.onload = () => { const img = new Image(); img.onload = () => { const L = 240; const esc2 = Math.min(1, L / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * esc2); c.height = Math.round(img.height * esc2); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.8)); }; img.onerror = mal; img.src = lector.result; };
      lector.onerror = mal; lector.readAsDataURL(archivo);
    });
  }

  /* ---------- Modal y aviso ---------- */
  const modal = $('#modal');
  function abrirModal(titulo2, html, idCuerpo, icono) {
    modal.innerHTML = `<div class="modal__caja" role="dialog" aria-modal="true" aria-label="${titulo2.replace(/<[^>]+>/g, '')}"><span class="modal__deco" aria-hidden="true"></span><div class="modal__cab">${icono ? `<span class="titulo__tile titulo__tile--modal">${ic(icono)}${chispas('chispas--naranja')}</span>` : ''}<h2>${titulo2}</h2><button class="cerrar" data-a="cerrar-modal" aria-label="Cerrar">${ic('cerrar')}</button></div><div ${idCuerpo ? `id="${idCuerpo}"` : ''}>${html}</div></div>`;
    modal.hidden = false; document.body.style.overflow = 'hidden';
    const f = modal.querySelector('input:not([disabled]):not([type=file]), select'); if (f && window.innerWidth > 700) f.focus();
  }
  function cerrarModal() { modal.hidden = true; modal.innerHTML = ''; document.body.style.overflow = ''; }
  let tt;
  function toast(t, error) { const el = $('#toast'); el.textContent = t; el.style.background = error ? 'var(--rojo)' : 'var(--verde)'; el.classList.add('visible'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('visible'), 2600); }
  function confirmar(t) { try { return window.confirm(t); } catch (e) { return true; } }

  function verVenta(id) { modalComprobante(id); }
  function modalCerrarCaja() {
    const R = resumenDia(hoyISO());
    abrirModal('Cerrar caja', `<form id="form-cerrar">
      <ul class="lista"><li class="fila"><div class="fila__info"><strong>Base inicial</strong></div><div class="fila__valor">${plata(R.caja.base)}</div></li>
      <li class="fila"><div class="fila__info"><strong>Ventas y abonos en efectivo</strong></div><div class="fila__valor">${plata(R.por.Efectivo)}</div></li>
      <li class="fila"><div class="fila__info"><strong>Debe haber en el cajón</strong></div><div class="fila__valor" style="font-size:1.2rem">${plata(R.esperado)}</div></li></ul>
      <div class="campo" style="margin-top:12px"><label for="contado">¿Cuánto efectivo contaste?</label><input id="contado" inputmode="numeric" placeholder="${R.esperado}" required><small>Cuenta los billetes y monedas del cajón</small></div>
      <div id="dif-caja" class="cambio oculto"><span></span><span></span></div>
      <p style="color:var(--suave);font-size:.9rem;margin:10px 0 0">Además entró ${plata(R.por.Nequi + R.por.Daviplata + R.por.Transferencia + R.por.Tarjeta)} por apps y tarjeta.</p>
      ${db.insumos.length ? `<fieldset class="receta conteo"><legend>Conteo de insumos <span>(opcional)</span></legend><p>Cuenta lo que quedó. Si no cuadra con lo que debería quedar según las ventas, te avisamos.</p>${db.insumos.map((i) => `<div class="conteo-fila"><label for="ct-${i.id}"><strong>${esc(i.nombre)}</strong><small>Debería quedar ${i.stock} ${esc(i.unidad)}</small></label><input id="ct-${i.id}" class="ct" data-iid="${i.id}" inputmode="decimal" placeholder="${i.stock}"><span class="ct-dif" id="dif-${i.id}"></span></div>`).join('')}</fieldset>` : ''}
      <div class="acciones"><button class="boton boton--naranja boton--bloque" type="submit">Cerrar la caja de hoy</button></div></form>`);
  }

  function fechaCorta(iso) { const d = new Date(iso); return `${d.getDate()} de ${MESES_C[d.getMonth()]} · ${hora(iso)}`; }
  /* Chispitas decorativas (neón al lado de los títulos, naranja en los íconos) */
  function chispas(cls) { return `<svg class="chispas ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9L2 3M11 8l3-6M14 14l7-3"/></svg>`; }
  /* Logo de la tienda: R naranja con hojitas */
  function logo(cls) {
    return `<svg class="logo-r ${cls || ''}" viewBox="0 0 64 64" aria-hidden="true"><path d="M40 9c2-5 7-7 12-6-1 5-6 8-12 6z" fill="#7cc242"/><path d="M38 10c-4-3-9-3-12 0 4 3 8 3 12 0z" fill="#9ad457"/><text x="31" y="49" text-anchor="middle" font-family="'Plus Jakarta Sans',sans-serif" font-weight="800" font-size="46" fill="#f36b2e">R</text><path d="M10 54c10 5 30 5 44-4" fill="none" stroke="#f36b2e" stroke-width="3.4" stroke-linecap="round"/></svg>`;
  }
  /* Foto del producto: la que sube la tienda o, en la muestra, un dibujo */
  function foto(p) {
    if (p.foto) return `<span class="ilus ilus--foto"><img src="${p.foto}" alt=""></span>`;
    const d = p.ilus && window.ILUS ? window.ILUS.dibujo(p.ilus) : '';
    return d ? `<span class="ilus">${d}</span>` : '';
  }
  const conIc = (icono, campo) => `<div class="con-ic">${ic(icono)}${campo}</div>`;
  /* Encabezado de cada pantalla */
  function titulo(h, sub, op) {
    op = op || {};
    const tile = op.icono ? `<span class="titulo__tile">${ic(op.icono)}${chispas('chispas--naranja')}</span>` : '';
    return `<div class="titulo ${op.icono ? 'titulo--tile' : ''}">${tile}<div class="titulo__txt"><h1>${h}${op.icono ? '' : chispas('chispas--neon')}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${op.acciones ? `<div class="titulo__acciones">${op.acciones}</div>` : ''}</div>`;
  }
  function vacio(tipo, texto) {
    const dib = {
      carrito: `<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M22 70c-12 0-18-8-16-17 2-8 10-12 18-10 2-13 14-21 27-18 8-12 27-13 36 0 13-2 24 8 23 21 10 2 14 12 9 19-3 4-8 5-12 5z" fill="#d9f1ff"/><path d="M30 30h8l7 26h32l7-18H42" fill="none" stroke="#15215a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="64" r="4" fill="#15215a"/><circle cx="72" cy="64" r="4" fill="#15215a"/><path d="M92 14l4-8M98 22l9-4M99 31l9 1" stroke="#f36b2e" stroke-width="3.4" stroke-linecap="round"/></svg>`,
      recibo: `<span class="vacio__tile">${ic('comprobantes')}${chispas('chispas--naranja')}</span>`,
      caja: `<span class="vacio__tile vacio__tile--suave">${ic('productos')}${chispas('chispas--neon')}</span>`,
    }[tipo] || '';
    return `<div class="vacio vacio--dib">${dib}<p>${texto}</p></div>`;
  }
  function todosMovimientos() {
    const c = indice(); if (c.movs) return c.movs;
    const out = [];
    db.movimientos.forEach((m) => out.push({ ...m, clave: (m.insumo ? 'i:' : 'p:') + m.pid }));
    db.ventas.forEach((v) => v.items.forEach((x) => out.push({ id: v.id + x.pid, fecha: v.fecha, tipo: 'venta', pid: x.pid, nombre: x.nombre, cant: -x.cant, nota: numComp(v.num) + ' · ' + v.metodo, usuario: v.usuario, venta: v.id, clave: 'p:' + x.pid })));
    out.sort((a, b) => b.fecha.localeCompare(a.fecha));
    const res = {};
    db.productos.forEach((p) => (res['p:' + p.id] = sinStock(p) ? null : p.stock));
    db.insumos.forEach((i) => (res['i:' + i.id] = i.stock));
    out.forEach((m) => { const r = res[m.clave]; if (r == null) { m.res = null; return; } m.res = Math.max(0, r); res[m.clave] = r - m.cant; });
    c.movs = out;
    return out;
  }
  function rangoMov() {
    const h = new Date(); const fin = fechaISO(h); const ini = new Date(h);
    if (movVista.per === 'hoy') return [fin, fin];
    if (movVista.per === '7') { ini.setDate(h.getDate() - 6); return [fechaISO(ini), fin]; }
    if (movVista.per === 'anio') return [fin.slice(0, 5) + '01-01', fin];
    return [fin.slice(0, 8) + '01', fin];
  }
  const TIPOS_MOV = { entrada: ['Entrada', 'etq--ok', 'arriba'], venta: ['Venta', 'etq--celeste', 'abajo'], ajuste: ['Ajuste', 'etq--bajo', 'ajuste'], salida: ['Gasto', 'etq--naranja', 'abajo'] };
  function movimientosFiltrados() {
    const [ini, fin] = rangoMov(); const t = movVista.texto.trim().toLowerCase();
    return todosMovimientos().filter((m) => { const d = diaLocal(m.fecha); return d >= ini && d <= fin && (movVista.usuario === 'todos' || m.usuario === movVista.usuario) && (!t || m.nombre.toLowerCase().includes(t)); });
  }
  function modalMovDetalle(m) {
    const tp = TIPOS_MOV[m.tipo] || TIPOS_MOV.ajuste;
    abrirModal('Detalle del movimiento', `<ul class="lista">
      <li class="fila"><div class="fila__info"><strong>${esc(m.nombre)}</strong><small>${m.insumo ? 'Insumo' : 'Producto'}</small></div><div class="fila__valor"><span class="etq ${tp[1]}">${tp[0]}</span></div></li>
      <li class="fila"><div class="fila__info"><strong>Cantidad</strong></div><div class="fila__valor">${m.cant > 0 ? '+' : '−'}${Math.abs(m.cant)}</div></li>
      <li class="fila"><div class="fila__info"><strong>Inventario resultante</strong></div><div class="fila__valor">${m.res == null ? 'Se prepara' : m.res}</div></li>
      <li class="fila"><div class="fila__info"><strong>Fecha y hora</strong></div><div class="fila__valor">${fechaCorta(m.fecha)}</div></li>
      <li class="fila"><div class="fila__info"><strong>Lo hizo</strong></div><div class="fila__valor">${esc(m.usuario)}</div></li>
      ${m.nota ? `<li class="fila"><div class="fila__info"><strong>Nota</strong><small>${esc(m.nota)}</small></div></li>` : ''}</ul>
      ${m.venta ? `<div class="acciones"><button class="boton boton--naranja boton--bloque" data-a="ver-venta" data-id="${m.venta}">Ver comprobante ${ic('flecha')}</button></div>` : ''}`, null, 'movimientos');
  }
  function aviso() { return `<div class="demo"><span class="demo__puntos" aria-hidden="true">•••</span><span>Versión de muestra · Los datos son inventados</span><button data-a="reiniciar">${ic('reiniciar')} Reiniciar</button><span class="demo__puntos" aria-hidden="true">•••</span></div>`; }
  function marcaTienda() { return `<div class="marca">${logo()}<span class="marca__txt"><span>Tienda</span><strong>Doña Rosa</strong><small>${TIENDA.ciudad}</small></span></div>`; }
  function barra() {
    return `<header class="barra">${marcaTienda()}<div class="usuario"><button class="chip-rol" data-a="menu-usuario" aria-haspopup="true">${ic('dueno')}<span>${esc(sesion.nombre)} · ${esDueno() ? 'Dueña' : 'Empleada'}</span>${ic('bajo')}</button><div class="usuario__menu" hidden><button data-a="salir">${ic('salir')} Cambiar usuario</button></div></div></header>`;
  }
  function valorInventario() {
    const contables = db.productos.filter((p) => !sinStock(p));
    const costoProd = contables.reduce((a, p) => a + Math.max(0, p.stock) * p.costo, 0);
    return { costoProd, precio: contables.reduce((a, p) => a + Math.max(0, p.stock) * p.precio, 0) };
  }
  function datosReporte() {
    const [ini, fin] = rango(periodo);
    const vs = ventasEntre(ini, fin);
    const total = vs.reduce((a, v) => a + v.total, 0);
    const gan = vs.reduce((a, v) => a + ganancia(v), 0);
    const porProd = {};
    vs.forEach((v) => v.items.forEach((x) => { porProd[x.pid] = porProd[x.pid] || { pid: x.pid, nombre: x.nombre, cant: 0, total: 0 }; porProd[x.pid].cant += x.cant; porProd[x.pid].total += x.cant * x.precio; }));
    const top = Object.values(porProd).sort((a, b) => b.total - a.total).slice(0, 6);
    const quietos = db.productos.filter((p) => !porProd[p.id]);
    const dias = []; const d0 = new Date(ini + 'T12:00:00'); const d1 = new Date(fin + 'T12:00:00');
    for (let d = new Date(d0); d <= d1; d.setDate(d.getDate() + 1)) dias.push(fechaISO(d));
    const porDia = dias.map((d) => ventasDe(d).reduce((a, v) => a + v.total, 0));
    const inv = valorInventario();
    return { ini, fin, vs, total, gan, top, quietos, dias, porDia, inv };
  }
  const NOMBRE_PER = { hoy: 'Hoy', 7: 'Últimos 7 días', mes: 'Este mes', 30: 'Últimos 30 días' };
  function descargarReporte() {
    const D = datosReporte();
    descargarCSV(`reporte-${D.ini}-a-${D.fin}.csv`, [
      ['Reporte de ' + db.config.negocio.nombre, NOMBRE_PER[periodo] + ' (' + D.ini + ' a ' + D.fin + ')'], [],
      ['Ventas', D.total], ['Número de ventas', D.vs.length], ['Ganancia', D.gan], ['Venta promedio', D.vs.length ? Math.round(D.total / D.vs.length) : 0], ['Inventario a costo', D.inv.costoProd], ['Inventario a precio', D.inv.precio], [],
      ['VENTAS DEL PERIODO'], ['Fecha', 'Hora', 'Comprobante', 'Productos', 'Medio de pago', 'Total', 'Ganancia', 'Registró'],
      ...D.vs.slice().sort((a, b) => a.fecha.localeCompare(b.fecha)).map((v) => [diaLocal(v.fecha), hora(v.fecha), numComp(v.num), v.items.map((x) => x.cant + ' x ' + x.nombre).join(', '), v.metodo, v.total, ganancia(v), v.usuario]), [],
      ['INVENTARIO ACTUAL'], ['Tipo', 'Nombre', 'Categoría', 'Código', 'Cantidad', 'Mínimo', 'Costo', 'Precio', 'Proveedor'],
      ...db.productos.map((p) => ['Producto', p.nombre, p.cat, p.codigo, sinStock(p) ? '' : p.stock, p.min, p.costo, p.precio, p.proveedor]), ...db.insumos.map((i) => ['Insumo', i.nombre, '', '', i.stock + ' ' + i.unidad, i.min, i.costo, '', '']),
    ]);
    toast('Reporte descargado para Excel');
  }
  function pdfReporte() {
    const D = datosReporte(); const N = db.config.negocio;
    const caja = $('#impresion');
    caja.className = 'impresion impresion--reporte';
    caja.innerHTML = `<div class="rep">
      <div class="rep__cab"><div><h1>${esc(N.nombre)}</h1><p>Reporte de ventas · ${NOMBRE_PER[periodo]} (${diaCorto(D.ini)} a ${diaCorto(D.fin)})</p></div><p>Generado el ${fechaCorta(new Date().toISOString())}</p></div>
      <div class="rep__datos"><div><span>Ventas</span><strong>${plata(D.total)}</strong><small>${D.vs.length} ventas</small></div><div><span>Ganancia</span><strong>${plata(D.gan)}</strong><small>${D.total ? Math.round((D.gan / D.total) * 100) : 0}% de lo vendido</small></div><div><span>Venta promedio</span><strong>${plata(D.vs.length ? D.total / D.vs.length : 0)}</strong></div><div><span>Inventario a costo</span><strong>${plata(D.inv.costoProd)}</strong><small>${plata(D.inv.precio)} a precio</small></div></div>
      <h2>Ventas por día</h2><table><thead><tr><th>Día</th><th>Vendido</th></tr></thead><tbody>${D.dias.map((d, i) => `<tr><td>${diaCorto(d)}</td><td>${plata(D.porDia[i])}</td></tr>`).join('')}</tbody></table>
      <h2>Lo que más se vende</h2><table><thead><tr><th>Producto</th><th>Unidades</th><th>Vendido</th></tr></thead><tbody>${D.top.map((t) => `<tr><td>${esc(t.nombre)}</td><td>${t.cant}</td><td>${plata(t.total)}</td></tr>`).join('') || '<tr><td colspan="3">Sin ventas en este periodo</td></tr>'}</tbody></table>
      <h2>No se ha vendido</h2><p>${D.quietos.map((p) => esc(p.nombre)).join(' · ') || 'Todos los productos se movieron'}</p>
      <p class="rep__koru">Sistema hecho por Koru Studio</p></div>`;
    let st = document.getElementById('estilo-pagina');
    if (!st) { st = document.createElement('style'); st.id = 'estilo-pagina'; document.head.appendChild(st); }
    st.textContent = '@page { size: letter; margin: 14mm; }';
    document.body.classList.add('imprimiendo');
    const finImp = () => { document.body.classList.remove('imprimiendo'); caja.innerHTML = ''; window.removeEventListener('afterprint', finImp); };
    window.addEventListener('afterprint', finImp);
    toast('En la ventana de imprimir, escoge "Guardar como PDF"');
    setTimeout(() => { try { window.print(); } catch (e) {} setTimeout(finImp, 500); }, 60);
  }
  function modalUsuario(i) {
    const u = i == null ? { nombre: '', rol: 'empleado' } : db.config.usuarios[i];
    const unicaDuena = u.rol === 'dueno' && db.config.usuarios.filter((x) => x.rol === 'dueno').length === 1;
    abrirModal(i == null ? 'Agregar usuario' : 'Editar usuario', `<form id="form-usuario" data-i="${i == null ? '' : i}">
      <div class="campo"><label for="u-nombre">Nombre</label>${conIc('dueno', `<input id="u-nombre" required value="${esc(u.nombre)}" placeholder="Ej: Daniela">`)}</div>
      <div class="campo"><label for="u-rol">Rol</label><select id="u-rol" ${unicaDuena ? 'disabled' : ''}><option value="empleado" ${u.rol !== 'dueno' ? 'selected' : ''}>Empleada · vende, caja, comprobantes y fiado</option><option value="dueno" ${u.rol === 'dueno' ? 'selected' : ''}>Dueña · ve y cambia todo</option></select>${unicaDuena ? '<small>La tienda siempre necesita una dueña.</small>' : ''}</div>
      <div class="acciones"><button class="boton boton--naranja boton--bloque" type="submit">Guardar ${ic('flecha')}</button></div></form>`, null, 'dueno');
  }
  function vistaPreviaComp() {
    const caja = $('#cf-vista'); if (!caja) return;
    const g = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
    const N = db.config.negocio; const guardado = { ...N };
    Object.assign(N, { nombre: g('cf-nombre') || guardado.nombre, direccion: g('cf-dir'), tel: g('cf-tel'), nit: g('cf-nit'), pie: g('cf-pie') });
    const f = g('cf-papel') || db.config.impresora.formato;
    const muestra = db.ventas.slice().sort((a, b) => b.fecha.localeCompare(a.fecha)).find((v) => v.items.length >= 2);
    caja.className = 'comp-vista comp-vista--' + f;
    caja.innerHTML = muestra ? ticket(muestra, f) : '';
    Object.assign(N, guardado);
    const e = $('#cf-etq-papel'); if (e) e.textContent = FORMATOS[f];
  }

  /* ---------- Eventos ---------- */
  document.addEventListener('click', (e) => {
    if (e.target === modal) return cerrarModal();
    if (e.target === escaner) return cerrarEscaner();
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a, id = b.dataset.id;
    switch (a) {
      case 'entrar': sesion = { rol: b.dataset.rol, nombre: b.dataset.nombre }; try { localStorage.setItem(CLAVE + '-sesion', JSON.stringify(sesion)); } catch (er) {} cajaVista.pestana = 'hoy'; location.hash = 'inicio'; render(); break;
      case 'salir': e.preventDefault(); sesion = null; try { localStorage.removeItem(CLAVE + '-sesion'); } catch (er) {} carrito = []; render(); break;
      case 'reiniciar': if (confirmar('¿Volver a los datos de muestra del inicio?')) { db = semilla(); guardar(); carrito = []; render(); toast('Muestra reiniciada'); } break;
      case 'cat-venta': filtro.cat = b.dataset.cat; render(); break;
      case 'agregar': case 'mas': agregar(id); break;
      case 'menos': { const x = carrito.find((c) => c.pid === id); if (x) { x.cant--; if (x.cant <= 0) carrito = carrito.filter((c) => c !== x); } render(); refrescarModalVenta(); break; }
      case 'vaciar': carrito = []; render(); break;
      case 'cobrar': abrirModal('Cobrar', detalleCarrito(true), 'modal-venta'); break;
      case 'metodo': venta.metodo = b.dataset.m; render(); refrescarModalVenta(); break;
      case 'guardar-venta': guardarVenta(); break;
      case 'ver-venta': verVenta(id); break;
      case 'pestana-prod': filtroProd.pestana = b.dataset.p; render(); break;
      case 'cat-prod': filtroProd.cat = b.dataset.cat; filtroProd.estado = 'todos'; render(); break;
      case 'solo-bajos': filtroProd.estado = filtroProd.estado === 'bajos' ? 'todos' : 'bajos'; filtroProd.cat = 'Todas'; render(); break;
      case 'ver-bajos': filtroProd.estado = 'bajos'; filtroProd.cat = 'Todas'; filtroProd.pestana = 'productos'; break;
      case 'ver-prod': modalProducto(id); break;
      case 'nuevo-prod': modalFormProducto(); break;
      case 'editar-prod': modalFormProducto(id); break;
      case 'borrar-prod': if (confirmar('¿Eliminar este producto? Las ventas anteriores se conservan.')) { db.productos = db.productos.filter((p) => p.id !== id); guardar(); cerrarModal(); render(); toast('Producto eliminado'); } break;
      case 'entrada': modalMovimiento('entrada', id); break;
      case 'ajuste': modalMovimiento('ajuste', id); break;
      case 'agregar-receta': if (!db.insumos.length) return toast('Primero crea insumos en Productos → Insumos', true); $('#receta-filas').insertAdjacentHTML('beforeend', filaReceta()); break;
      case 'quitar-receta': b.closest('.receta-fila').remove(); break;
      case 'agregar-uso': $('#usos-filas').insertAdjacentHTML('beforeend', filaUso()); break;
      case 'quitar-foto': fotoNueva = ''; $('#foto-vista').innerHTML = cuadro({ nombre: $('#f-nombre').value || '?', cat: $('#f-cat').value }, true); b.remove(); break;
      case 'ver-insumo': modalInsumo(id); break;
      case 'nuevo-insumo': modalFormInsumo(); break;
      case 'editar-insumo': modalFormInsumo(id); break;
      case 'borrar-insumo': if (confirmar('¿Eliminar este insumo? También se quita de los productos que lo usan.')) { db.insumos = db.insumos.filter((i) => i.id !== id); db.productos.forEach((p) => { p.receta = (p.receta || []).filter((r) => r.iid !== id); }); guardar(); cerrarModal(); render(); toast('Insumo eliminado'); } break;
      case 'mov-insumo': modalMovInsumo(b.dataset.tipo, id); break;
      case 'ver-cliente': modalCliente(id); break;
      case 'nuevo-cliente': modalNuevoCliente(b.dataset.desde); break;
      case 'cerrar-caja': modalCerrarCaja(); break;
      case 'reabrir-caja': { const c = cajaHoy(); if (c && confirmar('¿Volver a abrir la caja de hoy?')) { delete c.cerrada; delete c.contado; delete c.esperado; delete c.cerro; guardar(); render(); toast('Caja abierta de nuevo'); } break; }
      case 'pestana-caja': cajaVista.pestana = b.dataset.p; render(); break;
      case 'ver-mes': cajaVista.mes = b.dataset.m; cajaVista.pestana = 'mes'; render(); window.scrollTo(0, 0); break;
      case 'periodo': periodo = b.dataset.p; render(); break;
      case 'escanear': escanear(alLeerPara(b.dataset.para)); break;
      case 'cerrar-escaner': cerrarEscaner(); break;
      case 'codigo-manual': { const v = $('#codigo-manual').value.trim(); if (v) leido(v); break; }
      case 'csv-ventas': { const [i, f] = rango(periodo); descargarCSV(`ventas-${i}-a-${f}.csv`, [['Fecha', 'Hora', 'Productos', 'Medio de pago', 'Total', 'Ganancia', 'Registró'], ...ventasEntre(i, f).map((v) => [diaLocal(v.fecha), hora(v.fecha), v.items.map((x) => x.cant + ' x ' + x.nombre).join(', '), v.metodo, v.total, ganancia(v), v.usuario])]); break; }
      case 'csv-inventario': descargarCSV(`inventario-${hoyISO()}.csv`, [['Tipo', 'Nombre', 'Categoría', 'Código', 'Cantidad', 'Mínimo', 'Costo', 'Precio', 'Proveedor'], ...db.productos.map((p) => ['Producto', p.nombre, p.cat, p.codigo, sinStock(p) ? '' : p.stock, p.min, p.costo, p.precio, p.proveedor]), ...db.insumos.map((i) => ['Insumo', i.nombre, '', '', i.stock + ' ' + i.unidad, i.min, i.costo, '', ''])]); break;
      case 'csv-mes': { const m = cajaVista.mes; descargarCSV(`caja-${m}.csv`, [['Día', 'Base', 'Vendido', 'Efectivo', 'Apps y tarjeta', 'Fiado', 'Debía haber', 'Contó', 'Diferencia'], ...db.cajas.filter((c) => c.dia.startsWith(m)).sort((x, y) => x.dia.localeCompare(y.dia)).map((c) => { const R = resumenDia(c.dia); return [c.dia, c.base, R.vendido, R.por.Efectivo, R.por.Nequi + R.por.Daviplata + R.por.Transferencia + R.por.Tarjeta, R.por.Fiado, R.esperado, c.contado ?? '', c.contado != null ? c.contado - c.esperado : '']; })]); break; }
      case 'csv-anio': { const an = cajaVista.anio; descargarCSV(`caja-${an}.csv`, [['Mes', 'Días abiertos', 'Vendido', 'Ganancia'], ...MESES.map((nm, i) => { const m = `${an}-${String(i + 1).padStart(2, '0')}`; const ds = db.cajas.filter((c) => c.dia.startsWith(m)).map((c) => resumenDia(c.dia)); return [nm, ds.length, ds.reduce((x, y) => x + y.vendido, 0), ds.reduce((x, y) => x + y.ganancia, 0)]; })]); break; }
      case 'comp-imprimir': { const v = ventaPorId(id); if (v) imprimir(v); break; }
      case 'comp-correo': modalCorreo(id); break;
      case 'comp-whatsapp': { const v = ventaPorId(id); if (v) enviarWhatsApp(v); break; }
      case 'comp-cliente': modalDatosCliente(id); break;
      case 'comp-per': compVista.per = b.dataset.p; compVista.limite = 40; render(); break;
      case 'comp-pend': compVista.estado = compVista.estado === 'pendientes' ? 'todos' : 'pendientes'; compVista.limite = 40; render(); break;
      case 'comp-mas': compVista.limite += 40; render(); break;
      case 'cf-formato': db.config.impresora.formato = b.dataset.f; guardar(); render(); toast('Impresora: ' + FORMATOS[b.dataset.f]); break;
      case 'cf-prueba': { const v = db.ventas.slice().sort((x, y) => y.fecha.localeCompare(x.fecha))[0]; if (v) imprimir(v); break; }
      case 'cerrar-modal': cerrarModal(); break;
    }
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'buscar-venta' || t.id === 'buscar-prod' || t.id === 'buscar-comp') {
      if (t.id === 'buscar-venta') filtro.texto = t.value; else if (t.id === 'buscar-comp') { compVista.texto = t.value; compVista.limite = 40; } else filtroProd.texto = t.value;
      render(); const n = document.getElementById(t.id); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); }
    }
    if (t.id === 'recibido') {
      venta.recibido = t.value; const total = totalCarrito(); const r = num(t.value);
      document.querySelectorAll('.cambio__valor').forEach((el) => { el.textContent = plata(r - total); el.parentElement.classList.toggle('oculto', r < total); });
    }
    if (t.classList && t.classList.contains('ct')) {
      const i = insumo(t.dataset.iid); const el = document.getElementById('dif-' + i.id);
      if (!t.value.trim()) { el.textContent = ''; el.className = 'ct-dif'; return; }
      const d = num(t.value) - i.stock;
      el.textContent = d === 0 ? 'Cuadra' : d < 0 ? 'Faltan ' + Math.abs(d) : 'Sobran ' + d;
      el.className = 'ct-dif ' + (d === 0 ? 'ct-dif--ok' : d < 0 ? 'ct-dif--mal' : 'ct-dif--sobra');
    }
    if (t.id === 'contado') {
      const R = resumenDia(hoyISO()); const d = num(t.value) - R.esperado; const box = $('#dif-caja');
      if (!t.value) { box.classList.add('oculto'); return; }
      box.classList.remove('oculto'); box.style.background = d === 0 ? '#e3f5ec' : d < 0 ? '#fdecea' : '#fdf3e1'; box.style.color = d === 0 ? 'var(--verde)' : d < 0 ? 'var(--rojo)' : 'var(--amarillo)';
      box.children[0].textContent = d === 0 ? 'Cuadra exacto' : d < 0 ? 'Falta' : 'Sobra'; box.children[1].textContent = d === 0 ? '✓' : plata(Math.abs(d));
    }
  });
  document.addEventListener('change', async (e) => {
    const t = e.target;
    if (t.id === 'cli-venta') venta.cliente = t.value;
    if (t.id === 'sel-mes') { cajaVista.mes = t.value; render(); }
    if (t.id === 'sel-anio') { cajaVista.anio = t.value; render(); }
    if (t.id === 'cf-preguntar') { db.config.impresora.preguntar = t.checked; guardar(); toast(t.checked ? 'Se preguntará al terminar cada venta' : 'Ya no se preguntará al vender'); }
    if (t.id === 'f-foto' && t.files && t.files[0]) {
      try { fotoNueva = await reducirFoto(t.files[0]); $('#foto-vista').innerHTML = `<span class="avatar avatar--grande avatar--foto"><img src="${fotoNueva}" alt=""></span>`; } catch (er) { toast('No se pudo leer esa foto', true); }
    }
  });
  document.addEventListener('submit', (e) => {
    e.preventDefault(); const f = e.target;
    if (f.id === 'form-abrir') {
      if (cajaHoy()) return render();
      const base = num($('#base').value);
      db.cajas.push({ dia: hoyISO(), abierta: new Date().toISOString(), base, abrio: sesion.nombre });
      guardar(); render(); toast('Caja abierta con base de ' + plata(base));
    }
    if (f.id === 'form-cerrar') {
      const R = resumenDia(hoyISO()); const c = R.caja; const contado = num($('#contado').value);
      const conteo = [...document.querySelectorAll('.ct')].filter((x) => x.value.trim() !== '').map((x) => { const i = insumo(x.dataset.iid); return { iid: i.id, nombre: i.nombre, esperado: i.stock, contado: num(x.value) }; });
      conteo.forEach((x) => { const i = insumo(x.iid); const d = x.contado - x.esperado; if (d !== 0) { db.movimientos.push({ id: uid(), fecha: new Date().toISOString(), tipo: 'ajuste', insumo: true, pid: i.id, nombre: i.nombre, cant: d, nota: 'Conteo al cerrar caja', usuario: sesion.nombre }); } i.stock = x.contado; });
      Object.assign(c, { cerrada: new Date().toISOString(), cerro: sesion.nombre, esperado: R.esperado, contado });
      if (conteo.length) c.conteo = conteo;
      guardar(); cerrarModal(); render();
      const d = contado - R.esperado; const faltanIns = conteo.filter((x) => x.contado < x.esperado);
      toast((d === 0 ? 'Caja cerrada · Cuadró exacto' : `Caja cerrada · ${d < 0 ? 'Faltaron' : 'Sobraron'} ${plata(Math.abs(d))}`) + (faltanIns.length ? ` · Faltan insumos: ${faltanIns.map((x) => (x.esperado - x.contado) + ' ' + x.nombre).join(', ')}` : ''), d < 0 || faltanIns.length > 0);
    }
    if (f.id === 'form-prod') {
      const id = f.dataset.id;
      const receta = [...document.querySelectorAll('.receta-fila')].map((r) => ({ iid: r.querySelector('.r-insumo').value, cant: num(r.querySelector('.r-cant').value) })).filter((r) => r.iid && r.cant > 0);
      const datos = { nombre: $('#f-nombre').value.trim(), cat: $('#f-cat').value, codigo: $('#f-codigo').value.trim(), costo: num($('#f-costo').value), precio: num($('#f-precio').value), min: num($('#f-min').value), proveedor: $('#f-prov').value.trim(), receta };
      if (!datos.nombre) return;
      if (datos.codigo && db.productos.some((p) => p.id !== id && (p.codigo || '').toLowerCase() === datos.codigo.toLowerCase())) return toast('Ya hay otro producto con ese código', true);
      if (!datos.codigo) datos.codigo = siguienteCodigo();
      if (fotoNueva !== null) datos.foto = fotoNueva;
      if (id) Object.assign(prod(id), datos);
      else { const stock = num($('#f-stock').value); const p = { id: 'p' + uid(), foto: '', stock, ...datos }; db.productos.push(p); if (stock) db.movimientos.push({ id: uid(), fecha: new Date().toISOString(), tipo: 'entrada', pid: p.id, nombre: p.nombre, cant: stock, nota: 'Cantidad inicial', usuario: sesion.nombre }); }
      guardar(); cerrarModal(); render(); toast((id ? 'Producto actualizado' : 'Producto creado') + ' · código ' + datos.codigo);
    }
    if (f.id === 'form-mov') {
      const p = prod($('#m-prod').value); const cant = Math.abs(num($('#m-cant').value)); if (!p || !cant) return toast('Escoge el producto y la cantidad', true);
      const ent = f.dataset.tipo === 'entrada';
      if (ent) { const c = $('#m-costo'); if (c && num(c.value)) p.costo = num(c.value); p.stock += cant; }
      else p.stock = Math.max(0, p.stock - cant);
      db.movimientos.push({ id: uid(), fecha: new Date().toISOString(), tipo: ent ? 'entrada' : 'ajuste', pid: p.id, nombre: p.nombre, cant: ent ? cant : -cant, nota: (ent ? '' : $('#m-motivo').value + ' ') + $('#m-nota').value.trim(), usuario: sesion.nombre });
      guardar(); cerrarModal(); render(); toast(`${ent ? 'Se sumaron' : 'Se restaron'} ${cant} · ${p.nombre}`);
    }
    if (f.id === 'form-insumo') {
      const id = f.dataset.id; const datos = { nombre: $('#n-nombre').value.trim(), unidad: $('#n-unidad').value, costo: num($('#n-costo').value), min: num($('#n-min').value) };
      if (!datos.nombre) return;
      let iid = id;
      if (id) Object.assign(insumo(id), datos); else { const stock = num($('#n-stock').value); iid = 'i' + uid(); db.insumos.push({ id: iid, stock, ...datos }); }
      const usos = [...document.querySelectorAll('.uso-fila')].map((r) => ({ pid: r.querySelector('.u-prod').value, cant: num(r.querySelector('.u-cant').value) })).filter((u) => u.pid && u.cant > 0);
      db.productos.forEach((p) => { p.receta = (p.receta || []).filter((r) => r.iid !== iid); });
      usos.forEach((u) => { const p = prod(u.pid); if (p) p.receta.push({ iid, cant: u.cant }); });
      guardar(); cerrarModal(); render(); toast((id ? 'Insumo actualizado' : 'Insumo creado') + (usos.length ? ` · se descuenta con ${usos.length} producto${usos.length > 1 ? 's' : ''}` : ''));
    }
    if (f.id === 'form-mov-insumo') {
      const i = insumo($('#mi-insumo').value); const cant = Math.abs(num($('#mi-cant').value)); if (!i || !cant) return toast('Escoge el insumo y la cantidad', true);
      const ent = f.dataset.tipo === 'entrada';
      i.stock = ent ? i.stock + cant : Math.max(0, i.stock - cant);
      db.movimientos.push({ id: uid(), fecha: new Date().toISOString(), tipo: ent ? 'entrada' : 'salida', insumo: true, pid: i.id, nombre: i.nombre, cant: ent ? cant : -cant, nota: $('#mi-nota').value.trim(), usuario: sesion.nombre });
      guardar(); cerrarModal(); render(); toast(`${ent ? 'Se sumaron' : 'Se restaron'} ${cant} ${i.unidad} · ${i.nombre}`);
    }
    if (f.id === 'form-negocio') {
      Object.assign(db.config.negocio, { nombre: $('#cf-nombre').value.trim() || db.config.negocio.nombre, nit: $('#cf-nit').value.trim(), tel: $('#cf-tel').value.trim(), direccion: $('#cf-dir').value.trim(), correo: $('#cf-correo').value.trim(), pie: $('#cf-pie').value.trim() });
      guardar(); render(); toast('Datos del negocio guardados');
    }
    if (f.id === 'form-comprador' || f.id === 'form-correo') {
      const v = ventaPorId(f.dataset.id); if (!v) return;
      const g = (sel) => { const el = $(sel); return el ? el.value.trim() : ''; };
      const c = { ...(v.comprador || {}), nombre: g('#cp-nombre') || (v.comprador || {}).nombre || '', doc: g('#cp-doc'), tel: g('#cp-tel'), correo: g('#cp-correo') };
      if (c.nombre || c.doc || c.correo || c.tel) v.comprador = c;
      if (f.id === 'form-correo') {
        if (!c.correo) return toast('Escribe el correo del cliente', true);
        (v.envios = v.envios || []).push({ correo: c.correo, fecha: new Date().toISOString() });
        guardar(); render(); modalCorreoEnviado(v, c.correo); toast('Comprobante enviado a ' + c.correo);
      } else { guardar(); render(); modalComprobante(v.id); toast('Datos del cliente guardados'); }
    }
    if (f.id === 'form-abono') {
      const monto = num($('#a-monto').value); if (!monto) return;
      db.fiados.push({ id: uid(), cid: f.dataset.id, fecha: new Date().toISOString(), tipo: 'abono', monto, metodo: $('#a-metodo').value, nota: 'Abono' });
      guardar(); modalCliente(f.dataset.id); render(); toast('Abono guardado · ' + plata(monto));
    }
    if (f.id === 'form-cliente') {
      const nombre = $('#c-nombre').value.trim(); if (!nombre) return;
      const c = { id: 'c' + uid(), nombre, tel: $('#c-tel').value.trim() }; db.clientes.push(c); guardar();
      if (f.dataset.desde === 'venta') { venta.cliente = c.id; abrirModal('Cobrar', detalleCarrito(true), 'modal-venta'); render(); }
      else { cerrarModal(); render(); }
      toast('Cliente guardado');
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!escaner.hidden) cerrarEscaner(); else if (!modal.hidden) cerrarModal(); } });
  window.addEventListener('hashchange', () => { cerrarModal(); render(); window.scrollTo(0, 0); });

  document.addEventListener('click', (e) => {
    const menu = document.querySelector('.usuario__menu');
    const b = e.target.closest('[data-a]');
    if (menu && !menu.hidden && !(b && b.dataset.a === 'menu-usuario')) menu.hidden = true;
    if (!b) return;
    switch (b.dataset.a) {
      case 'menu-usuario': if (menu) menu.hidden = !menu.hidden; break;
      case 'mas-cats': verTodasCats = !verTodasCats; render(); break;
      case 'comp-per': compVista.estado = 'todos'; render(); break;
      case 'mov-orden': { const k = b.dataset.k; if (movVista.orden === k) movVista.dir *= -1; else { movVista.orden = k; movVista.dir = k === 'fecha' ? -1 : 1; } movVista.pag = 1; render(); break; }
      case 'mov-pag': movVista.pag = Number(b.dataset.p); render(); break;
      case 'mov-ver': { const m = movPagina[Number(b.dataset.i)]; if (m) modalMovDetalle(m); break; }
      case 'mov-exportar': { const l = movimientosFiltrados().filter((m) => movVista.tipo === 'todos' || m.tipo === movVista.tipo); descargarCSV(`movimientos-${hoyISO()}.csv`, [['Fecha', 'Hora', 'Producto', 'Movimiento', 'Cantidad', 'Inventario resultante', 'Usuario', 'Nota'], ...l.map((m) => [diaLocal(m.fecha), hora(m.fecha), m.nombre, (TIPOS_MOV[m.tipo] || TIPOS_MOV.ajuste)[0], m.cant, m.res == null ? '' : m.res, m.usuario, m.nota || ''])]); toast('Movimientos descargados para Excel'); break; }
      case 'csv-reporte': descargarReporte(); break;
      case 'pdf-reporte': pdfReporte(); break;
      case 'usuario-nuevo': modalUsuario(); break;
      case 'usuario-editar': modalUsuario(Number(b.dataset.i)); break;
      case 'usuario-borrar': { const i = Number(b.dataset.i); const u = db.config.usuarios[i]; if (!u) break; if (u.nombre === sesion.nombre) { toast('No puedes borrar el usuario con el que entraste', true); break; } if (confirmar('¿Borrar a ' + u.nombre + '? Ya no podrá entrar al sistema.')) { db.config.usuarios.splice(i, 1); guardar(); render(); toast('Usuario borrado'); } break; }
    }
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'buscar-mov') { movVista.texto = t.value; movVista.pag = 1; render(); const n = document.getElementById('buscar-mov'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }
    if (['cf-nombre', 'cf-dir', 'cf-tel', 'cf-nit', 'cf-pie'].includes(t.id)) vistaPreviaComp();
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'mov-tipo') { movVista.tipo = t.value; movVista.pag = 1; render(); }
    if (t.id === 'mov-per') { movVista.per = t.value; movVista.pag = 1; render(); }
    if (t.id === 'mov-usuario') { movVista.usuario = t.value; movVista.pag = 1; render(); }
    if (t.id === 'cf-papel') vistaPreviaComp();
  });
  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (f.id === 'form-impresora') {
      Object.assign(db.config.impresora, { nombre: $('#cf-impresora').value, formato: $('#cf-papel').value, auto: $('#cf-auto').checked });
      guardar(); render(); toast('Configuración de impresora guardada');
    }
    if (f.id === 'form-usuario') {
      const nombre = $('#u-nombre').value.trim(); if (!nombre) return;
      const i = f.dataset.i === '' ? null : Number(f.dataset.i);
      if (db.config.usuarios.some((u, k) => k !== i && u.nombre.toLowerCase() === nombre.toLowerCase())) return toast('Ya hay un usuario con ese nombre', true);
      const sel = $('#u-rol'); const rol = sel.disabled ? 'dueno' : sel.value;
      if (i == null) db.config.usuarios.push({ nombre, rol });
      else { const u = db.config.usuarios[i]; if (u.nombre === sesion.nombre) { sesion.nombre = nombre; sesion.rol = rol; try { localStorage.setItem(CLAVE + '-sesion', JSON.stringify(sesion)); } catch (er) {} } u.nombre = nombre; u.rol = rol; }
      guardar(); cerrarModal(); render(); toast(i == null ? 'Usuario agregado' : 'Usuario actualizado');
    }
  });

  render();
})();
