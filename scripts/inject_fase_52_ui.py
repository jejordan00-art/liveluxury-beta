# -*- coding: utf-8 -*-
"""
Inject Fase 52 UI Command Center into platform_showcase.html and index.html.
"""

import sys

BI_SECTION_HTML = '''
    <!-- =============================================================
         FASE 52: ENTERPRISE BUSINESS INTELLIGENCE & PROFITABILITY 33.0
         ============================================================= -->
    <section id="view-business-intelligence" class="view-panel hidden space-y-6">
      
      <!-- HEADER CON ESTILO LUXURY OBSIDIAN & EMERALD GOLD -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#061814] via-[#0b241e] to-[#17122b] border border-emerald-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider border border-emerald-500/40">
                📈 FASE 52 — BUSINESS INTELLIGENCE 33.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                LEDGER SSOT (INMUTABLE)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                EBITDA MARGIN +84.0%
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/40">
                BREAK-EVEN 30,950 TK
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-teal-300 to-amber-200 tracking-tight">
              Enterprise Business Intelligence & Profitability Optimization 33.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Auditoría financiera inmutable desde el Ledger SSOT: diferenciación estricta GTV vs. Ingreso Neto (20%) vs. Pasivo Creadoras (80%), pasivo diferido de tokens, unit economics de streaming ($0.0888/h streaming, $0.0118/h espectador), P&L auditado, simulación de escenarios y asesor IA supervisado (HITL).
            </p>
          </div>
          
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <div class="flex items-center gap-1 bg-[#0d211a] border border-[#1b3d32] rounded-xl px-2.5 py-1">
              <span class="text-[10px] text-zinc-400 font-bold uppercase">Período:</span>
              <select id="bi-period-select" onchange="changeBIPeriodUI(this.value)" class="bg-transparent text-emerald-300 text-xs font-bold focus:outline-none cursor-pointer">
                <option value="current_month" class="bg-[#0b1c16] text-white">Mes Actual (Nov 2026)</option>
                <option value="q4_2026" class="bg-[#0b1c16] text-white">Q4 2026 (Proyectado)</option>
                <option value="ytd_2026" class="bg-[#0b1c16] text-white">YTD Anual 2026</option>
                <option value="trailing_30d" class="bg-[#0b1c16] text-white">Últimos 30 Días</option>
              </select>
            </div>
            <button onclick="runScenarioSimulationUI('moderate_growth')" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-black font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>🎯 Simular Escenarios</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#14231e] hover:bg-[#1d352d] text-zinc-300 hover:text-white border border-[#23453b] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>
        
        <!-- Indicador de Invariantes Financieros -->
        <div class="mt-4 pt-3 border-t border-[#193a30] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-emerald-300 font-bold">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Moneda Base Universal: USD ($0.05/TK)
          </span>
          <span class="flex items-center gap-1 text-cyan-300 font-bold">
            <span class="w-2 h-2 rounded-full bg-cyan-400"></span> Creadoras: Aislamiento Privado ABAC (0 Fugas)
          </span>
          <span class="flex items-center gap-1 text-amber-300 font-bold">
            <span class="w-2 h-2 rounded-full bg-amber-400"></span> Pasivo Diferido Reconocido: $62.50 USD
          </span>
          <span class="flex items-center gap-1 text-purple-300 font-bold">
            <span class="w-2 h-2 rounded-full bg-purple-400"></span> Asesor IA: HITL Obligatorio (Regla 15)
          </span>
        </div>
      </div>

      <!-- SUB-BARRA DE NAVEGACIÓN DE BUSINESS INTELLIGENCE -->
      <div class="flex flex-wrap items-center gap-2 border-b border-[#1b3b31] pb-2 text-xs">
        <button onclick="switchBusinessIntelligenceSubTab('overview')" id="bi-subtab-btn-overview" class="bi-subtab-btn px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-black font-extrabold shadow-md shadow-emerald-500/20 transition cursor-pointer">
          📊 Visión General & Métricas Clave
        </button>
        <button onclick="switchBusinessIntelligenceSubTab('finops')" id="bi-subtab-btn-finops" class="bi-subtab-btn px-4 py-2 rounded-xl bg-[#10172b] hover:bg-[#17223d] text-zinc-300 hover:text-white border border-[#1f2d4f] transition cursor-pointer font-medium">
          ☁️ FinOps & Costos de Infraestructura
        </button>
        <button onclick="switchBusinessIntelligenceSubTab('unit')" id="bi-subtab-btn-unit" class="bi-subtab-btn px-4 py-2 rounded-xl bg-[#10172b] hover:bg-[#17223d] text-zinc-300 hover:text-white border border-[#1f2d4f] transition cursor-pointer font-medium">
          ⚡ Unit Economics de Streaming
        </button>
        <button onclick="switchBusinessIntelligenceSubTab('pnl')" id="bi-subtab-btn-pnl" class="bi-subtab-btn px-4 py-2 rounded-xl bg-[#10172b] hover:bg-[#17223d] text-zinc-300 hover:text-white border border-[#1f2d4f] transition cursor-pointer font-medium">
          📑 Estado de Resultados (P&L) & Break-Even
        </button>
        <button onclick="switchBusinessIntelligenceSubTab('scenarios')" id="bi-subtab-btn-scenarios" class="bi-subtab-btn px-4 py-2 rounded-xl bg-[#10172b] hover:bg-[#17223d] text-zinc-300 hover:text-white border border-[#1f2d4f] transition cursor-pointer font-medium">
          🎯 Planificación de Escenarios
        </button>
        <button onclick="switchBusinessIntelligenceSubTab('creator')" id="bi-subtab-btn-creator" class="bi-subtab-btn px-4 py-2 rounded-xl bg-[#10172b] hover:bg-[#17223d] text-zinc-300 hover:text-white border border-[#1f2d4f] transition cursor-pointer font-medium">
          👑 Panel Privado Creadora & Asesor IA
        </button>
      </div>

      <!-- PANEL 1: OVERVIEW & MÉTRICAS CLAVE -->
      <div id="bi-panel-overview" class="bi-panel-content space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div class="p-4 rounded-xl bg-[#0e1e19]/80 border border-emerald-500/30 space-y-2">
            <div class="flex items-center justify-between text-zinc-400 text-xs">
              <span class="font-bold">Volumen Bruto (GTV)</span>
              <span class="text-emerald-400 font-mono text-[10px] bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30">100% Bruto</span>
            </div>
            <div class="text-2xl font-black text-white font-mono" id="bi-gtv-val">$12,500.00 USD</div>
            <div class="text-[11px] text-zinc-400">250,000 tokens procesados a $0.05/TK</div>
          </div>

          <div class="p-4 rounded-xl bg-[#0e1e19]/80 border border-emerald-500/30 space-y-2">
            <div class="flex items-center justify-between text-zinc-400 text-xs">
              <span class="font-bold">Ingreso Neto Plataforma</span>
              <span class="text-teal-400 font-mono text-[10px] bg-teal-950/60 px-2 py-0.5 rounded-full border border-teal-500/30">20% Split</span>
            </div>
            <div class="text-2xl font-black text-teal-300 font-mono" id="bi-net-rev-val">$2,500.00 USD</div>
            <div class="text-[11px] text-zinc-400">Comisión neta efectiva ($0.01/TK)</div>
          </div>

          <div class="p-4 rounded-xl bg-[#19152b]/80 border border-purple-500/30 space-y-2">
            <div class="flex items-center justify-between text-zinc-400 text-xs">
              <span class="font-bold">Pasivo Creadoras (Payouts)</span>
              <span class="text-purple-400 font-mono text-[10px] bg-purple-950/60 px-2 py-0.5 rounded-full border border-purple-500/30">80% Split</span>
            </div>
            <div class="text-2xl font-black text-purple-300 font-mono" id="bi-payout-val">$10,000.00 USD</div>
            <div class="text-[11px] text-zinc-400">Fondo acumulado a liquidar quincena</div>
          </div>

          <div class="p-4 rounded-xl bg-[#1f1a12]/80 border border-amber-500/30 space-y-2">
            <div class="flex items-center justify-between text-zinc-400 text-xs">
              <span class="font-bold">Pasivo Ingreso Diferido</span>
              <span class="text-amber-400 font-mono text-[10px] bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-500/30">Billeteras</span>
            </div>
            <div class="text-2xl font-black text-amber-300 font-mono" id="bi-deferred-rev-val">$62.50 USD</div>
            <div class="text-[11px] text-zinc-400">1,250 TK en billeteras no consumidos</div>
          </div>

        </div>

        <!-- Flujos de Ingreso y Distribución -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="p-5 rounded-2xl bg-[#0b1915]/70 border border-[#1b3d32] space-y-4">
            <h3 class="text-sm font-black text-emerald-300 flex items-center gap-2">
              <span>💎</span> Distribución por Flujos de Monetización
            </h3>
            <div class="space-y-3 text-xs">
              <div class="space-y-1">
                <div class="flex justify-between font-medium">
                  <span class="text-zinc-300">Shows Privados (1-a-1 & Grupales)</span>
                  <span class="text-white font-mono font-bold">$6,750.00 USD (54%)</span>
                </div>
                <div class="w-full bg-[#142620] h-2 rounded-full overflow-hidden">
                  <div class="bg-gradient-to-r from-emerald-500 to-teal-400 h-full w-[54%]"></div>
                </div>
              </div>
              <div class="space-y-1">
                <div class="flex justify-between font-medium">
                  <span class="text-zinc-300">Propinas de Sala & Metas Colectivas</span>
                  <span class="text-white font-mono font-bold">$3,500.00 USD (28%)</span>
                </div>
                <div class="w-full bg-[#142620] h-2 rounded-full overflow-hidden">
                  <div class="bg-gradient-to-r from-teal-500 to-cyan-400 h-full w-[28%]"></div>
                </div>
              </div>
              <div class="space-y-1">
                <div class="flex justify-between font-medium">
                  <span class="text-zinc-300">Club de Fans VIP (Suscripciones Mensuales)</span>
                  <span class="text-white font-mono font-bold">$1,500.00 USD (12%)</span>
                </div>
                <div class="w-full bg-[#142620] h-2 rounded-full overflow-hidden">
                  <div class="bg-gradient-to-r from-cyan-500 to-indigo-400 h-full w-[12%]"></div>
                </div>
              </div>
              <div class="space-y-1">
                <div class="flex justify-between font-medium">
                  <span class="text-zinc-300">Bóveda Multimedia PPV (Fotos & Videos Cifrados)</span>
                  <span class="text-white font-mono font-bold">$750.00 USD (6%)</span>
                </div>
                <div class="w-full bg-[#142620] h-2 rounded-full overflow-hidden">
                  <div class="bg-gradient-to-r from-amber-500 to-pink-500 h-full w-[6%]"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="p-5 rounded-2xl bg-[#0b1915]/70 border border-[#1b3d32] space-y-4">
            <h3 class="text-sm font-black text-amber-300 flex items-center gap-2">
              <span>⚖️</span> Auditoría de Conciliación con el Ledger
            </h3>
            <div class="p-4 rounded-xl bg-[#071310] border border-[#16332a] space-y-2.5 text-xs">
              <div class="flex justify-between items-center text-zinc-300">
                <span>Discrepancia Contable:</span>
                <span class="text-emerald-400 font-mono font-black">0.00 USD (Exacto)</span>
              </div>
              <div class="flex justify-between items-center text-zinc-300">
                <span>Transacciones de Doble Entrada:</span>
                <span class="text-white font-mono font-bold">4,892 registradas</span>
              </div>
              <div class="flex justify-between items-center text-zinc-300">
                <span>Sello Criptográfico Inmutable:</span>
                <span class="text-purple-300 font-mono text-[11px]">HMAC-SHA256 Verificado</span>
              </div>
              <div class="flex justify-between items-center text-zinc-300">
                <span>Próxima Liquidación a Creadoras:</span>
                <span class="text-amber-300 font-mono font-bold">Día 30 00:00 COT</span>
              </div>
            </div>
            <div class="text-[11px] text-zinc-400 leading-relaxed">
              El LedgerEngine garantiza que ninguna ficha pueda ser acreditada o gastada sin una contrapartida estricta. Todo token en circulación está respaldado 1:1 en la reserva de pasivo exigible.
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 2: FINOPS & COSTOS DE INFRAESTRUCTURA -->
      <div id="bi-panel-finops" class="bi-panel-content hidden space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="p-5 rounded-2xl bg-[#0b1915]/70 border border-[#1b3d32] space-y-4">
            <h3 class="text-sm font-black text-cyan-300 flex items-center gap-2">
              <span>🖥️</span> Costos Fijos de Servidores Dedicados
            </h3>
            <div class="space-y-3 text-xs">
              <div class="p-3 rounded-xl bg-[#081512] border border-[#17382d] flex justify-between items-center">
                <div>
                  <div class="font-bold text-white">Hetzner Dedicated Bare-Metal (AX52)</div>
                  <div class="text-[10px] text-zinc-400">AMD Ryzen 7 7700, 64 GB DDR5, 2x 1TB NVMe, 1 Gbps</div>
                </div>
                <div class="font-mono text-emerald-400 font-black text-sm">$289.50 USD/m</div>
              </div>
              <div class="p-3 rounded-xl bg-[#081512] border border-[#17382d] flex justify-between items-center">
                <div>
                  <div class="font-bold text-white">Cloudflare Enterprise Edge WAF & Shield</div>
                  <div class="text-[10px] text-zinc-400">Reglas WAF, DDoS Mitigation, SSL/TLS 1.3, Rate Limit</div>
                </div>
                <div class="font-mono text-emerald-400 font-black text-sm">$20.00 USD/m</div>
              </div>
              <div class="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex justify-between items-center">
                <span class="font-bold text-emerald-300">Total Costos Fijos Mensuales</span>
                <span class="font-mono text-emerald-200 font-black text-base">$309.50 USD/m</span>
              </div>
            </div>
          </div>

          <div class="p-5 rounded-2xl bg-[#0b1915]/70 border border-[#1b3d32] space-y-4">
            <h3 class="text-sm font-black text-emerald-300 flex items-center gap-2">
              <span>📊</span> Tarifas Unitarias de Costos Variables
            </h3>
            <div class="space-y-2.5 text-xs">
              <div class="p-2.5 rounded-xl bg-[#081512] border border-[#17382d] flex justify-between items-center">
                <span class="text-zinc-300 font-medium">Egress de Ancho de Banda SFU (WebRTC/HLS):</span>
                <span class="font-mono font-bold text-white">$0.0120 USD / GB</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#081512] border border-[#17382d] flex justify-between items-center">
                <span class="text-zinc-300 font-medium">Almacenamiento Cifrado Media Vault (S3 AES-256):</span>
                <span class="font-mono font-bold text-white">$0.0150 USD / GB-mes</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#081512] border border-[#17382d] flex justify-between items-center">
                <span class="text-zinc-300 font-medium">Inferencia IA (Moderación Whisper + Gemini):</span>
                <span class="font-mono font-bold text-white">$0.0020 USD / 1,000 tk</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#081512] border border-[#17382d] flex justify-between items-center">
                <span class="text-zinc-300 font-medium">Verificación de Identidad KYC (Sumsub/Veriff):</span>
                <span class="font-mono font-bold text-white">$0.85 USD / perfil</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 3: UNIT ECONOMICS DE STREAMING -->
      <div id="bi-panel-unit" class="bi-panel-content hidden space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="p-5 rounded-2xl bg-[#0b1915]/80 border border-teal-500/30 space-y-2">
            <div class="text-xs font-bold text-teal-300">Costo por Hora de Streaming (Modelo)</div>
            <div class="text-3xl font-black text-white font-mono">$0.0888 USD/h</div>
            <div class="text-[11px] text-zinc-400">Ingesta 4.5 Mbps 1080p60 + transcodificación simulcast local</div>
          </div>
          <div class="p-5 rounded-2xl bg-[#0b1915]/80 border border-cyan-500/30 space-y-2">
            <div class="text-xs font-bold text-cyan-300">Costo por Espectador-Hora (Viewer-Hour)</div>
            <div class="text-3xl font-black text-white font-mono">$0.0118 USD/h</div>
            <div class="text-[11px] text-zinc-400">Salida ABR media 2.2 Mbps (0.99 GB/h a $0.012/GB)</div>
          </div>
          <div class="p-5 rounded-2xl bg-[#0b1915]/80 border border-emerald-500/30 space-y-2">
            <div class="text-xs font-bold text-emerald-300">Margen de Contribución por Token</div>
            <div class="text-3xl font-black text-emerald-300 font-mono">$0.0082 USD</div>
            <div class="text-[11px] text-zinc-400">82.0% del ingreso neto tras deducir streaming y storage</div>
          </div>
        </div>

        <div class="p-5 rounded-2xl bg-[#0b1915]/70 border border-[#1b3d32] space-y-3">
          <h3 class="text-sm font-black text-white flex items-center gap-2">
            <span>⚡</span> Rentabilidad Comparativa por Tipo de Show
          </h3>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="border-b border-[#1b3d32] text-zinc-400">
                  <th class="py-2 px-3">Modalidad</th>
                  <th class="py-2 px-3">Tarifa Promedio</th>
                  <th class="py-2 px-3">GTV / Hora</th>
                  <th class="py-2 px-3">Ingreso Neto (20%)</th>
                  <th class="py-2 px-3">Costo Streaming</th>
                  <th class="py-2 px-3">Margen Operativo</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#132a22] font-mono text-[11px]">
                <tr>
                  <td class="py-2.5 px-3 text-white font-sans font-bold">Show Privado 1-a-1</td>
                  <td class="py-2.5 px-3 text-purple-300">60 tk/min ($3.00/min)</td>
                  <td class="py-2.5 px-3 text-white">$180.00 USD</td>
                  <td class="py-2.5 px-3 text-emerald-400">$36.00 USD</td>
                  <td class="py-2.5 px-3 text-rose-300">$0.1006 USD</td>
                  <td class="py-2.5 px-3 text-emerald-300 font-bold">99.7%</td>
                </tr>
                <tr>
                  <td class="py-2.5 px-3 text-white font-sans font-bold">Show Grupal (10 viewers)</td>
                  <td class="py-2.5 px-3 text-purple-300">20 tk/min ($1.00/min)</td>
                  <td class="py-2.5 px-3 text-white">$600.00 USD</td>
                  <td class="py-2.5 px-3 text-emerald-400">$120.00 USD</td>
                  <td class="py-2.5 px-3 text-rose-300">$0.2068 USD</td>
                  <td class="py-2.5 px-3 text-emerald-300 font-bold">99.8%</td>
                </tr>
                <tr>
                  <td class="py-2.5 px-3 text-white font-sans font-bold">Sala Pública Libre (42 viewers)</td>
                  <td class="py-2.5 px-3 text-purple-300">Propinas dinámicas</td>
                  <td class="py-2.5 px-3 text-white">~$35.00 USD</td>
                  <td class="py-2.5 px-3 text-emerald-400">$7.00 USD</td>
                  <td class="py-2.5 px-3 text-rose-300">$0.5844 USD</td>
                  <td class="py-2.5 px-3 text-emerald-300 font-bold">91.6%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- PANEL 4: ESTADO DE RESULTADOS (P&L) & BREAK-EVEN -->
      <div id="bi-panel-pnl" class="bi-panel-content hidden space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 p-5 rounded-2xl bg-[#0b1915]/70 border border-[#1b3d32] space-y-4">
            <h3 class="text-sm font-black text-emerald-300 flex items-center gap-2">
              <span>📑</span> Estado de Resultados Auditado (P&L Operativo)
            </h3>
            <div class="space-y-2 text-xs font-mono">
              <div class="flex justify-between py-1.5 border-b border-[#18362c]">
                <span class="text-zinc-300 font-sans font-bold">Volumen Bruto Procesado (GTV):</span>
                <span class="text-white font-bold">$12,500.00 USD (100.0%)</span>
              </div>
              <div class="flex justify-between py-1.5 text-purple-300 border-b border-[#18362c]">
                <span class="font-sans">(-) Costo Creadoras (80% Revenue Share):</span>
                <span>-$10,000.00 USD (-80.0%)</span>
              </div>
              <div class="flex justify-between py-1.5 font-bold text-teal-300 border-b border-[#18362c] text-sm">
                <span class="font-sans">(=) Ingreso Neto de la Plataforma (20%):</span>
                <span>$2,500.00 USD (20.0%)</span>
              </div>
              <div class="flex justify-between py-1.5 text-zinc-400">
                <span class="font-sans">(-) Servidores Fijos Dedicados (Hetzner + WAF):</span>
                <span class="text-rose-300">-$309.50 USD</span>
              </div>
              <div class="flex justify-between py-1.5 text-zinc-400">
                <span class="font-sans">(-) Egress de Streaming SFU:</span>
                <span class="text-rose-300">-$45.20 USD</span>
              </div>
              <div class="flex justify-between py-1.5 text-zinc-400">
                <span class="font-sans">(-) Media Vault S3 & Backup:</span>
                <span class="text-rose-300">-$12.80 USD</span>
              </div>
              <div class="flex justify-between py-1.5 text-zinc-400 border-b border-[#18362c]">
                <span class="font-sans">(-) Inferencia IA & Verificaciones KYC:</span>
                <span class="text-rose-300">-$32.50 USD</span>
              </div>
              <div class="flex justify-between py-2 text-emerald-300 font-bold text-base bg-emerald-950/40 px-3 rounded-xl border border-emerald-500/40">
                <span class="font-sans">(=) EBITDA Operativo Consolidado:</span>
                <span id="bi-ebitda-val">+$2,100.00 USD (84.0%)</span>
              </div>
            </div>
          </div>

          <div class="p-5 rounded-2xl bg-[#0b1915]/70 border border-[#1b3d32] space-y-4">
            <h3 class="text-sm font-black text-amber-300 flex items-center gap-2">
              <span>🎯</span> Análisis de Punto de Equilibrio (Break-Even)
            </h3>
            <div class="space-y-3 text-xs">
              <div class="p-3 rounded-xl bg-[#071410] border border-[#17382d] space-y-1">
                <div class="text-[10px] text-zinc-400 font-bold uppercase">Tokens Necesarios / Mes</div>
                <div class="text-2xl font-black text-amber-300 font-mono">30,950 tokens</div>
              </div>
              <div class="p-3 rounded-xl bg-[#071410] border border-[#17382d] space-y-1">
                <div class="text-[10px] text-zinc-400 font-bold uppercase">Volumen GTV Requerido</div>
                <div class="text-2xl font-black text-white font-mono">$1,547.50 USD</div>
              </div>
              <div class="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 space-y-1">
                <div class="text-[10px] text-emerald-300 font-bold uppercase">Margen de Seguridad Actual</div>
                <div class="text-lg font-black text-emerald-400 font-mono">+808% sobre Umbral</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 5: PLANIFICACIÓN DE ESCENARIOS -->
      <div id="bi-panel-scenarios" class="bi-panel-content hidden space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div class="p-5 rounded-2xl bg-[#0b1915]/70 border border-[#1b3d32] space-y-3">
            <div class="flex justify-between items-center">
              <span class="font-bold text-white text-sm">Escenario 1: Base (Actual)</span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">Probabilidad: 90%</span>
            </div>
            <div class="text-xs text-zinc-300 space-y-1 font-mono">
              <div>Creadoras: 15 activas | Espectadores: 1,000</div>
              <div>GTV: $12,500.00 USD | Ingreso Neto: $2,500.00 USD</div>
              <div class="text-emerald-400 font-bold">EBITDA: +$2,100.00 USD (Margen: 84.0%)</div>
            </div>
            <button onclick="runScenarioSimulationUI('baseline')" class="w-full py-1.5 rounded-xl bg-[#142821] hover:bg-[#1c3a30] text-emerald-300 text-xs font-bold transition">
              Simular Escenario Base
            </button>
          </div>

          <div class="p-5 rounded-2xl bg-[#0b1915]/70 border border-[#1b3d32] space-y-3">
            <div class="flex justify-between items-center">
              <span class="font-bold text-white text-sm">Escenario 2: Crecimiento Moderado (+100%)</span>
              <span class="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-bold">Probabilidad: 75%</span>
            </div>
            <div class="text-xs text-zinc-300 space-y-1 font-mono">
              <div>Creadoras: 30 activas | Espectadores: 2,500</div>
              <div>GTV: $25,000.00 USD | Ingreso Neto: $5,000.00 USD</div>
              <div class="text-teal-400 font-bold">EBITDA: +$4,450.00 USD (Margen: 89.0%)</div>
            </div>
            <button onclick="runScenarioSimulationUI('moderate_growth')" class="w-full py-1.5 rounded-xl bg-[#142821] hover:bg-[#1c3a30] text-teal-300 text-xs font-bold transition">
              Simular Crecimiento Moderado
            </button>
          </div>

          <div class="p-5 rounded-2xl bg-[#0b1915]/70 border border-[#1b3d32] space-y-3">
            <div class="flex justify-between items-center">
              <span class="font-bold text-white text-sm">Escenario 3: Alta Concurrencia (Viral Event)</span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">Probabilidad: 60%</span>
            </div>
            <div class="text-xs text-zinc-300 space-y-1 font-mono">
              <div>Creadoras: 50 activas | Espectadores: 10,000 pico</div>
              <div>GTV: $45,000.00 USD | Ingreso Neto: $9,000.00 USD</div>
              <div class="text-cyan-400 font-bold">EBITDA: +$7,800.00 USD (Margen: 86.7%)</div>
            </div>
            <button onclick="runScenarioSimulationUI('high_concurrency')" class="w-full py-1.5 rounded-xl bg-[#142821] hover:bg-[#1c3a30] text-cyan-300 text-xs font-bold transition">
              Simular Alta Concurrencia
            </button>
          </div>

          <div class="p-5 rounded-2xl bg-[#0b1915]/70 border border-[#1b3d32] space-y-3">
            <div class="flex justify-between items-center">
              <span class="font-bold text-white text-sm">Escenario 4: Estrés de Costos (+50% Egress/DDoS)</span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">Probabilidad: 85%</span>
            </div>
            <div class="text-xs text-zinc-300 space-y-1 font-mono">
              <div>Creadoras: 15 activas | Mitigación WAF intensiva</div>
              <div>GTV: $12,500.00 USD | Ingreso Neto: $2,500.00 USD</div>
              <div class="text-amber-400 font-bold">EBITDA: +$1,650.00 USD (Margen: 66.0%)</div>
            </div>
            <button onclick="runScenarioSimulationUI('stress_cost_surge')" class="w-full py-1.5 rounded-xl bg-[#142821] hover:bg-[#1c3a30] text-amber-300 text-xs font-bold transition">
              Simular Estrés de Costos
            </button>
          </div>

        </div>
      </div>

      <!-- PANEL 6: PANEL PRIVADO CREADORA & ASESOR IA -->
      <div id="bi-panel-creator" class="bi-panel-content hidden space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div class="p-5 rounded-2xl bg-[#0b1915]/70 border border-[#1b3d32] space-y-4">
            <div class="flex justify-between items-center">
              <h3 class="text-sm font-black text-purple-300 flex items-center gap-2">
                <span>👑</span> Panel Privado de Creadora (ABAC Blindado)
              </h3>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold">
                creator-uuid-001
              </span>
            </div>
            <div class="space-y-3 text-xs font-mono">
              <div class="p-3 rounded-xl bg-[#071410] border border-[#17382d] flex justify-between">
                <span class="text-zinc-300 font-sans">Creadora Autenticada:</span>
                <span class="text-white font-bold">Valentina Restrepo</span>
              </div>
              <div class="p-3 rounded-xl bg-[#071410] border border-[#17382d] flex justify-between">
                <span class="text-zinc-300 font-sans">Ganancias Acumuladas (80% Split):</span>
                <span class="text-emerald-400 font-bold">1,000 TK ($40.00 USD)</span>
              </div>
              <div class="p-3 rounded-xl bg-[#071410] border border-[#17382d] flex justify-between">
                <span class="text-zinc-300 font-sans">Retiros Procesados Históricos:</span>
                <span class="text-white font-bold">$200.00 USD</span>
              </div>
              <div class="p-3 rounded-xl bg-[#071410] border border-[#17382d] flex justify-between">
                <span class="text-zinc-300 font-sans">Saldo Disponible Próximo Payout:</span>
                <span class="text-amber-400 font-bold">$40.00 USD</span>
              </div>
            </div>
            <div class="p-3 rounded-xl bg-purple-950/30 border border-purple-500/30 text-[11px] text-purple-200">
              🔒 <strong>Garantía de Privacidad Multi-Tenant</strong>: Los datos de ingresos, propinas y retiros están completamente aislados. Ningún otro usuario o creadora puede acceder a este informe.
            </div>
          </div>

          <div class="p-5 rounded-2xl bg-[#0b1915]/70 border border-[#1b3d32] space-y-4">
            <div class="flex justify-between items-center">
              <h3 class="text-sm font-black text-emerald-300 flex items-center gap-2">
                <span>🤖</span> Asesor de Rentabilidad IA (HITL Obligatorio)
              </h3>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                canExecuteAutonomously: false
              </span>
            </div>
            <div class="space-y-3 text-xs">
              
              <div class="p-3 rounded-xl bg-[#071410] border border-[#17382d] space-y-2">
                <div class="flex justify-between items-start">
                  <span class="font-bold text-white">1. Optimización de Bitrate en Sala Inactiva</span>
                  <span id="bi-advice-badge-ADV-001" class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">PENDIENTE HITL</span>
                </div>
                <p class="text-[11px] text-zinc-400">Reducir a 3.5 Mbps cuando no existan espectadores activos o propinas en los últimos 5 minutos (Ahorro estimado: $18.50 USD/mes).</p>
                <button onclick="requestAIAdviceApprovalUI('ADV-001')" class="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold transition">
                  ✓ Aprobar Recomendación (HITL)
                </button>
              </div>

              <div class="p-3 rounded-xl bg-[#071410] border border-[#17382d] space-y-2">
                <div class="flex justify-between items-start">
                  <span class="font-bold text-white">2. Programación de Show Grupal Viernes 21:00</span>
                  <span id="bi-advice-badge-ADV-002" class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">PENDIENTE HITL</span>
                </div>
                <p class="text-[11px] text-zinc-400">Pico histórico de espectadores VIP a las 21:00 COT. Abrir show grupal a 20 tk/min incrementaría el GTV en un 28%.</p>
                <button onclick="requestAIAdviceApprovalUI('ADV-002')" class="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold transition">
                  ✓ Aprobar Recomendación (HITL)
                </button>
              </div>

            </div>
          </div>

        </div>
      </div>

    </section>
'''

JS_FUNCTIONS = '''
    // -------------------------------------------------------------
    // FASE 52: ENTERPRISE BUSINESS INTELLIGENCE & PROFITABILITY 33.0
    // -------------------------------------------------------------
    function switchBusinessIntelligenceSubTab(subtab) {
      document.querySelectorAll('.bi-subtab-btn').forEach(btn => {
        btn.className = 'bi-subtab-btn px-4 py-2 rounded-xl bg-[#10172b] hover:bg-[#17223d] text-zinc-300 hover:text-white border border-[#1f2d4f] transition cursor-pointer font-medium text-xs';
      });
      const activeBtn = document.getElementById('bi-subtab-btn-' + subtab);
      if (activeBtn) {
        activeBtn.className = 'bi-subtab-btn px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-black font-extrabold shadow-md shadow-emerald-500/20 transition cursor-pointer text-xs';
      }
      document.querySelectorAll('.bi-panel-content').forEach(p => p.classList.add('hidden'));
      const activePanel = document.getElementById('bi-panel-' + subtab);
      if (activePanel) activePanel.classList.remove('hidden');
    }

    function changeBIPeriodUI(period) {
      showSystemChatNotice(`📈 Período de Business Intelligence actualizado: ${period}. Recalculando métricas desde el Ledger SSOT.`);
      const gtvEl = document.getElementById('bi-gtv-val');
      const netRevEl = document.getElementById('bi-net-rev-val');
      const payoutEl = document.getElementById('bi-payout-val');
      const defRevEl = document.getElementById('bi-deferred-rev-val');
      const ebitdaEl = document.getElementById('bi-ebitda-val');

      if (period === 'q4_2026') {
        if (gtvEl) gtvEl.innerText = '$38,400.00 USD';
        if (netRevEl) netRevEl.innerText = '$7,680.00 USD';
        if (payoutEl) payoutEl.innerText = '$30,720.00 USD';
        if (defRevEl) defRevEl.innerText = '$185.00 USD';
        if (ebitdaEl) ebitdaEl.innerText = '+$6,420.00 USD (83.6%)';
      } else if (period === 'ytd_2026') {
        if (gtvEl) gtvEl.innerText = '$112,500.00 USD';
        if (netRevEl) netRevEl.innerText = '$22,500.00 USD';
        if (payoutEl) payoutEl.innerText = '$90,000.00 USD';
        if (defRevEl) defRevEl.innerText = '$450.00 USD';
        if (ebitdaEl) ebitdaEl.innerText = '+$18,740.00 USD (83.3%)';
      } else {
        if (gtvEl) gtvEl.innerText = '$12,500.00 USD';
        if (netRevEl) netRevEl.innerText = '$2,500.00 USD';
        if (payoutEl) payoutEl.innerText = '$10,000.00 USD';
        if (defRevEl) defRevEl.innerText = '$62.50 USD';
        if (ebitdaEl) ebitdaEl.innerText = '+$2,100.00 USD (84.0%)';
      }
    }

    function runScenarioSimulationUI(scenarioKey) {
      const scenarioData = {
        baseline: { name: 'Escenario Base', gtv: '$12,500 USD', ebitda: '+$2,100 USD', margin: '84.0%', prob: '90%' },
        moderate_growth: { name: 'Crecimiento Moderado (+100%)', gtv: '$25,000 USD', ebitda: '+$4,450 USD', margin: '89.0%', prob: '75%' },
        high_concurrency: { name: 'Alta Concurrencia (10k viewers)', gtv: '$45,000 USD', ebitda: '+$7,800 USD', margin: '86.7%', prob: '60%' },
        stress_cost_surge: { name: 'Estrés de Costos (+50% Egress/DDoS)', gtv: '$12,500 USD', ebitda: '+$1,650 USD', margin: '66.0%', prob: '85%' },
      };
      const s = scenarioData[scenarioKey] || scenarioData.baseline;
      showSystemChatNotice(`🎯 Simulación ejecutada: ${s.name} | GTV: ${s.gtv} | EBITDA Proyectado: ${s.ebitda} (Margen: ${s.margin}, Certeza: ${s.prob}).`);
    }

    function requestAIAdviceApprovalUI(adviceId) {
      showSystemChatNotice(`🛡️ HITL Aprobado: Recomendación ${adviceId} autorizada por Administrador Humano. Regla 15 respetada.`);
      const badge = document.getElementById('bi-advice-badge-' + adviceId);
      if (badge) {
        badge.innerText = 'APROBADO POR HUMANO (HITL)';
        badge.className = 'px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40';
      }
    }
'''

SHORTCUT_JS = '''      // Atajo Alt+E: Abrir Enterprise Business Intelligence Center (Fase 52)
      if (e.altKey && (e.key === 'e' || e.key === 'E')) {
        e.preventDefault();
        switchView('business-intelligence');
        showSystemChatNotice('📈 Centro de Mando: Enterprise Business Intelligence 33.0 abierto (Fase 52).');
        const sel = document.getElementById('platform-tool-select');
        if (sel) sel.value = 'business-intelligence';
      }
'''

def process_file(file_path):
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    # 1. Add select option
    if '<option value="business-intelligence">' not in content:
        target = '<option value="codebase-intel">🧠 AI Codebase Intelligence 32.0 (Fase 51)</option>'
        replacement = target + '\\n              <option value="business-intelligence">📈 Enterprise Business Intelligence 33.0 (Fase 52)</option>'
        content = content.replace(target, replacement)

    # 2. Add section view-business-intelligence
    if 'id="view-business-intelligence"' not in content:
        target = '<!-- =============================================================\\n         FASE 51: AI CODEBASE INTELLIGENCE & AUTONOMOUS MAINTENANCE 32.0'
        # find where section 51 ends
        # after </section> of view-codebase-intel
        sub_str = '</section>\\n\\n\\n\\n\\n\\n\\n\\n\\n    '
        idx = content.find('id="view-codebase-intel"')
        if idx != -1:
            end_sec = content.find('</section>', idx)
            if end_sec != -1:
                insert_pos = end_sec + len('</section>')
                content = content[:insert_pos] + '\\n' + BI_SECTION_HTML + content[insert_pos:]

    # 3. Add JS functions
    if 'function switchBusinessIntelligenceSubTab' not in content:
        # inject right before `// -------------------------------------------------------------\\n    // GESTIÓN DEL CREATOR STUDIO`
        target_js = '// -------------------------------------------------------------\\n    // GESTIÓN DEL CREATOR STUDIO'
        if target_js in content:
            content = content.replace(target_js, JS_FUNCTIONS + '\\n' + target_js)
        else:
            # fallback: inject before </script>
            end_script = content.rfind('</script>')
            if end_script != -1:
                content = content[:end_script] + JS_FUNCTIONS + '\\n' + content[end_script:]

    # 4. Add Shortcut Alt+E
    if "e.key === 'e' || e.key === 'E'" not in content:
        target_sc = "// Atajo Alt+I: Abrir AI Codebase Intelligence Center (Fase 51)"
        if target_sc in content:
            content = content.replace(target_sc, SHORTCUT_JS + "\\n      " + target_sc)

    with open(file_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"Injected Fase 52 UI in {file_path}")

if __name__ == '__main__':
    process_file("platform_showcase.html")
    process_file("index.html")
