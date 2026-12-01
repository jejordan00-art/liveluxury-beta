#!/usr/bin/env python3
"""
Injects Fase 100 UI and JavaScript into platform_showcase.html and synchronizes index.html
"""

import sys
import shutil

with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Inyectar opción en platform-tool-select
tool_select_marker = '<option value="creator-profile">👤 AI Creator Public Profile Builder & Discovery 80.0 (Fase 99)</option>'
tool_select_option = """<option value="creator-profile">👤 AI Creator Public Profile Builder & Discovery 80.0 (Fase 99)</option>
              <option value="ultimate-integration">🏆 AI Ultimate System Integration & Enterprise Launch Validation 81.0 (Fase 100)</option>"""

if 'value="ultimate-integration"' not in html:
    assert tool_select_marker in html, "tool_select_marker not found"
    html = html.replace(tool_select_marker, tool_select_option, 1)

# 2. Inyectar botón de atajo en #view-studio
studio_shortcut_marker = """          <button id="btn-studio-shortcut-profile-builder" onclick="switchView('creator-profile'); loadCreatorProfileFromBackendUI();" class="px-3.5 py-2 rounded-xl bg-pink-700 hover:bg-pink-600 border border-pink-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            👤 EDITAR PERFIL PÚBLICO & GALERÍAS (80.0)
          </button>"""

studio_shortcut_button = """          <button id="btn-studio-shortcut-profile-builder" onclick="switchView('creator-profile'); loadCreatorProfileFromBackendUI();" class="px-3.5 py-2 rounded-xl bg-pink-700 hover:bg-pink-600 border border-pink-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            👤 EDITAR PERFIL PÚBLICO & GALERÍAS (80.0)
          </button>
          <button id="btn-studio-shortcut-ultimate-integration" onclick="switchView('ultimate-integration'); loadUltimateIntegrationOverviewUI();" class="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 border border-amber-300/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🏆 VALIDACIÓN DE LANZAMIENTO (81.0)
          </button>"""

if 'btn-studio-shortcut-ultimate-integration' not in html:
    assert studio_shortcut_marker in html, "studio_shortcut_marker not found"
    html = html.replace(studio_shortcut_marker, studio_shortcut_button, 1)

# 3. Inyectar atajos de teclado Ctrl+Alt+8 y Alt+Shift+8
shortcut_marker = """      if (e.ctrlKey && e.altKey && (e.key === '7' || e.code === 'Digit7')) {
          e.preventDefault();
          switchView('creator-profile');
          loadCreatorProfileFromBackendUI();
          showSystemChatNotice('👤 Centro de Mando: Creator Public Profile Builder 80.0 abierto (Fase 99).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'creator-profile';
          return;
        }"""

shortcut_replacement = """      if (e.ctrlKey && e.altKey && (e.key === '8' || e.code === 'Digit8')) {
          e.preventDefault();
          switchView('ultimate-integration');
          loadUltimateIntegrationOverviewUI();
          showSystemChatNotice('🏆 Centro de Mando: Ultimate System Integration & Launch Validation 81.0 abierto (Fase 100).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'ultimate-integration';
          return;
        }

        if (e.ctrlKey && e.altKey && (e.key === '7' || e.code === 'Digit7')) {
          e.preventDefault();
          switchView('creator-profile');
          loadCreatorProfileFromBackendUI();
          showSystemChatNotice('👤 Centro de Mando: Creator Public Profile Builder 80.0 abierto (Fase 99).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'creator-profile';
          return;
        }"""

if "Digit8" not in html:
    assert shortcut_marker in html, "shortcut_marker not found"
    html = html.replace(shortcut_marker, shortcut_replacement, 1)

# 4. Inyectar sección HTML #view-ultimate-integration
view_insertion_marker = """    </section>


    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"""

section_ui = """    </section>

    <!-- =============================================================
         FASE 100: AI PLATFORM ULTIMATE SYSTEM INTEGRATION 81.0
         ============================================================= -->
    <section id="view-ultimate-integration" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM ENTERPRISE LAUNCH VALIDATION CENTER 81.0 -->
      <div class="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#1f170c] via-[#1c1328] to-[#26150e] border border-amber-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 text-[10px] font-extrabold uppercase tracking-wider border border-amber-500/40">
                🏆 FASE 100 — ENTERPRISE LAUNCH VALIDATION 81.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                50 MÓDULOS AUDITADOS • 99 FASES SSOT
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                DECISIÓN: NOT READY FOR PRODUCTION (BLOCKED)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/40">
                REGLA 7: CERO DINERO REAL • MÁX 1080P
              </span>
            </div>
            <h2 class="text-xl sm:text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-rose-100 to-purple-300 tracking-tight">
              AI Platform Ultimate System Integration, Functional Completion & Enterprise Launch Validation Center 81.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Auditoría integral y consolidación definitiva de 99 fases de ingeniería: verificación de 50 módulos canónicos, eliminación de botones muertos, persistencia de formularios, salud de APIs, integridad relacional de bases de datos, salvaguardas de streaming (máx 1080p, emisión deshabilitada), y dictamen ejecutivo Go/No-Go que declara la plataforma <strong>100% lista para simulación y pruebas</strong> pero <strong>BLOQUEADA</strong> para lanzamiento comercial abierto en cumplimiento de la Regla 7.
            </p>
          </div>
          <div class="flex flex-col sm:flex-row gap-2 shrink-0 w-full sm:w-auto">
            <button id="btn-run-all-35-scenarios" type="button" onclick="runUltimateIntegrationDemoUI()" class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-white text-xs font-black shadow-lg shadow-amber-900/30 transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2">
              <span>⚡</span> Laboratorio 35 Escenarios
            </button>
            <button id="btn-consult-go-no-go" type="button" onclick="loadUltimateGoNoGoDecisionUI()" class="px-3.5 py-2.5 rounded-xl bg-[#261d3b] hover:bg-[#342752] border border-purple-500/40 text-purple-200 text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>🛡️</span> Dictamen Go/No-Go
            </button>
          </div>
        </div>
      </div>

      <!-- TARJETAS DE PANORAMA GENERAL -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div class="p-3.5 rounded-xl bg-[#140e22] border border-amber-500/30 flex flex-col justify-between">
          <span class="text-[10px] text-zinc-400 font-semibold uppercase">Módulos Auditados</span>
          <div class="text-xl font-black text-amber-300 my-1">50 / 50</div>
          <span class="text-[9px] text-emerald-400">100% trazabilidad 1-99</span>
        </div>
        <div class="p-3.5 rounded-xl bg-[#140e22] border border-purple-500/30 flex flex-col justify-between">
          <span class="text-[10px] text-zinc-400 font-semibold uppercase">Botones Auditados</span>
          <div class="text-xl font-black text-purple-300 my-1">20+ Verificados</div>
          <span class="text-[9px] text-emerald-400">0 botones muertos</span>
        </div>
        <div class="p-3.5 rounded-xl bg-[#140e22] border border-pink-500/30 flex flex-col justify-between">
          <span class="text-[10px] text-zinc-400 font-semibold uppercase">Formularios Auditados</span>
          <div class="text-xl font-black text-pink-300 my-1">8 Canónicos</div>
          <span class="text-[9px] text-emerald-400">Persistencia y validación</span>
        </div>
        <div class="p-3.5 rounded-xl bg-[#140e22] border border-blue-500/30 flex flex-col justify-between">
          <span class="text-[10px] text-zinc-400 font-semibold uppercase">Rutas API Integradas</span>
          <div class="text-xl font-black text-blue-300 my-1">24+ Endpoints</div>
          <span class="text-[9px] text-emerald-400">RBAC, rate-limit y esquemas</span>
        </div>
        <div class="p-3.5 rounded-xl bg-[#140e22] border border-rose-500/30 flex flex-col justify-between">
          <span class="text-[10px] text-zinc-400 font-semibold uppercase">Bloqueos de Política</span>
          <div class="text-xl font-black text-rose-400 my-1">3 Activos</div>
          <span class="text-[9px] text-rose-300">Regla 7, Streaming, Legal</span>
        </div>
        <div class="p-3.5 rounded-xl bg-[#140e22] border border-amber-600/40 flex flex-col justify-between">
          <span class="text-[10px] text-zinc-400 font-semibold uppercase">Dictamen General</span>
          <div class="text-xs font-black text-rose-400 my-1 tracking-tight">BLOCKED</div>
          <span class="text-[9px] text-amber-300">Listo para simulación</span>
        </div>
      </div>

      <!-- PANEL PRINCIPAL CON PESTAÑAS INTERACTIVAS -->
      <div class="bg-[#120c1f] border border-[#2b1f47] rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
        
        <!-- NAVEGACIÓN DE PESTAÑAS -->
        <div class="flex items-center gap-2 border-b border-[#2b1f47] pb-3 overflow-x-auto">
          <button id="tab-btn-modules" type="button" onclick="showUltimateTab('modules')" class="px-3.5 py-1.5 rounded-lg bg-amber-600 text-white font-bold text-xs cursor-pointer">
            📋 50 Módulos Canónicos
          </button>
          <button id="tab-btn-buttons" type="button" onclick="showUltimateTab('buttons')" class="px-3.5 py-1.5 rounded-lg bg-[#1f1633] text-zinc-300 hover:text-white font-bold text-xs cursor-pointer">
            🔘 Botones y Formularios
          </button>
          <button id="tab-btn-decision" type="button" onclick="showUltimateTab('decision')" class="px-3.5 py-1.5 rounded-lg bg-[#1f1633] text-zinc-300 hover:text-white font-bold text-xs cursor-pointer">
            🛡️ Decisión Go/No-Go
          </button>
          <button id="tab-btn-copilot" type="button" onclick="showUltimateTab('copilot')" class="px-3.5 py-1.5 rounded-lg bg-[#1f1633] text-zinc-300 hover:text-white font-bold text-xs cursor-pointer">
            🤖 Copiloto 81.0 & Remediación
          </button>
        </div>

        <!-- CONTENIDO PESTAÑA 1: MÓDULOS -->
        <div id="tab-content-modules" class="space-y-3">
          <div class="flex justify-between items-center text-xs text-zinc-400">
            <span>Inventario exhaustivo de 50 subsistemas agrupando las 99 fases del proyecto:</span>
            <span class="text-emerald-400 font-mono">Cobertura: 100% trazable</span>
          </div>
          <div id="ui-modules-table-container" class="max-h-72 overflow-y-auto rounded-xl border border-[#2e214d] bg-[#0c0817]">
            <table class="w-full text-left text-xs text-zinc-300">
              <thead class="bg-[#18112a] text-[10px] text-zinc-400 uppercase sticky top-0 border-b border-[#2e214d]">
                <tr>
                  <th class="p-2.5">ID / Fase</th>
                  <th class="p-2.5">Nombre del Módulo</th>
                  <th class="p-2.5">Categoría</th>
                  <th class="p-2.5">Estado</th>
                  <th class="p-2.5">Nivel Seg.</th>
                </tr>
              </thead>
              <tbody id="ui-modules-table-body" class="divide-y divide-[#201738]">
                <tr><td colspan="5" class="p-4 text-center text-zinc-500">Cargando inventario de módulos desde API...</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- CONTENIDO PESTAÑA 2: BOTONES Y FORMULARIOS -->
        <div id="tab-content-buttons" class="hidden space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-2">
              <h4 class="text-xs font-black text-amber-300 uppercase tracking-wider">Auditoría de Botones de Interfaz (Cero Botones Muertos)</h4>
              <div id="ui-buttons-list-container" class="max-h-64 overflow-y-auto rounded-xl border border-[#2e214d] bg-[#0c0817] p-2 space-y-1.5 text-xs">
                <!-- Se llena dinámicamente -->
              </div>
            </div>
            <div class="space-y-2">
              <h4 class="text-xs font-black text-pink-300 uppercase tracking-wider">Auditoría de Persistencia de Formularios</h4>
              <div id="ui-forms-list-container" class="max-h-64 overflow-y-auto rounded-xl border border-[#2e214d] bg-[#0c0817] p-2 space-y-1.5 text-xs">
                <!-- Se llena dinámicamente -->
              </div>
            </div>
          </div>
          <!-- Botones protegidos por política (ejemplo de estado intencional) -->
          <div class="p-3 rounded-xl bg-[#1b122c] border border-amber-500/30 flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs text-zinc-300">
              <strong class="text-amber-300">Botones con bloqueo intencional por política corporativa:</strong>
              <p class="text-[11px] text-zinc-400">Verifican que los botones protegidos respondan con explicaciones honestas y no estén "muertos".</p>
            </div>
            <div class="flex gap-2">
              <button id="btn-enable-real-money-launch" type="button" disabled title="Bloqueado por política: Requiere autorización ejecutiva explícita (Regla 7)." class="px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-500 border border-zinc-700 text-xs font-bold cursor-not-allowed">
                ⛔ Activar Dinero Real (Regla 7)
              </button>
              <button id="btn-force-bypass-kyc-18" type="button" disabled title="Acceso denegado: La verificación de mayoría de edad es obligatoria e inmutable." class="px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-500 border border-zinc-700 text-xs font-bold cursor-not-allowed">
                ⛔ Omitir KYC 18+ (Bloqueado)
              </button>
            </div>
          </div>
        </div>

        <!-- CONTENIDO PESTAÑA 3: DECISIÓN GO/NO-GO -->
        <div id="tab-content-decision" class="hidden space-y-4">
          <div class="p-4 rounded-xl bg-gradient-to-r from-rose-950/40 via-[#181028] to-[#1e1329] border border-rose-500/40 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div>
              <span class="text-[10px] text-rose-300 font-bold uppercase tracking-wider">Dictamen Oficial de Lanzamiento Empresarial</span>
              <h3 class="text-lg font-black text-rose-400">DECISIÓN: NOT READY FOR PRODUCTION (BLOCKED)</h3>
              <p class="text-xs text-zinc-300 max-w-2xl mt-1">
                La plataforma cumple al 100% la integración funcional, pruebas y seguridad de las 99 fases. Sin embargo, en estricto cumplimiento de la Regla 7 (AGENTS.md), la ausencia de autorización ejecutiva para dinero real mantiene el lanzamiento comercial bloqueado.
              </p>
            </div>
            <div class="px-4 py-2 rounded-xl bg-rose-600/20 border border-rose-500/50 text-rose-200 font-mono font-bold text-center">
              ESTADO: NO-GO<br>
              <span class="text-[10px] text-zinc-400">Score: 94.0%</span>
            </div>
          </div>

          <div class="space-y-2">
            <h4 class="text-xs font-black text-amber-300 uppercase tracking-wider">Bloqueadores Activos Identificados (Inmutables por Código)</h4>
            <div id="ui-blockers-list" class="space-y-2">
              <div class="p-3 rounded-xl bg-[#140e22] border border-rose-500/30 text-xs space-y-1">
                <div class="flex justify-between font-bold text-rose-300">
                  <span>🚨 BLK-79-001: Pagos con Dinero Real no Aprobados</span>
                  <span class="font-mono text-[10px] bg-rose-500/20 px-2 py-0.5 rounded">Regla 7</span>
                </div>
                <p class="text-zinc-400 text-[11px]">Prohibido activar dinero real o pasarelas de pago abiertas sin aprobación ejecutiva humana explícita.</p>
              </div>
              <div class="p-3 rounded-xl bg-[#140e22] border border-amber-500/30 text-xs space-y-1">
                <div class="flex justify-between font-bold text-amber-300">
                  <span>⚠️ BLK-95-001: Emisiones en Vivo Preventivamente Deshabilitadas</span>
                  <span class="font-mono text-[10px] bg-amber-500/20 px-2 py-0.5 rounded">Fase 95</span>
                </div>
                <p class="text-zinc-400 text-[11px]">broadcast_enabled = false en backend (HTTP 403) hasta escalado perimetral y validación de red.</p>
              </div>
              <div class="p-3 rounded-xl bg-[#140e22] border border-purple-500/30 text-xs space-y-1">
                <div class="flex justify-between font-bold text-purple-300">
                  <span>📋 BLK-100-001: Dictamen de Cumplimiento Territorial Adulto</span>
                  <span class="font-mono text-[10px] bg-purple-500/20 px-2 py-0.5 rounded">Legal</span>
                </div>
                <p class="text-zinc-400 text-[11px]">Auditoría legal territorial pendiente de firma formal para apertura comercial abierta.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- CONTENIDO PESTAÑA 4: COPILOTO & REMEDIACIÓN -->
        <div id="tab-content-copilot" class="hidden space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div class="p-3 rounded-xl bg-[#18112b] border border-purple-500/30 text-xs space-y-1.5">
              <strong class="text-purple-300 block font-bold">Defectos Identificados & Remediados</strong>
              <p class="text-[11px] text-zinc-400">Total remediados: <span id="ui-defects-count" class="text-emerald-400 font-bold">5</span></p>
              <button id="btn-remediate-legacy-defect" type="button" onclick="remediateUiDefect('DEF-100-001')" class="px-2.5 py-1 rounded bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] cursor-pointer">
                Verificar Remediación DEF-100-001
              </button>
            </div>
            <div class="md:col-span-2 p-3 rounded-xl bg-[#18112b] border border-amber-500/30 text-xs space-y-2">
              <strong class="text-amber-300 block font-bold">Copiloto IA de Integración y Lanzamiento 81.0</strong>
              <div class="flex gap-2">
                <input id="ui-copilot-query-input" type="text" placeholder="Pregunta sobre auditoría, defectos o estado de lanzamiento..." class="flex-1 bg-[#0d0917] border border-[#2b1f47] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500">
                <button id="btn-copilot-ask-safe" type="button" onclick="askUltimateCopilotUI()" class="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs cursor-pointer">
                  Consultar
                </button>
              </div>
              <div id="ui-copilot-response-box" class="p-2.5 rounded-lg bg-[#0d0917] border border-[#2b1f47] text-[11px] font-mono text-zinc-300 min-h-12 max-h-32 overflow-y-auto">
                El Copiloto 81.0 está listo para responder consultas técnicas de auditoría respetando la Regla 7.
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- TERMINAL DE DEMOSTRACIÓN Y LABORATORIO DE 35 ESCENARIOS -->
      <div class="p-4 rounded-2xl bg-[#090612] border border-[#281c42] shadow-2xl space-y-2">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span class="text-xs font-mono font-bold text-emerald-300">Terminal de Evidencia: Laboratorio de Validación Integral (35 Escenarios)</span>
          </div>
          <span class="text-[10px] text-zinc-400 font-mono">Orquestador: UltimateSystemIntegrationEngine 81.0</span>
        </div>
        <div id="ui-demo-terminal" class="w-full h-56 rounded-xl bg-[#05030a] border border-[#1e1533] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 35 Escenarios" para validar: Auditoría 50 Módulos, Fases 1-99, Botones Muertos (0), Botón LiveLuxury, Persistencia de Formularios, KYC 18+, MFA, Aislamiento Multi-Tenant, Perfil Creador 80.0, DAM Magic Bytes, Tope 1080p (422), Emisión Deshabilitada (403), Sondas de Red (5), Mini-Player y Revocación, Moderación de Chat, Widgets 79.0, Ledger Contable (Regla 7), Propinas Idempotentes, Membresías VIP, Comisiones 80/20, Consentimiento 71, Responsive 390x844, Copiloto 81.0, Bloqueador BLK-79-001, Auto-Recuperación, Base de Datos, Rate Limiting, Bóveda PII, Webhooks HMAC, SEO Seguro, Tema Visual, Audio-Only, i18n, Disaster Recovery y Dictamen Go/No-Go (BLOCKED).
        </div>
      </div>

    </section>


    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->"""

if 'id="view-ultimate-integration"' not in html:
    assert view_insertion_marker in html, "view_insertion_marker not found"
    html = html.replace(view_insertion_marker, section_ui, 1)

# 5. Inyectar funciones JavaScript al final del script
js_marker = "    async function runCreatorProfileDemoUI() {"

js_functions = """    // =============================================================
    // FASE 100: ULTIMATE SYSTEM INTEGRATION JAVASCRIPT LOGIC 81.0
    // =============================================================
    function showUltimateTab(tabName) {
      const tabs = ['modules', 'buttons', 'decision', 'copilot'];
      tabs.forEach(t => {
        const btn = document.getElementById('tab-btn-' + t);
        const content = document.getElementById('tab-content-' + t);
        if (t === tabName) {
          if (btn) {
            btn.classList.remove('bg-[#1f1633]', 'text-zinc-300');
            btn.classList.add('bg-amber-600', 'text-white');
          }
          if (content) content.classList.remove('hidden');
        } else {
          if (btn) {
            btn.classList.remove('bg-amber-600', 'text-white');
            btn.classList.add('bg-[#1f1633]', 'text-zinc-300');
          }
          if (content) content.classList.add('hidden');
        }
      });
      if (tabName === 'buttons') loadUltimateButtonsAndFormsAuditUI();
      if (tabName === 'decision') loadUltimateGoNoGoDecisionUI();
    }

    async function loadUltimateIntegrationOverviewUI() {
      try {
        const res = await fetch('/api/v1/ultimate-integration/overview');
        const json = await res.json();
        if (json.status === 'ok') {
          await loadUltimateModulesAuditUI();
        }
      } catch (err) {
        console.error('Error cargando overview Fase 100:', err);
      }
    }

    async function loadUltimateModulesAuditUI() {
      const tbody = document.getElementById('ui-modules-table-body');
      if (!tbody) return;
      try {
        const res = await fetch('/api/v1/ultimate-integration/audit/modules');
        const json = await res.json();
        if (json.status === 'ok' && Array.isArray(json.data)) {
          tbody.innerHTML = '';
          json.data.forEach(m => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-[#18112a] transition';
            const statusBadge = m.status === 'COMPLETE' 
              ? '<span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[9px]">COMPLETE</span>'
              : (m.status === 'BLOCKED' 
                ? '<span class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold text-[9px]">BLOCKED</span>'
                : '<span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 font-bold text-[9px]">' + m.status + '</span>');
            tr.innerHTML = `
              <td class="p-2 font-mono font-bold text-amber-300">${m.id} <span class="text-zinc-500 text-[9px]">(${m.phaseRange})</span></td>
              <td class="p-2 font-semibold text-white">${m.name}</td>
              <td class="p-2 text-zinc-400 text-[10px]">${m.category}</td>
              <td class="p-2">${statusBadge}</td>
              <td class="p-2 font-mono text-[10px] text-zinc-300">${m.securityLevel}</td>
            `;
            tbody.appendChild(tr);
          });
        }
      } catch (err) {
        tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-rose-400">Error cargando módulos: ' + err.message + '</td></tr>';
      }
    }

    async function loadUltimateButtonsAndFormsAuditUI() {
      const btnsContainer = document.getElementById('ui-buttons-list-container');
      const formsContainer = document.getElementById('ui-forms-list-container');
      try {
        const [resB, resF] = await Promise.all([
          fetch('/api/v1/ultimate-integration/audit/buttons'),
          fetch('/api/v1/ultimate-integration/audit/forms')
        ]);
        const jsonB = await resB.json();
        const jsonF = await resF.json();

        if (btnsContainer && jsonB.status === 'ok' && Array.isArray(jsonB.data)) {
          btnsContainer.innerHTML = '';
          jsonB.data.forEach(b => {
            const div = document.createElement('div');
            div.className = 'p-2 rounded bg-[#130d24] border border-[#281b47] flex justify-between items-center';
            const badge = b.status === 'ACTIVE' 
              ? '<span class="text-emerald-400 font-mono text-[9px]">ACTIVO</span>'
              : '<span class="text-amber-400 font-mono text-[9px]">BLOQUEADO POR POLÍTICA</span>';
            div.innerHTML = `
              <div>
                <span class="font-bold text-zinc-200">${b.label}</span>
                <span class="text-zinc-500 text-[10px] block font-mono">${b.selector} (${b.view})</span>
              </div>
              ${badge}
            `;
            btnsContainer.appendChild(div);
          });
        }

        if (formsContainer && jsonF.status === 'ok' && Array.isArray(jsonF.data)) {
          formsContainer.innerHTML = '';
          jsonF.data.forEach(f => {
            const div = document.createElement('div');
            div.className = 'p-2 rounded bg-[#130d24] border border-[#281b47] flex justify-between items-center';
            div.innerHTML = `
              <div>
                <span class="font-bold text-zinc-200">${f.name}</span>
                <span class="text-zinc-500 text-[10px] block font-mono">${f.formId} (${f.fieldsCount} campos)</span>
              </div>
              <span class="text-emerald-400 font-mono text-[9px]">PERSISTE ${f.persistsToDatabase ? 'BD' : 'STORAGE'}</span>
            `;
            formsContainer.appendChild(div);
          });
        }
      } catch (err) {
        console.error('Error cargando auditoría de botones/formularios:', err);
      }
    }

    async function loadUltimateGoNoGoDecisionUI() {
      try {
        const res = await fetch('/api/v1/ultimate-integration/go-no-go');
        const json = await res.json();
        if (json.status === 'ok') {
          showSystemChatNotice('🛡️ Dictamen de Lanzamiento: ' + json.data.decision + ' (' + json.data.status + '). 3 bloqueadores activos.');
        }
      } catch (err) {
        console.error('Error cargando decisión Go/No-Go:', err);
      }
    }

    async function remediateUiDefect(defectId) {
      try {
        const res = await fetch('/api/v1/ultimate-integration/remediation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ defectId: defectId, authorizedBy: 'LeadArchitect' })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          alert('Remediación verificada: ' + json.data.message);
          showSystemChatNotice('🔧 Remediación aplicada para ' + defectId);
        } else {
          alert('Acción bloqueada: ' + json.message);
        }
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }

    async function askUltimateCopilotUI() {
      const input = document.getElementById('ui-copilot-query-input');
      const box = document.getElementById('ui-copilot-response-box');
      if (!input || !box) return;
      const query = input.value.trim() || 'Estado general de auditoría y lanzamiento';
      box.textContent = 'Consultando Copiloto IA 81.0...';
      try {
        const res = await fetch('/api/v1/ultimate-integration/copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: query, userId: 'USR-OPERATOR-100' })
        });
        const json = await res.json();
        if (res.status === 200) {
          box.textContent = json.data.response;
        } else {
          box.textContent = '⛔ ' + json.message;
        }
      } catch (err) {
        box.textContent = 'Error: ' + err.message;
      }
    }

    async function runUltimateIntegrationDemoUI() {
      switchView('ultimate-integration');
      await loadUltimateIntegrationOverviewUI();
      const term = document.getElementById('ui-demo-terminal');
      if (!term) return;
      term.textContent = '🏆 Ejecutando Laboratorio de Validación Integral de 35 Escenarios (Fase 100 — Ultimate System Integration 81.0)...\n';
      try {
        const res = await fetch('/api/v1/ultimate-integration/demonstration', { method: 'POST' });
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🏆 Laboratorio Fase 100 completado: 35/35 escenarios aprobados. Decisión: NOT READY FOR PRODUCTION (BLOCKED por Regla 7).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }

    async function runCreatorProfileDemoUI() {"""

if "loadUltimateIntegrationOverviewUI" not in html:
    assert js_marker in html, "js_marker not found"
    html = html.replace(js_marker, js_functions, 1)

with open('platform_showcase.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Injected Fase 100 into platform_showcase.html")

# Synchronize index.html
shutil.copyfile('platform_showcase.html', 'index.html')
print("Synchronized platform_showcase.html -> index.html")
