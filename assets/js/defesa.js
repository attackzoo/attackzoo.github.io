/* Gráficos da página da defesa. Depende de caps.js (window.AZ_CAPS) e data.js (window.AZ_ATTACKS);
   roda depois de site.js, que cuida do tema, da navegação, das abas e dos componentes da qualificação.
   Os valores vêm da dissertação (Cap. 7 e 8) e dos artefatos das frentes; nada aqui é simulado. */
(function () {
  'use strict';
  var CAPS = window.AZ_CAPS || { canvas: true, raf: true, observer: true, animate: true, colorMix: true };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function sv(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(parent, x, y, s, cls, anchor) {
    var t = sv('text', { x: x, y: y, 'class': cls || '', 'text-anchor': anchor || 'start' }, parent);
    t.textContent = s; return t;
  }
  function br(n, d) { return n.toFixed(d == null ? 1 : d).replace('.', ','); }
  function onView(node, fn) {
    if (!node) return;
    if (!CAPS.observer || !CAPS.animate) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } });
    }, { threshold: 0.2 });
    io.observe(node);
  }
  function mix(v, pct, base) {
    return CAPS.colorMix ? 'color-mix(in srgb, var(' + v + ') ' + Math.round(pct) + '%, var(' + (base || '--card') + '))' : 'var(' + v + ')';
  }

  var FAMS = [null,
    { n: 'Reconhecimento e descoberta', s: 'Reconhecimento', v: '--f1' },
    { n: 'Interceptação e exploração de rede', s: 'Interceptação (camada 2)', v: '--f2' },
    { n: 'Ataques a aplicações Web', s: 'Aplicação web', v: '--f3' },
    { n: 'Força bruta em acesso remoto', s: 'Força bruta', v: '--f4' },
    { n: 'Exfiltração e tunelamento', s: 'Exfiltração e túnel', v: '--f5' },
    { n: 'Negação de serviço e impacto', s: 'Negação de serviço', v: '--f6' },
    { n: 'Ataques a protocolos de IoT', s: 'Protocolos de IoT', v: '--f7' }];
  var A = window.AZ_ATTACKS || [];
  var NAME = {}; A.forEach(function (a) { NAME[a[0]] = a[1]; });

  /* ---------- Mapas de calor: retenção de captura ---------- */
  $$('.hm td[data-r]').forEach(function (td) {
    var r = parseFloat(td.getAttribute('data-r'));
    var k = Math.max(0, Math.min(1, 1 - r));            // quanto do volume se perdeu
    if (k > 0.005) {
      td.style.background = mix('--signal', 12 + k * 78);
      if (k >= 0.6) td.style.color = '#14232D';
    }
    if (r > 1.08) td.classList.add('up');
  });

  /* ---------- Frente A: retenção em função do RTT, emulação x rede real ---------- */
  var rttBox = $('#rttReal');
  if (rttBox) {
    var W = 640, H = 354, L = 46, R = 14, T = 44, B = 42, pw = W - L - R, ph = H - T - B;
    var X = function (ms) { return L + Math.log(1 + ms) / Math.log(181) * pw; };
    var Y = function (p) { return T + ph - p / 110 * ph; };
    var s = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'svgc', 'aria-hidden': 'true' }, rttBox);
    var ax = sv('g', { 'class': 'ax' }, s);
    [0, 25, 50, 75, 100].forEach(function (p) {
      sv('line', { x1: L, x2: W - R, y1: Y(p), y2: Y(p) }, ax);
      txt(ax, L - 6, Y(p) + 4, p + '%', '', 'end');
    });
    [0, 3, 10, 30, 100, 170].forEach(function (ms) { txt(ax, X(ms), H - B + 16, ms + (ms === 170 ? ' ms' : ''), '', 'middle'); });
    txt(ax, L + pw / 2, H - 6, 'RTT entre atacante e alvo (escala logarítmica)', '', 'middle');
    [[13.7, 'MG→GO', 0], [30.8, 'RS→GO', 1], [52.8, 'RS→PE', 0]].forEach(function (v) {   // rótulos em duas alturas
      sv('line', { x1: X(v[0]), x2: X(v[0]), y1: T - 6 - v[2] * 14, y2: T + ph, 'class': 'vline' }, s);
      txt(s, X(v[0]), T - 10 - v[2] * 14, v[1] + ' ' + br(v[0]) + ' ms', 'lab', 'middle');
    });
    // modelo da inundação CoAP, sem ajuste aos pontos degradados: min{1, D/[N(RTT+s)]}
    var d = '';
    for (var ms = 0; ms <= 180; ms += 0.5) {
      var p = Math.min(1, 15000 / (2000 * (ms + 0.78))) * 100;
      d += (ms ? 'L' : 'M') + X(ms).toFixed(1) + ' ' + Y(p).toFixed(1);
    }
    var mp = sv('path', { d: d, 'class': 'model' }, s); mp.style.stroke = 'var(--f7)'; mp.style.opacity = '.55';
    var SER = [
      ['--f5', [[0, 100], [30, 100], [170, 100.1]], [[13.7, 100, 100, 101], [30.8, 100, 100, 100], [52.8, 100, 100, 100]]],
      ['--f1', [[0, 100], [30, 103.4], [170, 102.7]], [[13.7, 101, 100, 101], [30.8, 102, 100, 102], [52.8, 102, 100, 104]]],
      ['--f7', [[0, 100], [30, 25], [170, 4.8]], [[13.7, 50, 37, 51], [30.8, 24, 23, 24], [52.8, 14, 13, 14]]],
      ['--f3', [[0, 100], [30, 6], [170, 1.1]], [[13.7, 11, 10, 11], [30.8, 5, 5, 6], [52.8, 3, 3, 3]]]
    ];
    SER.forEach(function (sr, i) {
      var g = sv('g', {}, s), off = (i - 1.5) * 2.2;     // pequeno deslocamento para não sobrepor os pontos em 100%
      sr[1].forEach(function (q) {
        var c = sv('circle', { cx: X(q[0]) + off, cy: Y(q[1]), r: 5 }, g);
        c.style.fill = 'var(--card)'; c.style.stroke = 'var(' + sr[0] + ')'; c.style.strokeWidth = '2';
      });
      sr[2].forEach(function (q) {
        var w = sv('line', { x1: X(q[0]) + off, x2: X(q[0]) + off, y1: Y(q[2]), y2: Y(q[3]), 'class': 'whisk' }, g);
        w.style.stroke = 'var(' + sr[0] + ')';
        var c = sv('circle', { cx: X(q[0]) + off, cy: Y(q[1]), r: 5 }, g);
        c.style.fill = 'var(' + sr[0] + ')';
      });
    });
    txt(s, X(170) - 4, Y(4.8) - 12, 'modelo CoAP', 'lab', 'end');
    var lg = $('#rttLegend');
    if (lg) [['--f7', 'Inundação CoAP (requisição-resposta)'], ['--f3', 'Varredura web (requisição-resposta)'], ['--f1', 'Inundação ICMP (banda)'], ['--f5', 'Varredura de portas (conexão)']].forEach(function (q) {
      var li = el('li', null, '<i class="dot"></i>'); li.style.setProperty('--c', 'var(' + q[0] + ')');
      li.appendChild(document.createTextNode(q[1])); lg.appendChild(li);
    });
  }

  /* ---------- Frente A: portabilidade em Kubernetes (60 ataques) ---------- */
  var K8S = [
    [30, 'Observado via Service', '--f7'],
    [13, 'Observado via endereço direto do pod', '--f5'],
    [6, 'Observado via pod observador (ponte de camada 2)', '--f1'],
    [2, 'Camada 2 que não cruza a ponte (802.1D, esperado)', '--f2'],
    [3, 'Descartado por ctstate INVALID (kube-proxy)', '--f3'],
    [1, 'SYN com origem forjada: filtragem antifalsificação do Calico, confirmada em rede real', '--f6'],
    [1, 'Exaustão DHCP: sem causa na verificação funcional; imagem com defeito de envio, corrigido depois', '--f4'],
    [3, 'Inconclusivo por defeito da ferramenta ou da imagem', '--ink-3'],
    [1, 'Não executado (política de segurança)', '--rule']
  ];
  var stack = $('#k8sFinal'), klg = $('#k8sFinalLegend');
  if (stack && klg) K8S.forEach(function (k) {
    var dv = el('div'); dv.style.flexGrow = k[0]; dv.style.background = 'var(' + k[2] + ')'; dv.title = k[0] + ': ' + k[1];
    stack.appendChild(dv);
    var li = el('li', null, '<i></i><b>' + k[0] + '</b>'); li.style.setProperty('--c', 'var(' + k[2] + ')');
    li.appendChild(document.createTextNode(k[1])); klg.appendChild(li);
  });

  /* ---------- Frente A: mesmo arquivo de definição em três ambientes (16 ataques) ---------- */
  var ST = [
    [1, 'Varredura de portas TCP', 1.00, 1.00, 1.00], [1, 'Varredura de SO', 1.06, 1.06, 1.06], [1, 'Enumeração SMB', 1.01, 1.45, 1.44],
    [3, 'Varredura web', 1.00, 1.38, 1.47], [3, 'Injeção SQL', 1.00, 1.57, 1.77], [3, 'Enumeração de diretórios', 0.69, 1.43, 1.14],
    [4, 'Força bruta SSH', 0.94, 1.08, 1.33], [4, 'Força bruta Telnet', 0.98, 1.10, 1.11],
    [6, 'Inundação ICMP', 0.94, 1.00, 1.01], [6, 'Inundação UDP', 0.94, 0.99, 1.01], [6, 'Slowloris', 1.00, 1.00, 1.00],
    [6, 'FIN sem conexão', 0, 0, 0], [6, 'SYN com origem forjada', 0, 0, 0],
    [7, 'Inundação CoAP', 1.00, 1.00, 1.00], [7, 'Força bruta MQTT', 1.00, 1.00, 1.00], [7, 'Publicação MQTT', 1.03, 0.97, 0.98]
  ];
  var stBox = $('#estrat');
  if (stBox) {
    var SW = 640, LW = 178, RW = 16, TOP = 26, RH = 21, GAP = 9;
    var fams = 0, prev = 0; ST.forEach(function (r) { if (r[0] !== prev) { fams++; prev = r[0]; } });
    var SH = TOP + ST.length * RH + (fams - 1) * GAP + 30;
    var xw = SW - LW - RW, XS = function (v) { return LW + Math.min(v, 2) / 2 * xw; };
    var s2 = sv('svg', { viewBox: '0 0 ' + SW + ' ' + SH, 'class': 'svgc', 'aria-hidden': 'true' }, stBox);
    var bandY2 = SH - 30;
    sv('rect', { x: XS(0.9), y: TOP - 6, width: XS(1.1) - XS(0.9), height: bandY2 - TOP + 6, 'class': 'band' }, s2);
    var a2 = sv('g', { 'class': 'ax' }, s2);
    [0, 0.5, 1, 1.5, 2].forEach(function (v) {
      sv('line', { x1: XS(v), x2: XS(v), y1: TOP - 6, y2: bandY2 }, a2);
      txt(a2, XS(v), SH - 12, br(v, v % 1 ? 1 : 0) + (v === 2 ? ' ×' : ''), '', 'middle');
    });
    txt(s2, XS(1), TOP - 12, 'margem 0,9–1,1', 'lab', 'middle');
    var y = TOP; prev = 0;
    var MK = [['--f7', 'c'], ['--f1', 's'], ['--f3', 'd']];
    ST.forEach(function (r) {
      if (prev && r[0] !== prev) y += GAP;
      prev = r[0];
      var cy = y + RH / 2;
      var fb = sv('rect', { x: 0, y: y + 3, width: 4, height: RH - 6, rx: 1 }, s2); fb.style.fill = 'var(' + FAMS[r[0]].v + ')';
      txt(s2, LW - 10, cy + 4, r[1], 'lab', 'end');
      if (r[2] === 0 && r[3] === 0 && r[4] === 0) {
        var xx = XS(0);
        sv('path', { d: 'M' + (xx - 5) + ' ' + (cy - 5) + 'L' + (xx + 5) + ' ' + (cy + 5) + 'M' + (xx + 5) + ' ' + (cy - 5) + 'L' + (xx - 5) + ' ' + (cy + 5), 'class': 'whisk' }, s2).style.stroke = 'var(--bad)';
        txt(s2, xx + 12, cy + 4, r[1].indexOf('FIN') === 0 ? 'não alcança o alvo nos clusters (ctstate INVALID)' : 'não alcança o alvo (filtragem de origem no Calico)', 'lab');
      } else {
        [2, 3, 4].forEach(function (j, k) {
          var x = XS(r[j]), m = MK[k], node;
          if (m[1] === 'c') node = sv('circle', { cx: x, cy: cy, r: 5 }, s2);
          else if (m[1] === 's') node = sv('rect', { x: x - 4.5, y: cy - 4.5, width: 9, height: 9 }, s2);
          else node = sv('path', { d: 'M' + x + ' ' + (cy - 6) + 'L' + (x + 6) + ' ' + cy + 'L' + x + ' ' + (cy + 6) + 'L' + (x - 6) + ' ' + cy + 'Z' }, s2);
          node.style.fill = 'var(' + m[0] + ')'; node.style.opacity = '.9';
          var tt = sv('title', {}, node); tt.textContent = r[1] + ': ' + br(r[j], 2);
        });
      }
      y += RH;
    });
  }

  /* ---------- Barras horizontais ---------- */
  function hbars(box, rows, opts) {
    var segs = [];
    rows.forEach(function (r) {
      var row = el('div', 'hb-row' + (r.tot ? ' tot' : ''));
      var nm = el('span', 'hb-name'); nm.innerHTML = r.name + (r.sub ? '<small>' + r.sub + '</small>' : '');
      var tr = el('div', 'hb-track'); if (r.v) tr.style.setProperty('--c', 'var(' + r.v + ')');
      var s1 = el('span', 's1'), s2 = el('span', 's2');
      tr.appendChild(s2); tr.appendChild(s1);
      var val = el('span', 'hb-val'); val.innerHTML = r.label;
      row.appendChild(nm); row.appendChild(tr); row.appendChild(val); box.appendChild(row);
      segs.push(function () {
        s1.style.width = r.a + '%';
        s2.style.left = (opts.stack ? r.a : 0) + '%'; s2.style.width = (opts.stack ? r.b : r.b) + '%';
      });
    });
    var go = function () { segs.forEach(function (f) { f(); }); };
    onView(box, go);
  }
  var mc = $('#motorCov');
  if (mc) hbars(mc, [
    { name: 'Snort', a: 37.9, b: 44.6, label: '44,6%<small>37,9%</small>', v: '--f1' },
    { name: 'Suricata', a: 43.5, b: 52.0, label: '52,0%<small>43,5%</small>', v: '--f1' },
    { name: 'Zeek', a: 38.8, b: 50.1, label: '50,1%<small>38,8%</small>', v: '--f1' },
    { name: 'Agregado', sub: '3.600 tarefas', a: 40.1, b: 48.9, label: '48,9%<small>40,1%</small>', v: '--ink', tot: 1 }
  ], { stack: false });
  var fc = $('#famCov');
  if (fc) hbars(fc, [
    // [família, específica %, genérica %, total %, ataques detectados] sobre as tarefas da família (incluído L0)
    [4, 0.0, 67.5, 67.5, '2 de 2'], [7, 26.2, 40.5, 66.7, '20 de 21'], [6, 26.0, 21.0, 47.1, '6 de 8'], [1, 11.1, 31.1, 42.2, '6 de 9'],
    [3, 37.5, 2.5, 40.0, '6 de 10'], [5, 0.0, 37.5, 37.5, '1 de 2'], [2, 12.5, 8.3, 20.8, '2 de 8']
  ].map(function (f) {
    return { name: FAMS[f[0]].s, sub: f[4] + ' detectados', a: f[1], b: f[2], v: FAMS[f[0]].v, label: br(f[3]) + '%' };
  }), { stack: true });

  /* ---------- Frente B: os 60 ataques ---------- */
  var COV = {"bf_ssh":0.917,"bf_telnet":0.433,"dos_fin_flood":0.75,"dos_http_simple":0,"dos_http_slowloris":0,"dos_icmp_flood":0.683,"dos_psh_flood":0.5,"dos_rst_flood":0.5,"dos_syn_flood":0.833,"dos_udp_flood":0.5,"exf_dns_tunneling":0.75,"exf_icmp_tunnel":0,"iot_coap_get_flood":0.75,"iot_coap_resource_exhaustion":0.917,"iot_coap_response_fuzz":0.75,"iot_coap_token_collision":0.75,"iot_mqtt_bruteforce":1,"iot_mqtt_lwt_abuse":1,"iot_mqtt_publisher":0.75,"iot_mqtt_qos_amplification":0.75,"iot_xrce_dds_discovery_poison":0,"iot_xrce_dds_entity_flood":0.75,"iot_xrce_dds_fragment_abuse":0.25,"iot_xrce_dds_malformed_inject":0.5,"iot_xrce_dds_session_hijack":0.583,"iot_xrce_dds_time_desync":0.75,"iot_xrce_dds_udp_dos":0.75,"iot_zenoh_pico_fragments_reassembly":0.75,"iot_zenoh_pico_keepalive_flood":0.75,"iot_zenoh_pico_memory_exhaustion":0.5,"iot_zenoh_pico_proto_fuzzer":0.75,"iot_zenoh_pico_sequence_exhaustion":0.25,"iot_zenoh_pico_timestamp_mess":0.75,"net_arp_spoof":0,"net_cdp_table_flood":0,"net_dhcp_starvation":0,"net_ipv6_mld_flood":0,"net_ipv6_ns_flood":0.833,"net_ipv6_ra_flood":0.833,"net_stp_conf_flood":0,"net_stp_tcn_flood":0,"php_lfi_enumeration":0,"web_dir_enumeration":0,"web_https_heartbleed":0.5,"web_idor_path_traversal":0.75,"web_idor_url_parameter":0.75,"web_post_bruteforce":0,"web_simple_scanner":0.75,"web_sql_injection":0.5,"web_wide_scanner":0,"web_xss_scanner":0.75,"recon_arp_scan":0.25,"recon_ping_sweep":0,"recon_port_scanner_aggressive":0.8,"recon_port_scanner_os":0,"recon_port_scanner_tcp":0,"recon_port_scanner_udp":0.5,"recon_port_scanner_vuln":0.5,"recon_smb_enum":1,"recon_snmp_scanner":0.75};
  var RULES = [ // [ataque, institucional, específica, ajustada, específica] em run05, L1–L3, de 9 tarefas
    ['php_lfi_enumeration', 0, 0, 9, 9], ['web_dir_enumeration', 0, 0, 9, 9], ['recon_port_scanner_tcp', 0, 0, 9, 9],
    ['dos_http_simple', 0, 0, 6, 6], ['net_arp_spoof', 0, 0, 3, 3], ['bf_telnet', 5, 0, 9, 6], ['bf_ssh', 9, 0, 9, 6],
    ['exf_dns_tunneling', 9, 0, 9, 6], ['iot_zenoh_pico_memory_exhaustion', 6, 3, 6, 6], ['dos_http_slowloris', 0, 0, 0, 0],
    ['recon_port_scanner_os', 0, 0, 0, 0], ['net_dhcp_starvation', 0, 0, 0, 0], ['iot_xrce_dds_discovery_poison', 0, 0, 0, 0],
    ['exf_icmp_tunnel', 0, 0, 0, 0]];
  var NEW = {}, NEWDET = {};
  RULES.forEach(function (r) { NEW[r[0]] = 1; if (r[1] === 0 && r[3] > 0) NEWDET[r[0]] = 1; });
  var wf = $('#waffle'), wfRead = $('#wfRead');
  if (wf && A.length) {
    var show = function (a) {
      var c = COV[a[0]] || 0, t = '<b>' + a[1] + '</b> (' + FAMS[a[2]].s + '): ';
      t += c > 0 ? 'detecção creditada em ' + Math.round(c * 60) + ' das 60 tarefas (' + Math.round(c * 100) + '%).' : 'nunca detectado pelas assinaturas institucionais.';
      if (NEW[a[0]]) t += NEWDET[a[0]] ? ' As regras novas passaram a detectá-lo no teste protegido.' : ' Recebeu regras novas.';
      wfRead.innerHTML = t;
    };
    for (var f = 1; f <= 7; f++) {
      var list = A.filter(function (a) { return a[2] === f; });
      var nDet = list.filter(function (a) { return (COV[a[0]] || 0) > 0; }).length;
      var row = el('div', 'wf-row');
      var nm = el('span', 'wf-name', FAMS[f].s + '<small>' + nDet + ' de ' + list.length + ' detectados</small>');
      var cells = el('div', 'wf-cells');
      list.forEach(function (a) {
        var b = el('button'), c = COV[a[0]] || 0;
        b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', a[1] + ': ' + (c > 0 ? Math.round(c * 100) + '% das tarefas' : 'nunca detectado'));
        b.title = a[1];
        if (c > 0) b.style.background = mix(FAMS[f].v, 28 + 72 * c); else b.className = 'none';
        if (NEW[a[0]]) b.className += ' newrule';
        if (NEWDET[a[0]]) b.className += ' newdet';
        var act = function () {
          $$('button', wf).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true'); show(a);
        };
        b.addEventListener('click', act); b.addEventListener('mouseenter', function () { show(a); }); b.addEventListener('focus', function () { show(a); });
        cells.appendChild(b);
      });
      row.appendChild(nm); row.appendChild(cells); wf.appendChild(row);
    }
  }

  /* ---------- Frente B: regras novas, antes e depois ---------- */
  var rb = $('#rules14');
  if (rb) {
    var fills = [];
    var mk = function (name, i0, a1, s1, max, cls, valHtml) {
      var row = el('div', 'db-row' + (cls ? ' ' + cls : ''));
      var nm = el('span', 'db-name'); nm.textContent = name;
      var bars = el('div', 'db-bars'), b0 = el('span', 'b0'), b1 = el('span', 'b1 spec');
      b1.style.setProperty('--sp', (a1 ? s1 / a1 * 100 : 100) + '%');
      bars.appendChild(b0); bars.appendChild(b1);
      var v = el('span', 'db-val', valHtml);
      row.appendChild(nm); row.appendChild(bars); row.appendChild(v); rb.appendChild(row);
      fills.push([b0, i0 / max * 100], [b1, a1 / max * 100]);
    };
    RULES.forEach(function (r) { mk(NAME[r[0]] || r[0], r[1], r[3], r[4], 9, r[3] === 0 ? 'zero' : '', r[1] + ' → <b>' + r[3] + '</b>'); });
    mk('Total, de 126 tarefas', 29, 69, 60, 126, 'tot', '29 → <b>69</b>');
    onView(rb, function () { fills.forEach(function (x) { x[0].style.width = x[1] + '%'; }); });
  }

  /* ---------- Frações animadas (frente C) ---------- */
  $$('.frac').forEach(function (fr) {
    onView(fr, function () { $$('.fb span[data-w]', fr).forEach(function (s) { s.style.width = s.getAttribute('data-w') + '%'; }); });
  });
})();
