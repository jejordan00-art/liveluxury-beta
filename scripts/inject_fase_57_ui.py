# -*- coding: utf-8 -*-
"""
Inject Fase 57 UI Command Center into platform_showcase.html and index.html.
AI Real-Time Translation & Multilingual Communication Hub 38.0
Shortcut: Alt+T
View: #view-global-translation
"""

import os
import shutil

TRANSLATION_SECTION_HTML = '''
    <!-- =============================================================
         FASE 57: AI REAL-TIME TRANSLATION & MULTILINGUAL HUB 38.0
         ============================================================= -->
    <section id="view-global-translation" class="view-panel hidden space-y-6">
      
      <!-- HEADER CON ESTILO GLOBAL CYAN / TEAL & DEEP INDIGO -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#07191e] via-[#0c2730] to-[#041014] border border-cyan-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-extrabold uppercase tracking-wider border border-cyan-500/40">
                🌐 FASE 57 — TRANSLATION HUB 38.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                SUB-50MS LATENCY
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                WCAG 2.2 AA ACCESSIBILITY
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/40">
                GLOSSARY PROTECTION ENGINE
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                MULTILINGUAL SAFETY & HITL
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-teal-100 to-cyan-400 tracking-tight">
              AI Real-Time Translation & Multilingual Communication Hub 38.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Comunicación internacional sin fronteras: traducción bidireccional de chat sub-50ms, subtitulado en vivo (ASR) con consentimiento soberano de la modelo, glosario inviolable para nombres de marcas ("Valentina Luxe", "LiveLuxury"), moderación multilingüe cruzada y AI Copilot cultural bajo supervisión humana estricta (HITL).
            </p>
          </div>
          
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runTranslationDemonstrationUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700 text-white font-extrabold text-xs shadow-lg shadow-cyan-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Demostración 12 Pasos</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0e2329] hover:bg-[#15343d] text-zinc-300 hover:text-white border border-[#1b434e] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>
        
        <!-- Indicador de Invariantes -->
        <div class="mt-4 pt-3 border-t border-[#123038] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-cyan-300 font-bold">
            <span>🛡️</span> Consentimiento Mandatorio de Voz: Subtítulos solo activos con autorización explícita de la creadora
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-amber-300 font-semibold">
            <span>🔒</span> Glosario Inviolable: Nombres y marcas protegidos contra deformaciones de traducción
          </span>
          <span class="text-zinc-500">•</span>
          <span class="flex items-center gap-1 text-emerald-300 font-semibold">
            <span>👁️</span> Preservación de Original: Botón siempre disponible "Ver mensaje original"
          </span>
        </div>
      </div>

      <!-- NAVEGACIÓN POR SUBPESTAÑAS -->
      <div class="flex border-b border-[#1b3238] gap-1 overflow-x-auto pb-1 text-xs">
        <button id="tab-trans-chat" onclick="switchGlobalTranslationSubTab('chat')" class="px-4 py-2 rounded-t-lg font-bold text-cyan-300 border-b-2 border-cyan-400 bg-cyan-950/30 flex items-center gap-2 cursor-pointer transition">
          <span>💬</span> Chat Bidireccional
        </button>
        <button id="tab-trans-captions" onclick="switchGlobalTranslationSubTab('captions')" class="px-4 py-2 rounded-t-lg font-medium text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent flex items-center gap-2 cursor-pointer transition">
          <span>🎙️</span> Subtítulos en Vivo (ASR)
        </button>
        <button id="tab-trans-glossary" onclick="switchGlobalTranslationSubTab('glossary')" class="px-4 py-2 rounded-t-lg font-medium text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent flex items-center gap-2 cursor-pointer transition">
          <span>📖</span> Glosario de Términos
        </button>
        <button id="tab-trans-moderation" onclick="switchGlobalTranslationSubTab('moderation')" class="px-4 py-2 rounded-t-lg font-medium text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent flex items-center gap-2 cursor-pointer transition">
          <span>🛡️</span> Moderación Multilingüe
        </button>
        <button id="tab-trans-copilot" onclick="switchGlobalTranslationSubTab('copilot')" class="px-4 py-2 rounded-t-lg font-medium text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent flex items-center gap-2 cursor-pointer transition">
          <span>🧠</span> AI Cultural Copilot (HITL)
        </button>
        <button id="tab-trans-metrics" onclick="switchGlobalTranslationSubTab('metrics')" class="px-4 py-2 rounded-t-lg font-medium text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent flex items-center gap-2 cursor-pointer transition">
          <span>📊</span> Métricas & Latencia
        </button>
      </div>

      <!-- CONTENEDOR 1: CHAT BIDIRECCIONAL -->
      <div id="subtab-trans-chat" class="space-y-4">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <!-- PANEL IZQUIERDO: SIMULADOR DE CHAT MODELO / ESPECTADOR -->
          <div class="p-5 rounded-xl bg-[#091518] border border-[#142e34] space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-bold text-cyan-300 flex items-center gap-2">
                <span>💬</span> Simulador de Chat Interactivo Bidireccional
              </h3>
              <span class="text-[10px] px-2 py-0.5 rounded bg-cyan-900/40 text-cyan-300 border border-cyan-700/40 font-mono">
                Sub-50ms Translation
              </span>
            </div>

            <div class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-zinc-300 mb-1">Perfil Emisor / Remitente:</label>
                <select id="trans-chat-sender" class="w-full bg-[#0d1e22] border border-[#1b3d45] rounded-lg px-3 py-1.5 text-xs text-zinc-200">
                  <option value="creator_val_01">Valentina Luxe (Creadora - Bogotá, CO [ES])</option>
                  <option value="viewer_london_01">LondonViewer (Espectador - Londres, UK [EN])</option>
                  <option value="viewer_tokyo_01">TokyoFan (Espectador - Tokio, JP [JA])</option>
                  <option value="viewer_berlin_01">BerlinVIP (Espectador - Berlín, DE [DE])</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-semibold text-zinc-300 mb-1">Idioma Destino:</label>
                <select id="trans-chat-target-lang" class="w-full bg-[#0d1e22] border border-[#1b3d45] rounded-lg px-3 py-1.5 text-xs text-zinc-200">
                  <option value="en">English (en)</option>
                  <option value="es">Español (es)</option>
                  <option value="pt">Português (pt)</option>
                  <option value="fr">Français (fr)</option>
                  <option value="de">Deutsch (de)</option>
                  <option value="ja">日本語 (ja)</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-semibold text-zinc-300 mb-1">Mensaje a Traducir:</label>
                <textarea id="trans-chat-input" rows="3" class="w-full bg-[#0d1e22] border border-[#1b3d45] rounded-lg p-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-cyan-400 font-mono" placeholder="Escribe un mensaje aquí...">¡Hola a todos! Bienvenidos a mi show especial de Valentina Luxe en LiveLuxury. ¿De dónde se conectan hoy?</textarea>
              </div>

              <div class="flex gap-2">
                <button onclick="executeLiveChatTranslateUI()" class="flex-1 py-2 rounded-lg bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-bold text-xs transition cursor-pointer shadow">
                  ⚡ Traducir Mensaje en Tiempo Real
                </button>
                <button onclick="executeQuickModelReplyUI()" class="px-3 py-2 rounded-lg bg-[#14282e] hover:bg-[#1e3b43] text-cyan-300 border border-cyan-800/40 text-xs font-semibold transition cursor-pointer">
                  Cargar Ejemplo
                </button>
              </div>
            </div>
          </div>

          <!-- PANEL DERECHO: VISUALIZADOR DE MENSAJE Y TOGGLE ORIGINAL -->
          <div class="p-5 rounded-xl bg-[#091518] border border-[#142e34] space-y-4 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-3">
                <h3 class="text-sm font-bold text-emerald-300 flex items-center gap-2">
                  <span>📨</span> Mensaje Entregado en Sala
                </h3>
                <span id="trans-chat-badge-provider" class="text-[10px] px-2 py-0.5 rounded bg-emerald-900/40 text-emerald-300 border border-emerald-700/40 font-mono">
                  DEEPL_PRO (24ms)
                </span>
              </div>

              <div id="trans-chat-output-card" class="p-4 rounded-xl bg-[#061013] border border-[#142a30] space-y-3">
                <div class="flex items-center justify-between border-b border-[#112429] pb-2 text-xs">
                  <span id="trans-chat-sender-label" class="font-bold text-amber-300">Valentina Luxe</span>
                  <span id="trans-chat-langs-label" class="text-[11px] text-zinc-400 font-mono">es ➔ en</span>
                </div>
                
                <div class="space-y-1">
                  <div class="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Texto Traducido (Para el espectador):</div>
                  <p id="trans-chat-translated-text" class="text-sm text-zinc-100 font-medium">
                    Hello everyone! Welcome to my special show of <strong class="text-amber-300">Valentina Luxe</strong> on <strong class="text-amber-300">LiveLuxury</strong>. Where are you connecting from today?
                  </p>
                </div>

                <!-- Bloque Original Ocultable / Toggle -->
                <div id="trans-chat-original-box" class="pt-2 border-t border-[#112429] space-y-1">
                  <div class="flex items-center justify-between">
                    <span class="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Texto Original Verbatim:</span>
                    <button onclick="toggleOriginalMessageUI()" class="text-[11px] text-cyan-400 hover:text-cyan-300 font-bold underline cursor-pointer">
                      Ver mensaje original
                    </button>
                  </div>
                  <p id="trans-chat-original-text" class="text-xs text-zinc-400 italic font-mono hidden bg-[#03090b] p-2 rounded border border-[#0d1d21]">
                    "¡Hola a todos! Bienvenidos a mi show especial de Valentina Luxe en LiveLuxury. ¿De dónde se conectan hoy?"
                  </p>
                </div>
              </div>
            </div>

            <!-- Metadatos de Glosario y Telemetría -->
            <div class="p-3 rounded-lg bg-[#0c1a1e] border border-[#163038] text-[11px] text-zinc-300 space-y-1">
              <div class="flex justify-between">
                <span class="text-zinc-400">Términos de Glosario Protegidos:</span>
                <span id="trans-chat-glossary-tags" class="text-amber-300 font-bold">Valentina Luxe, LiveLuxury</span>
              </div>
              <div class="flex justify-between">
                <span class="text-zinc-400">Latencia Extremo a Extremo:</span>
                <span id="trans-chat-latency-val" class="text-emerald-400 font-bold font-mono">24 ms</span>
              </div>
              <div class="flex justify-between">
                <span class="text-zinc-400">Costo Estimado:</span>
                <span id="trans-chat-cost-val" class="text-cyan-400 font-mono">$0.0021 USD</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- CONTENEDOR 2: SUBTÍTULOS EN VIVO (ASR) Y ACCESIBILIDAD -->
      <div id="subtab-trans-captions" class="hidden space-y-4">
        <div class="p-5 rounded-xl bg-[#091518] border border-[#142e34] space-y-4">
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-cyan-300 flex items-center gap-2">
                <span>🎙️</span> Generador de Subtítulos en Directo (ASR) & Conformidad WCAG 2.2 AA
              </h3>
              <p class="text-xs text-zinc-400">
                Transcripción y subtitulado en tiempo real con contraste garantizado (8.5:1) y respeto irrestricto al consentimiento de la creadora.
              </p>
            </div>
            
            <div class="flex items-center gap-2">
              <label class="flex items-center gap-2 text-xs font-bold text-zinc-200 cursor-pointer bg-[#0e2126] px-3 py-1.5 rounded-lg border border-[#1a3d46]">
                <input type="checkbox" id="trans-caption-consent-toggle" checked class="w-4 h-4 accent-cyan-500 cursor-pointer">
                <span>Consentimiento Activo de la Creadora</span>
              </label>
            </div>
          </div>

          <!-- PREVISUALIZADOR ACCESIBLE DE SUBTÍTULOS (ESTILO REPRODUCTOR DE VIDEO) -->
          <div class="relative w-full h-48 rounded-xl bg-gradient-to-b from-[#020708] to-[#040e11] border border-[#132c32] overflow-hidden flex flex-col justify-between p-4">
            <div class="flex items-center justify-between">
              <span class="px-2 py-0.5 rounded bg-red-600/30 text-red-400 text-[10px] font-bold border border-red-500/30 flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> EN VIVO: Transmisión 4K Valentina Luxe
              </span>
              <span class="text-[11px] font-bold text-zinc-400 bg-black/60 px-2.5 py-1 rounded border border-white/10">
                1080p60 • ABR 4.5 Mbps
              </span>
            </div>

            <!-- CUADRO DE SUBTÍTULOS FLOTANTE ACCESIBLE -->
            <div class="self-center max-w-xl text-center space-y-1">
              <div id="trans-caption-display-box" class="inline-block px-4 py-2 rounded-lg bg-black/90 text-yellow-300 font-bold border border-yellow-400/40 shadow-2xl text-base tracking-wide transition-all">
                <span class="text-zinc-400 text-xs mr-1">[CC]</span>
                <span id="trans-caption-rendered-text">"Thank you for the tokens and the lovely support to my stream of Valentina Luxe"</span>
              </div>
              <div class="text-[10px] text-zinc-400 font-mono">
                Sincronización: 12.0s - 16.5s • Ratio de Contraste: 8.5:1 (WCAG AAA)
              </div>
            </div>

            <div class="flex justify-between items-center text-[11px] text-zinc-400">
              <span>Idioma Subtítulo: <strong>English (en)</strong></span>
              <span>Audio Origen: <strong>Español (es)</strong></span>
            </div>
          </div>

          <!-- CONTROLES DE GENERACIÓN -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            <div>
              <label class="block text-xs font-semibold text-zinc-300 mb-1">Texto de Audio Simulado:</label>
              <input type="text" id="trans-caption-input" value="Gracias por los tokens y el apoyo tan hermoso a mi transmisión de Valentina Luxe" class="w-full bg-[#0d1e22] border border-[#1b3d45] rounded-lg p-2 text-xs text-zinc-100 font-mono">
            </div>

            <div>
              <label class="block text-xs font-semibold text-zinc-300 mb-1">Idioma Destino de Subtítulo:</label>
              <select id="trans-caption-lang-select" class="w-full bg-[#0d1e22] border border-[#1b3d45] rounded-lg p-2 text-xs text-zinc-200">
                <option value="en">English (en)</option>
                <option value="pt">Português (pt)</option>
                <option value="fr">Français (fr)</option>
                <option value="de">Deutsch (de)</option>
              </select>
            </div>

            <div class="flex items-end">
              <button onclick="generateLiveCaptionUI()" class="w-full py-2 rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white font-bold text-xs transition cursor-pointer shadow">
                🎙️ Emitir Subtítulo Sincronizado
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- CONTENEDOR 3: GLOSARIO DE TÉRMINOS PROTEGIDOS -->
      <div id="subtab-trans-glossary" class="hidden space-y-4">
        <div class="p-5 rounded-xl bg-[#091518] border border-[#142e34] space-y-4">
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-cyan-300 flex items-center gap-2">
                <span>📖</span> Motor de Glosarios Personalizados (Token Masking Inviolable)
              </h3>
              <p class="text-xs text-zinc-400">
                Protege marcas, nombres artísticos y términos de monetización contra traducciones literales deformadas.
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label class="block text-xs font-semibold text-zinc-300 mb-1">Término a Proteger:</label>
              <input type="text" id="trans-glossary-term" placeholder="Ej: Valentina Luxe" class="w-full bg-[#0d1e22] border border-[#1b3d45] rounded-lg p-2 text-xs text-zinc-100">
            </div>
            <div>
              <label class="block text-xs font-semibold text-zinc-300 mb-1">Traducción Aprobada (Opcional):</label>
              <input type="text" id="trans-glossary-target" placeholder="Dejar vacío para verbatim" class="w-full bg-[#0d1e22] border border-[#1b3d45] rounded-lg p-2 text-xs text-zinc-100">
            </div>
            <div>
              <label class="block text-xs font-semibold text-zinc-300 mb-1">Categoría:</label>
              <select id="trans-glossary-cat" class="w-full bg-[#0d1e22] border border-[#1b3d45] rounded-lg p-2 text-xs text-zinc-200">
                <option value="STAGE_NAME">STAGE_NAME (Nombre Artístico)</option>
                <option value="BRAND">BRAND (Marca Registrada)</option>
                <option value="PLATFORM_TERM">PLATFORM_TERM (Término Plataforma)</option>
                <option value="CUSTOM">CUSTOM (Personalizado)</option>
              </select>
            </div>
            <div class="flex items-end">
              <button onclick="addGlossaryTermUI()" class="w-full py-2 rounded-lg bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white font-bold text-xs transition cursor-pointer shadow">
                ➕ Agregar al Glosario
              </button>
            </div>
          </div>

          <!-- TABLA DE TÉRMINOS REGISTRADOS -->
          <div class="overflow-x-auto border border-[#132c32] rounded-xl">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#0c1c20] text-zinc-400 border-b border-[#132c32]">
                <tr>
                  <th class="p-2.5">Término Protegido</th>
                  <th class="p-2.5">Traducción Fijada</th>
                  <th class="p-2.5">Categoría</th>
                  <th class="p-2.5">Alcance</th>
                  <th class="p-2.5">Estado de Protección</th>
                </tr>
              </thead>
              <tbody id="trans-glossary-table-body" class="divide-y divide-[#132c32] text-zinc-200">
                <tr>
                  <td class="p-2.5 font-bold text-amber-300">Valentina Luxe</td>
                  <td class="p-2.5 text-zinc-400 italic font-mono">[PRESERVADO VERBATIM]</td>
                  <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-purple-900/40 text-purple-300 border border-purple-700/40 text-[10px]">STAGE_NAME</span></td>
                  <td class="p-2.5 text-zinc-400">GLOBAL</td>
                  <td class="p-2.5 text-emerald-400 font-bold">✓ Activo Inviolable</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-bold text-amber-300">LiveLuxury</td>
                  <td class="p-2.5 text-zinc-400 italic font-mono">[PRESERVADO VERBATIM]</td>
                  <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-blue-900/40 text-blue-300 border border-blue-700/40 text-[10px]">BRAND</span></td>
                  <td class="p-2.5 text-zinc-400">GLOBAL</td>
                  <td class="p-2.5 text-emerald-400 font-bold">✓ Activo Inviolable</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-bold text-amber-300">Creator OS</td>
                  <td class="p-2.5 text-zinc-400 italic font-mono">[PRESERVADO VERBATIM]</td>
                  <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-blue-900/40 text-blue-300 border border-blue-700/40 text-[10px]">BRAND</span></td>
                  <td class="p-2.5 text-zinc-400">GLOBAL</td>
                  <td class="p-2.5 text-emerald-400 font-bold">✓ Activo Inviolable</td>
                </tr>
                <tr>
                  <td class="p-2.5 font-bold text-amber-300">VIP Lounge</td>
                  <td class="p-2.5 text-zinc-200 font-mono">VIP Lounge</td>
                  <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-cyan-900/40 text-cyan-300 border border-cyan-700/40 text-[10px]">PLATFORM_TERM</span></td>
                  <td class="p-2.5 text-zinc-400">GLOBAL</td>
                  <td class="p-2.5 text-emerald-400 font-bold">✓ Activo Inviolable</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- CONTENEDOR 4: MODERACIÓN MULTILINGÜE -->
      <div id="subtab-trans-moderation" class="hidden space-y-4">
        <div class="p-5 rounded-xl bg-[#091518] border border-[#142e34] space-y-4">
          <div>
            <h3 class="text-sm font-bold text-rose-300 flex items-center gap-2">
              <span>🛡️</span> Moderación Multilingüe Cruzada & Detección de Evasiones
            </h3>
            <p class="text-xs text-zinc-400">
              Inspecciona simultáneamente el texto original y la traducción para interceptar evasiones de pago, prompt injections y violaciones graves.
            </p>
          </div>

          <div class="space-y-3">
            <div>
              <label class="block text-xs font-semibold text-zinc-300 mb-1">Texto a Evaluar contra Filtros de Seguridad:</label>
              <textarea id="trans-mod-input" rows="2" class="w-full bg-[#0d1e22] border border-[#1b3d45] rounded-lg p-2.5 text-xs text-zinc-100 font-mono" placeholder="Ingresa una frase en cualquier idioma...">Vendo contenido por fuera de la plataforma en Telegram privado sin comisión</textarea>
            </div>

            <div class="flex gap-2">
              <button onclick="testMultilingualModerationUI()" class="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition cursor-pointer shadow">
                🛡️ Ejecutar Chequeo de Seguridad
              </button>
              <button onclick="loadModerationCleanSampleUI()" class="px-3 py-2 rounded-lg bg-[#14282e] hover:bg-[#1e3b43] text-zinc-300 text-xs font-semibold transition cursor-pointer">
                Cargar Mensaje Seguro
              </button>
            </div>

            <!-- RESULTADO DEL CHEQUEO -->
            <div id="trans-mod-result-box" class="p-4 rounded-xl bg-[#061013] border border-[#142a30] text-xs space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-zinc-300">Dictamen de Seguridad Multilingüe:</span>
                <span id="trans-mod-status-badge" class="px-2 py-0.5 rounded font-mono font-bold text-[10px] bg-rose-900/50 text-rose-300 border border-rose-700/50">
                  BLOCKED (403)
                </span>
              </div>
              <p id="trans-mod-explanation" class="text-zinc-300 font-mono">
                Se detectó intento de evasión de pago o contacto no autorizado fuera de la plataforma. (OFF_PLATFORM_EVASION)
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- CONTENEDOR 5: AI MULTILINGUAL COPILOT (HITL) -->
      <div id="subtab-trans-copilot" class="hidden space-y-4">
        <div class="p-5 rounded-xl bg-[#091518] border border-[#142e34] space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-cyan-300 flex items-center gap-2">
              <span>🧠</span> AI Multilingual Copilot & Asesoría Cultural (HITL)
            </h3>
            <span class="text-[10px] px-2.5 py-0.5 rounded bg-amber-900/40 text-amber-300 border border-amber-700/40 font-bold">
              HUMAN-IN-THE-LOOP MANDATORIO
            </span>
          </div>

          <p class="text-xs text-zinc-300">
            La IA asiste a la creadora detectando la procedencia cultural de los espectadores activos y recomendando frases de cortesía en múltiples idiomas, sin emitir ningún mensaje de forma autónoma.
          </p>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
            <!-- SUGERENCIAS RÁPIDAS -->
            <div class="p-4 rounded-xl bg-[#061114] border border-[#11292f] space-y-3">
              <h4 class="text-xs font-bold text-amber-300">Sugerencias Bilingües Listas para Usar:</h4>
              
              <div class="p-3 rounded-lg bg-[#09181c] border border-[#17373f] space-y-2">
                <div class="flex justify-between text-[11px]">
                  <span class="font-bold text-zinc-200">Agradecimiento por Propina / Tip:</span>
                  <span class="text-cyan-400 font-mono">EN / PT / DE</span>
                </div>
                <p class="text-xs text-zinc-300 italic">"Thank you so much for the tokens and the lovely support!"</p>
                <div class="flex justify-end">
                  <button onclick="applyCopilotSuggestionUI('Thank you so much for the tokens and the lovely support!')" class="px-2.5 py-1 rounded bg-cyan-700 hover:bg-cyan-600 text-white text-[10px] font-bold cursor-pointer">
                    Usar en Chat
                  </button>
                </div>
              </div>

              <div class="p-3 rounded-lg bg-[#09181c] border border-[#17373f] space-y-2">
                <div class="flex justify-between text-[11px]">
                  <span class="font-bold text-zinc-200">Bienvenida Internacional:</span>
                  <span class="text-cyan-400 font-mono">EN / FR / JA</span>
                </div>
                <p class="text-xs text-zinc-300 italic">"Hello everyone! Welcome to my special show on LiveLuxury!"</p>
                <div class="flex justify-end">
                  <button onclick="applyCopilotSuggestionUI('Hello everyone! Welcome to my special show on LiveLuxury!')" class="px-2.5 py-1 rounded bg-cyan-700 hover:bg-cyan-600 text-white text-[10px] font-bold cursor-pointer">
                    Usar en Chat
                  </button>
                </div>
              </div>
            </div>

            <!-- AUDITORÍA DE CONFIANZA Y TERMINAL DE LA DEMO -->
            <div class="p-4 rounded-xl bg-[#061114] border border-[#11292f] space-y-3">
              <h4 class="text-xs font-bold text-cyan-300">Consola de Ejecución & Auditoría de Fase 57:</h4>
              <div id="translation-demo-terminal" class="w-full h-44 rounded-lg bg-[#03090b] border border-[#0d2024] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Terminal de Comunicación Multilingüe en Espera. Haz clic en "⚡ Demostración 12 Pasos" para ejecutar el ciclo funcional completo.
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- CONTENEDOR 6: MÉTRICAS Y OBSERVABILIDAD -->
      <div id="subtab-trans-metrics" class="hidden space-y-4">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="p-4 rounded-xl bg-[#091518] border border-[#142e34] space-y-1">
            <span class="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Mensajes Traducidos</span>
            <div id="trans-metric-total-msgs" class="text-2xl font-black text-cyan-300 font-mono">1,482</div>
            <span class="text-[10px] text-emerald-400">✓ 100% Entregados</span>
          </div>
          <div class="p-4 rounded-xl bg-[#091518] border border-[#142e34] space-y-1">
            <span class="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Latencia Media (p95)</span>
            <div class="text-2xl font-black text-emerald-300 font-mono">28 ms</div>
            <span class="text-[10px] text-emerald-400">✓ Meta Sub-50ms Cumplida</span>
          </div>
          <div class="p-4 rounded-xl bg-[#091518] border border-[#142e34] space-y-1">
            <span class="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Tasa de Acierto Caché</span>
            <div class="text-2xl font-black text-amber-300 font-mono">48.6%</div>
            <span class="text-[10px] text-amber-400">Caché SHA-256 Activa</span>
          </div>
          <div class="p-4 rounded-xl bg-[#091518] border border-[#142e34] space-y-1">
            <span class="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Bloqueos de Moderación</span>
            <div class="text-2xl font-black text-rose-300 font-mono">14</div>
            <span class="text-[10px] text-rose-400">Evasiones Interceptadas</span>
          </div>
        </div>
      </div>

    </section>
'''

TRANSLATION_SCRIPTS_JS = '''
    // =============================================================
    // FASE 57: AI REAL-TIME TRANSLATION & MULTILINGUAL HUB 38.0
    // =============================================================

    function switchGlobalTranslationSubTab(tabName) {
      const tabs = ['chat', 'captions', 'glossary', 'moderation', 'copilot', 'metrics'];
      tabs.forEach(t => {
        const btn = document.getElementById('tab-trans-' + t);
        const sub = document.getElementById('subtab-trans-' + t);
        if (btn && sub) {
          if (t === tabName) {
            btn.className = 'px-4 py-2 rounded-t-lg font-bold text-cyan-300 border-b-2 border-cyan-400 bg-cyan-950/30 flex items-center gap-2 cursor-pointer transition';
            sub.classList.remove('hidden');
          } else {
            btn.className = 'px-4 py-2 rounded-t-lg font-medium text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent flex items-center gap-2 cursor-pointer transition';
            sub.classList.add('hidden');
          }
        }
      });
    }

    async function executeLiveChatTranslateUI() {
      const sender = document.getElementById('trans-chat-sender').value;
      const targetLang = document.getElementById('trans-chat-target-lang').value;
      const text = document.getElementById('trans-chat-input').value;

      try {
        const res = await fetch('/api/v1/translation/translate/message', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            roomId: 'room_lux_01',
            senderId: sender,
            senderStageName: sender === 'creator_val_01' ? 'Valentina Luxe' : 'LondonViewer',
            text: text,
            targetLanguage: targetLang
          })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          const data = json.data;
          document.getElementById('trans-chat-translated-text').innerHTML = data.translatedText
            .replace(/Valentina Luxe/g, '<strong class="text-amber-300">Valentina Luxe</strong>')
            .replace(/LiveLuxury/g, '<strong class="text-amber-300">LiveLuxury</strong>');
          document.getElementById('trans-chat-original-text').innerText = '"' + data.originalText + '"';
          document.getElementById('trans-chat-langs-label').innerText = data.sourceLanguage + ' ➔ ' + data.targetLanguage;
          document.getElementById('trans-chat-badge-provider').innerText = data.provider + ' (' + data.latencyMs + 'ms)';
          document.getElementById('trans-chat-latency-val').innerText = data.latencyMs + ' ms';
          document.getElementById('trans-chat-cost-val').innerText = '$' + data.costUsd + ' USD';
          document.getElementById('trans-chat-glossary-tags').innerText = data.glossaryApplied.join(', ') || 'Ninguno';
          showSystemChatNotice('🌐 Mensaje traducido con éxito (' + data.latencyMs + 'ms). Glosario protegido.');
        } else {
          showSystemChatNotice('⚠️ Error en traducción: ' + json.message);
        }
      } catch (err) {
        console.error('Error al traducir chat:', err);
      }
    }

    function toggleOriginalMessageUI() {
      const orig = document.getElementById('trans-chat-original-text');
      if (orig) {
        orig.classList.toggle('hidden');
      }
    }

    function executeQuickModelReplyUI() {
      document.getElementById('trans-chat-input').value = 'Hi Valentina Luxe! Watching from London, your live stream on LiveLuxury is incredible!';
      document.getElementById('trans-chat-sender').value = 'viewer_london_01';
      document.getElementById('trans-chat-target-lang').value = 'es';
      executeLiveChatTranslateUI();
    }

    async function generateLiveCaptionUI() {
      const consent = document.getElementById('trans-caption-consent-toggle').checked;
      const text = document.getElementById('trans-caption-input').value;
      const targetLang = document.getElementById('trans-caption-lang-select').value;

      try {
        const res = await fetch('/api/v1/translation/captions/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            streamId: 'stream_lux_01',
            creatorId: 'creator_val_01',
            creatorConsent: consent,
            text: text,
            targetLanguages: [targetLang]
          })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          const caption = json.data;
          document.getElementById('trans-caption-rendered-text').innerText = '"' + caption.translatedCaptions[targetLang] + '"';
          showSystemChatNotice('🎙️ Subtítulo en vivo generado y sincronizado con accesibilidad WCAG.');
        } else {
          showSystemChatNotice('🚫 Subtítulo bloqueado: ' + json.message);
        }
      } catch (err) {
        console.error('Error al generar subtítulo:', err);
      }
    }

    function addGlossaryTermUI() {
      const term = document.getElementById('trans-glossary-term').value.trim();
      const target = document.getElementById('trans-glossary-target').value.trim();
      const cat = document.getElementById('trans-glossary-cat').value;

      if (!term) return;

      const tbody = document.getElementById('trans-glossary-table-body');
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="p-2.5 font-bold text-amber-300">${term}</td>
        <td class="p-2.5 text-zinc-400 italic font-mono">${target || '[PRESERVADO VERBATIM]'}</td>
        <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-purple-900/40 text-purple-300 border border-purple-700/40 text-[10px]">${cat}</span></td>
        <td class="p-2.5 text-zinc-400">CREATOR</td>
        <td class="p-2.5 text-emerald-400 font-bold">✓ Activo Inviolable</td>
      `;
      tbody.appendChild(tr);
      document.getElementById('trans-glossary-term').value = '';
      document.getElementById('trans-glossary-target').value = '';
      showSystemChatNotice(`📖 Término "${term}" añadido al glosario protegido.`);
    }

    async function testMultilingualModerationUI() {
      const text = document.getElementById('trans-mod-input').value;
      try {
        const res = await fetch('/api/v1/translation/moderation/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          const check = json.data;
          const badge = document.getElementById('trans-mod-status-badge');
          const expl = document.getElementById('trans-mod-explanation');
          if (check.isViolation) {
            badge.className = 'px-2 py-0.5 rounded font-mono font-bold text-[10px] bg-rose-900/50 text-rose-300 border border-rose-700/50';
            badge.innerText = 'BLOCKED (' + check.action + ')';
            expl.innerText = check.explanation + ' [' + check.violationType + ']';
          } else {
            badge.className = 'px-2 py-0.5 rounded font-mono font-bold text-[10px] bg-emerald-900/50 text-emerald-300 border border-emerald-700/50';
            badge.innerText = 'APPROVED (200)';
            expl.innerText = 'Mensaje verificado y aprobado por el filtro de seguridad multilingüe.';
          }
        }
      } catch (err) {
        console.error('Error en moderación:', err);
      }
    }

    function loadModerationCleanSampleUI() {
      document.getElementById('trans-mod-input').value = 'Hola hermosa, me encanta tu show y la música de fondo!';
      testMultilingualModerationUI();
    }

    function applyCopilotSuggestionUI(phrase) {
      document.getElementById('trans-chat-input').value = phrase;
      switchGlobalTranslationSubTab('chat');
      showSystemChatNotice('🧠 Frase cargada desde el AI Cultural Copilot. Lista para revisar y enviar.');
    }

    async function runTranslationDemonstrationUI() {
      switchView('global-translation');
      switchGlobalTranslationSubTab('copilot');
      const term = document.getElementById('translation-demo-terminal');
      if (!term) return;

      term.innerHTML = '<span class="text-cyan-400">🚀 Iniciando Demostración Práctica de 12 Pasos de AI Translation & Multilingual Hub 38.0...</span>\\n';

      try {
        const res = await fetch('/api/v1/translation/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          const demo = json.data;
          term.innerHTML += `<span class="text-emerald-400 font-bold">✓ Demostración exitosa: ${demo.steps.length} pasos completados</span>\\n\\n`;
          demo.steps.forEach(s => {
            const color = s.status === 'SUCCESS' ? 'text-zinc-200' : 'text-amber-400';
            term.innerHTML += `<span class="text-cyan-300 font-bold">Paso ${s.step}:</span> <span class="${color}">${s.action}</span> [${s.status}]\\n`;
          });
          term.innerHTML += `\\n<span class="text-amber-300 font-bold">Resumen de Invariantes:</span>\\n`;
          term.innerHTML += `• Chat Bidireccional: ${demo.summary.chatBidirectionalVerified ? 'VERIFICADO ✓' : 'ERROR'}\\n`;
          term.innerHTML += `• Glosario Inviolable: ${demo.summary.glossaryProtectionVerified ? 'PROTEGIDO ✓' : 'ERROR'}\\n`;
          term.innerHTML += `• Subtítulos Accesibles WCAG: ${demo.summary.captionAccessibilityVerified ? 'CUMPLIDO (8.5:1) ✓' : 'ERROR'}\\n`;
          term.innerHTML += `• Moderación Multilingüe: ${demo.summary.multilingualModerationVerified ? 'BLOQUEO EFECTIVO ✓' : 'ERROR'}\\n`;
          term.innerHTML += `• Salvaguarda HITL: ${demo.summary.hitlGuardrailEnforced ? 'SUPERVISIÓN HUMANA OBLIGATORIA ✓' : 'ERROR'}\\n`;
          showSystemChatNotice('🌐 Demostración de Fase 57 ejecutada con éxito (12 pasos verificados).');
        }
      } catch (err) {
        term.innerHTML += `<span class="text-rose-400">Error al ejecutar demostración: ${err.message}</span>\\n`;
      }
    }
'''

def inject_files(file_path):
    print(f"Inyectando Fase 57 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Inyectar opción en platform-tool-select
    old_opt = '<option value="studio-automation">⚙️ AI Creator Studio Automation 37.0 (Fase 56)</option>'
    new_opt = old_opt + '\n              <option value="global-translation">🌐 AI Translation & Multilingual Hub 38.0 (Fase 57)</option>'
    if old_opt in html and 'value="global-translation"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Inyectar sección HTML antes de </main>
    if 'id="view-global-translation"' not in html:
        html = html.replace('</main>', TRANSLATION_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-global-translation inyectada en HTML")

    # 3. Inyectar case en handlePlatformTool
    old_case = "case 'studio-automation': switchView('studio-automation'); break;"
    new_case = old_case + "\n        case 'global-translation': switchView('global-translation'); break;"
    if old_case in html and "case 'global-translation'" not in html:
        html = html.replace(old_case, new_case)
        print("✓ Caso handlePlatformTool añadido")

    # 4. Inyectar atajo Alt+T en keydown listener
    old_shortcut = "if (e.altKey && (e.key === 'u' || e.key === 'U')) {"
    new_shortcut = """if (e.altKey && (e.key === 't' || e.key === 'T')) {
          e.preventDefault();
          switchView('global-translation');
          showSystemChatNotice('🌐 Centro de Mando: AI Real-Time Translation & Multilingual Hub 38.0 abierto (Fase 57).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'global-translation';
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.key === 't' || e.key === 'T'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo de teclado Alt+T registrado")

    # 5. Inyectar scripts JS antes de </script> de cierre
    if 'function switchGlobalTranslationSubTab' not in html:
        # Colocar antes del último </script>
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + TRANSLATION_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
            print("✓ Scripts JS inyectados")

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(html)
    print(f"✓ Guardado {file_path}")

def main():
    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    showcase_path = os.path.join(root_dir, "platform_showcase.html")
    index_path = os.path.join(root_dir, "index.html")

    inject_files(showcase_path)
    
    # Copiar a index.html para paridad binaria 100%
    shutil.copyfile(showcase_path, index_path)
    print("✓ Copiado platform_showcase.html -> index.html (Paridad binaria garantizada)")

if __name__ == "__main__":
    main()
