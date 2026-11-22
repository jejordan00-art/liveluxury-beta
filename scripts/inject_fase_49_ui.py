# -*- coding: utf-8 -*-
"""
Script para inyectar la vista interactiva y lógica de la Fase 49:
Production Operations & Commercial Launch Management 30.0 (#view-production-ops)
en platform_showcase.html e index.html.
"""

def run():
    with open('platform_showcase.html', 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Agregar a platform-tool-select
    target_tool = '<option value="controlled-beta">🧪 Controlled Beta Launch 29.0 (Fase 48)</option>'
    new_tool = target_tool + '\n          <option value="production-ops">🚀 Production Operations 30.0 (Fase 49)</option>'
    if target_tool in html and 'value="production-ops"' not in html:
        html = html.replace(target_tool, new_tool, 1)
        print("1. Added production-ops option to platform-tool-select.")

    # 2. Inyectar vista completa #view-production-ops
    view_prod_ops_html = '''
    <!-- ========================================================================= -->
    <!-- 35. VISTA: FASE 49 — PRODUCTION OPERATIONS & COMMERCIAL LAUNCH 30.0       -->
    <!-- ========================================================================= -->
    <section id="view-production-ops" class="view-panel hidden space-y-6">
      
      <!-- HEADER CON ESTILO MIDNIGHT VIOLET & CUMPLIMIENTO EMPRESARIAL -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#0b1021] via-[#101733] to-[#1e173e] border border-emerald-500/30 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider border border-emerald-500/30">
                🚀 FASE 49 — PRODUCTION OPERATIONS 30.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/30" id="prod-gate-badge">
                Dictamen: GO CONDICIONADO A ALCANCE MVP
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/30">
                1082 Tests Passed (0 Fail)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                🔒 Sandbox USD Exclusivo ($0.00 Real)
              </span>
            </div>
            <h2 class="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span>Production Operations & Commercial Launch Management</span>
              <span class="text-xs px-2 py-0.5 rounded bg-emerald-900/60 text-emerald-200 border border-emerald-500/40 font-mono">v30.0</span>
            </h2>
            <p class="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Centro de mando operativo 24/7 para el lanzamiento comercial de LiveLuxury: topología de 5 nodos dedicados, gestión de versiones canarias con rollback instantáneo, admission control para 1,000 espectadores, biblioteca de runbooks y sign-off del comité GO/NO-GO.
            </p>
          </div>
          <div class="flex items-center gap-2.5 self-end md:self-center shrink-0">
            <button onclick="signOffLaunchGateUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:brightness-110 text-white font-bold text-xs shadow-lg transition flex items-center gap-1.5">
              <span>✍️</span> Firmar Pase a Producción
            </button>
            <button onclick="triggerEmergencyRollbackUI()" class="px-3.5 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 hover:text-white border border-rose-500/40 text-xs font-semibold transition flex items-center gap-1.5">
              <span>🔄</span> Rollback Canario
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#1b1733] hover:bg-[#251f46] text-zinc-300 hover:text-white border border-[#2e2652] text-xs font-semibold transition">
              Volver al Directorio
            </button>
          </div>
        </div>

        <!-- KPI SUMMARY BAR -->
        <div class="mt-6 pt-5 border-t border-[#222144] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div class="p-3 rounded-xl bg-[#131730]/80 border border-[#24294d]">
            <div class="text-[10px] text-zinc-400 uppercase font-semibold">Nodos Productivos</div>
            <div class="text-lg font-black text-emerald-400 mt-0.5">5 / 5 ONLINE</div>
            <div class="text-[10px] text-zinc-500">Hetzner + Cloudflare</div>
          </div>
          <div class="p-3 rounded-xl bg-[#131730]/80 border border-[#24294d]">
            <div class="text-[10px] text-zinc-400 uppercase font-semibold">Capacidad Streaming</div>
            <div class="text-lg font-black text-white mt-0.5">1,000 / 30</div>
            <div class="text-[10px] text-cyan-400">Viewers / Salas máx</div>
          </div>
          <div class="p-3 rounded-xl bg-[#131730]/80 border border-[#24294d]">
            <div class="text-[10px] text-zinc-400 uppercase font-semibold">Versión Desplegada</div>
            <div class="text-lg font-black text-purple-300 mt-0.5" id="prod-kpi-version">v30.0.0-rc1</div>
            <div class="text-[10px] text-zinc-500">Canary 10% Tráfico</div>
          </div>
          <div class="p-3 rounded-xl bg-[#131730]/80 border border-[#24294d]">
            <div class="text-[10px] text-zinc-400 uppercase font-semibold">Costo Mensual</div>
            <div class="text-lg font-black text-cyan-300 mt-0.5">$214.50 USD</div>
            <div class="text-[10px] text-emerald-400">Margen $125.50 libre</div>
          </div>
          <div class="p-3 rounded-xl bg-[#131730]/80 border border-[#24294d]">
            <div class="text-[10px] text-zinc-400 uppercase font-semibold">Incidentes P0/P1</div>
            <div class="text-lg font-black text-emerald-400 mt-0.5">0 Abiertos</div>
            <div class="text-[10px] text-zinc-500">2 resueltos (100%)</div>
          </div>
          <div class="p-3 rounded-xl bg-[#131730]/80 border border-[#24294d]">
            <div class="text-[10px] text-zinc-400 uppercase font-semibold">Autorización Humana</div>
            <div class="text-lg font-black text-amber-300 mt-0.5" id="prod-kpi-signoff">PENDIENTE</div>
            <div class="text-[10px] text-zinc-500">Comité Operativo</div>
          </div>
        </div>
      </div>

      <!-- SUB-TABS NAVIGATION DE FASE 49 -->
      <div class="flex items-center space-x-2 border-b border-[#231b3e] pb-2 overflow-x-auto custom-scrollbar text-xs">
        <button onclick="switchProductionOpsSubTab('overview')" id="prod-subtab-overview" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 text-white font-bold shadow-md shadow-emerald-500/20 transition cursor-pointer">
          📊 Overview & MVP Scope
        </button>
        <button onclick="switchProductionOpsSubTab('infrastructure')" id="prod-subtab-infrastructure" class="px-4 py-2 rounded-xl bg-[#151028] hover:bg-[#20183b] text-zinc-300 hover:text-white border border-[#271d44] transition cursor-pointer font-medium">
          🖥️ Topología & Capacidad
        </button>
        <button onclick="switchProductionOpsSubTab('releases')" id="prod-subtab-releases" class="px-4 py-2 rounded-xl bg-[#151028] hover:bg-[#20183b] text-zinc-300 hover:text-white border border-[#271d44] transition cursor-pointer font-medium">
          🚀 Release Manager & Rollback
        </button>
        <button onclick="switchProductionOpsSubTab('incidents')" id="prod-subtab-incidents" class="px-4 py-2 rounded-xl bg-[#151028] hover:bg-[#20183b] text-zinc-300 hover:text-white border border-[#271d44] transition cursor-pointer font-medium">
          🚨 Guardias On-Call & Incidentes
        </button>
        <button onclick="switchProductionOpsSubTab('finops')" id="prod-subtab-finops" class="px-4 py-2 rounded-xl bg-[#151028] hover:bg-[#20183b] text-zinc-300 hover:text-white border border-[#271d44] transition cursor-pointer font-medium">
          💎 FinOps & Cost Center
        </button>
        <button onclick="switchProductionOpsSubTab('gate')" id="prod-subtab-gate" class="px-4 py-2 rounded-xl bg-[#151028] hover:bg-[#20183b] text-zinc-300 hover:text-white border border-[#271d44] transition cursor-pointer font-medium">
          ⚖️ Launch Gate & Runbooks
        </button>
      </div>

      <!-- 1. SUB-PANEL: OVERVIEW & ALCANCE MVP COMERCIAL -->
      <div id="prod-panel-overview" class="prod-subpanel space-y-5">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
          
          <!-- Lista de 15 Funcionalidades del MVP Comercial -->
          <div class="lg:col-span-2 p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-3">
            <div class="flex justify-between items-center">
              <h4 class="text-sm font-bold text-white flex items-center gap-2">
                <span>🎯</span> Matriz de Funcionalidades del MVP Comercial (15/15 Listas)
              </h4>
              <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                100% OPERATIVO
              </span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">1.</span> Registro con Scrypt</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">2.</span> Age Gate 18+ Estricto</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">3.</span> Verificación KYC & Liveness</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">4.</span> Login & JWT Seguro</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">5.</span> Perfiles de Creadoras</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">6.</span> Buscador & Filtro por Países</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">7.</span> Streaming WebRTC 1080p60</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">8.</span> Reproductor Adaptativo ABR</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">9.</span> Chat en Vivo & Whispers</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">10.</span> Moderación HITL 24/7</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">11.</span> Favoritos & Siguiendo (1/15)</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">12.</span> Mesa de Ayuda & Soporte</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">13.</span> Geobloqueo & Botón Pánico</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">14.</span> Seguridad TLS 1.3 & OWASP WAF</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex items-center justify-between">
                <div><span class="text-emerald-400 font-bold">15.</span> Creator Studio para Modelos</div>
                <span class="text-emerald-400 font-bold">VERIFICADO</span>
              </div>
              <div class="p-2.5 rounded-xl bg-rose-950/40 border border-rose-500/40 flex items-center justify-between">
                <div><span class="text-rose-400 font-bold">16.</span> Pagos con Dinero Real</div>
                <span class="text-rose-400 font-bold">BLOQUEADO</span>
              </div>
            </div>
          </div>

          <!-- Estado de los 20 Entregables Oficiales -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-3">
            <h4 class="text-sm font-bold text-white flex items-center gap-2">
              <span>📚</span> 20 Entregables de Producción (Fase 49)
            </h4>
            <div class="space-y-1.5 text-[11px] font-mono text-zinc-300 max-h-72 overflow-y-auto custom-scrollbar pr-1">
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>FASE_49_PRODUCTION_READINESS.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_ARCHITECTURE.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_INFRASTRUCTURE_INVENTORY.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_DEPLOYMENT_PLAN.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_ENVIRONMENT_CHECKLIST.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_SECURITY_REPORT.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_STREAMING_CAPACITY.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_FINANCIAL_READINESS.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_SUPPORT_PLAN.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_INCIDENT_RESPONSE.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_BACKUP_RESTORE_REPORT.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_MONITORING_PLAN.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_COST_ESTIMATE.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_STAFFING_AND_ONCALL.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_COMPLIANCE_MATRIX.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_RELEASE_CHECKLIST.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_ROLLBACK_PLAN.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_TEST_REPORT.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>PRODUCTION_GO_NO_GO.md</span> <span class="text-emerald-400">LISTO</span></div>
              <div class="p-1.5 rounded bg-[#16122d] flex justify-between"><span>COMMERCIAL_LAUNCH_OPERATIONS_MANUAL.md</span> <span class="text-emerald-400">LISTO</span></div>
            </div>
          </div>

        </div>
      </div>

      <!-- 2. SUB-PANEL: TOPOLOGÍA & ADMISIÓN CONTROLADA -->
      <div id="prod-panel-infrastructure" class="prod-subpanel hidden space-y-5">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          
          <div class="p-4 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-2">
            <div class="flex justify-between items-center">
              <span class="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-bold">API GATEWAY</span>
              <span class="text-emerald-400 text-xs font-bold">ONLINE (18.4% CPU)</span>
            </div>
            <strong class="text-white text-sm">api-core-prod-01</strong>
            <p class="text-[11px] text-zinc-400">159.69.142.10 &bull; Hetzner Helsinki (8 vCPU / 16GB)</p>
            <div class="pt-2 border-t border-[#1e1738] text-[10px] text-zinc-500">Memoria: 3,120 MB / 16,384 MB</div>
          </div>

          <div class="p-4 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-2">
            <div class="flex justify-between items-center">
              <span class="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-bold">DATABASE PRIMARY</span>
              <span class="text-emerald-400 text-xs font-bold">ONLINE (12.1% CPU)</span>
            </div>
            <strong class="text-white text-sm">pg-cluster-primary-01</strong>
            <p class="text-[11px] text-zinc-400">159.69.142.11 &bull; PostgreSQL 16 NVMe (Transacciones ACID)</p>
            <div class="pt-2 border-t border-[#1e1738] text-[10px] text-zinc-500">Memoria: 5,240 MB / 16,384 MB</div>
          </div>

          <div class="p-4 rounded-2xl bg-[#120f26] border border-emerald-500/30 space-y-2">
            <div class="flex justify-between items-center">
              <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">WEBRTC SFU</span>
              <span class="text-emerald-400 text-xs font-bold">ONLINE (24.8% CPU)</span>
            </div>
            <strong class="text-white text-sm">webrtc-sfu-prod-01</strong>
            <p class="text-[11px] text-zinc-400">95.217.180.25 &bull; Hetzner Dedicated (Ryzen 7 / 64GB / 1Gbps)</p>
            <div class="pt-2 border-t border-[#1e1738] text-[10px] text-zinc-500">Tráfico Activo: 320.0 Mbps / 1,000 Mbps</div>
          </div>

          <div class="p-4 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-2">
            <div class="flex justify-between items-center">
              <span class="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">COTURN RELAY</span>
              <span class="text-emerald-400 text-xs font-bold">ONLINE (15.6% CPU)</span>
            </div>
            <strong class="text-white text-sm">coturn-relay-prod-01</strong>
            <p class="text-[11px] text-zinc-400">95.217.180.26 &bull; Secreto HMAC dinámico (NAT Traversal)</p>
            <div class="pt-2 border-t border-[#1e1738] text-[10px] text-zinc-500">Tráfico Activo: 180.5 Mbps / 1,000 Mbps</div>
          </div>

          <div class="p-4 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-2">
            <div class="flex justify-between items-center">
              <span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">EDGE WAF & PROXY</span>
              <span class="text-emerald-400 text-xs font-bold">ONLINE (8.5% CPU)</span>
            </div>
            <strong class="text-white text-sm">cloudflare-edge-waf</strong>
            <p class="text-[11px] text-zinc-400">104.21.72.19 &bull; Global Anycast TLS 1.3 + DDoS Shield</p>
            <div class="pt-2 border-t border-[#1e1738] text-[10px] text-zinc-500">Salud Perimetral: 100% Peticiones filtradas</div>
          </div>

          <!-- Simulador de Admisión Controlada -->
          <div class="p-4 rounded-2xl bg-[#16122d] border border-cyan-500/30 space-y-2.5">
            <h5 class="text-xs font-bold text-cyan-300 uppercase">Simulador de Admisión Controlada</h5>
            <div class="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label class="text-[10px] text-zinc-400">Espectadores:</label>
                <input type="number" id="adm-viewers-input" value="250" class="w-full bg-[#100d21] border border-[#2e234e] rounded-lg px-2 py-1 text-white font-mono font-bold">
              </div>
              <div>
                <label class="text-[10px] text-zinc-400">Salas:</label>
                <input type="number" id="adm-rooms-input" value="8" class="w-full bg-[#100d21] border border-[#2e234e] rounded-lg px-2 py-1 text-white font-mono font-bold">
              </div>
            </div>
            <button onclick="checkCapacityAdmissionUI()" class="w-full py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-purple-600 text-white font-bold text-xs hover:brightness-110 transition">
              Validar Admisión en Nodo
            </button>
            <div id="adm-result-box" class="hidden p-2 rounded-lg text-[11px] font-mono"></div>
          </div>

        </div>
      </div>

      <!-- 3. SUB-PANEL: RELEASE MANAGER & ROLLBACK -->
      <div id="prod-panel-releases" class="prod-subpanel hidden space-y-5">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          
          <!-- Historial de Versiones -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-3">
            <h4 class="text-sm font-bold text-white flex items-center gap-2">
              <span>🚀</span> Historial de Versiones y Canales Canarios
            </h4>
            <div class="space-y-2 text-xs font-mono" id="prod-releases-list">
              <div class="p-3 rounded-xl bg-[#16122d] border border-cyan-500/40 space-y-1">
                <div class="flex justify-between items-center">
                  <span class="text-cyan-300 font-bold text-sm">v30.0.0-rc1 (Commit 8b22c01)</span>
                  <span class="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold text-[10px]">CANARY 10%</span>
                </div>
                <div class="text-[11px] text-zinc-400">Responsable: Commercial Launch Officer (Fase 49)</div>
                <div class="text-[10px] text-zinc-500">Target Rollback: v29.0.0 &bull; Estado: STABLE</div>
              </div>

              <div class="p-3 rounded-xl bg-[#16122d] border border-[#2b204b] space-y-1">
                <div class="flex justify-between items-center">
                  <span class="text-purple-300 font-bold text-sm">v29.0.0 (Commit 455e525)</span>
                  <span class="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold text-[10px]">PILOTO 50%</span>
                </div>
                <div class="text-[11px] text-zinc-400">Responsable: Beta Commander (Fase 48)</div>
                <div class="text-[10px] text-zinc-500">Versión de contingencia certificada</div>
              </div>

              <div class="p-3 rounded-xl bg-[#16122d] border border-[#2b204b] space-y-1 opacity-60">
                <div class="flex justify-between items-center">
                  <span class="text-zinc-400 font-bold text-sm">v28.0.0 (Commit 7a149b0)</span>
                  <span class="px-2 py-0.5 rounded bg-zinc-500/20 text-zinc-400 font-bold text-[10px]">DEPRECATED</span>
                </div>
                <div class="text-[11px] text-zinc-400">Responsable: Enterprise Launch Auditor (Fase 47)</div>
              </div>
            </div>
          </div>

          <!-- Consola de Rollback de Emergencia -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-rose-500/30 space-y-4">
            <h4 class="text-sm font-bold text-white flex items-center gap-2">
              <span>🚨</span> Consola de Rollback Canario Inmediato (< 3 min)
            </h4>
            <p class="text-xs text-zinc-400 leading-relaxed">
              En caso de detección de anomalías graves en la versión `v30.0.0-rc1`, este procedimiento desvía instantáneamente el 100% del tráfico al contenedor de la versión estable anterior (`v29.0.0`).
            </p>
            <div class="space-y-3 text-xs">
              <div>
                <label class="block text-zinc-400 mb-1">Motivo de la Reversión:</label>
                <input type="text" id="rollback-reason-input" value="Anomalía de latencia transitoria en nodo edge" class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white">
              </div>
              <button onclick="triggerEmergencyRollbackUI()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-700 to-red-600 hover:brightness-110 text-white font-bold text-xs shadow-lg transition flex items-center justify-center gap-1.5">
                <span>🔄</span> Ejecutar Rollback Instantáneo a v29.0.0
              </button>
            </div>
            <div id="rollback-result-box" class="hidden p-3 rounded-xl text-xs font-mono"></div>
          </div>

        </div>
      </div>

      <!-- 4. SUB-PANEL: GUARDIAS ON-CALL & INCIDENTES -->
      <div id="prod-panel-incidents" class="prod-subpanel hidden space-y-5">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          
          <!-- Asignación de Guardias On-Call -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-3">
            <h4 class="text-sm font-bold text-white flex items-center gap-2">
              <span>🎧</span> Roster Oficial de Guardias On-Call (24/7)
            </h4>
            <div class="space-y-2 text-xs">
              <div class="p-3 rounded-xl bg-[#16122d] border border-[#2b204b] flex justify-between items-center">
                <div>
                  <strong class="text-white">SRE Lead (Turno A)</strong>
                  <div class="text-[11px] text-zinc-400">Responsable Primario &bull; Ack max: 5 min</div>
                </div>
                <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">DE GUARDIA</span>
              </div>
              <div class="p-3 rounded-xl bg-[#16122d] border border-[#2b204b] flex justify-between items-center">
                <div>
                  <strong class="text-white">Backend Architect (Turno B)</strong>
                  <div class="text-[11px] text-zinc-400">Responsable Secundario &bull; Escalamiento T+15 min</div>
                </div>
                <span class="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold text-[10px]">STANDBY</span>
              </div>
              <div class="p-3 rounded-xl bg-[#16122d] border border-[#2b204b] flex justify-between items-center">
                <div>
                  <strong class="text-white">VP of Engineering / Operations</strong>
                  <div class="text-[11px] text-zinc-400">Incident Commander &bull; Autorización Kill-Switch</div>
                </div>
                <span class="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold text-[10px]">COMITÉ</span>
              </div>
            </div>
          </div>

          <!-- Incidentes Registrados -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-3">
            <h4 class="text-sm font-bold text-white flex items-center gap-2">
              <span>🚨</span> Registro de Incidentes de Producción
            </h4>
            <div class="space-y-2 text-xs font-mono">
              <div class="p-3 rounded-xl bg-[#16122d] border border-emerald-500/30 space-y-1">
                <div class="flex justify-between items-center">
                  <span class="text-cyan-300 font-bold">INC-PROD-001 (STREAMING)</span>
                  <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">RESUELTO</span>
                </div>
                <p class="text-[11px] text-zinc-400">Jitter transitorio en nodo TURN superó 18ms. Post-mortem y ajuste de buffers completado.</p>
              </div>

              <div class="p-3 rounded-xl bg-[#16122d] border border-emerald-500/30 space-y-1">
                <div class="flex justify-between items-center">
                  <span class="text-cyan-300 font-bold">INC-PROD-002 (SECURITY)</span>
                  <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">RESUELTO</span>
                </div>
                <p class="text-[11px] text-zinc-400">Simulación de token expirado en invitaciones. Rechazado con 401 por firma HMAC.</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- 5. SUB-PANEL: FINOPS & COST CENTER -->
      <div id="prod-panel-finops" class="prod-subpanel hidden space-y-5">
        <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-4">
          <div class="flex justify-between items-center">
            <div>
              <h4 class="text-sm font-bold text-white">Desglose de Costos Operativos Mensuales (Moneda Base: $ USD)</h4>
              <p class="text-xs text-zinc-400">Presupuesto real comprobado sin gastos innecesarios ni arquitecturas infladas.</p>
            </div>
            <span class="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-bold text-xs border border-emerald-500/30">
              Total: $214.50 USD / mes
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div class="p-3.5 rounded-xl bg-[#16122d] border border-[#2b204b] space-y-1">
              <div class="text-[10px] text-zinc-400 uppercase font-semibold">Servidores API & DB</div>
              <div class="text-base font-black text-white">$58.00 USD</div>
              <div class="text-[10px] text-zinc-500">2x Hetzner CPX41 &bull; Techo $90</div>
            </div>

            <div class="p-3.5 rounded-xl bg-[#16122d] border border-[#2b204b] space-y-1">
              <div class="text-[10px] text-zinc-400 uppercase font-semibold">WebRTC SFU & TURN</div>
              <div class="text-base font-black text-white">$124.00 USD</div>
              <div class="text-[10px] text-zinc-500">2x Hetzner AX52 (1Gbps) &bull; Techo $180</div>
            </div>

            <div class="p-3.5 rounded-xl bg-[#16122d] border border-[#2b204b] space-y-1">
              <div class="text-[10px] text-zinc-400 uppercase font-semibold">Storage & Backups</div>
              <div class="text-base font-black text-white">$12.50 USD</div>
              <div class="text-[10px] text-zinc-500">MinIO S3 NVMe &bull; Techo $30</div>
            </div>

            <div class="p-3.5 rounded-xl bg-[#16122d] border border-[#2b204b] space-y-1">
              <div class="text-[10px] text-zinc-400 uppercase font-semibold">Edge WAF & Proxy</div>
              <div class="text-base font-black text-white">$20.00 USD</div>
              <div class="text-[10px] text-zinc-500">Cloudflare Pro &bull; Techo $40</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 6. SUB-PANEL: LAUNCH GATE & RUNBOOKS -->
      <div id="prod-panel-gate" class="prod-subpanel hidden space-y-5">
        
        <!-- Runbooks Operativos -->
        <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-4">
          <h4 class="text-sm font-bold text-white flex items-center gap-2">
            <span>📖</span> Biblioteca de Runbooks Operativos de Emergencia
          </h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div class="p-3.5 rounded-xl bg-[#16122d] border border-[#2b204b] space-y-1">
              <div class="flex justify-between items-center">
                <strong class="text-white text-xs">RUNBOOK-DEPLOY-001</strong>
                <span class="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-bold text-[10px]">MEDIO</span>
              </div>
              <div class="text-[11px] text-zinc-300 font-semibold">Despliegue Canario & Conmutación Gradual</div>
              <p class="text-[10px] text-zinc-500">Paso a paso de 5 fases para validar tráfico del 10% al 100% sin caídas.</p>
            </div>

            <div class="p-3.5 rounded-xl bg-[#16122d] border border-[#2b204b] space-y-1">
              <div class="flex justify-between items-center">
                <strong class="text-white text-xs">RUNBOOK-STREAM-002</strong>
                <span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px]">ALTO</span>
              </div>
              <div class="text-[11px] text-zinc-300 font-semibold">Degradación de Calidad WebRTC & Saturación</div>
              <p class="text-[10px] text-zinc-500">Transcodificación de emergencia a 720p30 y rotación de nodos TURN.</p>
            </div>

            <div class="p-3.5 rounded-xl bg-[#16122d] border border-rose-500/40 space-y-1">
              <div class="flex justify-between items-center">
                <strong class="text-rose-300 text-xs">RUNBOOK-SAFETY-003</strong>
                <span class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold text-[10px]">CRÍTICO</span>
              </div>
              <div class="text-[11px] text-zinc-300 font-semibold">Disparo de Botón de Pánico (Alt+X)</div>
              <p class="text-[10px] text-zinc-500">Corte en < 120ms, expulsión de sala y preservación de logs para 2257.</p>
            </div>

            <div class="p-3.5 rounded-xl bg-[#16122d] border border-rose-500/40 space-y-1">
              <div class="flex justify-between items-center">
                <strong class="text-rose-300 text-xs">RUNBOOK-FIN-004</strong>
                <span class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold text-[10px]">CRÍTICO</span>
              </div>
              <div class="text-[11px] text-zinc-300 font-semibold">Discrepancia en Conciliación de Tokens</div>
              <p class="text-[10px] text-zinc-500">Pausa inmediata de liquidaciones y auditoría atómica en PostgreSQL.</p>
            </div>
          </div>
        </div>

        <!-- Formulario Formal de Sign-Off del Launch Gate -->
        <div class="p-6 rounded-2xl bg-gradient-to-r from-[#0d1c26] to-[#17112c] border border-emerald-500/40 space-y-4">
          <div class="flex justify-between items-center">
            <h4 class="text-base font-black text-white flex items-center gap-2">
              <span>📜</span> Autorización Formal de Producción (Comité de Operaciones)
            </h4>
            <span class="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-extrabold text-xs border border-emerald-500/40" id="signoff-status-badge">
              GO CONDICIONADO A ALCANCE MVP
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-zinc-300">
            <div class="space-y-1.5">
              <div>
                <label class="block text-zinc-400 mb-1">Nombre del Oficial de Operaciones:</label>
                <input type="text" id="signoff-officer-input" value="Carlos Restrepo" class="w-full bg-[#100d21] border border-[#2e234e] rounded-xl px-3 py-2 text-white font-bold">
              </div>
            </div>
            <div class="space-y-1.5">
              <div>
                <label class="block text-zinc-400 mb-1">Cargo / Rol en el Comité:</label>
                <input type="text" id="signoff-role-input" value="Director de Operaciones & Compliance" class="w-full bg-[#100d21] border border-[#2e234e] rounded-xl px-3 py-2 text-white font-bold">
              </div>
            </div>
          </div>

          <button onclick="signOffLaunchGateUI()" class="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:brightness-110 text-white font-black text-xs uppercase tracking-wider shadow-lg transition">
            ✍️ Firmar y Ratificar Pase a Producción Comercial Gradual
          </button>
          <div id="signoff-result-box" class="hidden p-3 rounded-xl text-xs font-mono"></div>
        </div>

      </div>

    </section>
'''

    if 'id="view-production-ops"' not in html:
        marker = 'id="view-controlled-beta"'
        idx = html.find(marker)
        if idx != -1:
            end_sec = html.find('</section>', idx) + len('</section>')
            html = html[:end_sec] + '\n\n' + view_prod_ops_html + html[end_sec:]
            print("2. Injected #view-production-ops into view panels.")
        else:
            print("2. Could not find #view-controlled-beta marker.")

    # 3. Inyectar funciones JavaScript de Fase 49
    js_prod_ops = '''
    // =========================================================================
    // LÓGICA DE PRODUCTION OPERATIONS & COMMERCIAL LAUNCH 30.0 (FASE 49)
    // =========================================================================
    function switchProductionOpsSubTab(subtab) {
      document.querySelectorAll('.prod-subpanel').forEach(p => p.classList.add('hidden'));
      const target = document.getElementById('prod-panel-' + subtab);
      if (target) target.classList.remove('hidden');

      const inactiveBtn = 'px-4 py-2 rounded-xl bg-[#151028] hover:bg-[#20183b] text-zinc-300 hover:text-white border border-[#271d44] transition cursor-pointer font-medium';
      const activeBtn = 'px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 text-white font-bold shadow-md shadow-emerald-500/20 transition cursor-pointer';

      ['overview', 'infrastructure', 'releases', 'incidents', 'finops', 'gate'].forEach(s => {
        const btn = document.getElementById('prod-subtab-' + s);
        if (btn) btn.className = (s === subtab) ? activeBtn : inactiveBtn;
      });
    }

    function checkCapacityAdmissionUI() {
      const viewers = parseInt(document.getElementById('adm-viewers-input')?.value || '250', 10);
      const rooms = parseInt(document.getElementById('adm-rooms-input')?.value || '8', 10);
      const resultBox = document.getElementById('adm-result-box');

      const maxViewers = 1000;
      const maxRooms = 30;

      let admitted = true;
      let msg = '';
      if (viewers > maxViewers) {
        admitted = false;
        msg = `Denegado: ${viewers} espectadores excede el límite del nodo de ${maxViewers}.`;
      } else if (rooms > maxRooms) {
        admitted = false;
        msg = `Denegado: ${rooms} salas excede el límite admisible de ${maxRooms}.`;
      } else {
        const headroom = Math.round(((maxViewers - viewers) / maxViewers) * 100);
        msg = `✔ ADMISIÓN AUTORIZADA: Tráfico seguro en nodo Hetzner AX52. Margen libre: ${headroom}%.`;
      }

      if (resultBox) {
        resultBox.classList.remove('hidden');
        resultBox.className = admitted
          ? 'p-2 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono'
          : 'p-2 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 text-[11px] font-mono';
        resultBox.innerText = msg;
      }
      showSystemChatNotice(`🖥️ Admisión de capacidad: ${admitted ? 'APROBADA' : 'RECHAZADA'} (${viewers} espectadores, ${rooms} salas).`);
    }

    function triggerEmergencyRollbackUI() {
      const reason = document.getElementById('rollback-reason-input')?.value || 'Anomalía de latencia transitoria';
      const resultBox = document.getElementById('rollback-result-box');
      const kpiVersion = document.getElementById('prod-kpi-version');

      if (kpiVersion) kpiVersion.innerText = 'v29.0.0 (ROLLED BACK)';
      if (resultBox) {
        resultBox.classList.remove('hidden');
        resultBox.className = 'p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs font-mono space-y-1';
        resultBox.innerHTML = `<strong>✔ ROLLBACK EJECUTADO:</strong> Tráfico conmutado al 100% a la versión estable v29.0.0.<br>Causa: ${reason} &bull; Latencia normalizada &bull; Contenedor v30.0.0-rc1 aislado.`;
      }
      showSystemChatNotice(`🚨 Rollback de emergencia ejecutado a v29.0.0. Causa: ${reason}.`);
    }

    function signOffLaunchGateUI() {
      const officer = document.getElementById('signoff-officer-input')?.value || 'Carlos Restrepo';
      const role = document.getElementById('signoff-role-input')?.value || 'Director de Operaciones';
      const resultBox = document.getElementById('signoff-result-box');
      const badge = document.getElementById('signoff-status-badge');
      const headerBadge = document.getElementById('prod-gate-badge');
      const kpiSignoff = document.getElementById('prod-kpi-signoff');

      if (!officer || !role) {
        alert('Nombre del oficial y rol son obligatorios para el sign-off.');
        return;
      }

      if (badge) badge.innerText = 'GO PARA LANZAMIENTO COMERCIAL GRADUAL';
      if (headerBadge) headerBadge.innerText = 'Dictamen: GO PARA LANZAMIENTO COMERCIAL GRADUAL';
      if (kpiSignoff) {
        kpiSignoff.innerText = 'AUTORIZADO';
        kpiSignoff.className = 'text-lg font-black text-emerald-400 mt-0.5';
      }

      if (resultBox) {
        resultBox.classList.remove('hidden');
        resultBox.className = 'p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-mono space-y-1';
        resultBox.innerHTML = `<strong>✔ AUTORIZACIÓN RATIFICADA:</strong> Lanzamiento comercial gradual aprobado.<br>Firmado por: ${officer} (${role}) &bull; Fecha: ${new Date().toLocaleString()} &bull; Alcance: MVP Comercial (15 Módulos).`;
      }
      showSystemChatNotice(`📜 Autorización formal ratificada por ${officer}. Dictamen: GO PARA LANZAMIENTO COMERCIAL GRADUAL.`);
    }
'''

    if 'function switchProductionOpsSubTab' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + '\n' + js_prod_ops + '\n' + html[last_script_idx:]
            print("3. Injected Fase 49 JavaScript functions.")

    # 4. Atajo de teclado Alt+P
    alt_p_handler = '''
      // Atajo Alt+P: Abrir Production Operations Center (Fase 49)
      if (e.altKey && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        switchView('production-ops');
        showSystemChatNotice('🚀 Centro de Mando: Production Operations 30.0 activado (Alt+P).');
      }
'''
    if "e.altKey && (e.key === 'p'" not in html:
        key_marker = "if (e.altKey && (e.key === 'b'"
        if key_marker in html:
            html = html.replace(key_marker, alt_p_handler + '\n      ' + key_marker, 1)
            print("4. Added Alt+P keyboard shortcut for Production Operations.")

    # Escribir de vuelta a platform_showcase.html y index.html
    with open('platform_showcase.html', 'w', encoding='utf-8') as f:
        f.write(html)
    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(html)
    print("SUCCESS: Both platform_showcase.html and index.html successfully updated with Fase 49 UI!")

if __name__ == '__main__':
    run()
