// Expõe o pdf.js (módulo ES) para o app sem usar eval.
import * as pdfjs from './pdf.min.js';
window.__pdfjs = pdfjs;
