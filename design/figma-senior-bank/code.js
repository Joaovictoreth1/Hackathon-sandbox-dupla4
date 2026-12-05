/* global figma */

const palette = {
  "canvas": "#151A18",
  "surface": "#1C2320",
  "soft": "#222B27",
  "line": "#2E3A34",
  "lineTranslucent": "rgba(255,255,255,0.12)",
  "ink": "#FFFFFF",
  "muted": "#A9B6AC",
  "subtle": "#C9D1CC",
  "primary": "#D5FC65",
  "brand": "#D5FC65",
  "accent": "#D5FC65",
  "onPrimary": "#151A18",
  "peach": "#D5FC65",
  "positive": "#4ADE80",
  "mint": "#1E2A22",
  "mintEnd": "#222B27",
  "danger": "#F87171",
  "dangerSoft": "#2D1618",
  "dangerBorder": "#EF4444",
  "frozen": "#64748B",
  "inputBorder": "#7E8C77",
  "night": "#1C2320",
  "nightEnd": "#26332D",
  "warm": "#1C2320",
  "warmEnd": "#222B27",
  "cardStart": "#1C2320",
  "cardEnd": "#26332D"
};
const copy = {
  "title": "Bem-vindo!",
  "subtitle": "Acesse sua conta para continuar.",
  "cpf": "CPF",
  "cpfPlaceholder": "000.000.000-00",
  "invalidCpf": "CPF inválido",
  "password": "Senha",
  "forgot": "Esqueci minha senha",
  "submit": "Entrar",
  "help": "Precisa de ajuda?",
  "invalidCredentials": "CPF ou Senha invávlidos",
  "security": "Seus dados estão protegidos com criptografia e segurança avançada.",
  "titleSize": 42,
  "titleLineHeight": 50.4,
  "bodySize": 16,
  "bodyLineHeight": 24,
  "fieldSize": 14,
  "fieldHeight": 45,
  "radius": 4,
  "formGap": 24
};
/** @type {[string, string, number, number][]} */
const logos = [
  [
    "Portal do Cartão",
    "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",
    102,
    30
  ],
  [
    "Credsystem",
    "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",
    82,
    24
  ]
];

const font = {};
const textStyles = {};

async function load(family, style) {
  const preferred = { family, style };
  try {
    await figma.loadFontAsync(preferred);
    return preferred;
  } catch {
    const fallback = { family: 'Inter', style: style === 'Regular' ? 'Regular' : 'Bold' };
    await figma.loadFontAsync(fallback);
    return fallback;
  }
}

function rgb(hex) {
  const match = hex.match(/^rgba?\(([^)]+)\)$/i);
  if (match) {
    const [red, green, blue, alpha = 1] = match[1].split(',').map(Number);
    return { r: red / 255, g: green / 255, b: blue / 255, a: alpha };
  }
  const value = parseInt(hex.slice(1), 16);
  return { r: (value >> 16) / 255, g: ((value >> 8) & 255) / 255, b: (value & 255) / 255, a: 1 };
}

/** @returns {SolidPaint} */
function solid(key) {
  const { a, ...color } = rgb(palette[key]);
  return { type: 'SOLID', color, opacity: a };
}

/** @returns {GradientPaint} */
function gradient(start, end) {
  return {
    type: 'GRADIENT_LINEAR',
    gradientTransform: [[0.75, 0.25, 0], [-0.25, 0.75, 0.25]],
    gradientStops: [start, end].map((key, position) => ({ position, color: rgb(palette[key]) })),
  };
}

function corners(node, round = 26, small = 8) {
  node.topLeftRadius = round;
  node.topRightRadius = round;
  node.bottomRightRadius = round;
  node.bottomLeftRadius = small;
}

/** @template {FrameNode | ComponentNode} T @param {T} node @param {'VERTICAL' | 'HORIZONTAL'} direction */
function layout(node, direction, gap, pad) {
  node.layoutMode = direction;
  node.primaryAxisSizingMode = 'AUTO';
  node.counterAxisSizingMode = 'FIXED';
  node.itemSpacing = gap;
  node.paddingTop = node.paddingBottom = node.paddingLeft = node.paddingRight = pad;
  node.fills = [];
  return node;
}

function column(parent, name, width, gap = 12, pad = 0) {
  const frame = layout(figma.createFrame(), 'VERTICAL', gap, pad);
  frame.name = name;
  if (parent) parent.appendChild(frame);
  frame.resize(width, 1);
  frame.primaryAxisSizingMode = 'AUTO';
  return frame;
}

function row(parent, name, width, gap = 10) {
  const frame = layout(figma.createFrame(), 'HORIZONTAL', gap, 0);
  frame.name = name;
  parent.appendChild(frame);
  frame.resize(width, 1);
  frame.primaryAxisSizingMode = 'FIXED';
  frame.counterAxisSizingMode = 'AUTO';
  frame.counterAxisAlignItems = 'CENTER';
  return frame;
}

function spaceBetween(node) {
  node.primaryAxisAlignItems = 'SPACE_BETWEEN';
  return node;
}

function text(parent, value, role, color = 'ink', wrap = false) {
  const node = figma.createText();
  const style = textStyles[role];
  node.fontName = style.fontName;
  node.fontSize = style.fontSize;
  node.lineHeight = style.lineHeight;
  node.letterSpacing = style.letterSpacing;
  node.characters = value;
  node.fills = [solid(color)];
  parent.appendChild(node);
  node.textAutoResize = wrap ? 'HEIGHT' : 'WIDTH_AND_HEIGHT';
  if (wrap) node.layoutSizingHorizontal = 'FILL';
  return node;
}

function panel(parent, name, width, tone = 'surface', pad = 20, gap = 12) {
  const frame = column(parent, name, width, gap, pad);
  corners(frame);
  frame.fills = ({
    night: [gradient('night', 'nightEnd')],
    warm: [gradient('warm', 'warmEnd')],
    mint: [gradient('mint', 'mintEnd')],
    surface: [solid('surface')],
  })[tone];
  if (tone === 'surface') frame.strokes = [solid('line')];
  return frame;
}

function button(parent, label, width, primary = true) {
  const node = column(parent, label, width, 0, 12);
  node.counterAxisAlignItems = 'CENTER';
  corners(node, 24, 24);
  node.fills = [solid(primary ? 'primary' : 'soft')];
  text(node, label, 'label', primary ? 'onPrimary' : 'brand');
  return node;
}

function input(parent, label, value, width) {
  const field = column(parent, label, width, 6);
  text(field, label, 'label');
  const box = panel(field, 'Campo', width, 'surface', 12);
  corners(box, 12, 12);
  text(box, value, 'body', 'muted');
  return field;
}

function banner(parent, value, width, error = false) {
  const node = column(parent, error ? 'Aviso de erro' : 'Aviso informativo', width, 0, 14);
  corners(node, 16, 5);
  node.fills = [solid(error ? 'dangerSoft' : 'mint')];
  text(node, value, 'body', error ? 'danger' : 'positive', true);
  return node;
}

function brand(parent, width, web) {
  const bar = row(parent, 'Marca Senior Bank', width, 10);
  const badge = column(bar, 'Símbolo', 40, 0, 8);
  badge.counterAxisAlignItems = 'CENTER';
  corners(badge, 13, 5);
  badge.fills = [solid('peach')];
  if (web) {
    const icon = figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#151A18" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v13m3-11 5 7h-5M9 6l-5 7h5m-6 3h18l-3 4H6l-3-4z"/></svg>');
    icon.name = 'Veleiro';
    badge.appendChild(icon);
  } else {
    text(badge, 'S', 'label', 'onPrimary');
  }
  text(bar, web && width < 210 ? 'Senior\nBank' : 'Senior Bank', web ? 'webBrand' : 'androidBrand', 'ink');
}

function orbit(parent, diameter, x, y) {
  const art = figma.createFrame();
  art.name = 'Órbita decorativa';
  art.resize(diameter, diameter);
  art.cornerRadius = diameter / 2;
  art.fills = [gradient('warmEnd', 'nightEnd')];
  art.opacity = 0.48;
  for (const ratio of [0.18, 0.4, 0.62, 0.84]) {
    const ring = figma.createEllipse();
    const size = diameter * ratio;
    ring.resize(size, size);
    ring.x = ring.y = (diameter - size) / 2;
    ring.fills = [];
    ring.strokes = [{ ...solid('onPrimary'), opacity: 0.34 }];
    art.appendChild(ring);
  }
  parent.insertChild(0, art);
  art.layoutPositioning = 'ABSOLUTE';
  art.x = x;
  art.y = y;
  parent.clipsContent = true;
}

function partners(parent, width) {
  const bar = row(parent, 'Marcas parceiras', width, 16);
  for (const [name, hash, w, h] of logos) {
    const node = figma.createRectangle();
    node.name = name;
    node.resize(w, h);
    node.fills = [{ type: 'IMAGE', scaleMode: 'FIT', imageHash: hash }];
    bar.appendChild(node);
  }
}

function shortcut(parent, icon, label, width) {
  const node = column(parent, label, width, 6);
  node.counterAxisAlignItems = 'CENTER';
  const chip = column(node, 'Ícone', 46, 0, 10);
  chip.counterAxisAlignItems = 'CENTER';
  chip.fills = [solid('soft')];
  corners(chip, 14, 14);
  text(chip, icon, 'label', 'brand');
  const caption = text(node, label, 'caption', 'ink', true);
  caption.textAlignHorizontal = 'CENTER';
  return node;
}

function shortcuts(parent, width, web) {
  const block = panel(parent, 'Atalhos', width, 'surface', 14);
  text(block, 'Atalhos', 'section');
  const strip = row(block, 'Lista de atalhos', width - 28, 6);
  const items = [['▤', 'Pagar'], ['❖', 'PIX'], ['▣', 'Cartão Digital'], ['⇄', 'Transferir'], ['↗', 'Investir'], ['☰', 'Minha Fatura'], ['⚙', 'Gestão do Cartão'], ['?', 'Ajuda']];
  for (const [icon, label] of items.slice(0, web ? 8 : 4)) shortcut(strip, icon, label, (width - 76) / (web ? 8 : 4));
  return block;
}

function limit(parent, width) {
  const track = column(parent, 'Limite utilizado · 40%', width, 0);
  corners(track, 6, 6);
  track.fills = [solid('soft')];
  const used = figma.createRectangle();
  used.name = '40% utilizado';
  used.resize(width * 0.4, 8);
  used.cornerRadius = 6;
  used.fills = [solid('primary')];
  track.appendChild(used);
  return track;
}

function createScreen(page, name, web, index) {
  const [width, height] = web ? [1440, 960] : [412, 917];
  const shell = figma.createFrame();
  shell.name = name;
  shell.resize(width, height);
  shell.fills = [solid('canvas')];
  shell.clipsContent = true;
  page.appendChild(shell);
  shell.x = (index % (web ? 2 : 4)) * (width + 64);
  shell.y = Math.floor(index / (web ? 2 : 4)) * (height + 64);
  return shell;
}

function splash(shell, web) {
  const width = web ? 1440 : 380;
  const hero = panel(shell, 'Identidade do splash', width, 'night', 24, 30);
  hero.x = hero.y = web ? 0 : 16;
  hero.resize(width, web ? 960 : 885);
  hero.primaryAxisSizingMode = 'FIXED';
  hero.primaryAxisAlignItems = 'CENTER';
  hero.counterAxisAlignItems = 'CENTER';
  if (web) orbit(hero, 176, 632, 256);
  brand(hero, 204, web);
  text(hero, web ? '◌  Preparando seu espaço…' : '◌', 'section', 'accent');
  partners(hero, 200);
}

function login(shell, web, error) {
  shell.overflowDirection = 'VERTICAL_SCROLLING';
  const hero = panel(shell, 'Identidade e parceiros', web ? 720 : 364, 'night', web ? 48 : 18, web ? 22 : 16);
  hero.x = hero.y = 24;
  brand(hero, 222, web);
  if (web) {
    hero.resize(720, 912);
    hero.primaryAxisSizingMode = 'FIXED';
    hero.primaryAxisAlignItems = 'SPACE_BETWEEN';
    orbit(hero, 412, 334, 376);
    const headline = column(hero, 'Mensagem editorial', 620, 20);
    text(headline, 'SEU DINHEIRO, SEU RITMO', 'label', 'accent');
    text(headline, 'Menos\nruído.\nMais\nclareza.', 'editorial', 'onPrimary');
    text(headline, 'Sua conta, seus cartões e o que\nimporta, no mesmo lugar.', 'body', 'accent');
  }
  partners(hero, 205);
  const base = web ? 488 : 364;
  const content = column(shell, 'Área de acesso', base, 14);
  content.x = web ? 836 : 24;
  content.y = web ? 146 : 172;
  const form = web ? panel(content, 'Formulário de entrada', base, 'surface', 32, 16) : content;
  const width = web ? base - 64 : base;
  if (web) text(form, 'ACESSO AO SENIOR BANK', 'label', 'brand');
  text(form, copy.title, web ? 'webTitle' : 'androidTitle');
  text(form, copy.subtitle, 'body', 'muted', true);
  if (error) banner(form, copy.invalidCredentials, width, true);
  input(form, copy.cpf, error ? '529.982.247-25' : copy.cpfPlaceholder, width);
  input(form, copy.password, error && !web ? '••••••••' : web ? copy.password : 'Digite sua senha', width);
  const links = spaceBetween(row(form, 'Ações de credenciais', width));
  text(links, copy.forgot, 'label', 'brand');
  if (!web) text(links, 'Mostrar senha', 'label', 'brand');
  const enter = button(form, copy.submit, width);
  button(form, copy.help, width, false);
  if (web) button(form, 'Experimentar modo demonstração', width, false);
  banner(content, copy.security, base);
  const demo = web ? null : button(content, 'Entrar na demonstração', width, false);
  return { enter, demo };
}

function menu(parent, width, web, active) {
  const holder = web ? column(parent, 'Menu principal', width, 8) : spaceBetween(row(parent, 'Menu principal', width));
  const links = web ? ['Início', 'Minha conta', 'Meus cartões'] : ['Home', 'Conta', 'Cartão'];
  return links.map((label, index) => {
    const item = button(holder, label, web ? width : (width - 24) / 3, index === active);
    return item;
  });
}

function signedIn(shell, web, active) {
  shell.overflowDirection = 'VERTICAL_SCROLLING';
  if (web) {
    const sidebar = panel(shell, 'Navegação lateral', 252, 'night', 22, 30);
    sidebar.x = sidebar.y = 16;
    sidebar.resize(252, 928);
    sidebar.primaryAxisSizingMode = 'FIXED';
    brand(sidebar, 194, true);
    const links = menu(sidebar, 208, true, active);
    const logout = button(sidebar, 'Sair da conta', 172, false);
    logout.layoutPositioning = 'ABSOLUTE';
    logout.x = 20;
    logout.y = 856;
    shell.numberOfFixedChildren = 1;
    const content = column(shell, 'Conteúdo', 1092, 18);
    content.x = 300;
    content.y = 32;
    const bar = spaceBetween(row(content, 'Sessão', 1092));
    text(bar, 'SEU PAINEL', 'label', 'muted');
    text(bar, 'Modo demonstração  ·  Trocar modo', 'label', 'brand');
    return { content, links, width: 1092 };
  }
  const content = column(shell, 'Conteúdo', 364, 16);
  content.x = 24;
  content.y = active === 0 ? 42 : 26;
  let links = [];
  if (active === 0) {
    const footer = panel(shell, 'Navegação inferior', 412, 'surface', 12, 0);
    footer.y = 833;
    footer.fills = [solid('soft')];
    links = menu(footer, 388, false, active);
  } else {
    const header = spaceBetween(row(content, 'Barra de navegação', 364));
    links = [button(header, '‹ Voltar', 90, false)];
    text(header, active === 1 ? 'Minha Conta' : 'Meu cartão', 'section');
  }
  return { content, links, width: 364 };
}

function home(shell, web, hidden) {
  const { content, links, width } = signedIn(shell, web, 0);
  const hero = panel(content, 'Saudação', width, 'night', web ? 36 : 24, 10);
  if (web) {
    orbit(hero, 320, 756, -150);
    text(hero, '✦  VISÃO GERAL', 'label', 'accent');
  }
  else brand(hero, 226, false);
  text(hero, web ? 'Olá, Bruno.' : 'Olá, Bruno', web ? 'webTitle' : 'androidTitle', 'onPrimary');
  text(hero, web ? 'Seu saldo e sua fatura, juntos para facilitar o dia.' : 'Que bom te ver por aqui.', 'body', 'onPrimary');
  const toggle = button(hero, hidden ? 'Mostrar valores' : 'Ocultar valores', 151, false);
  if (web) {
    toggle.layoutPositioning = 'ABSOLUTE';
    toggle.x = width - 187;
    toggle.y = 138;
  }
  if (!web) {
    banner(content, 'Modo demonstração. Os dados são simulados.', width);
    shortcuts(content, width, false);
  }
  const metrics = web ? row(content, 'Conta e cartões', width, 20) : content;
  const tileWidth = web ? (width - 20) / 2 : width;
  const tiles = [
    panel(metrics, 'Minha conta', tileWidth, 'warm'),
    panel(metrics, 'Meus cartões', tileWidth, 'mint'),
  ];
  if (web) {
    shortcut(tiles[0], '◉', 'Conta', 52);
    shortcut(tiles[1], '▣', 'Cartão', 52);
  }
  text(tiles[0], web ? 'Saldo' : 'Conta corrente · Saldo', 'label');
  text(tiles[0], hidden ? '•••••' : 'R$ 1.500,00', 'value');
  text(tiles[0], web ? 'Consultar conta e transações' : 'Limite disponível · ' + (hidden ? '•••••' : 'R$ 22,00'), 'body', 'muted');
  text(tiles[1], web ? 'Cartão Final 3456' : 'Cartão Skala · Fatura aberta', 'label');
  text(tiles[1], hidden ? '•••••' : 'R$ 259,90', 'value');
  text(tiles[1], web ? 'Fatura aberta · Acompanhar limites' : 'Limite disponível · ' + (hidden ? '•••••' : 'R$ 1.200,00'), 'body', 'positive');
  if (web) shortcuts(content, width, true);
  if (!web) shell.numberOfFixedChildren = 1;
  return { toggle, tiles, links };
}

function records(parent, title, width, items) {
  const block = panel(parent, title, width, 'surface');
  text(block, title, 'section');
  for (const [name, value] of items) {
    const line = spaceBetween(row(block, name, width - 40));
    text(line, name, 'body');
    text(line, value, 'label', 'brand');
  }
}

function account(shell, web) {
  const { content, links, width } = signedIn(shell, web, 1);
  if (web) {
    text(content, 'SEU DINHEIRO', 'label', 'brand');
    text(content, 'Minha conta', 'webTitle');
    text(content, 'Veja quanto tem disponível e entenda o que entrou e saiu da sua conta.', 'body', 'muted');
  }
  const grid = web ? row(content, 'Resumo da conta', width, 20) : content;
  const tileWidth = web ? (width - 20) / 2 : width;
  const identity = panel(grid, 'Identificação', tileWidth);
  text(identity, 'Conta corrente', 'body', 'muted');
  text(identity, '123456-7', 'value');
  text(identity, 'Bruno Gomes · Ag. 0001', 'body', 'muted');
  button(identity, 'Copiar agência e conta', tileWidth - 40, false);
  const balance = panel(grid, 'Saldo e limite', tileWidth, web ? 'mint' : 'warm');
  text(balance, 'Saldo da conta', 'label');
  text(balance, 'R$ 1.500,00', 'value');
  if (web) grid.insertChild(0, balance);
  else {
    text(balance, 'Limite disponível · R$ 22,00', 'body');
    shortcuts(content, width, web);
  }
  records(content, 'Lançamentos', width, [['Salão de Beleza', '− R$ 81,99'], ['Burguer King', '− R$ 56,70'], ['Pix Recebido', '+ R$ 119,00']]);
  if (web) shortcuts(content, width, web);
  return links;
}

function cards(shell, web) {
  const { content, links, width } = signedIn(shell, web, 2);
  if (web) {
    text(content, 'SEUS PAGAMENTOS', 'label', 'brand');
    text(content, 'Meus cartões', 'webTitle');
    text(content, 'Veja o limite que ainda tem disponível e acompanhe suas compras e faturas.', 'body', 'muted');
  }
  const grid = web ? row(content, 'Resumo do cartão', width, 20) : content;
  const tileWidth = web ? (width - 20) / 2 : width;
  const card = panel(grid, 'Cartão Skala', tileWidth, 'night', 20, 14);
  const top = spaceBetween(row(card, 'Bandeira e status', tileWidth - 40));
  text(top, 'Skala', 'label', 'onPrimary');
  text(top, 'Ativo', 'label', 'accent');
  text(card, '••••  ••••  ••••  3456', 'section', 'onPrimary');
  const bottom = spaceBetween(row(card, 'Titular e validade', tileWidth - 40));
  text(bottom, 'Bruno Gomes · Skala Ltda', 'body', 'onPrimary');
  text(bottom, 'Validade 10/29', 'caption', 'onPrimary');
  const invoice = panel(grid, 'Fatura e limites', tileWidth);
  text(invoice, 'Fatura atual (Setembro)', 'body', 'muted');
  text(invoice, 'R$ 259,90', 'value');
  limit(invoice, tileWidth - 40);
  text(invoice, 'Limite disponível · R$ 1.200,00', 'label', 'brand');
  text(invoice, 'Limite utilizado · R$ 800,00', 'body');
  if (!web) shortcuts(content, width, web);
  const history = web ? row(content, 'Histórico do cartão', width, 20) : content;
  records(history, 'Faturas anteriores', tileWidth, [['Fatura de Agosto', 'R$ 800,00'], ['Fatura de Outubro', 'R$ 100,00'], ['Fatura de Novembro', 'R$ 100,00']]);
  records(history, 'Movimentações', tileWidth, web
    ? [['Loja Exemplo', '− R$ 100,00'], ['Netflix', '− R$ 39,90'], ['Supermercado', '− R$ 120,00']]
    : [['Supermercado', '− R$ 120,00']]);
  if (web) shortcuts(content, width, web);
  return links;
}

function createTextStyles() {
  const specs = {
    editorial: [font.webDisplay, 92, 90, -5],
    webTitle: [font.webDisplay, 58, 60, -3],
    androidTitle: [font.androidBold, 40, 45, -1.8],
    webBrand: [font.webDisplay, 27, 32, -1.1],
    androidBrand: [font.androidBold, 27, 32, -1],
    value: [font.webDisplay, 32, 38, -0.8],
    section: [font.androidBold, 20, 25, -0.3],
    label: [font.webBold, 14, 20, 0],
    body: [font.webBody, 15, 21, 0],
    caption: [font.webBody, 12, 16, 0],
  };
  for (const [role, [family, size, height, spacing]] of Object.entries(specs)) {
    const style = figma.createTextStyle();
    style.name = 'Senior Bank / ' + role;
    style.fontName = family;
    style.fontSize = size;
    style.lineHeight = { unit: 'PIXELS', value: height };
    style.letterSpacing = { unit: 'PIXELS', value: spacing };
    textStyles[role] = style;
  }
}

function system(page) {
  const sheet = column(page, 'Biblioteca Senior Bank', 1100, 20, 32);
  sheet.fills = [solid('canvas')];
  text(sheet, 'Senior Bank', 'webTitle');
  text(sheet, 'Design System · Credsystem / Portal do Cartão', 'section', 'muted');
  for (const group of [Object.keys(palette).slice(0, 11), Object.keys(palette).slice(11)]) {
    const swatches = row(sheet, 'Amostras de cor', 1036, 8);
    for (const key of group) {
      const swatch = column(swatches, key, 85, 3, 4);
      const tile = figma.createRectangle();
      tile.resize(77, 42);
      tile.cornerRadius = 8;
      tile.fills = [solid(key)];
      swatch.appendChild(tile);
      text(swatch, key, 'caption');
      text(swatch, palette[key], 'caption', 'muted');
    }
  }
  for (const [role, sample] of [['webTitle', 'Menos ruído. Mais clareza.'], ['androidTitle', 'Bem-vindo!'], ['value', 'R$ 1.500,00'], ['body', copy.subtitle]]) {
    text(sheet, sample, role);
  }
  const samples = row(sheet, 'Componentes', 1036, 24);
  samples.counterAxisAlignItems = 'MIN';
  const left = column(samples, 'Controles', 320, 16);
  const center = column(samples, 'Superfícies', 320, 16);
  const right = column(samples, 'Feedback', 320, 16);
  /** @type {[FrameNode, string, (host: ComponentNode) => void][]} */
  const definitions = [
    [left, 'Botão / Primário', (host) => button(host, copy.submit, 320)],
    [left, 'Botão / Secundário', (host) => button(host, copy.help, 320, false)],
    [left, 'Campo / CPF', (host) => input(host, copy.cpf, copy.cpfPlaceholder, 320)],
    [center, 'Card / Saldo', (host) => text(panel(host, 'Card assimétrico', 320, 'warm'), 'R$ 1.500,00', 'value')],
    [center, 'Atalho / Pix', (host) => shortcut(host, '❖', 'PIX', 92)],
    [center, 'Indicador / Limite', (host) => limit(host, 320)],
    [right, 'Aviso / Segurança', (host) => banner(host, copy.security, 320)],
    [right, 'Aviso / Erro', (host) => banner(host, copy.invalidCredentials, 320, true)],
  ];
  for (const [parent, name, draw] of definitions) {
    const component = layout(figma.createComponent(), 'VERTICAL', 0, 0);
    component.name = name;
    component.counterAxisSizingMode = 'AUTO';
    parent.appendChild(component);
    draw(component);
  }
}

/** @param {FrameNode} source @param {FrameNode} target @param {Trigger} [trigger] */
async function connect(source, target, trigger = { type: 'ON_CLICK' }) {
  await source.setReactionsAsync([{
    trigger,
    actions: [{ type: 'NODE', destinationId: target.id, navigation: 'NAVIGATE', transition: null, preserveScrollPosition: false }],
  }]);
}

async function platform(page, web) {
  const [start, entry, bad, dashboard, privateDashboard, accountFrame, cardFrame] =
    ['Splash', 'Login', 'Login erro', 'Home', 'Home valores ocultos', 'Minha Conta', 'Meus Cartões']
      .map((name, index) => createScreen(page, name, web, index));
  page.flowStartingPoints = [{ nodeId: start.id, name: web ? 'Senior Bank · Web' : 'Senior Bank · Android' }];
  splash(start, web);
  const loginControls = login(entry, web, false);
  const badControls = login(bad, web, true);
  const homeControls = home(dashboard, web, false);
  const privateControls = home(privateDashboard, web, true);
  const accountLinks = account(accountFrame, web);
  const cardLinks = cards(cardFrame, web);
  await connect(start, entry, { type: 'AFTER_TIMEOUT', timeout: 1.5 });
  for (const controls of [loginControls, badControls]) {
    await connect(controls.enter, dashboard);
    if (controls.demo) await connect(controls.demo, dashboard);
  }
  await connect(homeControls.toggle, privateDashboard);
  await connect(privateControls.toggle, dashboard);
  for (const { tiles, links } of [homeControls, privateControls]) {
    await connect(tiles[0], accountFrame);
    await connect(tiles[1], cardFrame);
    await connect(links[0], dashboard);
    await connect(links[1], accountFrame);
    await connect(links[2], cardFrame);
  }
  for (const links of [accountLinks, cardLinks]) {
    await connect(links[0], dashboard);
    if (web) {
      await connect(links[1], accountFrame);
      await connect(links[2], cardFrame);
    }
  }
}

async function main() {
  [font.webBody, font.webBold, font.webDisplay, font.androidBold] = await Promise.all([
    load('Manrope', 'Regular'), load('Manrope', 'Bold'), load('Manrope', 'Bold'), load('Roboto', 'Bold'),
  ]);
  for (const logo of logos) logo[1] = figma.createImage(figma.base64Decode(logo[1])).hash;
  for (const key of Object.keys(palette)) {
    const style = figma.createPaintStyle();
    style.name = 'Senior Bank / ' + key;
    style.paints = [solid(key)];
  }
  createTextStyles();
  const design = figma.currentPage.children.length ? figma.createPage() : figma.currentPage;
  design.name = 'Design System';
  system(design);
  const android = figma.createPage();
  android.name = 'Telas Android';
  await figma.setCurrentPageAsync(android);
  await platform(android, false);
  const web = figma.createPage();
  web.name = 'Telas Web';
  await figma.setCurrentPageAsync(web);
  await platform(web, true);
  await figma.setCurrentPageAsync(android);
  figma.viewport.scrollAndZoomIntoView(android.children.slice(0, 4));
  figma.closePlugin('Senior Bank: design system e 14 telas criadas.');
}

main().catch((error) => {
  console.error(error);
  figma.closePlugin('Não foi possível gerar o Senior Bank: ' + String(error));
});
