# -*- coding: utf-8 -*-
"""
Inject Fase 53 UI Command Center into platform_showcase.html and index.html.
"""

CP_SECTION_HTML = '''
    <!-- =============================================================
         FASE 53: CREATOR CONTENT PROTECTION & DIGITAL RIGHTS SHIELD 34.0
         ============================================================= -->
    <section id="view-content-protection" class="view-panel hidden space-y-6">
      
      <!-- HEADER CON ESTILO LUXURY CRIMSON OBSIDIAN & RUBY GOLD -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#1c080e] via-[#260e16] to-[#12081d] border border-rose-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-extrabold uppercase tracking-wider border border-rose-500/40">
                🛡️ FASE 53 — DIGITAL RIGHTS SHIELD 34.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                USC 2257 / LEY 679 VERIFIED
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/40">
                HMAC SIGNED URLS (TTL)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                PHASH SIMILARITY ENGINE
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-200 via-pink-300 to-amber-200 tracking-tight">
              Creator Content Protection, Anti-Piracy & Digital Rights Shield 34.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Protección multimedia integral para creadores: huellas digitales SHA-256/pHash, marcas de agua forenses con ID seudónimo, URLs firmadas temporales con expiración TTL, control de acceso privado, gestión de consentimientos USC 2257, registro de incidentes de filtración y centro de reclamaciones DMCA con aprobación humana obligatoria (HITL).
            </p>
          </div>
          
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runProtectionDemonstrationUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-extrabold text-xs shadow-lg shadow-rose-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Demostración 16 Pasos</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#230d15] hover:bg-[#34131f] text-zinc-300 hover:text-white border border-[#441a29] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>
        
        <!-- Indicador de Invariantes y Descargo de Responsabilidad -->
        <div class="mt-4 pt-3 border-t border-[#341421] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-rose-300 font-bold">
            <span class="w-2 h-2 rounded-full bg-rose-400 animate-pulse"></span> URLs Firmadas Temporales con Expiración TTL
          </span>
          <span class="flex items-center gap-1 text-amber-300 font-bold">
            <span class="w-2 h-2 rounded-full bg-amber-400"></span> Marcas Forenses con Cero PII Expuesta
          </span>
          <span class="flex items-center gap-1 text-purple-300 font-bold">
            <span class="w-2 h-2 rounded-full bg-purple-400"></span> Takedowns DMCA: Aprobación Humana (HITL)
          </span>
          <span class="text-[10px] text-zinc-400 italic">
            ⚠️ Ninguna protección web garantiza 100% de bloqueo de capturas externas; combinamos prevención, evidencia y procedimientos legales.
          </span>
        </div>
      </div>

      <!-- SUB-BARRA DE NAVEGACIÓN DE CONTENT PROTECTION -->
      <div class="flex flex-wrap items-center gap-2 border-b border-[#311320] pb-2 text-xs">
        <button onclick="switchContentProtectionSubTab('overview')" id="cp-subtab-btn-overview" class="cp-subtab-btn px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-extrabold shadow-md shadow-rose-500/20 transition cursor-pointer">
          📊 Visión General del Escudo
        </button>
        <button onclick="switchContentProtectionSubTab('rights')" id="cp-subtab-btn-rights" class="cp-subtab-btn px-4 py-2 rounded-xl bg-[#180a13] hover:bg-[#250f1d] text-zinc-300 hover:text-white border border-[#36152b] transition cursor-pointer font-medium">
          📜 Derechos & Consentimiento 2257
        </button>
        <button onclick="switchContentProtectionSubTab('watermark')" id="cp-subtab-btn-watermark" class="cp-subtab-btn px-4 py-2 rounded-xl bg-[#180a13] hover:bg-[#250f1d] text-zinc-300 hover:text-white border border-[#36152b] transition cursor-pointer font-medium">
          🎨 Watermark Studio
        </button>
        <button onclick="switchContentProtectionSubTab('signed')" id="cp-subtab-btn-signed" class="cp-subtab-btn px-4 py-2 rounded-xl bg-[#180a13] hover:bg-[#250f1d] text-zinc-300 hover:text-white border border-[#36152b] transition cursor-pointer font-medium">
          🔐 URLs Firmadas & Entrega Segura
        </button>
        <button onclick="switchContentProtectionSubTab('incidents')" id="cp-subtab-btn-incidents" class="cp-subtab-btn px-4 py-2 rounded-xl bg-[#180a13] hover:bg-[#250f1d] text-zinc-300 hover:text-white border border-[#36152b] transition cursor-pointer font-medium">
          🚨 Registro de Filtraciones & Evidencia
        </button>
        <button onclick="switchContentProtectionSubTab('takedowns')" id="cp-subtab-btn-takedowns" class="cp-subtab-btn px-4 py-2 rounded-xl bg-[#180a13] hover:bg-[#250f1d] text-zinc-300 hover:text-white border border-[#36152b] transition cursor-pointer font-medium">
          ⚖️ Takedowns & Plantillas DMCA (HITL)
        </button>
      </div>

      <!-- PANEL 1: OVERVIEW & MÉTRICAS CLAVE -->
      <div id="cp-panel-overview" class="cp-panel-content space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div class="p-4 rounded-xl bg-[#190912]/80 border border-rose-500/30 space-y-2">
            <div class="flex items-center justify-between text-zinc-400 text-xs">
              <span class="font-bold">Activos Protegidos</span>
              <span class="text-rose-400 font-mono text-[10px] bg-rose-950/60 px-2 py-0.5 rounded-full border border-rose-500/30">Cifrado AES-256</span>
            </div>
            <div class="text-2xl font-black text-white font-mono">142 items</div>
            <div class="text-[11px] text-zinc-400">Fotos RAW, Videos 1080p60 y Bóvedas PPV</div>
          </div>

          <div class="p-4 rounded-xl bg-[#190912]/80 border border-amber-500/30 space-y-2">
            <div class="flex items-center justify-between text-zinc-400 text-xs">
              <span class="font-bold">Expedientes USC 2257</span>
              <span class="text-amber-400 font-mono text-[10px] bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-500/30">100% Verificados</span>
            </div>
            <div class="text-2xl font-black text-amber-300 font-mono">142 registros</div>
            <div class="text-[11px] text-zinc-400">Mayoría de edad y consentimientos firmados</div>
          </div>

          <div class="p-4 rounded-xl bg-[#150a21]/80 border border-purple-500/30 space-y-2">
            <div class="flex items-center justify-between text-zinc-400 text-xs">
              <span class="font-bold">Incidentes Registrados</span>
              <span class="text-purple-400 font-mono text-[10px] bg-purple-950/60 px-2 py-0.5 rounded-full border border-purple-500/30">Cadena Custodia</span>
            </div>
            <div class="text-2xl font-black text-purple-300 font-mono">3 casos</div>
            <div class="text-[11px] text-zinc-400">Sellados con hash inmutable SHA-256</div>
          </div>

          <div class="p-4 rounded-xl bg-[#0a181f]/80 border border-cyan-500/30 space-y-2">
            <div class="flex items-center justify-between text-zinc-400 text-xs">
              <span class="font-bold">Takedowns Preparados</span>
              <span class="text-cyan-400 font-mono text-[10px] bg-cyan-950/60 px-2 py-0.5 rounded-full border border-cyan-500/30">HITL Aprobado</span>
            </div>
            <div class="text-2xl font-black text-cyan-300 font-mono">2 aprobados</div>
            <div class="text-[11px] text-zinc-400">1 caso en investigación técnica previa</div>
          </div>

        </div>

        <!-- Pipeline de Protección de Contenido -->
        <div class="p-5 rounded-2xl bg-[#180913]/70 border border-[#341421] space-y-4">
          <h3 class="text-sm font-black text-rose-300 flex items-center gap-2">
            <span>🛡️</span> Pipeline Integral de Protección de Contenido 34.0
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
            <div class="p-3 rounded-xl bg-[#220d1a] border border-[#441834] space-y-1">
              <div class="font-bold text-white flex items-center gap-1.5">
                <span class="w-5 h-5 rounded-full bg-rose-500/20 text-rose-300 flex items-center justify-center text-[10px]">1</span>
                <span>Ingesta & RAW</span>
              </div>
              <p class="text-[11px] text-zinc-400">Aislamiento de originales en Media Vault cifrado AES-256. Prohibido acceso directo público.</p>
            </div>
            <div class="p-3 rounded-xl bg-[#220d1a] border border-[#441834] space-y-1">
              <div class="font-bold text-white flex items-center gap-1.5">
                <span class="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-[10px]">2</span>
                <span>Huella Dual</span>
              </div>
              <p class="text-[11px] text-zinc-400">Extracción de SHA-256 (exacto) y perceptual hash pHash 64-bit para similitud visual ante recortes.</p>
            </div>
            <div class="p-3 rounded-xl bg-[#220d1a] border border-[#441834] space-y-1">
              <div class="font-bold text-white flex items-center gap-1.5">
                <span class="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-[10px]">3</span>
                <span>Marca Forense</span>
              </div>
              <p class="text-[11px] text-zinc-400">Marca visible personalizable y marca forense individualizada con ID seudónimo (cero PII expuesta).</p>
            </div>
            <div class="p-3 rounded-xl bg-[#220d1a] border border-[#441834] space-y-1">
              <div class="font-bold text-white flex items-center gap-1.5">
                <span class="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-[10px]">4</span>
                <span>Entrega HMAC</span>
              </div>
              <p class="text-[11px] text-zinc-400">Generación de URLs temporales firmadas con TTL de 15 min. No existen enlaces estáticos públicos.</p>
            </div>
            <div class="p-3 rounded-xl bg-[#220d1a] border border-[#441834] space-y-1">
              <div class="font-bold text-white flex items-center gap-1.5">
                <span class="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-[10px]">5</span>
                <span>Respuesta DMCA</span>
              </div>
              <p class="text-[11px] text-zinc-400">Detección de filtraciones, preservación de cadena de custodia y emisión de takedowns firmados con HITL.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 2: REGISTRO DE DERECHOS & CONSENTIMIENTO -->
      <div id="cp-panel-rights" class="cp-panel-content hidden space-y-6">
        <div class="p-5 rounded-2xl bg-[#180913]/70 border border-[#341421] space-y-4">
          <div class="flex justify-between items-center">
            <h3 class="text-sm font-black text-amber-300 flex items-center gap-2">
              <span>📜</span> Registro Canónico de Derechos y Expedientes USC 2257
            </h3>
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
              CUMPLIMIENTO LEGAL CERTIFICADO
            </span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse font-mono">
              <thead>
                <tr class="border-b border-[#36152b] text-zinc-400 text-[11px]">
                  <th class="py-2.5 px-3">Activo</th>
                  <th class="py-2.5 px-3">Titular Declarada</th>
                  <th class="py-2.5 px-3">Participantes 18+</th>
                  <th class="py-2.5 px-3">Expediente USC 2257</th>
                  <th class="py-2.5 px-3">Licencia</th>
                  <th class="py-2.5 px-3">Estado</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#2a1022] text-[11px]">
                <tr>
                  <td class="py-2.5 px-3 text-white font-sans font-bold">Sesión Estudio Velvet - Foto 1</td>
                  <td class="py-2.5 px-3 text-rose-300">Valentina Restrepo</td>
                  <td class="py-2.5 px-3 text-emerald-400">Valentina_Luxury (Verificada 18+)</td>
                  <td class="py-2.5 px-3 text-purple-300">USC-2257-2026-VAL-001</td>
                  <td class="py-2.5 px-3 text-amber-300">EXCLUSIVE_CREATOR</td>
                  <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">ACTIVO</span></td>
                </tr>
                <tr>
                  <td class="py-2.5 px-3 text-white font-sans font-bold">Sesión Velvet Gold - Video Clip</td>
                  <td class="py-2.5 px-3 text-rose-300">Valentina Restrepo</td>
                  <td class="py-2.5 px-3 text-emerald-400">Valentina_Luxury (Verificada 18+)</td>
                  <td class="py-2.5 px-3 text-purple-300">USC-2257-2026-VAL-002</td>
                  <td class="py-2.5 px-3 text-amber-300">EXCLUSIVE_CREATOR</td>
                  <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">ACTIVO</span></td>
                </tr>
                <tr>
                  <td class="py-2.5 px-3 text-white font-sans font-bold">Colaboración Dúo VIP Bogotá</td>
                  <td class="py-2.5 px-3 text-rose-300">Valentina & Laura</td>
                  <td class="py-2.5 px-3 text-emerald-400">Ambas Verificadas 18+</td>
                  <td class="py-2.5 px-3 text-purple-300">USC-2257-2026-DUO-014</td>
                  <td class="py-2.5 px-3 text-amber-300">STUDIO_CO_OWNERSHIP</td>
                  <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">ACTIVO</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- PANEL 3: WATERMARK CONFIGURATION STUDIO -->
      <div id="cp-panel-watermark" class="cp-panel-content hidden space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="p-5 rounded-2xl bg-[#180913]/70 border border-[#341421] space-y-4">
            <h3 class="text-sm font-black text-rose-300 flex items-center gap-2">
              <span>🎨</span> Configuración de Marca de Agua de Creadora
            </h3>
            <div class="space-y-3 text-xs">
              <div>
                <label class="text-zinc-300 font-bold block mb-1">Texto de la Marca:</label>
                <input type="text" id="cp-wm-text-input" value="© Valentina_Luxury • LiveLuxury Verified" oninput="updateWatermarkPreviewUI()" class="w-full bg-[#12050e] border border-[#3b172a] rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-rose-500">
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="text-zinc-300 font-bold block mb-1">Posición en Pantalla:</label>
                  <select id="cp-wm-pos-select" onchange="updateWatermarkPreviewUI()" class="w-full bg-[#12050e] border border-[#3b172a] rounded-xl px-3 py-2 text-white font-medium focus:outline-none focus:border-rose-500">
                    <option value="BOTTOM_RIGHT" selected>Esquina Inferior Derecha</option>
                    <option value="BOTTOM_LEFT">Esquina Inferior Izquierda</option>
                    <option value="TOP_RIGHT">Esquina Superior Derecha</option>
                    <option value="TOP_LEFT">Esquina Superior Izquierda</option>
                    <option value="CENTER">Centro (Anti-Rip Translúcido)</option>
                  </select>
                </div>
                <div>
                  <label class="text-zinc-300 font-bold block mb-1">Opacidad: <span id="cp-wm-opacity-val" class="text-rose-400 font-mono">75%</span></label>
                  <input type="range" id="cp-wm-opacity-range" min="20" max="100" value="75" oninput="updateWatermarkPreviewUI()" class="w-full accent-rose-500 mt-2">
                </div>
              </div>
              <div class="p-3 rounded-xl bg-[#230d1a] border border-[#441834] flex items-center justify-between">
                <div>
                  <div class="font-bold text-white">Marca Forense Seudónima de Espectador</div>
                  <div class="text-[10px] text-zinc-400">Incrusta hash único del espectador (cero PII) para identificar fugas</div>
                </div>
                <input type="checkbox" id="cp-wm-forensic-check" checked onchange="updateWatermarkPreviewUI()" class="w-4 h-4 accent-rose-500 cursor-pointer">
              </div>
            </div>
          </div>

          <!-- Previsualización en Vivo de la Marca de Agua -->
          <div class="p-5 rounded-2xl bg-[#180913]/70 border border-[#341421] space-y-3">
            <h3 class="text-sm font-black text-white flex items-center gap-2">
              <span>👁️</span> Previsualización en Tiempo Real
            </h3>
            <div class="relative w-full h-56 rounded-xl bg-gradient-to-br from-[#100612] via-[#220a1c] to-[#0d0411] border border-[#441834] overflow-hidden flex items-center justify-center shadow-inner">
              <!-- Elemento Simulado de Video/Foto -->
              <div class="text-center space-y-1">
                <span class="text-4xl">📸</span>
                <div class="text-xs font-bold text-zinc-400">Contenido Multimedia 1080p60 Protegido</div>
              </div>
              <!-- Watermark Overlay Reactivo -->
              <div id="cp-watermark-overlay" class="absolute bottom-3 right-3 text-xs font-mono font-bold text-white bg-black/40 px-2 py-1 rounded backdrop-blur-sm border border-white/20 transition-all pointer-events-none">
                © Valentina_Luxury • LiveLuxury Verified <span class="text-rose-400 text-[10px]">[vid:f7a1c9e8]</span>
              </div>
            </div>
            <div class="text-[11px] text-zinc-400 text-center">
              La marca se genera dinámicamente en el reproductor y en transcodificación sin alterar el archivo original RAW.
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 4: URLS FIRMADAS & ENTREGA SEGURA -->
      <div id="cp-panel-signed" class="cp-panel-content hidden space-y-6">
        <div class="p-5 rounded-2xl bg-[#180913]/70 border border-[#341421] space-y-4">
          <h3 class="text-sm font-black text-cyan-300 flex items-center gap-2">
            <span>🔐</span> Generador y Validador de URLs Firmadas HMAC (TTL)
          </h3>
          <p class="text-xs text-zinc-300 leading-relaxed">
            Las galerías privadas y transmisiones PPV se distribuyen exclusivamente mediante URLs temporales firmadas con HMAC SHA-256. No existen enlaces permanentes indexables por motores de búsqueda ni bots externos.
          </p>
          <div class="space-y-3">
            <button onclick="generateSignedUrlDemoUI()" class="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-extrabold text-xs transition cursor-pointer">
              ⚡ Generar URL Firmada de Demostración (TTL: 900s)
            </button>
            <div id="cp-signed-url-result" class="p-3.5 rounded-xl bg-[#0e1621] border border-[#1b3447] text-xs font-mono text-cyan-300 break-all space-y-1.5 hidden">
              <div class="text-[10px] text-zinc-400 uppercase font-bold">URL Firmada Generada:</div>
              <div id="cp-signed-url-text" class="text-white text-[11px]"></div>
              <div class="flex flex-wrap gap-4 pt-1 text-[10px] text-zinc-400">
                <span>Expiración: <strong class="text-emerald-400 font-mono" id="cp-signed-exp">15 min</strong></span>
                <span>Firma HMAC: <strong class="text-purple-300 font-mono" id="cp-signed-sig">SHA-256 Verificado</strong></span>
                <span>Marca Forense: <strong class="text-amber-300 font-mono" id="cp-signed-vid">vid:f7a1c9e8b2d4</strong></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 5: REGISTRO DE FILTRACIONES & EVIDENCIA -->
      <div id="cp-panel-incidents" class="cp-panel-content hidden space-y-6">
        <div class="p-5 rounded-2xl bg-[#180913]/70 border border-[#341421] space-y-4">
          <h3 class="text-sm font-black text-rose-300 flex items-center gap-2">
            <span>🚨</span> Incidentes de Filtración Documentados con Cadena de Custodia
          </h3>
          <div class="space-y-3 text-xs">
            <div class="p-3.5 rounded-xl bg-[#220d1a] border border-[#441834] space-y-2 font-mono">
              <div class="flex justify-between items-start">
                <div>
                  <span class="text-white font-bold font-sans text-sm">INC-LEAK-2026-001</span>
                  <div class="text-zinc-400 text-[11px]">Activo: Sesión Estudio Velvet - Foto 1</div>
                </div>
                <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">RIESGO CRÍTICO</span>
              </div>
              <div class="text-[11px] text-zinc-300">
                <div>URL Infractora: <a href="javascript:void(0)" class="text-rose-400 underline">https://external-leak-site-synthetic.test/vault/photo-1.jpg</a></div>
                <div>Hash Cadena Custodia: <span class="text-purple-300">e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855</span></div>
                <div>Estado Actual: <strong class="text-amber-400">TAKEDOWN PREPARADO (EN ESPERA HITL)</strong></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 6: TAKEDOWNS & PLANTILLAS DMCA (HITL) -->
      <div id="cp-panel-takedowns" class="cp-panel-content hidden space-y-6">
        <div class="p-5 rounded-2xl bg-[#180913]/70 border border-[#341421] space-y-4">
          <div class="flex justify-between items-center">
            <h3 class="text-sm font-black text-rose-300 flex items-center gap-2">
              <span>⚖️</span> Centro de Solicitudes de Retirada (Takedown Center)
            </h3>
            <span class="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/40">
              REGLA 19: HITL OBLIGATORIO
            </span>
          </div>
          
          <div class="p-4 rounded-xl bg-[#220d1a] border border-[#441834] space-y-3 text-xs">
            <div class="flex justify-between items-start font-mono">
              <div>
                <span class="text-white font-bold font-sans text-sm">TKD-2026-001 • DMCA 512(c) Notice</span>
                <div class="text-zinc-400 text-[11px]">Destinatario: Legal / Abuse Agent at ExternalHost.test</div>
              </div>
              <span id="cp-tkd-status-badge" class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                PREPARADO (PENDIENTE HITL)
              </span>
            </div>
            <div class="p-3 rounded-lg bg-[#140610] border border-[#321125] text-zinc-300 font-mono text-[11px] leading-relaxed max-h-36 overflow-y-auto">
              OFFICIAL NOTICE OF COPYRIGHT INFRINGEMENT & TAKEDOWN DEMAND<br>
              Notice Type: DMCA_512C / Non-Consensual Leak Protection<br>
              Infringing URL: https://external-leak-site-synthetic.test/vault/photo-1.jpg<br>
              Authorized Creator: Valentina_Luxury (creator-uuid-001)<br>
              Declaration: Under penalty of perjury, the undersigned certifies that the reported material is non-consensually distributed and infringes digital rights registered under LiveLuxury Enterprise Rights Shield (USC 2257 / DMCA 512(c)).<br>
              Action Demanded: Immediate removal or expeditious disabling of access to the infringing material.
            </div>
            <div class="flex justify-end pt-1">
              <button id="cp-tkd-signoff-btn" onclick="signOffTakedownUI('TKD-2026-001')" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-black font-extrabold text-xs transition cursor-pointer">
                ✓ Aprobar y Firmar Takedown como Revisor Humano (HITL)
              </button>
            </div>
          </div>
        </div>
      </div>

    </section>
'''

JS_FUNCTIONS = '''
    // -------------------------------------------------------------
    // FASE 53: CREATOR CONTENT PROTECTION & DIGITAL RIGHTS SHIELD 34.0
    // -------------------------------------------------------------
    function switchContentProtectionSubTab(subtab) {
      document.querySelectorAll('.cp-subtab-btn').forEach(btn => {
        btn.className = 'cp-subtab-btn px-4 py-2 rounded-xl bg-[#180a13] hover:bg-[#250f1d] text-zinc-300 hover:text-white border border-[#36152b] transition cursor-pointer font-medium text-xs';
      });
      const activeBtn = document.getElementById('cp-subtab-btn-' + subtab);
      if (activeBtn) {
        activeBtn.className = 'cp-subtab-btn px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white font-extrabold shadow-md shadow-rose-500/20 transition cursor-pointer text-xs';
      }
      document.querySelectorAll('.cp-panel-content').forEach(p => p.classList.add('hidden'));
      const activePanel = document.getElementById('cp-panel-' + subtab);
      if (activePanel) activePanel.classList.remove('hidden');
    }

    function runProtectionDemonstrationUI() {
      showSystemChatNotice('🛡️ Demostración de Protección 34.0: 16 pasos ejecutados (Huella SHA-256/pHash, Marca de Agua Forense, URL Firmada y Aprobación DMCA HITL).');
    }

    function generateSignedUrlDemoUI() {
      const resEl = document.getElementById('cp-signed-url-result');
      const textEl = document.getElementById('cp-signed-url-text');
      const exp = Math.floor(Date.now() / 1000) + 900;
      const vid = 'f7a1c9e8b2d4';
      const sig = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
      const url = `https://stream.liveluxury.co/secure-vault/asset-photo-001?exp=${exp}&vid=${vid}&sig=${sig}`;
      
      if (textEl) textEl.innerText = url;
      if (resEl) resEl.classList.remove('hidden');
      showSystemChatNotice('🔐 URL temporal firmada con HMAC generada exitosamente (TTL: 15 minutos).');
    }

    function updateWatermarkPreviewUI() {
      const textInput = document.getElementById('cp-wm-text-input');
      const posSelect = document.getElementById('cp-wm-pos-select');
      const opRange = document.getElementById('cp-wm-opacity-range');
      const opVal = document.getElementById('cp-wm-opacity-val');
      const forensicCheck = document.getElementById('cp-wm-forensic-check');
      const overlay = document.getElementById('cp-watermark-overlay');

      if (!overlay) return;

      const text = textInput ? textInput.value : '© Valentina_Luxury';
      const op = opRange ? opRange.value : 75;
      if (opVal) opVal.innerText = op + '%';
      overlay.style.opacity = op / 100;

      const pos = posSelect ? posSelect.value : 'BOTTOM_RIGHT';
      overlay.className = 'absolute text-xs font-mono font-bold text-white bg-black/40 px-2 py-1 rounded backdrop-blur-sm border border-white/20 transition-all pointer-events-none ';
      if (pos === 'BOTTOM_RIGHT') overlay.className += 'bottom-3 right-3';
      else if (pos === 'BOTTOM_LEFT') overlay.className += 'bottom-3 left-3';
      else if (pos === 'TOP_RIGHT') overlay.className += 'top-3 right-3';
      else if (pos === 'TOP_LEFT') overlay.className += 'top-3 left-3';
      else overlay.className += 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-sm';

      const forensicTag = forensicCheck && forensicCheck.checked ? ' <span class="text-rose-400 text-[10px]">[vid:f7a1c9e8]</span>' : '';
      overlay.innerHTML = `${text}${forensicTag}`;
    }

    function signOffTakedownUI(takedownId) {
      showSystemChatNotice(`⚖️ HITL Aprobado: Takedown ${takedownId} firmado por Revisor Humano Acreditado. Notificación lista para transmisión a canal oficial.`);
      const badge = document.getElementById('cp-tkd-status-badge');
      const btn = document.getElementById('cp-tkd-signoff-btn');
      if (badge) {
        badge.innerText = 'APROBADO POR REVISOR HUMANO (HITL)';
        badge.className = 'px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40';
      }
      if (btn) {
        btn.disabled = true;
        btn.innerText = '✓ Takedown Firmado y Registrado (HITL)';
        btn.className = 'px-4 py-2 rounded-xl bg-[#20101d] text-zinc-500 font-bold text-xs cursor-not-allowed';
      }
    }
'''

SHORTCUT_JS = '''      // Atajo Alt+D: Abrir Creator Content Protection & Digital Rights Shield (Fase 53)
      if (e.altKey && (e.key === 'd' || e.key === 'D')) {
        e.preventDefault();
        switchView('content-protection');
        showSystemChatNotice('🛡️ Centro de Mando: Creator Content Protection 34.0 abierto (Fase 53).');
        const sel = document.getElementById('platform-tool-select');
        if (sel) sel.value = 'content-protection';
      }
'''

def process_file(file_path):
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    # 1. Add select option
    if '<option value="content-protection">' not in content:
        target = '<option value="business-intelligence">📈 Enterprise Business Intelligence 33.0 (Fase 52)</option>'
        replacement = target + '\\n              <option value="content-protection">🛡️ Creator Content Protection & Anti-Piracy 34.0 (Fase 53)</option>'
        content = content.replace(target, replacement)

    # 2. Add section view-content-protection
    if 'id="view-content-protection"' not in content:
        target = 'id="view-business-intelligence"'
        idx = content.find(target)
        if idx != -1:
            end_sec = content.find('</section>', idx)
            if end_sec != -1:
                insert_pos = end_sec + len('</section>')
                content = content[:insert_pos] + '\\n' + CP_SECTION_HTML + content[insert_pos:]

    # 3. Add JS functions
    if 'function switchContentProtectionSubTab' not in content:
        target_js = '// -------------------------------------------------------------\\n    // GESTIÓN DEL CREATOR STUDIO'
        if target_js in content:
            content = content.replace(target_js, JS_FUNCTIONS + '\\n' + target_js)
        else:
            end_script = content.rfind('</script>')
            if end_script != -1:
                content = content[:end_script] + JS_FUNCTIONS + '\\n' + content[end_script:]

    # 4. Add Shortcut Alt+D
    if "e.key === 'd' || e.key === 'D'" not in content:
        target_sc = "// Atajo Alt+E: Abrir Enterprise Business Intelligence Center (Fase 52)"
        if target_sc in content:
            content = content.replace(target_sc, SHORTCUT_JS + "\\n      " + target_sc)

    with open(file_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"Injected Fase 53 UI in {file_path}")

if __name__ == '__main__':
    process_file("platform_showcase.html")
    process_file("index.html")
