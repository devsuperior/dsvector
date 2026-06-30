/* =========================================================================
   Locale: pt-BR.
   `flag` is inline SVG (clipped to rounded corners by the .lang__flag box).
   ========================================================================= */

export default {
  code: "pt-BR",
  name: "Português",
  flag: `<svg viewBox="0 0 24 16" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="16" fill="#009b3a"/>
    <polygon points="12,1.8 22.2,8 12,14.2 1.8,8" fill="#ffdf00"/>
    <circle cx="12" cy="8" r="3.1" fill="#002776"/>
  </svg>`,
  messages: {
    "app.documentTitle": "DS Vector — Conversor de Imagens",
    "app.tagline": "Carregue, visualize e converta suas imagens",

    "toolbar.add": "Adicionar imagens",
    "toolbar.convert": "Converter",
    "toolbar.clear": "Limpar",

    "dropzone.title": "Arraste imagens aqui",
    "dropzone.description": "ou clique em <strong>Adicionar imagens</strong> para selecionar do seu computador",

    "card.remove": "Remover imagem",
    "card.removeHint": "Remover",
    "card.download": "Baixar SVG",
    "card.converted": "Convertida",
    "card.skipped": "Ignorada",
    "card.skippedHint": "Não é arte linear PB",

    "status.empty": "Nenhuma imagem carregada",
    "status.loading": "Carregando…",
    "status.converting": "Convertendo…",
    "status.count.one": "{count} imagem carregada",
    "status.count.other": "{count} imagens carregadas",

    "notice.one": "{count} imagem ignorada — {reason}",
    "notice.other": "{count} imagens ignoradas — {reason}",
    "reason.memory": "limite de memória atingido",
    "reason.format": "formato não suportado pelo navegador",
    "reason.size": "arquivo grande demais",
    "reason.notLineArt": "não é um desenho de traços em preto e branco",
    "reason.generic": "limite atingido",

    "lang.switch": "Mudar idioma",
  },
};
