/**
 * Serifa — Generador de enlaces de búsqueda y exploración tipográfica
 * (Google Fonts, Fontshare, Typewolf, Fontjoy y Typescale).
 */

                                 
                                                                                
                
              
 

export function buildFontSearchLinks(fontName        )                   {
  const q = encodeURIComponent(fontName.trim());
  return [
    {
      provider: "Google Fonts",
      label: `Buscar "${fontName}" en Google Fonts`,
      url: `https://fonts.google.com/?query=${q}`,
    },
    {
      provider: "Fontshare",
      label: `Explorar alternativas en Fontshare`,
      url: `https://www.fontshare.com/?q=${q}`,
    },
    {
      provider: "Typewolf",
      label: `Referencias editoriales en Typewolf`,
      url: `https://www.typewolf.com/?s=${q}`,
    },
  ];
}

export function buildKitSearchLinks(fonts                                   )                   {
  const [display, ui, mono] = fonts;
  return [
    {
      provider: "Google Fonts",
      label: `Google Fonts: ${display}`,
      url: `https://fonts.google.com/?query=${encodeURIComponent(display)}`,
    },
    {
      provider: "Google Fonts",
      label: `Google Fonts: ${ui}`,
      url: `https://fonts.google.com/?query=${encodeURIComponent(ui)}`,
    },
    {
      provider: "Google Fonts",
      label: `Google Fonts: ${mono}`,
      url: `https://fonts.google.com/?query=${encodeURIComponent(mono)}`,
    },
    {
      provider: "Fontjoy",
      label: "Generar emparejamientos en Fontjoy",
      url: "https://fontjoy.com/",
    },
    {
      provider: "Typescale",
      label: "Calibrar escala modular en Typescale",
      url: "https://typescale.com/",
    },
    {
      provider: "Typewolf",
      label: `Guías de uso para ${display} en Typewolf`,
      url: `https://www.typewolf.com/?s=${encodeURIComponent(display)}`,
    },
  ];
}
