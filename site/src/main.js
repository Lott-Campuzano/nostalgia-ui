/**
 * Nostalgia v1 — Punto de entrada de la web oficial.
 * Inicializa el shell global (Pigmento Material You Expressive + Serifa + Bajo consumo)
 * y monta la vista correspondiente a la ruta actual.
 */

import { mountGlobalShell } from "./shell.js";
import { renderHomePage } from "./pages/home.js";
import { renderPlaygroundPage } from "./pages/playground.js";
import { renderComponentesPage } from "./pages/componentes.js";
import {
  renderAttributionsPage,
  renderDemosHubPage,
  renderDocumentationPage,
} from "./pages/docs-and-attributions.js";
import { renderDemoCamaraPage } from "./pages/demo-camara.js";
import { renderDemoVasoPage } from "./pages/demo-vaso.js";
import { renderDemoArquitecturaPage } from "./pages/demo-arquitectura.js";
import { renderAyudaPage } from "./pages/ayuda.js";

const page = document.body.dataset.page || "home";
const prefix = document.body.dataset.rootPrefix || "./";
const main = document.getElementById("main-content");

mountGlobalShell(page, prefix);

if (main) {
  switch (page) {
    case "home":
      renderHomePage(main, prefix);
      break;
    case "playground":
      renderPlaygroundPage(main, prefix);
      break;
    case "componentes":
      renderComponentesPage(main, prefix);
      break;
    case "demos":
      renderDemosHubPage(main, prefix);
      break;
    case "demo-camara":
      renderDemoCamaraPage(main, prefix);
      break;
    case "demo-vaso":
      renderDemoVasoPage(main, prefix);
      break;
    case "demo-arquitectura":
      renderDemoArquitecturaPage(main, prefix);
      break;
    case "documentacion":
      renderDocumentationPage(main, prefix);
      break;
    case "atribuciones":
      renderAttributionsPage(main, prefix);
      break;
    case "ayuda":
      renderAyudaPage(main, prefix);
      break;
    default:
      renderHomePage(main, prefix);
      break;
  }
}
