import React from 'react';
import { X, CheckCircle2, AlertTriangle, Layers, Cpu } from 'lucide-react';

interface TemplateEditorAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TemplateEditorAnalysisModal: React.FC<TemplateEditorAnalysisModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl text-slate-100">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-white">
              Analiza: Czy możemy dodać Edytor Szablonów?
            </h2>
            <p className="text-xs text-slate-400">
              Ocena wykonalności 100% frontendowej (GitHub Pages + A4 Print + PDF)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-xs leading-relaxed text-slate-300">
          <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-700/60 flex gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-emerald-300 mb-0.5">
                Werdykt: TAK — w 100% po stronie przeglądarki bez backendu
              </div>
              <p>
                Wszystkie szablony operują na wspólnym modelu danych (pinezka, 3 najbliższe schrony, mapa MapLibre, QR,
                uwagi) oraz zapisie w <code>localStorage</code> / eksporcie JSON. Najlepsza architektura to{' '}
                <strong>deklaratywny edytor blokowo-siatkowy</strong> (zamiast pełnego rysowania piksel po pikselu).
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" /> Porównanie 3 podejść wdrożeniowych
            </h3>
            <div className="grid gap-2.5">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <div className="font-bold text-emerald-400">
                  1. Edytor tokenów i kolejności sekcji (Rekomendowany na start)
                </div>
                <p className="mt-1 text-slate-400">
                  Użytkownik wybiera bazowy układ (np. pionowy / 2-kolumnowy), włącza i przestawia bloki (Mapa, Lista
                  schronów, Kroki alarmowe, Syreny, QR), zmienia kolory (hex), pasy ostrzegawcze i rozmiary czcionek.
                  Gwarantuje idealne zmieszczenie na 1 stronie A4 oraz poprawne działanie <code>@media print</code> i{' '}
                  <code>html2canvas</code>.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <div className="font-bold text-amber-400">2. Siatka Drag & Drop (np. 12-kolumnowy grid A4)</div>
                <p className="mt-1 text-slate-400">
                  Pozwala układać widgety na siatce A4, ale wymaga kontroli wysokości kontenera mapy WebGL (MapLibre
                  wymaga <code>ResizeObserver</code> i jawnego <code>preserveDrawingBuffer</code>).
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <div className="font-bold text-red-400">3. Swobodne płótno Canvas (typu Canva / Konva.js)</div>
                <p className="mt-1 text-slate-400">
                  Wysokie ryzyko ucinania tekstu dynamicznych adresów, łamania paginacji druku i problemów z osadzeniem
                  interaktywnej mapy WebGL wewnątrz canvasu 2D.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" /> Główne pułapki techniczne do pilnowania
            </h3>
            <ul className="list-disc list-inside space-y-1 text-slate-400">
              <li>
                <strong>Kolory CSS przy eksporcie PDF:</strong> <code>html2canvas</code> 1.4 nie obsługuje funkcji{' '}
                <code>oklch()</code> z Tailwind v4 — edytor musi zapisywać i wstrzykiwać wyłącznie kolory Hex/RGB.
              </li>
              <li>
                <strong>Bezpieczeństwo treści (XSS):</strong> Szablony JSON importowane od innych użytkowników muszą być
                renderowane jako deklaratywne dane Reacta, nigdy przez <code>dangerouslySetInnerHTML</code>.
              </li>
              <li>
                <strong>Przepełnienie strony A4:</strong> Sztywne <code>height: 297mm</code> z elastycznym kontenerem
                mapy (<code>flex: 1; min-height: 0</code>) chroni przed rozlaniem się plakatu na 2. stronę podczas druku.
              </li>
            </ul>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3">
            <Cpu className="w-5 h-5 text-blue-400 flex-shrink-0" />
            <div className="text-slate-400">
              Pełna dokumentacja analizy wraz ze schematem JSON szablonu znajduje się w pliku{' '}
              <code className="text-slate-200">TEMPLATE_EDITOR_ANALYSIS.md</code> w repozytorium.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
