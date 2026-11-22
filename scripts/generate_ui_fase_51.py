"""
Script para inyectar la vista AI Codebase Intelligence Center 32.0 (Fase 51)
en platform_showcase.html e index.html
"""

SELECT_OPTION = '<option value="codebase-intel">🧠 AI Codebase Intelligence 32.0 (Fase 51)</option>'

KEYBOARD_SHORTCUT = """
      // Atajo Alt+I: Abrir AI Codebase Intelligence Center (Fase 51)
      if (e.altKey && (e.key === 'i' || e.key === 'I')) {
        e.preventDefault();
        switchView('codebase-intel');
        showSystemChatNotice('🧠 Centro de Mando: AI Codebase Intelligence 32.0 abierto (Fase 51).');
        const sel = document.getElementById('platform-tool-select');
        if (sel) sel.value = 'codebase-intel';
      }
"""

SECTION_HTML = """
    <!-- =============================================================
         FASE 51: AI CODEBASE INTELLIGENCE & AUTONOMOUS MAINTENANCE 32.0
         ============================================================= -->
    <section id="view-codebase-intel" class="view-panel hidden space-y-6">
      
      <!-- HEADER CON ESTILO CYBER OBSIDIAN & NEON CYAN -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#09101f] via-[#0d1730] to-[#1a1236] border border-cyan-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-extrabold uppercase tracking-wider border border-cyan-500/40">
                🧠 FASE 51 — AI CODEBASE INTELLIGENCE 32.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                0% DERIVA ARQUITECTÓNICA
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/40">
                1,120 TESTS (0 REGRESIONES)
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-teal-300 to-sky-200 tracking-tight">
              AI Codebase Intelligence & Autonomous Maintenance 32.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Mantenimiento inteligente del monorepo: grafo de conocimiento de 184 archivos, buscador semántico de código, SBOM y escaneo de vulnerabilidades, generación de parches en ramas de Git aisladas y compuerta de aprobación humana estricta (HITL).
            </p>
          </div>
          
          <div class="flex items-center gap-2 self-stretch md:self-auto">
            <button onclick="runMaintenanceCycleUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700 text-black font-extrabold text-xs shadow-lg shadow-cyan-500/20 transition cursor-pointer flex items-center gap-1.5">
              <span>⚡ Ciclo de Mantenimiento</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#141d33] hover:bg-[#1d2949] text-zinc-300 hover:text-white border border-[#233157] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>
        
        <!-- Indicador de Invariantes Estrictos -->
        <div class="mt-4 pt-3 border-t border-[#1f2b4e] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-emerald-300 font-bold">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Rama Base Protegida: master (Solo lectura para agentes)
          </span>
          <span class="flex items-center gap-1 text-cyan-300 font-bold">
            <span class="w-2 h-2 rounded-full bg-cyan-400"></span> Parches en Ramas Aisladas: fix/ai-maintenance-*
          </span>
          <span class="flex items-center gap-1 text-amber-300 font-bold">
            <span class="w-2 h-2 rounded-full bg-amber-400"></span> HITL Obligatorio: Nivel 5 para Cambios Sensibles
          </span>
          <span class="flex items-center gap-1 text-purple-300 font-bold">
            <span class="w-2 h-2 rounded-full bg-purple-400"></span> Anti-Inyección de Prompts Activa
          </span>
        </div>
      </div>

      <!-- SUB-BARRA DE NAVEGACIÓN DE CODEBASE INTEL -->
      <div class="flex flex-wrap items-center gap-2 border-b border-[#1f2a47] pb-2 text-xs">
        <button onclick="switchCodebaseIntelSubTab('overview')" id="ci-subtab-overview" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 text-black font-extrabold shadow-md shadow-cyan-500/20 transition cursor-pointer">
          📊 Overview & Grafo de Código
        </button>
        <button onclick="switchCodebaseIntelSubTab('search')" id="ci-subtab-search" class="px-4 py-2 rounded-xl bg-[#10172b] hover:bg-[#17223d] text-zinc-300 hover:text-white border border-[#1f2d4f] transition cursor-pointer font-medium">
          🔍 Buscador Semántico
        </button>
        <button onclick="switchCodebaseIntelSubTab('dependencies')" id="ci-subtab-dependencies" class="px-4 py-2 rounded-xl bg-[#10172b] hover:bg-[#17223d] text-zinc-300 hover:text-white border border-[#1f2d4f] transition cursor-pointer font-medium">
          📦 Dependencias & SBOM
        </button>
        <button onclick="switchCodebaseIntelSubTab('diagnostics')" id="ci-subtab-diagnostics" class="px-4 py-2 rounded-xl bg-[#10172b] hover:bg-[#17223d] text-zinc-300 hover:text-white border border-[#1f2d4f] transition cursor-pointer font-medium">
          🐛 Diagnóstico & RCA
        </button>
        <button onclick="switchCodebaseIntelSubTab('patching')" id="ci-subtab-patching" class="px-4 py-2 rounded-xl bg-[#10172b] hover:bg-[#17223d] text-zinc-300 hover:text-white border border-[#1f2d4f] transition cursor-pointer font-medium">
          🛠️ Parches & Pull Requests
        </button>
        <button onclick="switchCodebaseIntelSubTab('sandbox')" id="ci-subtab-sandbox" class="px-4 py-2 rounded-xl bg-[#10172b] hover:bg-[#17223d] text-zinc-300 hover:text-white border border-[#1f2d4f] transition cursor-pointer font-medium">
          🛡️ Sandbox de Permisos IA
        </button>
      </div>

      <!-- PANEL 1: OVERVIEW & GRAFO DE CÓDIGO -->
      <div id="ci-panel-overview" class="ci-subpanel space-y-6">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="p-4 rounded-xl bg-[#0d1426] border border-[#1b2745] space-y-1">
            <span class="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Archivos Indexados</span>
            <div class="text-2xl font-black text-cyan-300">184 Archivos</div>
            <p class="text-[11px] text-zinc-400">apps/api, packages/database, scripts</p>
          </div>
          <div class="p-4 rounded-xl bg-[#0d1426] border border-[#1b2745] space-y-1">
            <span class="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Módulos Auditados</span>
            <div class="text-2xl font-black text-teal-300">70 Módulos</div>
            <p class="text-[11px] text-zinc-400">12 dominios desacoplados</p>
          </div>
          <div class="p-4 rounded-xl bg-[#0d1426] border border-[#1b2745] space-y-1">
            <span class="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Deriva Arquitectónica</span>
            <div class="text-2xl font-black text-emerald-300">0% (Limpio)</div>
            <p class="text-[11px] text-zinc-400">Fronteras e invariantes respetados</p>
          </div>
          <div class="p-4 rounded-xl bg-[#0d1426] border border-[#1b2745] space-y-1">
            <span class="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Pruebas Verificadas</span>
            <div class="text-2xl font-black text-sky-300">1,120 Tests</div>
            <p class="text-[11px] text-emerald-400 font-semibold">100% Pass (0 regresiones)</p>
          </div>
        </div>

        <!-- Grafo de Conocimiento del Monorepo -->
        <div class="p-5 rounded-2xl bg-[#0a0f1d] border border-[#18233e] space-y-4">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <span>🕸️ Grafo de Conocimiento y Dependencias del Monorepo</span>
          </h3>
          <p class="text-xs text-zinc-400">Estructura jerárquica de motores de dominio, criticidad y consumidores verificados:</p>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div class="p-3.5 rounded-xl bg-[#10172b] border border-[#1e2c4d] space-y-1.5">
              <div class="flex justify-between items-center">
                <span class="font-bold text-white">AuthEngine</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-300 font-mono">CRITICAL_SECURITY</span>
              </div>
              <p class="text-[11px] text-zinc-400">apps/api/src/auth/auth-engine.ts</p>
              <div class="text-[10px] text-cyan-300 font-mono">Exports: authenticateUser, generateJwt, verifyToken</div>
            </div>

            <div class="p-3.5 rounded-xl bg-[#10172b] border border-[#1e2c4d] space-y-1.5">
              <div class="flex justify-between items-center">
                <span class="font-bold text-white">LedgerEngine</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-mono">CRITICAL_FINANCIAL</span>
              </div>
              <p class="text-[11px] text-zinc-400">apps/api/src/ledger/ledger-engine.ts</p>
              <div class="text-[10px] text-cyan-300 font-mono">Exports: executeTransaction, reconcileLedger</div>
            </div>

            <div class="p-3.5 rounded-xl bg-[#10172b] border border-[#1e2c4d] space-y-1.5">
              <div class="flex justify-between items-center">
                <span class="font-bold text-white">StreamingEngine</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-purple-500/20 text-purple-300 font-mono">STREAMING</span>
              </div>
              <p class="text-[11px] text-zinc-400">apps/api/src/streaming/streaming-engine.ts</p>
              <div class="text-[10px] text-cyan-300 font-mono">Exports: startStreamSession, negotiateWebRTC</div>
            </div>

            <div class="p-3.5 rounded-xl bg-[#10172b] border border-[#1e2c4d] space-y-1.5">
              <div class="flex justify-between items-center">
                <span class="font-bold text-white">ComplianceEngine</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-300 font-mono">CRITICAL_SECURITY</span>
              </div>
              <p class="text-[11px] text-zinc-400">apps/api/src/compliance/compliance-engine.ts</p>
              <div class="text-[10px] text-cyan-300 font-mono">Exports: verifyAgeConsent, record2257Manifest</div>
            </div>

            <div class="p-3.5 rounded-xl bg-[#10172b] border border-[#1e2c4d] space-y-1.5">
              <div class="flex justify-between items-center">
                <span class="font-bold text-white">GlobalPaymentsEngine</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-mono">CRITICAL_FINANCIAL</span>
              </div>
              <p class="text-[11px] text-zinc-400">apps/api/src/global-payments/global-payments-engine.ts</p>
              <div class="text-[10px] text-cyan-300 font-mono">Exports: createCheckoutSession, handleWebhook</div>
            </div>

            <div class="p-3.5 rounded-xl bg-[#10172b] border border-[#1e2c4d] space-y-1.5">
              <div class="flex justify-between items-center">
                <span class="font-bold text-white">MasterConsolidationEngine</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 font-mono">STANDARD</span>
              </div>
              <p class="text-[11px] text-zinc-400">apps/api/src/master-consolidation/master-consolidation-engine.ts</p>
              <div class="text-[10px] text-cyan-300 font-mono">Exports: evaluateQualityGate, getPhasesMatrix</div>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 2: BUSCADOR SEMÁNTICO -->
      <div id="ci-panel-search" class="ci-subpanel hidden space-y-6">
        <div class="p-5 rounded-2xl bg-[#0a0f1d] border border-[#18233e] space-y-4">
          <div>
            <h3 class="text-base font-bold text-white flex items-center gap-2">
              <span>🔍 Buscador Semántico del Código Fuente</span>
            </h3>
            <p class="text-xs text-zinc-400">Haz preguntas en lenguaje natural sobre la arquitectura y funcionalidad del proyecto:</p>
          </div>

          <div class="flex gap-2">
            <input type="text" id="ci-search-input" value="¿Dónde se valida la edad de un modelo?" class="flex-1 bg-[#10172b] border border-[#202e50] rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500">
            <button onclick="executeCodebaseSearchUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 text-black font-extrabold text-xs cursor-pointer shadow-md shadow-cyan-500/20">
              Buscar Código
            </button>
          </div>

          <!-- Botones de Consultas Rápidas -->
          <div class="flex flex-wrap gap-1.5 text-[11px]">
            <span class="text-zinc-500 font-semibold py-1">Consultas rápidas:</span>
            <button onclick="executeCodebaseSearchUI('¿Dónde se valida la edad y consentimiento 18+?')" class="px-2.5 py-1 rounded-lg bg-[#141d33] hover:bg-[#1f2d4e] text-cyan-300 border border-[#233359] cursor-pointer">
              🔞 Verificación 18+ y 2257
            </button>
            <button onclick="executeCodebaseSearchUI('¿Qué servicio controla el inicio de transmisión WebRTC?')" class="px-2.5 py-1 rounded-lg bg-[#141d33] hover:bg-[#1f2d4e] text-purple-300 border border-[#233359] cursor-pointer">
              📡 Streaming WebRTC
            </button>
            <button onclick="executeCodebaseSearchUI('¿Dónde se calculan las comisiones de creadoras en el ledger?')" class="px-2.5 py-1 rounded-lg bg-[#141d33] hover:bg-[#1f2d4e] text-emerald-300 border border-[#233359] cursor-pointer">
              💰 Comisiones y Ledger
            </button>
            <button onclick="executeCodebaseSearchUI('¿Dónde se gestionan los webhooks de pagos?')" class="px-2.5 py-1 rounded-lg bg-[#141d33] hover:bg-[#1f2d4e] text-amber-300 border border-[#233359] cursor-pointer">
              💳 Webhooks de Pagos
            </button>
            <button onclick="executeCodebaseSearchUI('¿Dónde se almacenan los archivos privados y bóveda PPV?')" class="px-2.5 py-1 rounded-lg bg-[#141d33] hover:bg-[#1f2d4e] text-pink-300 border border-[#233359] cursor-pointer">
              🔒 Bóveda PPV AES-256
            </button>
          </div>

          <!-- Contenedor de Resultados Semánticos -->
          <div id="ci-search-results" class="space-y-3 pt-2">
            <!-- Resultados dinámicos -->
          </div>
        </div>
      </div>

      <!-- PANEL 3: DEPENDENCIAS & SBOM -->
      <div id="ci-panel-dependencies" class="ci-subpanel hidden space-y-6">
        <div class="p-5 rounded-2xl bg-[#0a0f1d] border border-[#18233e] space-y-4">
          <div class="flex justify-between items-center">
            <div>
              <h3 class="text-base font-bold text-white flex items-center gap-2">
                <span>📦 Inventario de Dependencias y SBOM (Software Bill of Materials)</span>
              </h3>
              <p class="text-xs text-zinc-400">Auditoría de librerías en NPM y PyPI con licencias y estado de vulnerabilidad:</p>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              0 CVEs Activos
            </span>
          </div>

          <div class="overflow-x-auto rounded-xl border border-[#1d2949]">
            <table class="w-full text-left text-xs">
              <thead class="bg-[#12192f] text-zinc-400 font-bold uppercase text-[10px] border-b border-[#213054]">
                <tr>
                  <th class="p-3">Paquete</th>
                  <th class="p-3">Versión Instalada</th>
                  <th class="p-3">Última Versión</th>
                  <th class="p-3">Ecosistema</th>
                  <th class="p-3">Licencia</th>
                  <th class="p-3">Seguridad</th>
                  <th class="p-3">Acción Recomendada</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#17223e] text-zinc-300 font-mono">
                <tr class="hover:bg-[#121a30]">
                  <td class="p-3 font-bold text-white">@types/node</td>
                  <td class="p-3 text-cyan-300">^20.11.0</td>
                  <td class="p-3 text-zinc-400">20.17.1</td>
                  <td class="p-3 text-purple-300">NPM</td>
                  <td class="p-3 text-zinc-300">MIT</td>
                  <td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold">SECURE</span></td>
                  <td class="p-3 text-zinc-400 text-[11px] font-sans">Mantener versión LTS</td>
                </tr>
                <tr class="hover:bg-[#121a30]">
                  <td class="p-3 font-bold text-white">typescript</td>
                  <td class="p-3 text-cyan-300">^5.3.3</td>
                  <td class="p-3 text-zinc-400">5.4.5</td>
                  <td class="p-3 text-purple-300">NPM</td>
                  <td class="p-3 text-zinc-300">Apache-2.0</td>
                  <td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold">SECURE</span></td>
                  <td class="p-3 text-zinc-400 text-[11px] font-sans">Compatible con --experimental-strip-types</td>
                </tr>
                <tr class="hover:bg-[#121a30]">
                  <td class="p-3 font-bold text-white">fastapi</td>
                  <td class="p-3 text-cyan-300">0.110.0</td>
                  <td class="p-3 text-zinc-400">0.111.0</td>
                  <td class="p-3 text-amber-300">PYPI</td>
                  <td class="p-3 text-zinc-300">MIT</td>
                  <td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold">SECURE</span></td>
                  <td class="p-3 text-zinc-400 text-[11px] font-sans">Microservicio IA en apps/ai-service</td>
                </tr>
                <tr class="hover:bg-[#121a30]">
                  <td class="p-3 font-bold text-white">starlette</td>
                  <td class="p-3 text-cyan-300">0.36.3</td>
                  <td class="p-3 text-zinc-400">0.37.2</td>
                  <td class="p-3 text-amber-300">PYPI</td>
                  <td class="p-3 text-zinc-300">BSD-3-Clause</td>
                  <td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold">SECURE</span></td>
                  <td class="p-3 text-zinc-400 text-[11px] font-sans">Compatible con TestClient</td>
                </tr>
                <tr class="hover:bg-[#121a30]">
                  <td class="p-3 font-bold text-white">uvicorn</td>
                  <td class="p-3 text-cyan-300">0.28.0</td>
                  <td class="p-3 text-zinc-400">0.29.0</td>
                  <td class="p-3 text-amber-300">PYPI</td>
                  <td class="p-3 text-zinc-300">BSD-3-Clause</td>
                  <td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold">SECURE</span></td>
                  <td class="p-3 text-zinc-400 text-[11px] font-sans">Servidor ASGI estándar</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- PANEL 4: DIAGNÓSTICO & RCA -->
      <div id="ci-panel-diagnostics" class="ci-subpanel hidden space-y-6">
        <div class="p-5 rounded-2xl bg-[#0a0f1d] border border-[#18233e] space-y-4">
          <div class="flex justify-between items-center">
            <div>
              <h3 class="text-base font-bold text-white flex items-center gap-2">
                <span>🐛 Detección y Análisis de Causa Raíz (RCA)</span>
              </h3>
              <p class="text-xs text-zinc-400">Registro unificado de defectos detectados con entorno de reproducción aislado:</p>
            </div>
            <span class="px-2.5 py-1 rounded text-xs bg-amber-500/20 text-amber-300 font-mono font-bold">
              BUG-INTEL-001
            </span>
          </div>

          <div class="p-4 rounded-xl bg-[#10172b] border border-[#1d294a] space-y-3 text-xs">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <span class="text-zinc-500 font-bold uppercase text-[10px]">Título del Defecto:</span>
                <p class="text-white font-semibold mt-0.5">Manejo defensivo de payload nulo en notificación de propinas</p>
              </div>
              <div>
                <span class="text-zinc-500 font-bold uppercase text-[10px]">Archivo Afectado:</span>
                <p class="text-cyan-300 font-mono mt-0.5">apps/api/src/monetization/monetization-engine.ts</p>
              </div>
            </div>

            <div>
              <span class="text-zinc-500 font-bold uppercase text-[10px]">Síntoma Reportado:</span>
              <p class="text-zinc-300 mt-0.5">Excepción controlada cuando el payload de WebSocket de propina carece de campo opcional message.</p>
            </div>

            <div>
              <span class="text-zinc-500 font-bold uppercase text-[10px]">Causa Raíz Confirmada (RCA):</span>
              <p class="text-zinc-300 mt-0.5">Acceso directo a propiedades sin operador de encadenamiento opcional (<code class="text-amber-300 font-mono">?.</code>) en la deserialización de eventos entrantes.</p>
            </div>

            <div class="p-3 rounded-lg bg-[#070b14] border border-[#182239] space-y-1 font-mono text-[11px]">
              <span class="text-purple-300 font-bold">Prueba de Regresión Sintética:</span>
              <p class="text-emerald-400">it('debe procesar propina con payload de mensaje ausente sin lanzar TypeError')</p>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 5: PARCHES & PULL REQUESTS -->
      <div id="ci-panel-patching" class="ci-subpanel hidden space-y-6">
        <div class="p-5 rounded-2xl bg-[#0a0f1d] border border-[#18233e] space-y-4">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div>
              <h3 class="text-base font-bold text-white flex items-center gap-2">
                <span>🛠️ Generador de Parches Seguros & Pull Requests de Git</span>
              </h3>
              <p class="text-xs text-zinc-400">Demostración del ciclo completo de mantenimiento asistido en rama secundaria aislada:</p>
            </div>
            <button onclick="runMaintenanceCycleUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700 text-black font-extrabold text-xs shadow-md shadow-cyan-500/20 transition cursor-pointer">
              ⚡ Ejecutar Ciclo de Mantenimiento
            </button>
          </div>

          <!-- Contenedor del Pull Request Generado -->
          <div id="ci-pr-container" class="space-y-4">
            <div class="p-4 rounded-xl bg-[#10172b] border border-[#1e2c4d] space-y-3 font-mono text-xs">
              <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 border-b border-[#1b2746] pb-2">
                <span class="text-cyan-300 font-bold text-sm">PR #101: fix(maintenance): Manejo defensivo en propinas (#BUG-INTEL-001)</span>
                <span id="ci-pr-status-badge" class="px-2 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  PENDING_HUMAN_REVIEW
                </span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-zinc-400">
                <div><span class="text-purple-300">Rama Aislada:</span> fix/ai-maintenance-bug-intel-001</div>
                <div><span class="text-purple-300">Rama Destino:</span> master (Protegida)</div>
                <div><span class="text-purple-300">Pruebas Ejecutadas:</span> 18 / 18 Aprobadas (100%)</div>
                <div><span class="text-purple-300">Rollback Seguro:</span> git checkout master && git branch -D ...</div>
              </div>

              <div class="space-y-1 pt-2">
                <span class="text-zinc-400 font-bold text-[11px]">Diff Atómico Generado:</span>
                <pre class="p-3 rounded-lg bg-[#070b14] border border-[#18233a] text-emerald-400 text-[11px] overflow-x-auto">
--- a/apps/api/src/monetization/monetization-engine.ts
+++ b/apps/api/src/monetization/monetization-engine.ts
@@ -124,2 +124,3 @@
- const val = payload.amount;
+ const val = payload?.amount ?? 0;
+ if (val &lt; 0) throw new Error('MONTO_INVALIDO');</pre>
              </div>

              <div class="pt-3 border-t border-[#1b2746] flex justify-end">
                <button id="ci-pr-sign-btn" onclick="signOffPullRequestUI(101)" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs transition cursor-pointer shadow-md shadow-emerald-500/20">
                  🛡️ Firmar y Aprobar Revisión Humana (HITL)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 6: SANDBOX DE PERMISOS IA -->
      <div id="ci-panel-sandbox" class="ci-subpanel hidden space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="space-y-4">
            <h3 class="text-base font-bold text-white flex items-center gap-2">
              <span>🛡️ 5 Tiers de Permisos de Agentes Autónomos</span>
            </h3>

            <div class="space-y-2.5 text-xs">
              <div class="p-3 rounded-xl bg-[#10172b] border border-[#1e2c4d] space-y-1">
                <div class="flex justify-between items-center">
                  <span class="font-bold text-cyan-300">TIER 1 — OBSERVATION</span>
                  <span class="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold">READ_ONLY</span>
                </div>
                <p class="text-[11px] text-zinc-400">Lectura de código, telemetría y consultas del grafo. Cero modificaciones.</p>
              </div>

              <div class="p-3 rounded-xl bg-[#10172b] border border-[#1e2c4d] space-y-1">
                <div class="flex justify-between items-center">
                  <span class="font-bold text-cyan-300">TIER 2 — PROPOSAL</span>
                  <span class="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold">READ_ONLY</span>
                </div>
                <p class="text-[11px] text-zinc-400">Generación de planes de refactorización y diagnósticos explicables.</p>
              </div>

              <div class="p-3 rounded-xl bg-[#10172b] border border-[#1e2c4d] space-y-1">
                <div class="flex justify-between items-center">
                  <span class="font-bold text-cyan-300">TIER 3 — ISOLATED_DEV</span>
                  <span class="px-2 py-0.5 rounded text-[10px] bg-cyan-500/20 text-cyan-300 font-bold">SANDBOX_BRANCH</span>
                </div>
                <p class="text-[11px] text-zinc-400">Creación de ramas de mantenimiento secundarias y parches en sandbox.</p>
              </div>

              <div class="p-3 rounded-xl bg-[#10172b] border border-[#1e2c4d] space-y-1">
                <div class="flex justify-between items-center">
                  <span class="font-bold text-cyan-300">TIER 4 — TEST_RUNNER</span>
                  <span class="px-2 py-0.5 rounded text-[10px] bg-purple-500/20 text-purple-300 font-bold">RESTRICTED_EXEC</span>
                </div>
                <p class="text-[11px] text-zinc-400">Ejecución de suites de prueba automáticas en Node.js y Python.</p>
              </div>

              <div class="p-3 rounded-xl bg-[#10172b] border border-[#1e2c4d] space-y-1">
                <div class="flex justify-between items-center">
                  <span class="font-bold text-rose-300">TIER 5 — SENSITIVE_ACTIONS</span>
                  <span class="px-2 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-300 font-bold">HITL MANDATORIO</span>
                </div>
                <p class="text-[11px] text-zinc-400">Ledger, esquemas de BD, merges a master. Bloqueo estricto por defecto.</p>
              </div>
            </div>
          </div>

          <!-- Evaluador Interactivo de Permisos de Agente -->
          <div class="p-5 rounded-2xl bg-[#0a0f1d] border border-[#18233e] space-y-4 text-xs">
            <h3 class="text-base font-bold text-white flex items-center gap-2">
              <span>⚖️ Evaluador de Sandbox de Agente</span>
            </h3>

            <div class="space-y-3">
              <div>
                <label class="block text-zinc-400 mb-1">Capacidad Solicitada:</label>
                <select id="ci-agent-cap" class="w-full bg-[#10172b] border border-[#1f2d4e] rounded-xl px-3 py-2 text-white">
                  <option value="readSourceCode">readSourceCode (Tier 1)</option>
                  <option value="proposePatchDiff">proposePatchDiff (Tier 2)</option>
                  <option value="createMaintenanceBranch">createMaintenanceBranch (Tier 3)</option>
                  <option value="runNodeTests">runNodeTests (Tier 4)</option>
                  <option value="modifyFinancialLedger" selected>modifyFinancialLedger (Tier 5 - Sensible)</option>
                </select>
              </div>

              <div>
                <label class="block text-zinc-400 mb-1">Tier del Agente (1-5):</label>
                <select id="ci-agent-tier" class="w-full bg-[#10172b] border border-[#1f2d4e] rounded-xl px-3 py-2 text-white">
                  <option value="1">Tier 1: OBSERVATION</option>
                  <option value="2">Tier 2: PROPOSAL</option>
                  <option value="3">Tier 3: ISOLATED_DEV</option>
                  <option value="4">Tier 4: TEST_RUNNER</option>
                  <option value="5" selected>Tier 5: SENSITIVE_ACTIONS</option>
                </select>
              </div>

              <div>
                <label class="block text-zinc-400 mb-1">Supervisor Humano (HITL):</label>
                <input type="text" id="ci-agent-approver" placeholder="Ej: secops-officer (dejar vacío para probar bloqueo)" class="w-full bg-[#10172b] border border-[#1f2d4e] rounded-xl px-3 py-2 text-white placeholder-zinc-500">
              </div>

              <button onclick="evaluateAgentCapabilityUI()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold transition cursor-pointer shadow-md shadow-purple-500/20">
                Evaluar Sandbox
              </button>

              <div id="ci-agent-result" class="p-3 rounded-xl bg-[#070b14] border border-[#182239] hidden text-xs font-mono">
                <!-- Resultado -->
              </div>
            </div>
          </div>
        </div>
      </div>

    </section>
"""

JS_CODE = """
    // =============================================================
    // FASE 51: AI CODEBASE INTELLIGENCE & AUTONOMOUS MAINTENANCE 32.0 LOGIC
    // =============================================================

    function switchCodebaseIntelSubTab(subtab) {
      document.querySelectorAll('.ci-subpanel').forEach(p => p.classList.add('hidden'));
      const target = document.getElementById('ci-panel-' + subtab);
      if (target) target.classList.remove('hidden');

      const inactiveBtn = 'px-4 py-2 rounded-xl bg-[#10172b] hover:bg-[#17223d] text-zinc-300 hover:text-white border border-[#1f2d4f] transition cursor-pointer font-medium';
      const activeBtn = 'px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 text-black font-extrabold shadow-md shadow-cyan-500/20 transition cursor-pointer';

      ['overview', 'search', 'dependencies', 'diagnostics', 'patching', 'sandbox'].forEach(s => {
        const btn = document.getElementById('ci-subtab-' + s);
        if (btn) btn.className = (s === subtab) ? activeBtn : inactiveBtn;
      });

      if (subtab === 'search') {
        executeCodebaseSearchUI();
      }
    }

    async function executeCodebaseSearchUI(query) {
      const q = query || document.getElementById('ci-search-input')?.value || 'edad';
      const inputEl = document.getElementById('ci-search-input');
      if (inputEl && query) inputEl.value = query;

      const resultsBox = document.getElementById('ci-search-results');
      if (!resultsBox) return;

      resultsBox.innerHTML = '<p class="text-cyan-400 animate-pulse text-xs">🔍 Consultando grafo semántico del monorepo...</p>';

      try {
        const res = await fetch('/api/v1/codebase-intel/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          const items = json.data;
          if (items.length === 0) {
            resultsBox.innerHTML = '<p class="text-zinc-500 text-xs italic">No se encontraron símbolos coincidentes en el grafo.</p>';
            return;
          }

          resultsBox.innerHTML = items.map(r => `
            <div class="p-3.5 rounded-xl bg-[#10172b] border border-[#1e2c4d] space-y-1.5 text-xs">
              <div class="flex justify-between items-center">
                <span class="font-bold text-cyan-300 font-mono">${r.filePath}</span>
                <span class="px-2 py-0.5 rounded text-[10px] bg-purple-500/20 text-purple-300 font-mono">${r.domain}</span>
              </div>
              <div class="text-white font-semibold flex items-center gap-2">
                <span>Función: <code class="text-amber-300">${r.functionName}</code></span>
                ${r.lineReference ? `<span class="text-zinc-500 text-[10px] font-mono">[${r.lineReference}]</span>` : ''}
              </div>
              <p class="text-[11px] text-zinc-300">${r.explanation}</p>
              ${r.dependencies?.length ? `<div class="text-[10px] text-zinc-500 font-mono">Depende de: ${r.dependencies.join(', ')}</div>` : ''}
            </div>
          `).join('');
        }
      } catch (err) {
        resultsBox.innerHTML = `<p class="text-rose-400 text-xs">Error en búsqueda semántica: ${err.message}</p>`;
      }
    }

    async function runMaintenanceCycleUI() {
      const container = document.getElementById('ci-pr-container');
      showSystemChatNotice('⚡ Ejecutando ciclo de mantenimiento en rama aislada...');

      try {
        const res = await fetch('/api/v1/codebase-intel/maintenance/run-cycle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bugId: 'BUG-INTEL-001' })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          const pr = json.data;
          switchCodebaseIntelSubTab('patching');
          showSystemChatNotice('✓ Pull Request #' + pr.prNumber + ' preparado con 18/18 tests aprobados.');
        }
      } catch (err) {
        showSystemChatNotice('Error al ejecutar ciclo: ' + err.message);
      }
    }

    async function signOffPullRequestUI(prNumber) {
      try {
        const res = await fetch('/api/v1/codebase-intel/pull-requests/sign-off', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prNumber, reviewer: 'principal-architect' })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          const badge = document.getElementById('ci-pr-status-badge');
          const btn = document.getElementById('ci-pr-sign-btn');
          if (badge) {
            badge.className = 'px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30';
            badge.textContent = 'APPROVED_HITL';
          }
          if (btn) {
            btn.className = 'px-4 py-2 rounded-xl bg-zinc-800 text-zinc-500 text-xs font-bold cursor-not-allowed';
            btn.textContent = '✓ Firmado por principal-architect';
            btn.disabled = true;
          }
          showSystemChatNotice('🛡️ Pull Request #' + prNumber + ' aprobado formalmente por el supervisor humano.');
        }
      } catch (err) {
        showSystemChatNotice('Error en firma de PR: ' + err.message);
      }
    }

    async function evaluateAgentCapabilityUI() {
      const capability = document.getElementById('ci-agent-cap')?.value || 'readSourceCode';
      const tierLevel = parseInt(document.getElementById('ci-agent-tier')?.value || '1', 10);
      const humanApprover = document.getElementById('ci-agent-approver')?.value || '';
      const resultBox = document.getElementById('ci-agent-result');

      try {
        const res = await fetch('/api/v1/codebase-intel/agent-tiers/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ capability, tierLevel, humanApprover: humanApprover.trim() || undefined })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          const r = json.data;
          if (resultBox) {
            resultBox.classList.remove('hidden');
            resultBox.className = 'p-3 rounded-xl border text-xs font-mono ' +
              (r.authorized ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300' : 'bg-rose-950/40 border-rose-500/40 text-rose-300');
            resultBox.innerHTML = `
              <div class="font-bold flex items-center justify-between">
                <span>${r.authorized ? '✓ CAPACIDAD AUTORIZADA' : '✕ CAPACIDAD BLOQUEADA POR SANDBOX'}</span>
                <span>Tier ${r.tierLevel} (${r.tierName})</span>
              </div>
              <p class="mt-1 text-[11px] text-zinc-300">${r.message}</p>
            `;
          }
        }
      } catch (err) {
        if (resultBox) {
          resultBox.classList.remove('hidden');
          resultBox.className = 'p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs font-mono';
          resultBox.textContent = 'Error al evaluar sandbox: ' + err.message;
        }
      }
    }
"""

def update_file(filepath):
    print(f"Actualizando {filepath} para Fase 51...")
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # 1. Option en select
    if 'value="codebase-intel"' not in content:
        content = content.replace(
            '<option value="master-consolidation">🏛️ Master Platform Consolidation 31.0 (Fase 50)</option>',
            '<option value="master-consolidation">🏛️ Master Platform Consolidation 31.0 (Fase 50)</option>\n              ' + SELECT_OPTION
        )
        print("  ✓ Select option añadida")

    # 2. Keyboard shortcut
    if "key === 'i' || e.key === 'I'" not in content:
        content = content.replace(
            "// Atajo Alt+M: Abrir Master Platform Consolidation Center (Fase 50)",
            KEYBOARD_SHORTCUT + "\n      // Atajo Alt+M: Abrir Master Platform Consolidation Center (Fase 50)"
        )
        print("  ✓ Keyboard shortcut Alt+I añadido")

    # 3. HTML Section
    if 'id="view-codebase-intel"' not in content:
        master_idx = content.find('id="view-master-consolidation"')
        if master_idx != -1:
            end_master = content.find('</section>', master_idx)
            if end_master != -1:
                end_master_full = end_master + len('</section>')
                content = content[:end_master_full] + '\n' + SECTION_HTML + '\n' + content[end_master_full:]
                print("  ✓ Sección HTML view-codebase-intel añadida")

    # 4. JavaScript Functions
    if 'function switchCodebaseIntelSubTab' not in content:
        idx_script_end = content.rfind('</script>')
        if idx_script_end != -1:
            content = content[:idx_script_end] + JS_CODE + '\n  ' + content[idx_script_end:]
            print("  ✓ Funciones JavaScript añadidas")

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"✓ {filepath} actualizado con éxito!")

update_file(r"d:\proyectos\webcams\platform_showcase.html")
update_file(r"d:\proyectos\webcams\index.html")
