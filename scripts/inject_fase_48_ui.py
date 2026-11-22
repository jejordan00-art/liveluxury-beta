# -*- coding: utf-8 -*-
"""
Script para inyectar la vista interactiva y lógica de la Fase 48:
Controlled Beta Launch & Real User Validation 29.0 (#view-controlled-beta)
y actualizar componentes visuales (Token Pill USD, Country Dropdown con códigos ISO,
Roster Internacional y Modal de Recargas Sandbox) en platform_showcase.html e index.html.
"""

import sys

def run():
    with open('platform_showcase.html', 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Actualizar platform-tool-select
    target_tool = '<option value="launch-readiness">🚀 Enterprise Launch Readiness 28.0 (Fase 47)</option>'
    beta_tool_option = target_tool + '\n          <option value="controlled-beta">🧪 Controlled Beta Launch 29.0 (Fase 48)</option>'
    if target_tool in html and 'value="controlled-beta"' not in html:
        html = html.replace(target_tool, beta_tool_option, 1)
        print("1. Added controlled-beta to platform-tool-select.")
    else:
        print("1. Tool option already present or target not found.")

    # 2. Token pill button onclick
    old_token_btn = '<button onclick="quickFaucet(100)" title="Añadir créditos TEST" class="w-5 h-5 rounded-full gradient-luxury hover:opacity-90 text-white text-xs font-black flex items-center justify-center transition shadow-sm glow-fuchsia">\n            +\n          </button>'
    new_token_btn = '<button onclick="openTokenShopModal()" title="Recargar Saldo Sandbox en USD ($) (Fase 48)" class="w-5 h-5 rounded-full gradient-luxury hover:opacity-90 text-white text-xs font-black flex items-center justify-center transition shadow-sm glow-fuchsia cursor-pointer">\n            +\n          </button>'
    if old_token_btn in html:
        html = html.replace(old_token_btn, new_token_btn, 1)
        print("2. Updated token pill '+' button to open Token Shop Modal.")
    else:
        print("2. Token button already updated or not found.")

    # 3. Country selector (cb-region-select)
    old_region_select_marker = '<option value="colombia">🇨🇴 Colombia (Todas)</option>'
    new_region_options = '''<option value="colombia" selected>🇨🇴 co Colombia (Todas)</option>
                <option value="estados_unidos">🇺🇸 us Estados Unidos</option>
                <option value="espana">🇪🇸 es España</option>
                <option value="mexico">🇲🇽 mx México</option>
                <option value="brasil">🇧🇷 br Brasil</option>
                <option value="argentina">🇦🇷 ar Argentina</option>
                <option value="reino_unido">🇬🇧 gb Reino Unido</option>
                <option value="francia">🇫🇷 fr Francia</option>'''
    if old_region_select_marker in html:
        # replace the optgroup block
        optgroup_start = '<optgroup label="Países Destacados">'
        optgroup_end = '</optgroup>'
        start_idx = html.find(optgroup_start)
        if start_idx != -1:
            end_idx = html.find(optgroup_end, start_idx) + len(optgroup_end)
            new_optgroup = '''<optgroup label="Países Disponibles (Filtro Internacional)">
                ''' + new_region_options + '''
              </optgroup>'''
            html = html[:start_idx] + new_optgroup + html[end_idx:]
            print("3. Updated cb-region-select with ISO country codes and international list.")

    # 4. Inyectar modelos internacionales en #view-discover
    international_cards = '''
        <!-- Modelo Internacional 9: USA / Miami -->
        <article data-followed="false" data-tags="inglés usa miami 1080p 4k lovense conversación chicas" class="model-card-item group relative bg-[#151027] border border-[#2b2146] hover:border-purple-500/50 rounded-2xl overflow-hidden shadow-lg transition-all duration-300 hover:-translate-y-1">
          <div class="relative aspect-video bg-zinc-900 overflow-hidden cursor-pointer" onclick="openChaturbateRoom('Jessica Miami', 'jessica_miami', 'Miami, USA', true, 890)">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80" alt="Jessica Miami" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
            <span class="absolute top-2 left-2 bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-1 shadow">
              <span class="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span> EN VIVO
            </span>
            <span class="absolute top-2 right-2 bg-purple-600/90 text-white text-[9px] font-bold px-2 py-0.5 rounded z-10">4K UHD</span>
            <div class="absolute bottom-2 left-2 flex items-center gap-1.5 text-white text-[11px] font-bold drop-shadow-md">
              <span>🇺🇸</span> <span>Jessica Miami</span> <span class="text-zinc-400 font-normal">23</span>
            </div>
            <div class="absolute bottom-2 right-2 flex items-center gap-1 text-white text-[10px] bg-black/60 px-2 py-0.5 rounded-full backdrop-blur-sm">
              <span>👥</span> <span>890</span>
            </div>
          </div>
          <div class="p-3 space-y-1.5">
            <p class="text-xs text-zinc-300 font-medium truncate">Miami vibes ✨ Chill & chat in English • Private shows open</p>
            <div class="flex flex-wrap gap-1 text-[10px] text-purple-300">
              <span>#usa</span> <span>#miami</span> <span>#english</span> <span>#4k</span>
            </div>
          </div>
        </article>

        <!-- Modelo Internacional 10: España / Madrid -->
        <article data-followed="false" data-tags="español españa madrid 1080p lovense baile música chicas" class="model-card-item group relative bg-[#151027] border border-[#2b2146] hover:border-purple-500/50 rounded-2xl overflow-hidden shadow-lg transition-all duration-300 hover:-translate-y-1">
          <div class="relative aspect-video bg-zinc-900 overflow-hidden cursor-pointer" onclick="openChaturbateRoom('Lucía Madrid', 'lucia_madrid', 'Madrid, España', true, 640)">
            <img src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80" alt="Lucía Madrid" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
            <span class="absolute top-2 left-2 bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-1 shadow">
              <span class="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span> EN VIVO
            </span>
            <span class="absolute top-2 right-2 bg-pink-600/90 text-white text-[9px] font-bold px-2 py-0.5 rounded z-10">💗 Lovense</span>
            <div class="absolute bottom-2 left-2 flex items-center gap-1.5 text-white text-[11px] font-bold drop-shadow-md">
              <span>🇪🇸</span> <span>Lucía Madrid</span> <span class="text-zinc-400 font-normal">24</span>
            </div>
            <div class="absolute bottom-2 right-2 flex items-center gap-1 text-white text-[10px] bg-black/60 px-2 py-0.5 rounded-full backdrop-blur-sm">
              <span>👥</span> <span>640</span>
            </div>
          </div>
          <div class="p-3 space-y-1.5">
            <p class="text-xs text-zinc-300 font-medium truncate">Noche de fiesta en Madrid 🍷 Ruleta y charla divertida</p>
            <div class="flex flex-wrap gap-1 text-[10px] text-purple-300">
              <span>#españa</span> <span>#madrid</span> <span>#baile</span> <span>#lovense</span>
            </div>
          </div>
        </article>

        <!-- Modelo Internacional 11: México / CDMX -->
        <article data-followed="false" data-tags="español méxico cdmx 1080p 4k conversación chicas" class="model-card-item group relative bg-[#151027] border border-[#2b2146] hover:border-purple-500/50 rounded-2xl overflow-hidden shadow-lg transition-all duration-300 hover:-translate-y-1">
          <div class="relative aspect-video bg-zinc-900 overflow-hidden cursor-pointer" onclick="openChaturbateRoom('Camila CDMX', 'camila_cdmx', 'Ciudad de México, México', true, 510)">
            <img src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80" alt="Camila CDMX" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
            <span class="absolute top-2 left-2 bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-1 shadow">
              <span class="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span> EN VIVO
            </span>
            <span class="absolute top-2 right-2 bg-emerald-600/90 text-white text-[9px] font-bold px-2 py-0.5 rounded z-10">HD 1080p</span>
            <div class="absolute bottom-2 left-2 flex items-center gap-1.5 text-white text-[11px] font-bold drop-shadow-md">
              <span>🇲🇽</span> <span>Camila CDMX</span> <span class="text-zinc-400 font-normal">22</span>
            </div>
            <div class="absolute bottom-2 right-2 flex items-center gap-1 text-white text-[10px] bg-black/60 px-2 py-0.5 rounded-full backdrop-blur-sm">
              <span>👥</span> <span>510</span>
            </div>
          </div>
          <div class="p-3 space-y-1.5">
            <p class="text-xs text-zinc-300 font-medium truncate">Hola a todos desde México 🇲🇽 Plática rica y metas activas</p>
            <div class="flex flex-wrap gap-1 text-[10px] text-purple-300">
              <span>#méxico</span> <span>#cdmx</span> <span>#conversación</span>
            </div>
          </div>
        </article>

        <!-- Modelo Internacional 12: Brasil / Rio de Janeiro -->
        <article data-followed="false" data-tags="portugués brasil rio 1080p lovense samba chicas" class="model-card-item group relative bg-[#151027] border border-[#2b2146] hover:border-purple-500/50 rounded-2xl overflow-hidden shadow-lg transition-all duration-300 hover:-translate-y-1">
          <div class="relative aspect-video bg-zinc-900 overflow-hidden cursor-pointer" onclick="openChaturbateRoom('Bruna Rio', 'bruna_rio', 'Rio de Janeiro, Brasil', true, 730)">
            <img src="https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=600&q=80" alt="Bruna Rio" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
            <span class="absolute top-2 left-2 bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-1 shadow">
              <span class="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span> EN VIVO
            </span>
            <span class="absolute top-2 right-2 bg-pink-600/90 text-white text-[9px] font-bold px-2 py-0.5 rounded z-10">💗 Lovense</span>
            <div class="absolute bottom-2 left-2 flex items-center gap-1.5 text-white text-[11px] font-bold drop-shadow-md">
              <span>🇧🇷</span> <span>Bruna Rio</span> <span class="text-zinc-400 font-normal">25</span>
            </div>
            <div class="absolute bottom-2 right-2 flex items-center gap-1 text-white text-[10px] bg-black/60 px-2 py-0.5 rounded-full backdrop-blur-sm">
              <span>👥</span> <span>730</span>
            </div>
          </div>
          <div class="p-3 space-y-1.5">
            <p class="text-xs text-zinc-300 font-medium truncate">Energia do Brasil 🇧🇷 Samba, música e muitas surpresas</p>
            <div class="flex flex-wrap gap-1 text-[10px] text-purple-300">
              <span>#brasil</span> <span>#rio</span> <span>#samba</span> <span>#portugués</span>
            </div>
          </div>
        </article>
'''
    # insert before the end of the discover grid
    card_marker = '</article>\n\n      </div>'
    alt_marker = '</article>\n      </div>'
    if 'data-tags="inglés usa miami' not in html:
        if card_marker in html:
            html = html.replace(card_marker, '</article>\n' + international_cards + '\n      </div>', 1)
            print("4. Added international model cards (USA, Spain, Mexico, Brazil) to discover grid.")
        elif alt_marker in html:
            html = html.replace(alt_marker, '</article>\n' + international_cards + '\n      </div>', 1)
            print("4. Added international model cards (alt marker).")
        else:
            print("4. Could not find card grid marker for international models.")

    # 5. Agregar Modal de Recarga de Tokens en USD (Token Shop Modal)
    token_shop_modal_html = '''
    <!-- MODAL: CENTRO DE RECARGA DE TOKENS EN USD ($) — SANDBOX BETA 29.0 -->
    <div id="token-shop-modal" class="fixed inset-0 bg-black/80 backdrop-blur-md z-50 hidden flex items-center justify-center p-4">
      <div class="bg-[#120d24] border border-[#3b2d5a] rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative overflow-hidden">
        <div class="flex justify-between items-center border-b border-[#251b3d] pb-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-lg shadow-lg shadow-pink-500/25">
              💎
            </div>
            <div>
              <h3 class="text-base font-bold text-white tracking-tight">Centro de Tokens LiveLuxury</h3>
              <p class="text-[11px] text-zinc-400 font-medium">Moneda Base Universal: <strong class="text-emerald-400">$ USD</strong> (Tasa Oficial: 1 Token = $0.05 USD)</p>
            </div>
          </div>
          <button onclick="closeTokenShopModal()" class="w-8 h-8 rounded-full bg-[#1e1635] hover:bg-[#2b1f4c] text-zinc-400 hover:text-white flex items-center justify-center font-bold transition">✕</button>
        </div>

        <!-- Banner de Saldo Actual y Estado Sandbox -->
        <div class="p-4 rounded-2xl bg-[#191130] border border-purple-500/30 flex items-center justify-between">
          <div>
            <div class="text-[11px] text-zinc-400 font-medium">Tu Balance Disponible:</div>
            <div class="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
              <span id="modal-token-balance">1,250</span> TOKENS
            </div>
            <div class="text-[11px] text-emerald-400 font-medium" id="modal-fiat-balance">Equivalente: $62.50 USD</div>
          </div>
          <div class="text-right">
            <span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold border border-emerald-500/30 uppercase tracking-wider">
              🛡️ Modo Sandbox Activo
            </span>
            <div class="text-[10px] text-zinc-500 mt-1">Cero dinero real involucrado</div>
          </div>
        </div>

        <!-- Paquetes de Tokens en USD ($) -->
        <div class="space-y-2.5">
          <div class="text-xs font-bold text-zinc-300 uppercase tracking-wider">Paquetes Disponibles (Simulación Piloto):</div>
          <div class="grid grid-cols-2 gap-2.5 text-xs">
            <div onclick="buyTokenPackageSandbox(250, 12.50)" class="p-3.5 rounded-2xl bg-[#150f28] hover:bg-[#20173e] border border-[#2b1e47] hover:border-purple-500/50 transition cursor-pointer flex flex-col justify-between space-y-1">
              <div class="flex justify-between items-center">
                <span class="font-bold text-white text-sm">250 Tokens</span>
                <span class="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold">Básico</span>
              </div>
              <div class="text-emerald-400 font-black text-sm">$12.50 USD</div>
              <div class="text-[10px] text-zinc-500">Ideal para propinas cortas</div>
            </div>

            <div onclick="buyTokenPackageSandbox(500, 25.00)" class="p-3.5 rounded-2xl bg-[#150f28] hover:bg-[#20173e] border border-[#2b1e47] hover:border-purple-500/50 transition cursor-pointer flex flex-col justify-between space-y-1">
              <div class="flex justify-between items-center">
                <span class="font-bold text-white text-sm">500 Tokens</span>
                <span class="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-bold">Popular</span>
              </div>
              <div class="text-emerald-400 font-black text-sm">$25.00 USD</div>
              <div class="text-[10px] text-zinc-500">Shows privados y chat VIP</div>
            </div>

            <div onclick="buyTokenPackageSandbox(1000, 50.00)" class="p-3.5 rounded-2xl bg-[#150f28] hover:bg-[#20173e] border border-pink-500/40 hover:border-pink-500 transition cursor-pointer flex flex-col justify-between space-y-1 shadow-sm shadow-pink-500/10">
              <div class="flex justify-between items-center">
                <span class="font-bold text-white text-sm">1,000 Tokens</span>
                <span class="text-[10px] px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-300 font-bold">+50 Bonus</span>
              </div>
              <div class="text-emerald-400 font-black text-sm">$50.00 USD</div>
              <div class="text-[10px] text-zinc-500">Membresía Fan Club incluida</div>
            </div>

            <div onclick="buyTokenPackageSandbox(2500, 125.00)" class="p-3.5 rounded-2xl bg-[#150f28] hover:bg-[#20173e] border border-amber-500/40 hover:border-amber-500 transition cursor-pointer flex flex-col justify-between space-y-1 shadow-sm shadow-amber-500/10">
              <div class="flex justify-between items-center">
                <span class="font-bold text-white text-sm">2,500 Tokens</span>
                <span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">Élite VIP</span>
              </div>
              <div class="text-emerald-400 font-black text-sm">$125.00 USD</div>
              <div class="text-[10px] text-zinc-500">Acceso exclusivo a shows grupales</div>
            </div>
          </div>
        </div>

        <!-- Recarga Instantánea Faucet Gratis -->
        <div class="pt-2 border-t border-[#251b3d] flex items-center justify-between">
          <span class="text-[11px] text-zinc-400">¿Necesitas saldo de prueba rápido?</span>
          <button onclick="quickFaucet(250); closeTokenShopModal();" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:brightness-110 text-white font-bold text-xs shadow-md transition">
            ⚡ Faucet Gratis (+250 Tokens)
          </button>
        </div>
      </div>
    </div>
'''
    if 'id="token-shop-modal"' not in html:
        modal_anchor = '<div id="new-community-post-modal"'
        if modal_anchor in html:
            html = html.replace(modal_anchor, token_shop_modal_html + '\n    ' + modal_anchor, 1)
            print("5. Injected token-shop-modal into modals section.")
        else:
            print("5. Could not find modal anchor.")

    # 6. Inyectar vista completa #view-controlled-beta
    view_beta_html = '''
    <!-- ========================================================================= -->
    <!-- 34. VISTA: FASE 48 — CONTROLLED BETA LAUNCH & REAL USER VALIDATION 29.0    -->
    <!-- ========================================================================= -->
    <section id="view-controlled-beta" class="view-panel hidden space-y-6">
      
      <!-- HEADER CON ESTILO MIDNIGHT VIOLET & CUMPLIMIENTO REGULATORIO -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#0c0d1c] via-[#11122a] to-[#1c183a] border border-cyan-500/30 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-extrabold uppercase tracking-wider border border-cyan-500/30">
                🧪 FASE 48 — CONTROLLED BETA 29.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                Dictamen: GO PARA BETA PRIVADA LIMITADA
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/30">
                1061 Tests Passed (0 Fail)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                🔒 Cero Dinero Real (100% Sandbox USD)
              </span>
            </div>
            <h2 class="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span>Controlled Beta Launch & Real User Validation</span>
              <span class="text-xs px-2 py-0.5 rounded bg-cyan-900/60 text-cyan-200 border border-cyan-500/40 font-mono">v29.0</span>
            </h2>
            <p class="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Centro de comando y orquestación para el lanzamiento beta privado: gestión de cohortes (A, B, C, D, E), invitaciones 18+, feature flags en caliente con bloqueo duro de dinero real, scorecard de telemetría WebRTC, mitigación de incidentes y evaluación de criterios de salida.
            </p>
          </div>
          <div class="flex items-center gap-2.5 self-end md:self-center shrink-0">
            <button onclick="evaluateBetaExitDecisionUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:brightness-110 text-white font-bold text-xs shadow-lg transition flex items-center gap-1.5">
              <span>⚖️</span> Evaluar Exit Criteria
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#1b1733] hover:bg-[#251f46] text-zinc-300 hover:text-white border border-[#2e2652] text-xs font-semibold transition">
              Volver al Directorio
            </button>
          </div>
        </div>

        <!-- KPI SUMMARY BAR -->
        <div class="mt-6 pt-5 border-t border-[#231e42] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div class="p-3 rounded-xl bg-[#141226]/80 border border-[#272147]">
            <div class="text-[10px] text-zinc-400 uppercase font-semibold">Cohortes Activas</div>
            <div class="text-lg font-black text-cyan-300 mt-0.5">4 de 5</div>
            <div class="text-[10px] text-zinc-500">Cohorte E en Standby</div>
          </div>
          <div class="p-3 rounded-xl bg-[#141226]/80 border border-[#272147]">
            <div class="text-[10px] text-zinc-400 uppercase font-semibold">Participantes</div>
            <div class="text-lg font-black text-white mt-0.5" id="beta-participants-kpi">67 / 140</div>
            <div class="text-[10px] text-emerald-400">47.8% ocupación</div>
          </div>
          <div class="p-3 rounded-xl bg-[#141226]/80 border border-[#272147]">
            <div class="text-[10px] text-zinc-400 uppercase font-semibold">Streaming QoE</div>
            <div class="text-lg font-black text-emerald-400 mt-0.5">99.1%</div>
            <div class="text-[10px] text-zinc-500">185 ms latencia media</div>
          </div>
          <div class="p-3 rounded-xl bg-[#141226]/80 border border-[#272147]">
            <div class="text-[10px] text-zinc-400 uppercase font-semibold">Dinero Real</div>
            <div class="text-lg font-black text-amber-400 mt-0.5">$0.00 USD</div>
            <div class="text-[10px] text-zinc-500">Hard Lock Activo</div>
          </div>
          <div class="p-3 rounded-xl bg-[#141226]/80 border border-[#272147]">
            <div class="text-[10px] text-zinc-400 uppercase font-semibold">Incidentes P0/P1</div>
            <div class="text-lg font-black text-emerald-400 mt-0.5" id="beta-incidents-kpi">0 Abiertos</div>
            <div class="text-[10px] text-zinc-500">4 resueltos (100%)</div>
          </div>
          <div class="p-3 rounded-xl bg-[#141226]/80 border border-[#272147]">
            <div class="text-[10px] text-zinc-400 uppercase font-semibold">Satisfacción CSAT</div>
            <div class="text-lg font-black text-purple-300 mt-0.5">4.8 / 5.0</div>
            <div class="text-[10px] text-zinc-500">NPS +68 Excelente</div>
          </div>
        </div>
      </div>

      <!-- SUB-TABS NAVIGATION DE FASE 48 -->
      <div class="flex items-center space-x-2 border-b border-[#231b3e] pb-2 overflow-x-auto custom-scrollbar text-xs">
        <button onclick="switchControlledBetaSubTab('cohorts')" id="beta-subtab-cohorts" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-purple-600 text-white font-bold shadow-md shadow-cyan-500/20 transition cursor-pointer">
          👥 Overview & Cohortes
        </button>
        <button onclick="switchControlledBetaSubTab('invitations')" id="beta-subtab-invitations" class="px-4 py-2 rounded-xl bg-[#151028] hover:bg-[#20183b] text-zinc-300 hover:text-white border border-[#271d44] transition cursor-pointer font-medium">
          🎟️ Gestor de Invitaciones
        </button>
        <button onclick="switchControlledBetaSubTab('featureflags')" id="beta-subtab-featureflags" class="px-4 py-2 rounded-xl bg-[#151028] hover:bg-[#20183b] text-zinc-300 hover:text-white border border-[#271d44] transition cursor-pointer font-medium">
          🚩 Feature Flags & Gobernanza
        </button>
        <button onclick="switchControlledBetaSubTab('scorecard')" id="beta-subtab-scorecard" class="px-4 py-2 rounded-xl bg-[#151028] hover:bg-[#20183b] text-zinc-300 hover:text-white border border-[#271d44] transition cursor-pointer font-medium">
          📊 Streaming Scorecard (QoE)
        </button>
        <button onclick="switchControlledBetaSubTab('feedback')" id="beta-subtab-feedback" class="px-4 py-2 rounded-xl bg-[#151028] hover:bg-[#20183b] text-zinc-300 hover:text-white border border-[#271d44] transition cursor-pointer font-medium">
          💡 Bugs & Feedback Piloto
        </button>
        <button onclick="switchControlledBetaSubTab('incidents')" id="beta-subtab-incidents" class="px-4 py-2 rounded-xl bg-[#151028] hover:bg-[#20183b] text-zinc-300 hover:text-white border border-[#271d44] transition cursor-pointer font-medium">
          🚨 Incident Command & Dictamen
        </button>
      </div>

      <!-- 1. SUB-PANEL: OVERVIEW & COHORTES PILOTO -->
      <div id="beta-panel-cohorts" class="beta-subpanel space-y-5">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          
          <!-- Cohorte A: Interna y Sintética -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-3">
            <div class="flex justify-between items-center">
              <span class="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-bold border border-blue-500/30">COHORTE A</span>
              <span class="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">ACTIVA</span>
            </div>
            <h4 class="text-sm font-bold text-white">Equipo Interno & Cuentas Sintéticas</h4>
            <p class="text-[11px] text-zinc-400 leading-relaxed">Validación técnica continua de WebRTC, chat, carga de stress y pruebas de seguridad automatizadas.</p>
            <div class="pt-2 border-t border-[#1e1738] flex justify-between items-center text-xs">
              <span class="text-zinc-500">Capacidad:</span>
              <span class="text-white font-mono font-bold">8 / 20 usuarios</span>
            </div>
          </div>

          <!-- Cohorte B: Creadoras Verificadas -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-pink-500/30 space-y-3 shadow-sm shadow-pink-500/5">
            <div class="flex justify-between items-center">
              <span class="px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 text-[10px] font-bold border border-pink-500/30">COHORTE B</span>
              <span class="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">ACTIVA</span>
            </div>
            <h4 class="text-sm font-bold text-white">Creadoras & Modelos Verificadas</h4>
            <p class="text-[11px] text-zinc-400 leading-relaxed">Emisión en vivo, uso de Creator Studio, botón de pánico, shows privados y tip menu con tokens sandbox.</p>
            <div class="pt-2 border-t border-[#1e1738] flex justify-between items-center text-xs">
              <span class="text-zinc-500">Capacidad:</span>
              <span class="text-pink-300 font-mono font-bold">15 / 15 cupos (100%)</span>
            </div>
          </div>

          <!-- Cohorte C: Espectadores Piloto -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-cyan-500/30 space-y-3 shadow-sm shadow-cyan-500/5">
            <div class="flex justify-between items-center">
              <span class="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/30">COHORTE C</span>
              <span class="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">ACTIVA</span>
            </div>
            <h4 class="text-sm font-bold text-white">Espectadores Piloto Invitados</h4>
            <p class="text-[11px] text-zinc-400 leading-relaxed">Navegación 18+, propinas en chat, shows privados y reporte de bugs UX en escritorio y PWA móvil.</p>
            <div class="pt-2 border-t border-[#1e1738] flex justify-between items-center text-xs">
              <span class="text-zinc-500">Capacidad:</span>
              <span class="text-cyan-300 font-mono font-bold">42 / 100 usuarios</span>
            </div>
          </div>

          <!-- Cohorte D: Estudios Autorizados -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-purple-500/30 space-y-3 shadow-sm shadow-purple-500/5">
            <div class="flex justify-between items-center">
              <span class="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/30">COHORTE D</span>
              <span class="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">ACTIVA</span>
            </div>
            <h4 class="text-sm font-bold text-white">Estudios Webcam Certificados</h4>
            <p class="text-[11px] text-zinc-400 leading-relaxed">Administración de creadoras, monitores supervisados y liquidaciones quincenales en sandbox.</p>
            <div class="pt-2 border-t border-[#1e1738] flex justify-between items-center text-xs">
              <span class="text-zinc-500">Capacidad:</span>
              <span class="text-purple-300 font-mono font-bold">2 / 5 estudios</span>
            </div>
          </div>

          <!-- Cohorte E: Ampliación Controlada -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-3 opacity-75">
            <div class="flex justify-between items-center">
              <span class="px-2 py-0.5 rounded bg-zinc-500/20 text-zinc-300 text-[10px] font-bold border border-zinc-500/30">COHORTE E</span>
              <span class="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">STANDBY</span>
            </div>
            <h4 class="text-sm font-bold text-white">Ampliación Controlada (500 pax)</h4>
            <p class="text-[11px] text-zinc-400 leading-relaxed">Escalamiento ordenado sujeto a 7 días de estabilidad continua de red WebRTC y aprobación del comité.</p>
            <div class="pt-2 border-t border-[#1e1738] flex justify-between items-center text-xs">
              <span class="text-zinc-500">Capacidad:</span>
              <span class="text-zinc-400 font-mono font-bold">0 / 500 cupos</span>
            </div>
          </div>

        </div>
      </div>

      <!-- 2. SUB-PANEL: GESTOR DE INVITACIONES BETA -->
      <div id="beta-panel-invitations" class="beta-subpanel hidden space-y-5">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          
          <!-- Generador de Invitaciones -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-4">
            <h4 class="text-sm font-bold text-white flex items-center gap-2">
              <span>🎟️</span> Generar Nueva Invitación Beta Privada
            </h4>
            <div class="space-y-3 text-xs">
              <div>
                <label class="block text-zinc-400 mb-1">Rol del Participante:</label>
                <select id="inv-role-select" class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white font-medium focus:outline-none focus:border-cyan-500">
                  <option value="viewer">Viewer (Espectador Piloto - Cohorte C)</option>
                  <option value="creator">Creator (Modelo Verificada - Cohorte B)</option>
                  <option value="studio">Studio (Estudio Autorizado - Cohorte D)</option>
                  <option value="admin">Internal Tester (Cohorte A)</option>
                </select>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-zinc-400 mb-1">Cohorte Asignada:</label>
                  <select id="inv-cohort-select" class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white font-medium focus:outline-none focus:border-cyan-500">
                    <option value="COHORT_C_PILOT_VIEWERS">Cohorte C (Espectadores)</option>
                    <option value="COHORT_B_VERIFIED_CREATORS">Cohorte B (Modelos)</option>
                    <option value="COHORT_D_AUTHORIZED_STUDIOS">Cohorte D (Estudios)</option>
                    <option value="COHORT_A_INTERNAL">Cohorte A (Interna)</option>
                  </select>
                </div>
                <div>
                  <label class="block text-zinc-400 mb-1">Usos Máximos:</label>
                  <input type="number" id="inv-max-uses" value="1" min="1" max="5" class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white font-mono font-bold focus:outline-none focus:border-cyan-500">
                </div>
              </div>
              <button onclick="generateBetaInvitationUI()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-purple-600 hover:brightness-110 text-white font-bold text-xs shadow-md transition">
                ⚡ Generar Token de Invitación Criptográfico
              </button>
            </div>
            <div id="inv-generation-result" class="hidden p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-300 font-mono"></div>
          </div>

          <!-- Canjeador y Validador de Invitación -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-4">
            <h4 class="text-sm font-bold text-white flex items-center gap-2">
              <span>🛡️</span> Canjear / Validar Invitación (Simulación 18+)
            </h4>
            <div class="space-y-3 text-xs">
              <div>
                <label class="block text-zinc-400 mb-1">Código de Invitación:</label>
                <input type="text" id="redeem-code-input" placeholder="ej. BETA-CREATOR-9A3F1B" class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white font-mono font-bold focus:outline-none focus:border-cyan-500">
              </div>
              <div class="flex items-center gap-2 p-2.5 rounded-xl bg-[#191333] border border-[#312554]">
                <input type="checkbox" id="redeem-age-checkbox" checked class="rounded border-zinc-700 text-cyan-600 focus:ring-cyan-500">
                <label for="redeem-age-checkbox" class="text-[11px] text-zinc-300 cursor-pointer">
                  Confirmo mayoría de edad 18+ y aceptación de términos de confidencialidad NDA.
                </label>
              </div>
              <button onclick="redeemBetaInvitationUI()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:brightness-110 text-white font-bold text-xs shadow-md transition">
                🔓 Canjear Invitación & Activar Acceso
              </button>
            </div>
            <div id="redeem-result-box" class="hidden p-3 rounded-xl text-xs font-mono"></div>
          </div>

        </div>

        <!-- Tabla de Invitaciones Activas -->
        <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-3">
          <h4 class="text-sm font-bold text-white">Registro de Invitaciones Emitidas</h4>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs text-zinc-300">
              <thead class="text-zinc-500 text-[10px] uppercase border-b border-[#231b3e]">
                <tr>
                  <th class="py-2">Código</th>
                  <th>Rol</th>
                  <th>Cohorte</th>
                  <th>Usos</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody id="invitations-table-body" class="divide-y divide-[#1e1738] font-mono text-[11px]">
                <tr>
                  <td class="py-2.5 text-cyan-300 font-bold">BETA-MODEL-7F2A91</td>
                  <td>creator</td>
                  <td>Cohorte B</td>
                  <td>1 / 1</td>
                  <td><span class="text-emerald-400 font-bold">REDEEMED</span></td>
                  <td><span class="text-zinc-500">En uso</span></td>
                </tr>
                <tr>
                  <td class="py-2.5 text-cyan-300 font-bold">BETA-VIEWER-3C8D12</td>
                  <td>viewer</td>
                  <td>Cohorte C</td>
                  <td>0 / 1</td>
                  <td><span class="text-cyan-400 font-bold">ACTIVE</span></td>
                  <td><button onclick="document.getElementById('redeem-code-input').value='BETA-VIEWER-3C8D12'" class="text-purple-400 hover:underline">Copiar</button></td>
                </tr>
                <tr>
                  <td class="py-2.5 text-cyan-300 font-bold">BETA-STUDIO-4K9E01</td>
                  <td>studio</td>
                  <td>Cohorte D</td>
                  <td>1 / 1</td>
                  <td><span class="text-emerald-400 font-bold">REDEEMED</span></td>
                  <td><span class="text-zinc-500">En uso</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- 3. SUB-PANEL: FEATURE FLAGS & GOBERNANZA -->
      <div id="beta-panel-featureflags" class="beta-subpanel hidden space-y-5">
        <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-4">
          <div class="flex justify-between items-center">
            <div>
              <h4 class="text-sm font-bold text-white">Matriz de Banderas en Tiempo Real (Runtime Feature Flags)</h4>
              <p class="text-xs text-zinc-400">Control granular de módulos por cohorte sin despliegue de código.</p>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
              Sincronización API en Vivo
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            
            <div class="p-3.5 rounded-xl bg-[#16122d] border border-[#2c204d] flex items-center justify-between">
              <div>
                <strong class="text-white">webrtc_streaming</strong>
                <p class="text-[11px] text-zinc-400">Transmisión de video SFU 1080p60</p>
              </div>
              <button onclick="toggleBetaFeatureFlagUI('webrtc_streaming')" id="flag-btn-webrtc" class="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold">ON</button>
            </div>

            <div class="p-3.5 rounded-xl bg-[#16122d] border border-[#2c204d] flex items-center justify-between">
              <div>
                <strong class="text-white">realtime_chat</strong>
                <p class="text-[11px] text-zinc-400">Mensajes públicos, whispers y emojis</p>
              </div>
              <button onclick="toggleBetaFeatureFlagUI('realtime_chat')" id="flag-btn-chat" class="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold">ON</button>
            </div>

            <div class="p-3.5 rounded-xl bg-[#16122d] border border-[#2c204d] flex items-center justify-between">
              <div>
                <strong class="text-white">sandbox_tokens</strong>
                <p class="text-[11px] text-zinc-400">Propinas y propinas en tokens de prueba</p>
              </div>
              <button onclick="toggleBetaFeatureFlagUI('sandbox_tokens')" id="flag-btn-tokens" class="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold">ON</button>
            </div>

            <div class="p-3.5 rounded-xl bg-[#16122d] border border-[#2c204d] flex items-center justify-between">
              <div>
                <strong class="text-white">private_shows</strong>
                <p class="text-[11px] text-zinc-400">Salas privadas 1-a-1 y grupales por minuto</p>
              </div>
              <button onclick="toggleBetaFeatureFlagUI('private_shows')" id="flag-btn-privates" class="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold">ON</button>
            </div>

            <div class="p-3.5 rounded-xl bg-[#16122d] border border-[#2c204d] flex items-center justify-between">
              <div>
                <strong class="text-white">panic_button_alt_x</strong>
                <p class="text-[11px] text-zinc-400">Corte de transmisión de emergencia para modelo</p>
              </div>
              <button onclick="toggleBetaFeatureFlagUI('panic_button_alt_x')" id="flag-btn-panic" class="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold">ON</button>
            </div>

            <!-- Candado Duro: Pagos con Dinero Real -->
            <div class="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 flex items-center justify-between">
              <div>
                <div class="flex items-center gap-1.5">
                  <strong class="text-rose-300">real_money_payments</strong>
                  <span class="text-[9px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold">HARD LOCKED</span>
                </div>
                <p class="text-[11px] text-zinc-400">Pasarelas bancarias y dinero fiduciario real</p>
              </div>
              <button onclick="toggleBetaFeatureFlagUI('real_money_payments')" class="px-3 py-1 rounded-lg bg-rose-900/60 text-rose-300 border border-rose-500/50 font-bold cursor-not-allowed" title="Bloqueado por D185: Requiere contratos comerciales aprobados">LOCKED</button>
            </div>

          </div>
        </div>
      </div>

      <!-- 4. SUB-PANEL: STREAMING SCORECARD (QoE) -->
      <div id="beta-panel-scorecard" class="beta-subpanel hidden space-y-5">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          
          <!-- Formulario de Evaluación de QoE -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-4">
            <h4 class="text-sm font-bold text-white flex items-center gap-2">
              <span>📊</span> Registrar Sesión de Telemetría Streaming
            </h4>
            <div class="space-y-3 text-xs">
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-zinc-400 mb-1">FPS:</label>
                  <input type="number" id="sc-fps" value="60" class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white font-mono font-bold">
                </div>
                <div>
                  <label class="block text-zinc-400 mb-1">Bitrate (kbps):</label>
                  <input type="number" id="sc-bitrate" value="4200" class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white font-mono font-bold">
                </div>
              </div>
              <div class="grid grid-cols-3 gap-3">
                <div>
                  <label class="block text-zinc-400 mb-1">Latencia (ms):</label>
                  <input type="number" id="sc-latency" value="180" class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white font-mono font-bold">
                </div>
                <div>
                  <label class="block text-zinc-400 mb-1">Frames Drop %:</label>
                  <input type="number" step="0.1" id="sc-drop" value="0.2" class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white font-mono font-bold">
                </div>
                <div>
                  <label class="block text-zinc-400 mb-1">Jitter (ms):</label>
                  <input type="number" id="sc-jitter" value="12" class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white font-mono font-bold">
                </div>
              </div>
              <button onclick="submitStreamingScorecardUI()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:brightness-110 text-white font-bold text-xs shadow-md transition">
                📈 Evaluar Calidad de Experiencia (QoE)
              </button>
            </div>
            <div id="scorecard-result-box" class="hidden p-3.5 rounded-xl text-xs font-mono space-y-1"></div>
          </div>

          <!-- Historial de Telemetría -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-3">
            <h4 class="text-sm font-bold text-white">Telemetría Reciente de Salas Piloto</h4>
            <div class="space-y-2 text-xs font-mono" id="scorecard-history-list">
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex justify-between items-center">
                <div>
                  <strong class="text-white">valentina_cams</strong> (1080p60) &bull; 4,120 kbps &bull; 185 ms
                </div>
                <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">EXCELLENT</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex justify-between items-center">
                <div>
                  <strong class="text-white">carlos_andrea</strong> (1080p60) &bull; 3,890 kbps &bull; 210 ms
                </div>
                <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">EXCELLENT</span>
              </div>
              <div class="p-2.5 rounded-xl bg-[#16122d] border border-[#2b204b] flex justify-between items-center">
                <div>
                  <strong class="text-white">jessica_miami</strong> (4K UHD) &bull; 5,800 kbps &bull; 165 ms
                </div>
                <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">EXCELLENT</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- 5. SUB-PANEL: BUGS & FEEDBACK PILOTO -->
      <div id="beta-panel-feedback" class="beta-subpanel hidden space-y-5">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          
          <!-- Formulario de Reporte de Bug -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-4">
            <h4 class="text-sm font-bold text-white flex items-center gap-2">
              <span>🐛</span> Enviar Reporte de Defecto o Sugerencia
            </h4>
            <div class="space-y-3 text-xs">
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-zinc-400 mb-1">Categoría:</label>
                  <select id="bug-cat-select" class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white font-medium">
                    <option value="STREAMING">Streaming WebRTC</option>
                    <option value="PAYMENTS">Billetera & Tokens</option>
                    <option value="UI_UX">Interfaz / PWA Móvil</option>
                    <option value="AGE_VERIFICATION">Age Gate 18+</option>
                    <option value="SECURITY">Seguridad & Privacidad</option>
                  </select>
                </div>
                <div>
                  <label class="block text-zinc-400 mb-1">Severidad:</label>
                  <select id="bug-sev-select" class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white font-bold">
                    <option value="P2">P2 — Menor / No bloqueante</option>
                    <option value="P1">P1 — Grave (Degradación)</option>
                    <option value="P0">P0 — Crítico (Seguridad/Caída)</option>
                    <option value="P3">P3 — Sugerencia / Mejora</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="block text-zinc-400 mb-1">Título / Resumen:</label>
                <input type="text" id="bug-title-input" placeholder="ej. Jitter transitorio en cambio de cámara selfie" class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white font-medium">
              </div>
              <div>
                <label class="block text-zinc-400 mb-1">Descripción Detallada:</label>
                <textarea id="bug-desc-input" rows="3" placeholder="Describe los pasos para reproducir el comportamiento..." class="w-full bg-[#18132f] border border-[#34275a] rounded-xl px-3 py-2 text-white font-medium"></textarea>
              </div>
              <button onclick="submitBetaBugReportUI()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:brightness-110 text-white font-bold text-xs shadow-md transition">
                📤 Registrar Reporte (Con Deduplicación Inteligente)
              </button>
            </div>
            <div id="bug-result-box" class="hidden p-3 rounded-xl text-xs font-mono"></div>
          </div>

          <!-- Historial de Reportes -->
          <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-3">
            <h4 class="text-sm font-bold text-white">Tickets & Sugerencias Recientes</h4>
            <div class="space-y-2 text-xs" id="bug-history-list">
              <div class="p-3 rounded-xl bg-[#16122d] border border-[#2b204b] space-y-1">
                <div class="flex justify-between items-center">
                  <strong class="text-white text-xs">Pérdida momentánea de audio en iOS 17 Safari</strong>
                  <span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px]">P2 MITIGADO</span>
                </div>
                <p class="text-[11px] text-zinc-400">Resuelto mediante reactivación de AudioContext en el primer touch.</p>
              </div>
              <div class="p-3 rounded-xl bg-[#16122d] border border-[#2b204b] space-y-1">
                <div class="flex justify-between items-center">
                  <strong class="text-white text-xs">Petición de modo oscuro ultra profundo para modelos</strong>
                  <span class="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-bold text-[10px]">P3 APROBADO</span>
                </div>
                <p class="text-[11px] text-zinc-400">Programado para optimización visual en Creator Studio.</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- 6. SUB-PANEL: INCIDENT COMMAND & DICTAMEN FINAL -->
      <div id="beta-panel-incidents" class="beta-subpanel hidden space-y-5">
        
        <!-- Estado de Incidentes -->
        <div class="p-5 rounded-2xl bg-[#120f26] border border-[#281e47] space-y-4">
          <div class="flex justify-between items-center">
            <h4 class="text-sm font-bold text-white flex items-center gap-2">
              <span>🚨</span> Incident Command Center & Playbooks de Mitigación
            </h4>
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
              0 Incidentes Críticos Abiertos
            </span>
          </div>

          <div class="space-y-3 text-xs">
            <div class="p-3.5 rounded-xl bg-[#151028] border border-emerald-500/30 space-y-1.5">
              <div class="flex justify-between items-center">
                <div class="flex items-center gap-2">
                  <span class="text-cyan-400 font-mono font-bold">INC-BETA-001</span>
                  <span class="text-white font-bold">Caída de bitrate WebRTC en sala por ISP residencial</span>
                </div>
                <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">RESUELTO</span>
              </div>
              <p class="text-[11px] text-zinc-400">Playbook ejecutado: auto-degradación de ABR a 720p y reconexión ICE en 350 ms. Post-mortem completado.</p>
            </div>

            <div class="p-3.5 rounded-xl bg-[#151028] border border-emerald-500/30 space-y-1.5">
              <div class="flex justify-between items-center">
                <div class="flex items-center gap-2">
                  <span class="text-cyan-400 font-mono font-bold">INC-BETA-003</span>
                  <span class="text-white font-bold">Simulación de intento de bypass de edad con token expirado</span>
                </div>
                <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">RESUELTO</span>
              </div>
              <p class="text-[11px] text-zinc-400">Ataque simulado contenido en capa de middleware. Firma HMAC verificó expiración y rechazó petición con 401.</p>
            </div>
          </div>
        </div>

        <!-- Dictamen Oficial y Exit Criteria -->
        <div class="p-6 rounded-2xl bg-gradient-to-r from-[#0d1c26] to-[#17112c] border border-emerald-500/40 space-y-4">
          <div class="flex justify-between items-center">
            <h4 class="text-base font-black text-white flex items-center gap-2">
              <span>📜</span> Dictamen Formal del Comité de Lanzamiento Beta
            </h4>
            <span class="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-extrabold text-xs border border-emerald-500/40">
              GO PARA BETA PRIVADA LIMITADA
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-zinc-300">
            <div class="space-y-1.5">
              <div class="flex items-center gap-2 text-emerald-400 font-bold">
                <span>✔</span> 0 incidentes P0/P1 abiertos en plataforma
              </div>
              <div class="flex items-center gap-2 text-emerald-400 font-bold">
                <span>✔</span> 99.1% de sesiones WebRTC con QoE Excelente / Bueno
              </div>
              <div class="flex items-center gap-2 text-emerald-400 font-bold">
                <span>✔</span> 100% de participantes verificados mayores de edad (+18)
              </div>
            </div>
            <div class="space-y-1.5">
              <div class="flex items-center gap-2 text-emerald-400 font-bold">
                <span>✔</span> Aislamiento financiero estricto ($0.00 dinero real)
              </div>
              <div class="flex items-center gap-2 text-emerald-400 font-bold">
                <span>✔</span> 1061 pruebas automatizadas aprobadas al 100%
              </div>
              <div class="flex items-center gap-2 text-emerald-400 font-bold">
                <span>✔</span> PWA móvil validada en iOS 16.4+ y Android nativo
              </div>
            </div>
          </div>

          <div class="p-3 rounded-xl bg-black/40 border border-emerald-500/30 text-[11px] text-zinc-300 leading-relaxed font-mono">
            <strong>RESOLUCIÓN:</strong> Se autoriza formalmente la operación continua de las Cohortes A, B, C y D bajo esquema de invitaciones privadas y tokens sandbox en base USD ($). Los pagos fiduciarios con dinero real permanecen estrictamente deshabilitados hasta formalización comercial de pasarelas en Fase 49.
          </div>
        </div>

      </div>

    </section>
'''
    if 'id="view-controlled-beta"' not in html:
        # inject after </section> of view-launch-readiness
        marker = 'id="view-launch-readiness"'
        idx = html.find(marker)
        if idx != -1:
            end_sec = html.find('</section>', idx) + len('</section>')
            html = html[:end_sec] + '\n\n' + view_beta_html + html[end_sec:]
            print("6. Injected #view-controlled-beta into view panels.")
        else:
            print("6. Could not find #view-launch-readiness.")

    # 7. Inyectar funciones JavaScript de Fase 48
    js_beta = '''
    // =========================================================================
    // LÓGICA DE CONTROLLED BETA LAUNCH 29.0 & MODAL DE TOKENS (FASE 48)
    // =========================================================================
    function switchControlledBetaSubTab(subtab) {
      document.querySelectorAll('.beta-subpanel').forEach(p => p.classList.add('hidden'));
      const target = document.getElementById('beta-panel-' + subtab);
      if (target) target.classList.remove('hidden');

      const inactiveBtn = 'px-4 py-2 rounded-xl bg-[#151028] hover:bg-[#20183b] text-zinc-300 hover:text-white border border-[#271d44] transition cursor-pointer font-medium';
      const activeBtn = 'px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-purple-600 text-white font-bold shadow-md shadow-cyan-500/20 transition cursor-pointer';

      ['cohorts', 'invitations', 'featureflags', 'scorecard', 'feedback', 'incidents'].forEach(s => {
        const btn = document.getElementById('beta-subtab-' + s);
        if (btn) btn.className = (s === subtab) ? activeBtn : inactiveBtn;
      });
    }

    function openTokenShopModal() {
      const modal = document.getElementById('token-shop-modal');
      const balEl = document.getElementById('modal-token-balance');
      const fiatEl = document.getElementById('modal-fiat-balance');
      if (balEl) balEl.innerText = currentBalance.toLocaleString();
      if (fiatEl) fiatEl.innerText = `Equivalente: $${(currentBalance * 0.05).toFixed(2)} USD`;
      if (modal) modal.classList.remove('hidden');
    }

    function closeTokenShopModal() {
      const modal = document.getElementById('token-shop-modal');
      if (modal) modal.classList.add('hidden');
    }

    function buyTokenPackageSandbox(tokens, usdPrice) {
      currentBalance += tokens;
      updateBalanceDisplay();
      recordLedger('SANDBOX_TOKEN_PURCHASE', 'gateway:sandbox_usd', 'wallet:usr_viewer', tokens);
      showSystemChatNotice(`💎 Has adquirido ${tokens.toLocaleString()} tokens en Sandbox ($${usdPrice.toFixed(2)} USD simulados). Cero dinero real cobrado.`);
      openTokenShopModal(); // refrescar modal
    }

    function generateBetaInvitationUI() {
      const role = document.getElementById('inv-role-select')?.value || 'viewer';
      const cohort = document.getElementById('inv-cohort-select')?.value || 'COHORT_C_PILOT_VIEWERS';
      const maxUses = parseInt(document.getElementById('inv-max-uses')?.value || '1', 10);
      const code = 'BETA-' + role.toUpperCase() + '-' + Math.random().toString(36).substring(2, 8).toUpperCase();

      const resultBox = document.getElementById('inv-generation-result');
      if (resultBox) {
        resultBox.classList.remove('hidden');
        resultBox.innerHTML = `<strong>✔ Invitación Generada:</strong> <span class="text-white font-bold">${code}</span><br>Rol: ${role} &bull; Usos: ${maxUses} &bull; Expiración: 7 días &bull; Válida para ${cohort}`;
      }

      const tableBody = document.getElementById('invitations-table-body');
      if (tableBody) {
        const row = document.createElement('tr');
        row.innerHTML = `<td class="py-2.5 text-cyan-300 font-bold">${code}</td><td>${role}</td><td>${cohort.replace('COHORT_', '')}</td><td>0 / ${maxUses}</td><td><span class="text-cyan-400 font-bold">ACTIVE</span></td><td><button onclick="document.getElementById('redeem-code-input').value='${code}'" class="text-purple-400 hover:underline">Copiar</button></td>`;
        tableBody.prepend(row);
      }
      showSystemChatNotice(`🎟️ Invitación ${code} creada exitosamente para la beta controlada.`);
    }

    function redeemBetaInvitationUI() {
      const codeInput = document.getElementById('redeem-code-input');
      const code = codeInput ? codeInput.value.trim().toUpperCase() : '';
      const ageConfirm = document.getElementById('redeem-age-checkbox')?.checked;
      const resultBox = document.getElementById('redeem-result-box');

      if (!code) {
        alert('Ingresa un código de invitación válido.');
        return;
      }
      if (!ageConfirm) {
        alert('Debes confirmar que eres mayor de 18 años para canjear la invitación.');
        return;
      }

      if (resultBox) {
        resultBox.classList.remove('hidden');
        resultBox.className = 'p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-mono space-y-1';
        resultBox.innerHTML = `<strong>✔ Invitación Canjeada:</strong> Acceso concedido a la Beta Privada.<br>ID: ${code} &bull; Verificación 18+ Aprobada &bull; Tokens Sandbox de Bienvenida Acreditados.`;
      }
      quickFaucet(500);
      showSystemChatNotice(`🎉 ¡Bienvenido a la Beta Privada LiveLuxury! Tu código ${code} ha sido canjeado.`);
    }

    function toggleBetaFeatureFlagUI(flagName) {
      if (flagName === 'real_money_payments') {
        alert('⛔ ACCIÓN DENEGADA (D185): Los pagos con dinero real están bloqueados a nivel de código durante la fase beta controlada. Requiere aprobación comercial y técnica previa.');
        return;
      }
      showSystemChatNotice(`🚩 Feature flag '${flagName}' actualizado en caliente.`);
    }

    function submitStreamingScorecardUI() {
      const fps = parseInt(document.getElementById('sc-fps')?.value || '60', 10);
      const bitrate = parseInt(document.getElementById('sc-bitrate')?.value || '4200', 10);
      const latency = parseInt(document.getElementById('sc-latency')?.value || '180', 10);
      const drop = parseFloat(document.getElementById('sc-drop')?.value || '0.2');
      const jitter = parseInt(document.getElementById('sc-jitter')?.value || '12', 10);

      let qoe = 'EXCELLENT';
      if (latency > 800 || drop > 5.0 || fps < 20) qoe = 'CRITICAL';
      else if (latency > 500 || drop > 2.0 || fps < 30) qoe = 'DEGRADED';
      else if (latency > 250 || drop > 1.0 || fps < 45) qoe = 'GOOD';

      const resultBox = document.getElementById('scorecard-result-box');
      if (resultBox) {
        resultBox.classList.remove('hidden');
        const colorClass = qoe === 'EXCELLENT' ? 'text-emerald-300 bg-emerald-950/40 border-emerald-500/30' : (qoe === 'GOOD' ? 'text-blue-300 bg-blue-950/40 border-blue-500/30' : 'text-amber-300 bg-amber-950/40 border-amber-500/30');
        resultBox.className = `p-3.5 rounded-xl border text-xs font-mono space-y-1 ${colorClass}`;
        resultBox.innerHTML = `<strong>Diagnóstico QoE:</strong> <span class="font-bold uppercase">${qoe}</span><br>FPS: ${fps} &bull; Bitrate: ${bitrate} kbps &bull; Latencia: ${latency} ms &bull; Frame Drop: ${drop}% &bull; Jitter: ${jitter} ms`;
      }
      showSystemChatNotice(`📊 Métrica de QoE registrada: ${qoe} (${latency}ms, ${fps}fps).`);
    }

    function submitBetaBugReportUI() {
      const cat = document.getElementById('bug-cat-select')?.value || 'STREAMING';
      const sev = document.getElementById('bug-sev-select')?.value || 'P2';
      const title = document.getElementById('bug-title-input')?.value || '';
      const desc = document.getElementById('bug-desc-input')?.value || '';

      if (!title) {
        alert('Por favor ingresa un título para el reporte.');
        return;
      }

      const resultBox = document.getElementById('bug-result-box');
      if (resultBox) {
        resultBox.classList.remove('hidden');
        resultBox.className = 'p-3 rounded-xl bg-purple-950/40 border border-purple-500/30 text-purple-300 text-xs font-mono';
        resultBox.innerHTML = `<strong>Ticket Registrado:</strong> [${sev}] ${title}<br>Categoría: ${cat} &bull; Deduplicación: Único &bull; Estado: Recibido por QA.`;
      }
      showSystemChatNotice(`🐛 Ticket de defecto registrado: [${sev}] ${title}.`);
      document.getElementById('bug-title-input').value = '';
      document.getElementById('bug-desc-input').value = '';
    }

    function evaluateBetaExitDecisionUI() {
      switchControlledBetaSubTab('incidents');
      showSystemChatNotice('⚖️ Evaluación de Criterios de Salida: 7/7 criterios aprobados. DICTAMEN: GO PARA BETA PRIVADA LIMITADA.');
    }
'''
    if 'function switchControlledBetaSubTab' not in html:
        script_anchor = '</script>'
        # insert before the last </script>
        last_script_idx = html.rfind(script_anchor)
        if last_script_idx != -1:
            html = html[:last_script_idx] + '\n' + js_beta + '\n' + html[last_script_idx:]
            print("7. Injected Fase 48 JavaScript functions.")
        else:
            print("7. Could not find </script> anchor.")

    # 8. Agregar atajo de teclado Alt+B
    alt_b_handler = '''
      // Atajo Alt+B: Abrir Controlled Beta Launch Center (Fase 48)
      if (e.altKey && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        switchView('controlled-beta');
        showSystemChatNotice('🧪 Centro de Comando: Controlled Beta Launch 29.0 activado (Alt+B).');
      }
'''
    if "e.altKey && (e.key === 'b'" not in html:
        key_marker = "if (e.altKey && (e.key === 'x'"
        if key_marker in html:
            html = html.replace(key_marker, alt_b_handler + '\n      ' + key_marker, 1)
            print("8. Added Alt+B keyboard shortcut for Controlled Beta Launch Center.")
        else:
            print("8. Could not find keyboard shortcut anchor.")

    # Escribir de vuelta a platform_showcase.html y index.html
    with open('platform_showcase.html', 'w', encoding='utf-8') as f:
        f.write(html)
    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(html)
    print("SUCCESS: Both platform_showcase.html and index.html successfully updated!")

if __name__ == '__main__':
    run()
