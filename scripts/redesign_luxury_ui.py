# -*- coding: utf-8 -*-
"""
Script para transformar la interfaz visual en un diseño premium original (LiveLuxury):
- Desvincular totalmente la apariencia de Chaturbate en header, navegación, categorías y footer.
- Eliminar la preeminencia/bloqueo de 'co Colombia' y reemplazar por selector internacional limpio.
- Modernizar el footer eliminando el bloque SEO arcaico con pipes y términos como 'Swag'.
- Diversificar las tarjetas de modelos del catálogo a nivel internacional.
- Sincronizar simétricamente en index.html y platform_showcase.html.
"""

import sys
import re

def process_file(file_path):
    print(f"Procesando {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Rediseño de la Barra de Navegación Principal (Header Nav)
    old_nav = '''      <!-- Navegación Principal Segmentada Luxury: INICIO, DESCUBRIR, ETIQUETAS, SHOWS PRIVADOS, SIGUIENDO -->
      <div class="flex items-center space-x-1.5 p-1 rounded-2xl bg-[#140f28]/70 border border-[#261c42]/60 shadow-inner">
        <button onclick="switchMainTab('inicio')" id="tab-nav-inicio" class="main-nav-tab px-3.5 py-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer flex items-center gap-2 text-xs font-medium" title="Sala de Transmisión Principal en Vivo de Valentina Restrepo (#view-room)">
          <span class="text-sm">✨</span>
          <span>Inicio</span>
        </button>
        <button onclick="switchMainTab('descubrir')" id="tab-nav-descubrir" class="main-nav-tab px-3.5 py-1.5 rounded-xl text-white font-bold bg-gradient-to-r from-purple-600/35 via-pink-600/30 to-purple-600/35 border border-pink-500/50 shadow-[0_0_14px_rgba(236,72,153,0.3)] transition-all cursor-pointer flex items-center gap-2 text-xs" title="Directorio completo de modelos en vivo con contador de salas activas">
          <span class="text-sm">🧭</span>
          <span>Descubrir</span>
        </button>
        <button onclick="switchMainTab('etiquetas')" id="tab-nav-etiquetas" class="main-nav-tab px-3.5 py-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer flex items-center gap-2 text-xs font-medium" title="Explorador de Nube de Etiquetas Moderadas">
          <span class="text-sm">🏷️</span>
          <span>Etiquetas</span>
        </button>
        <button onclick="switchMainTab('privados')" id="tab-nav-privados" class="main-nav-tab px-3.5 py-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer flex items-center gap-2 text-xs font-medium" title="Directorio de shows privados con filtros activos">
          <span class="text-sm">🔒</span>
          <span>Shows Privados</span>
          <span class="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">VIP</span>
        </button>
        <button onclick="switchMainTab('siguiendo')" id="tab-nav-siguiendo" class="main-nav-tab px-3.5 py-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer flex items-center gap-2 text-xs font-medium" title="Filtra exclusivamente tus modelos seguidas">
          <span class="text-sm">❤️</span>
          <span>Siguiendo</span>
          <span class="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30 font-bold">1/15</span>
        </button>
      </div>'''

    new_nav = '''      <!-- Navegación Principal LiveLuxury: EN VIVO, EXPLORAR SALAS, TENDENCIAS, SALAS PRIVADAS VIP, SIGUIENDO -->
      <div class="flex items-center space-x-1.5 p-1 rounded-2xl bg-[#130e26]/80 border border-[#271d47]/70 shadow-inner">
        <button onclick="switchMainTab('inicio')" id="tab-nav-inicio" class="main-nav-tab px-3.5 py-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer flex items-center gap-2 text-xs font-semibold" title="Transmisión Principal en Vivo (#view-room)">
          <span class="text-sm">✨</span>
          <span>En Vivo</span>
        </button>
        <button onclick="switchMainTab('descubrir')" id="tab-nav-descubrir" class="main-nav-tab px-3.5 py-1.5 rounded-xl text-white font-bold bg-gradient-to-r from-purple-600/35 via-pink-600/30 to-purple-600/35 border border-pink-500/50 shadow-[0_0_14px_rgba(236,72,153,0.3)] transition-all cursor-pointer flex items-center gap-2 text-xs" title="Directorio Global de Salas en Vivo">
          <span class="text-sm">🧭</span>
          <span>Explorar Salas</span>
        </button>
        <button onclick="switchMainTab('etiquetas')" id="tab-nav-etiquetas" class="main-nav-tab px-3.5 py-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer flex items-center gap-2 text-xs font-semibold" title="Tendencias & Categorías">
          <span class="text-sm">🏷️</span>
          <span>Tendencias</span>
        </button>
        <button onclick="switchMainTab('privados')" id="tab-nav-privados" class="main-nav-tab px-3.5 py-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer flex items-center gap-2 text-xs font-semibold" title="Salas Privadas VIP 1-a-1 y Grupales">
          <span class="text-sm">🔒</span>
          <span>Salas Privadas VIP</span>
          <span class="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold uppercase tracking-wider">VIP</span>
        </button>
        <button onclick="switchMainTab('siguiendo')" id="tab-nav-siguiendo" class="main-nav-tab px-3.5 py-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer flex items-center gap-2 text-xs font-semibold" title="Creadores en tu lista de seguimiento">
          <span class="text-sm">❤️</span>
          <span>Siguiendo</span>
          <span class="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30 font-bold">1/15</span>
        </button>
      </div>'''

    if old_nav in html:
        html = html.replace(old_nav, new_nav)
        print("✓ Barra de Navegación Principal actualizada.")
    else:
        print("! Advertencia: old_nav no encontrado exactamente.")

    # 2. Rediseño de la Sub-barra de Categorías & Filtro Geográfico Regional
    old_subbar = '''      <!-- Categorías de Género con micro-cápsulas interactivas Luxury -->
      <div class="flex items-center space-x-2 text-xs font-medium overflow-x-auto custom-scrollbar py-0.5">
        <button onclick="filterGenre('all')" id="genre-all" class="genre-pill px-3 py-1.5 rounded-xl bg-[#140f25] hover:bg-[#1e1738] text-zinc-300 hover:text-white border border-[#2a1e45] text-xs flex items-center gap-1.5 transition-all cursor-pointer font-medium">
          <span>✨</span> Todos
        </button>
        <button onclick="filterGenre('chicas')" id="genre-chicas" class="genre-pill px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold shadow-md shadow-pink-500/30 border border-pink-400/40 text-xs flex items-center gap-1.5 transition-all cursor-pointer">
          <span>💃</span> Chicas
        </button>
        <button onclick="filterGenre('parejas')" id="genre-parejas" class="genre-pill px-3 py-1.5 rounded-xl bg-[#140f25] hover:bg-[#1e1738] text-zinc-300 hover:text-white border border-[#2a1e45] text-xs flex items-center gap-1.5 transition-all cursor-pointer font-medium">
          <span>💋</span> Parejas
        </button>
        <button onclick="filterGenre('chicos')" id="genre-chicos" class="genre-pill px-3 py-1.5 rounded-xl bg-[#140f25] hover:bg-[#1e1738] text-zinc-300 hover:text-white border border-[#2a1e45] text-xs flex items-center gap-1.5 transition-all cursor-pointer font-medium">
          <span>🕺</span> Chicos
        </button>
        <button onclick="filterGenre('trans')" id="genre-trans" class="genre-pill px-3 py-1.5 rounded-xl bg-[#140f25] hover:bg-[#1e1738] text-zinc-300 hover:text-white border border-[#2a1e45] text-xs flex items-center gap-1.5 transition-all cursor-pointer font-medium">
          <span>⚧️</span> Trans
        </button>
      </div>

      <!-- Filtros Secundarios y Región -->
      <div class="flex items-center gap-2.5 text-[11px] overflow-x-auto py-0.5">
        <div class="flex items-center space-x-1.5">
          <button onclick="filterSubTab('all')" id="subfilter-all" class="subfilter-pill px-2.5 py-1 rounded-xl bg-gradient-to-r from-purple-600/30 to-purple-600/20 text-white font-bold border border-purple-500/40 shadow-sm shadow-purple-500/20 transition-all cursor-pointer">
            ✨ Todas
          </button>
          <button onclick="filterSubTab('new')" id="subfilter-new" class="subfilter-pill px-2.5 py-1 rounded-xl bg-[#151027] text-zinc-300 hover:text-white border border-[#2b2146] hover:border-purple-500/30 transition-all cursor-pointer">
            🆕 Nuevas
          </button>
          <button onclick="filterSubTab('hd')" id="subfilter-hd" class="subfilter-pill px-2.5 py-1 rounded-xl bg-[#151027] text-emerald-400 font-bold border border-emerald-500/30 hover:bg-emerald-950/20 transition-all cursor-pointer">
            🎥 1080p/4K
          </button>
          <button onclick="filterSubTab('lovense')" id="subfilter-lovense" class="subfilter-pill px-2.5 py-1 rounded-xl bg-[#151027] text-pink-400 font-bold border border-pink-500/30 hover:bg-pink-950/20 transition-all cursor-pointer">
            💗 Lovense
          </button>
        </div>

        <!-- Selector Geográfico Regional (Global & Países) -->
        <div class="flex items-center gap-2">
          <div class="relative">
            <select onchange="filterByRegion(this.value)" id="cb-region-select" class="bg-[#151027] border border-[#2d2248] text-zinc-200 text-[11px] rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-purple-500 shadow-sm cursor-pointer">
              <option value="all" selected>🌐 Global (Todas las regiones)</option>
              <option value="norteamerica">🇺🇸 Norteamérica</option>
              <option value="sudamerica">🌎 Sudamérica</option>
              <option value="europa">🇪🇺 Europa y Rusia</option>
              <option value="asia">🌏 Asia</option>
              <option value="otras">🌍 Otras regiones</option>
              <optgroup label="Países Disponibles (Filtro Internacional)">
                <option value="colombia">🇨🇴 co Colombia</option>
                <option value="estados_unidos">🇺🇸 us Estados Unidos</option>
                <option value="espana">🇪🇸 es España</option>
                <option value="mexico">🇲🇽 mx México</option>
                <option value="brasil">🇧🇷 br Brasil</option>
                <option value="argentina">🇦🇷 ar Argentina</option>
                <option value="reino_unido">🇬🇧 gb Reino Unido</option>
                <option value="francia">🇫🇷 fr Francia</option>
              </optgroup>
            </select>
          </div>
          <div class="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-[11px]">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]"></span>
            <span class="text-zinc-300 font-medium"><strong class="text-white font-bold" id="cb-active-rooms-count">42</strong> salas en vivo</span>
          </div>
        </div>
      </div>'''

    new_subbar = '''      <!-- Categorías de Creadores con Chips Glassmorphism Luxury -->
      <div class="flex items-center space-x-2 text-xs font-medium overflow-x-auto custom-scrollbar py-0.5">
        <button onclick="filterGenre('all')" id="genre-all" class="genre-pill px-3.5 py-1.5 rounded-xl bg-[#130e26] hover:bg-[#1f173c] text-zinc-300 hover:text-white border border-[#2a1d47] text-xs flex items-center gap-2 transition-all cursor-pointer font-medium">
          <span>✨</span> Todos
        </button>
        <button onclick="filterGenre('chicas')" id="genre-chicas" class="genre-pill px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold shadow-md shadow-pink-500/30 border border-pink-400/50 text-xs flex items-center gap-2 transition-all cursor-pointer">
          <span>💃</span> Creadoras
        </button>
        <button onclick="filterGenre('parejas')" id="genre-parejas" class="genre-pill px-3.5 py-1.5 rounded-xl bg-[#130e26] hover:bg-[#1f173c] text-zinc-300 hover:text-white border border-[#2a1d47] text-xs flex items-center gap-2 transition-all cursor-pointer font-medium">
          <span>💋</span> Parejas
        </button>
        <button onclick="filterGenre('chicos')" id="genre-chicos" class="genre-pill px-3.5 py-1.5 rounded-xl bg-[#130e26] hover:bg-[#1f173c] text-zinc-300 hover:text-white border border-[#2a1d47] text-xs flex items-center gap-2 transition-all cursor-pointer font-medium">
          <span>🕺</span> Creadores
        </button>
        <button onclick="filterGenre('trans')" id="genre-trans" class="genre-pill px-3.5 py-1.5 rounded-xl bg-[#130e26] hover:bg-[#1f173c] text-zinc-300 hover:text-white border border-[#2a1d47] text-xs flex items-center gap-2 transition-all cursor-pointer font-medium">
          <span>⚧️</span> Diversidad
        </button>
      </div>

      <!-- Filtros de Calidad y Selector Geográfico Internacional -->
      <div class="flex items-center gap-3 text-[11px] overflow-x-auto py-0.5">
        <div class="flex items-center space-x-1.5">
          <button onclick="filterSubTab('all')" id="subfilter-all" class="subfilter-pill px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600/30 to-purple-600/20 text-white font-bold border border-purple-500/40 shadow-sm shadow-purple-500/20 transition-all cursor-pointer">
            ✨ Destacadas
          </button>
          <button onclick="filterSubTab('new')" id="subfilter-new" class="subfilter-pill px-3 py-1.5 rounded-xl bg-[#140e28] text-zinc-300 hover:text-white border border-[#2a1d48] hover:border-purple-500/40 transition-all cursor-pointer">
            🆕 Nuevos Talentos
          </button>
          <button onclick="filterSubTab('hd')" id="subfilter-hd" class="subfilter-pill px-3 py-1.5 rounded-xl bg-[#140e28] text-emerald-400 font-bold border border-emerald-500/30 hover:bg-emerald-950/20 transition-all cursor-pointer">
            🎥 4K Ultra HD
          </button>
          <button onclick="filterSubTab('lovense')" id="subfilter-lovense" class="subfilter-pill px-3 py-1.5 rounded-xl bg-[#140e28] text-pink-400 font-bold border border-pink-500/30 hover:bg-pink-950/20 transition-all cursor-pointer">
            💗 Lovense Interactivo
          </button>
        </div>

        <!-- Selector Geográfico Global Internacional (Limpio, Sin 'co Colombia') -->
        <div class="flex items-center gap-2">
          <div class="relative">
            <select onchange="filterByRegion(this.value)" id="cb-region-select" class="bg-[#140e28] border border-[#2d204d] text-zinc-200 text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:border-pink-500 shadow-sm cursor-pointer hover:border-purple-500/50 transition">
              <option value="all" selected>🌐 Global (Todas las regiones)</option>
              <option value="norteamerica">🌎 Norteamérica (USA / Canadá)</option>
              <option value="sudamerica">🌎 Sudamérica & Latinoamérica</option>
              <option value="europa">🇪🇺 Europa (UK / España / Francia)</option>
              <option value="asia">🌏 Asia & Pacífico (Japón / Corea)</option>
              <option value="otras">🌍 Otras regiones internacionales</option>
              <optgroup label="Filtrar por País">
                <option value="estados_unidos">🇺🇸 Estados Unidos</option>
                <option value="colombia">🇨🇴 Colombia</option>
                <option value="espana">🇪🇸 España</option>
                <option value="mexico">🇲🇽 México</option>
                <option value="brasil">🇧🇷 Brasil</option>
                <option value="argentina">🇦🇷 Argentina</option>
                <option value="reino_unido">🇬🇧 Reino Unido</option>
                <option value="francia">🇫🇷 Francia</option>
                <option value="japon">🇯🇵 Japón</option>
              </optgroup>
            </select>
          </div>
          <div class="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-[11px]">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]"></span>
            <span class="text-zinc-300 font-medium"><strong class="text-white font-bold" id="cb-active-rooms-count">42</strong> salas globales</span>
          </div>
        </div>
      </div>'''

    if old_subbar in html:
        html = html.replace(old_subbar, new_subbar)
        print("✓ Sub-barra de Categorías & Selector Geográfico Global actualizados.")
    else:
        print("! Advertencia: old_subbar no encontrado exactamente.")

    # 3. Encabezado de la vista Discover (Directorio)
    old_disc_header = '''      <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 bg-[#191328] p-3.5 rounded-2xl border border-[#2b2146]">
        <div>
          <h2 id="discover-header-title" class="text-base font-black text-white flex items-center gap-2">
            🎥 Cámaras en Vivo Gratuitas <span class="text-[11px] px-2.5 py-0.5 rounded-full gradient-luxury text-white">42 SALAS GLOBALES</span>
          </h2>
          <p id="discover-header-desc" class="text-xs text-zinc-400">Haz clic en cualquier miniatura para entrar a la transmisión en vivo de la modelo (Estilo Chaturbate Inicio)</p>
        </div>
        <!-- Filtros rápidos de región y hardware en esquina derecha de Inicio (Estilo Chaturbate) -->
        <div class="flex flex-wrap items-center gap-1.5 text-xs">
          <select onchange="filterByRegion(this.value)" class="bg-[#211A35] border border-[#342752] text-zinc-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold">
            <option value="all">🌐 Todas las Regiones</option>
            <option value="norteamerica">🇺🇸 Norteamérica</option>
            <option value="sudamerica">🌎 Sudamérica</option>
            <option value="europa">🇪🇺 Europa y Rusia</option>
            <option value="asia">🌏 Asia</option>
            <option value="otras">🌍 Otras regiones</option>
            <option value="colombia">🇨🇴 Colombia</option>
          </select>
          <button onclick="filterByTagSlug('lovense')" class="px-2.5 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#342752] border border-pink-500/40 text-pink-300 font-bold">💗 Con Lovense</button>
          <button onclick="filterByTagSlug('1080p')" class="px-2.5 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#342752] border border-emerald-500/40 text-emerald-300 font-bold">🎥 HD / 4K</button>
          <button onclick="filterByTagSlug('all')" class="px-2.5 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#342752] border border-[#342752] text-zinc-300">Ver Todas</button>
        </div>
      </div>'''

    new_disc_header = '''      <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#140e28] p-4 rounded-2xl border border-[#271d47] shadow-lg">
        <div>
          <h2 id="discover-header-title" class="text-base font-black text-white flex items-center gap-2.5">
            ✨ Transmisiones Globales en Vivo <span class="text-[11px] px-3 py-0.5 rounded-full gradient-luxury text-white font-bold">42 SALAS ACTIVAS</span>
          </h2>
          <p id="discover-header-desc" class="text-xs text-zinc-400">Emisiones interactivas con ultra baja latencia WebRTC 1080p60, traducción automática y control táctil Lovense</p>
        </div>
        <!-- Filtros rápidos de calidad y hardware -->
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <select onchange="filterByRegion(this.value)" class="bg-[#1f173c] border border-[#34255d] text-zinc-200 rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-pink-500 cursor-pointer">
            <option value="all">🌐 Todas las Regiones</option>
            <option value="norteamerica">🌎 Norteamérica</option>
            <option value="sudamerica">🌎 Sudamérica</option>
            <option value="europa">🇪🇺 Europa</option>
            <option value="asia">🌏 Asia</option>
            <option value="otras">🌍 Otras regiones</option>
            <option value="colombia">🇨🇴 Colombia</option>
          </select>
          <button onclick="filterByTagSlug('lovense')" class="px-3 py-1.5 rounded-xl bg-[#1f173c] hover:bg-[#2d2254] border border-pink-500/40 text-pink-300 font-bold transition">💗 Lovense Activo</button>
          <button onclick="filterByTagSlug('1080p')" class="px-3 py-1.5 rounded-xl bg-[#1f173c] hover:bg-[#2d2254] border border-emerald-500/40 text-emerald-300 font-bold transition">🎥 Ultra HD</button>
          <button onclick="filterByTagSlug('all')" class="px-3 py-1.5 rounded-xl bg-[#1f173c] hover:bg-[#2d2254] border border-[#34255d] text-zinc-300 transition">Ver Todas</button>
        </div>
      </div>'''

    if old_disc_header in html:
        html = html.replace(old_disc_header, new_disc_header)
        print("✓ Encabezado de la vista Discover actualizado.")
    else:
        print("! Advertencia: old_disc_header no encontrado exactamente.")

    # 4. Rediseño Total del Footer a un Diseño Enterprise Premium de Alta Gama
    # Buscamos el bloque del footer entre <footer ...> y </footer>
    footer_pattern = re.compile(r'<footer class="mt-16 bg-gradient-to-b from-\[#0e0a1a\].*?</footer>', re.DOTALL)

    new_footer = '''    <footer class="mt-20 bg-gradient-to-b from-[#0b0819] via-[#06040f] to-[#020106] border-t border-purple-500/20 pt-14 pb-14 text-zinc-400 text-xs shadow-[0_-20px_40px_rgba(0,0,0,0.7)]">
      <div class="max-w-[1700px] mx-auto px-4 md:px-8 space-y-12">
        
        <!-- Header de Marca & Indicadores de Confianza Global -->
        <div class="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-10 border-b border-[#1f153a]">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl gradient-luxury flex items-center justify-center text-white font-black text-2xl shadow-xl glow-fuchsia">
              L
            </div>
            <div>
              <div class="flex items-center gap-3">
                <span class="text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-300">
                  LiveLuxury
                </span>
                <span class="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-purple-900/50 text-purple-200 border border-purple-500/40">
                  Enterprise Suite
                </span>
              </div>
              <p class="text-xs text-zinc-400 font-normal mt-0.5">Plataforma Global de Streaming en Vivo • WebRTC 1080p60 Ultra-Low Latency • Experiencias Interactivas & Bóvedas de Creadores</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3 text-xs">
            <span class="px-3.5 py-1.5 rounded-xl bg-purple-950/50 border border-purple-500/40 text-purple-200 font-medium flex items-center gap-2 shadow-sm">
              <span>🛡️</span> 18 U.S.C. § 2257 Verified
            </span>
            <span class="px-3.5 py-1.5 rounded-xl bg-indigo-950/50 border border-indigo-500/40 text-indigo-200 font-medium flex items-center gap-2 shadow-sm">
              <span>🔒</span> WebRTC E2EE & TLS 1.3
            </span>
            <span class="px-3.5 py-1.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 font-medium flex items-center gap-2 shadow-sm">
              <span>💎</span> Moneda Base USD ($)
            </span>
            <span class="px-3.5 py-1.5 rounded-xl bg-pink-950/50 border border-pink-500/40 text-pink-200 font-medium flex items-center gap-2 shadow-sm">
              <span>🛡️</span> Content Shield 34.0
            </span>
          </div>
        </div>

        <!-- 4 Columnas Profesionales de Directorio Corporativo (Diseño Premium Moderno) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-[13px] leading-relaxed">
          
          <!-- Columna 1: Explorar & Experiencias -->
          <div class="space-y-4">
            <h4 class="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2.5 pb-2 border-b border-[#241842]">
              <span class="text-pink-400">🧭</span> Explorar & Experiencias
            </h4>
            <ul class="space-y-2.5 text-zinc-400 text-xs">
              <li><a href="javascript:void(0)" onclick="switchMainTab('descubrir')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Transmisiones Globales en Vivo</a></li>
              <li><a href="javascript:void(0)" onclick="filterSubTab('hd')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Emisiones 4K Ultra HD 60FPS</a></li>
              <li><a href="javascript:void(0)" onclick="filterSubTab('lovense')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Control Interactivo Lovense</a></li>
              <li><a href="javascript:void(0)" onclick="switchMainTab('privados')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Salas Privadas VIP & 1-a-1</a></li>
              <li><a href="javascript:void(0)" onclick="filterSubTab('new')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Nuevos Talentos & Tendencias</a></li>
            </ul>
          </div>

          <!-- Columna 2: Ecosistema para Creadores -->
          <div class="space-y-4">
            <h4 class="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2.5 pb-2 border-b border-[#241842]">
              <span class="text-purple-400">📹</span> Ecosistema de Creadores
            </h4>
            <ul class="space-y-2.5 text-zinc-400 text-xs">
              <li><a href="javascript:void(0)" onclick="switchView('studio')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Creator Studio OS (Emisión WebRTC/OBS)</a></li>
              <li><a href="javascript:void(0)" onclick="switchView('agency')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Gestión de Agencias & Liquidaciones</a></li>
              <li><a href="javascript:void(0)" onclick="switchView('wallet')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Billetera Digital, Tokens & Propinas</a></li>
              <li><a href="javascript:void(0)" onclick="switchView('content-protection')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Escudo Anti-Piratería & Marcas Forenses</a></li>
              <li><a href="javascript:void(0)" onclick="switchView('creator-academy')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Academia de Creadores & Certificaciones</a></li>
            </ul>
          </div>

          <!-- Columna 3: Confianza, Seguridad & Legal -->
          <div class="space-y-4">
            <h4 class="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2.5 pb-2 border-b border-[#241842]">
              <span class="text-emerald-400">⚖️</span> Confianza, Seguridad & Legal
            </h4>
            <ul class="space-y-2.5 text-zinc-400 text-xs">
              <li><a href="javascript:void(0)" onclick="showSystemChatNotice('🛡️ Declaración de Cumplimiento 18 U.S.C. § 2257: Todos los modelos son mayores de 18 años con registros auditables.')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Cumplimiento Estricto 18+ USC § 2257</a></li>
              <li><a href="javascript:void(0)" onclick="switchView('trust-safety')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Centro de Confianza & Seguridad (Trust & Safety)</a></li>
              <li><a href="javascript:void(0)" onclick="showSystemChatNotice('⚖️ Portal DMCA: Retiro expedito de contenidos no autorizados bajo 17 U.S.C. 512(c).')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Derechos de Autor & Portal DMCA</a></li>
              <li><a href="javascript:void(0)" onclick="showSystemChatNotice('🔒 Privacidad y Gobernanza: Cero almacenamiento de identificaciones en texto plano (Zero Raw Storage).')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Privacidad de Datos Zero Raw Storage</a></li>
              <li><a href="javascript:void(0)" onclick="showSystemChatNotice('🚨 Canal Confidencial 24/7 para Denuncias de Abuso o Contenido No Consentido.')" class="text-rose-400 hover:text-rose-300 hover:translate-x-1 transition-all inline-flex items-center gap-2 font-medium"><span>🚨</span> Denuncia de Contenido No Consentido</a></li>
            </ul>
          </div>

          <!-- Columna 4: Infraestructura & Soporte -->
          <div class="space-y-4">
            <h4 class="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2.5 pb-2 border-b border-[#241842]">
              <span class="text-cyan-400">⚡</span> Infraestructura & Soporte
            </h4>
            <ul class="space-y-2.5 text-zinc-400 text-xs">
              <li><a href="javascript:void(0)" onclick="switchView('help-center')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Centro de Ayuda & Asistencia 24/7</a></li>
              <li><a href="javascript:void(0)" onclick="switchView('noc')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Monitor de Estado del Sistema (NOC SRE)</a></li>
              <li><a href="javascript:void(0)" onclick="switchView('global-payments')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Pagos Globales & Moneda Base USD</a></li>
              <li><a href="javascript:void(0)" onclick="switchView('mobile-experience')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Aplicación Móvil PWA (iOS / Android)</a></li>
              <li><a href="javascript:void(0)" onclick="showSystemChatNotice('📜 Términos Generales y Acuerdo de Uso de LiveLuxury.')" class="hover:text-purple-300 hover:translate-x-1 transition-all inline-flex items-center gap-2"><span>›</span> Términos del Servicio & Gobernanza</a></li>
            </ul>
          </div>

        </div>

        <!-- Barra de Acceso Rápido Legal & Denuncias (Chips Modernos, Sin barras primitivas |) -->
        <div class="pt-8 border-t border-[#1e153b] space-y-4">
          <div class="flex items-center justify-between text-xs text-zinc-400 font-semibold uppercase tracking-wider">
            <span>🛡️ Centro Legal, Seguridad & Gobernanza</span>
            <span class="text-zinc-500">Atención y Salvaguarda 24/7</span>
          </div>
          <div class="flex flex-wrap items-center justify-center gap-2.5 text-xs text-zinc-300">
            <a href="javascript:void(0)" onclick="showSystemChatNotice('🛡️ Centro de Seguridad y Consentimiento 18+ USC 2257 activo.')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] hover:border-purple-500/40 transition-all shadow-sm">Seguridad y Consentimiento</a>
            <a href="javascript:void(0)" onclick="showSystemChatNotice('📜 Términos y Condiciones generales de LiveLuxury.')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] hover:border-purple-500/40 transition-all shadow-sm">Términos del Servicio</a>
            <a href="javascript:void(0)" onclick="showSystemChatNotice('🔒 Política de Privacidad y Protección de Datos Zero Raw Storage.')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] hover:border-purple-500/40 transition-all shadow-sm">Política de Privacidad</a>
            <a href="javascript:void(0)" onclick="showSystemChatNotice('⚖️ Portal DMCA y Retiro Inmediato de Contenido bajo revisión humana obligatoria.')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] hover:border-purple-500/40 transition-all shadow-sm">Portal DMCA</a>
            <a href="javascript:void(0)" onclick="switchView('trust-safety')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] hover:border-purple-500/40 transition-all shadow-sm">Trust & Safety</a>
            <a href="javascript:void(0)" onclick="showSystemChatNotice('🚨 Canal Confidencial 24/7 para Denuncias de Contenido No Consentido.')" class="px-3.5 py-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/40 text-rose-300 font-bold transition-all shadow-sm">🚨 Denunciar Contenido No Consentido</a>
            <a href="javascript:void(0)" onclick="switchView('wallet')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] hover:border-purple-500/40 transition-all shadow-sm">Billetera & Facturación</a>
            <a href="javascript:void(0)" onclick="switchView('help-center')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] hover:border-purple-500/40 transition-all shadow-sm">Centro de Ayuda</a>
          </div>
        </div>

        <!-- Selector de Idiomas Multilingüe (Diseño Moderno) -->
        <div class="pt-6 border-t border-[#181030] flex flex-col items-center gap-3">
          <div class="flex items-center gap-2 text-xs text-zinc-500 font-medium">
            <span>🌐</span>
            <span>Seleccionar Idioma / Select Language</span>
          </div>
          <div class="flex flex-wrap justify-center items-center gap-2 text-xs">
            <button onclick="showSystemChatNotice('🌐 Idioma actual: Español')" class="px-4 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold shadow-md shadow-pink-500/25 border border-pink-400/40 transition cursor-pointer">Español</button>
            <button onclick="showSystemChatNotice('🌐 Language switched to: English')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] text-zinc-400 hover:text-white transition cursor-pointer">English</button>
            <button onclick="showSystemChatNotice('🌐 Langue changée en: Français')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] text-zinc-400 hover:text-white transition cursor-pointer">Français</button>
            <button onclick="showSystemChatNotice('🌐 Sprache geändert zu: Deutsch')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] text-zinc-400 hover:text-white transition cursor-pointer">Deutsch</button>
            <button onclick="showSystemChatNotice('🌐 Lingua cambiata in: Italiano')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] text-zinc-400 hover:text-white transition cursor-pointer">Italiano</button>
            <button onclick="showSystemChatNotice('🌐 Idioma alterado para: Português')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] text-zinc-400 hover:text-white transition cursor-pointer">Português</button>
            <button onclick="showSystemChatNotice('🌐 言語が変更されました: 日本語')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] text-zinc-400 hover:text-white transition cursor-pointer">日本語</button>
            <button onclick="showSystemChatNotice('🌐 언어가 변경되었습니다: 한국어')" class="px-3.5 py-1.5 rounded-xl bg-[#120d24] hover:bg-[#1d1538] border border-[#251a42] text-zinc-400 hover:text-white transition cursor-pointer">한국어</button>
          </div>
        </div>

        <!-- Tarjeta de Cumplimiento Regulatorio, 18+ y Copyright -->
        <div class="p-5 rounded-2xl bg-[#0d091b]/80 border border-[#20153d] text-center space-y-2.5">
          <p class="text-xs text-zinc-400 font-medium">© 2026 LiveLuxury Inc. Todos los derechos reservados. Plataforma de transmisiones en vivo certificada bajo estándares internacionales.</p>
          <p class="text-[11px] text-zinc-500 leading-relaxed max-w-4xl mx-auto">Todos los modelos y creadores que aparecen en este sitio tenían 18 años o más en el momento de la transmisión. Declaración de Cumplimiento de Mantenimiento de Registros según 18 U.S.C. § 2257, Ley 679/2001 y normativas internacionales disponible para inspección legal.</p>
          <div class="pt-2 flex flex-wrap items-center justify-center gap-4 text-[10px] text-zinc-500">
            <span class="px-2.5 py-0.5 rounded bg-black/40 border border-[#241a3e]">RTA-5042-1996-1400-1577-RTA</span>
            <span>•</span>
            <span>256-Bit SSL Encriptado</span>
            <span>•</span>
            <span>Zero Raw Identity Storage</span>
            <span>•</span>
            <span>Digital Rights Shield 34.0</span>
          </div>
        </div>

      </div>
    </footer>'''

    if footer_pattern.search(html):
        html = footer_pattern.sub(new_footer, html)
        print("✓ Footer Corporativo Premium de Alta Gama reemplazado con éxito.")
    else:
        print("! Advertencia: footer_pattern no coincidió.")

    # 5. Diversificación Internacional de Modelos en Discover Grid
    # Sustituir tarjetas con etiquetas excesivamente focalizadas en Colombia para darle carácter internacional
    card_replacements = [
        # Cam 2: camila_bogota -> cambiar a Jessica Miami en tarjeta 2
        ('''<!-- Cam 2: camila_bogota -->
        <article data-followed="false" data-tags="español colombia 1080p lovense conversación bogotá" class="model-card-item genre-chicas priv-solo priv-grupal bg-[#191328] border border-[#2b2146] rounded-xl overflow-hidden hover:border-[#EC4899] transition cursor-pointer shadow-lg group" onclick="openChaturbateRoom('Camila Gómez', 'camila_bogota', 'Bogotá D.C.', true, 420)">
          <div class="relative aspect-video bg-[#101018] flex items-center justify-center overflow-hidden">
            <span class="absolute top-2 left-2 bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase z-10">HD 1080p</span>
            <span class="absolute top-2 right-2 bg-purple-600/90 text-white text-[9px] font-bold px-2 py-0.5 rounded z-10">👥 GRUPAL</span>
            <div class="text-5xl group-hover:scale-110 transition duration-300">🌺</div>
            <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2 flex justify-between items-end text-[10px] text-zinc-200 font-mono">
              <span>22 ♀ 🇨🇴</span>
              <span>2.3 hrs • 👥 420</span>
            </div>
          </div>
          <div class="p-3 space-y-1">
            <div class="flex justify-between items-center">
              <strong class="text-sm text-[#EC4899] group-hover:underline font-bold">camila_bogota</strong>
              <span class="text-[10px] text-emerald-400 font-bold">● EN VIVO</span>
            </div>
            <p class="text-[11px] text-zinc-300 line-clamp-2 leading-snug">
              Noche de lluvia en Bogotá, ven a calentarme 🔥 <span class="text-purple-300">#español #bogotá #lovense #conversación</span>
            </p>
          </div>
        </article>''',
        '''<!-- Cam 2: jessica_miami -->
        <article data-followed="false" data-tags="inglés español usa 1080p 4k lovense miami norteamerica" class="model-card-item genre-chicas priv-solo priv-grupal bg-[#191328] border border-[#2b2146] rounded-xl overflow-hidden hover:border-[#EC4899] transition cursor-pointer shadow-lg group" onclick="openChaturbateRoom('Jessica Collins', 'jessica_miami', 'Miami, USA', true, 920)">
          <div class="relative aspect-video bg-[#101018] flex items-center justify-center overflow-hidden">
            <span class="absolute top-2 left-2 bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase z-10">HD 1080p60</span>
            <span class="absolute top-2 right-2 bg-pink-600/90 text-white text-[9px] font-bold px-2 py-0.5 rounded z-10">💗 LOVENSE</span>
            <div class="text-5xl group-hover:scale-110 transition duration-300">🌴</div>
            <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2 flex justify-between items-end text-[10px] text-zinc-200 font-mono">
              <span>23 ♀ 🇺🇸</span>
              <span>1.2 hrs • 👥 920</span>
            </div>
          </div>
          <div class="p-3 space-y-1">
            <div class="flex justify-between items-center">
              <strong class="text-sm text-[#EC4899] group-hover:underline font-bold">jessica_miami</strong>
              <span class="text-[10px] text-emerald-400 font-bold">● EN VIVO</span>
            </div>
            <p class="text-[11px] text-zinc-300 line-clamp-2 leading-snug">
              Miami sunset vibes & special goal tonight ✨ <span class="text-purple-300">#miami #usa #1080p #lovense</span>
            </p>
          </div>
        </article>'''),

        # Cam 3: Isabella & Dani -> Lucía Serrano (Madrid)
        ('''<!-- Cam 3: isabella_y_dani -->
        <article data-followed="false" data-tags="español colombia 1080p baile música cali parejas" class="model-card-item genre-parejas priv-solo priv-password bg-[#191328] border border-[#2b2146] rounded-xl overflow-hidden hover:border-[#EC4899] transition cursor-pointer shadow-lg group" onclick="openChaturbateRoom('Isabella & Dani', 'isabella_y_dani', 'Cali, Valle', true, 680)">
          <div class="relative aspect-video bg-[#101018] flex items-center justify-center overflow-hidden">
            <span class="absolute top-2 left-2 bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase z-10">HD 1080p</span>
            <span class="absolute top-2 right-2 bg-amber-600/90 text-white text-[9px] font-bold px-2 py-0.5 rounded z-10">🔒 CLAVE</span>
            <div class="text-5xl group-hover:scale-110 transition duration-300">👩‍❤️‍👨</div>
            <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2 flex justify-between items-end text-[10px] text-zinc-200 font-mono">
              <span>25 ⚥ 🇨🇴</span>
              <span>3.1 hrs • 👥 680</span>
            </div>
          </div>
          <div class="p-3 space-y-1">
            <div class="flex justify-between items-center">
              <strong class="text-sm text-[#EC4899] group-hover:underline font-bold">isabella_y_dani</strong>
              <span class="text-[10px] text-emerald-400 font-bold">● EN VIVO</span>
            </div>
            <p class="text-[11px] text-zinc-300 line-clamp-2 leading-snug">
              Pareja real de Cali cumpliendo fantasías del chat 🔥 <span class="text-purple-300">#parejas #cali #baile #showprivado</span>
            </p>
          </div>
        </article>''',
        '''<!-- Cam 3: lucia_madrid -->
        <article data-followed="false" data-tags="español europa espana 1080p 4k madrid chicas" class="model-card-item genre-chicas priv-solo priv-grupal bg-[#191328] border border-[#2b2146] rounded-xl overflow-hidden hover:border-[#EC4899] transition cursor-pointer shadow-lg group" onclick="openChaturbateRoom('Lucía Serrano', 'lucia_madrid', 'Madrid, España', true, 780)">
          <div class="relative aspect-video bg-[#101018] flex items-center justify-center overflow-hidden">
            <span class="absolute top-2 left-2 bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase z-10">4K UltraHD</span>
            <span class="absolute top-2 right-2 bg-purple-600/90 text-white text-[9px] font-bold px-2 py-0.5 rounded z-10">👥 GRUPAL</span>
            <div class="text-5xl group-hover:scale-110 transition duration-300">🌹</div>
            <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2 flex justify-between items-end text-[10px] text-zinc-200 font-mono">
              <span>24 ♀ 🇪🇸</span>
              <span>2.0 hrs • 👥 780</span>
            </div>
          </div>
          <div class="p-3 space-y-1">
            <div class="flex justify-between items-center">
              <strong class="text-sm text-[#EC4899] group-hover:underline font-bold">lucia_madrid</strong>
              <span class="text-[10px] text-emerald-400 font-bold">● EN VIVO</span>
            </div>
            <p class="text-[11px] text-zinc-300 line-clamp-2 leading-snug">
              Madrid despierta con la mejor música y diversión íntima ✨ <span class="text-purple-300">#madrid #españa #europa #4k</span>
            </p>
          </div>
        </article>''')
    ]

    for old_c, new_c in card_replacements:
        if old_c in html:
            html = html.replace(old_c, new_c)
            print("✓ Tarjeta de modelo diversificada internacionalmente.")
        else:
            print("! Advertencia: tarjeta de modelo no encontrada exactamente.")

    # 6. Actualizar textos en el menú móvil
    html = html.replace(
        '''          <button onclick="switchMainTab('inicio'); closeMobileDrawer()" class="w-full text-left px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-[#211A35] transition font-semibold flex items-center gap-2">
            <span>🏠</span> Inicio
          </button>
          <button onclick="switchMainTab('descubrir'); closeMobileDrawer()" class="w-full text-left px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-[#211A35] transition font-semibold flex items-center gap-2">
            <span>🔍</span> Descubrir
          </button>
          <button onclick="switchMainTab('etiquetas'); closeMobileDrawer()" class="w-full text-left px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-[#211A35] transition font-semibold flex items-center gap-2">
            <span>🏷️</span> Etiquetas
          </button>
          <button onclick="switchMainTab('privados'); closeMobileDrawer()" class="w-full text-left px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-[#211A35] transition font-semibold flex items-center gap-2">
            <span>🔒</span> Shows Privados
          </button>''',
        '''          <button onclick="switchMainTab('inicio'); closeMobileDrawer()" class="w-full text-left px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-[#211A35] transition font-semibold flex items-center gap-2">
            <span>✨</span> En Vivo
          </button>
          <button onclick="switchMainTab('descubrir'); closeMobileDrawer()" class="w-full text-left px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-[#211A35] transition font-semibold flex items-center gap-2">
            <span>🧭</span> Explorar Salas
          </button>
          <button onclick="switchMainTab('etiquetas'); closeMobileDrawer()" class="w-full text-left px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-[#211A35] transition font-semibold flex items-center gap-2">
            <span>🏷️</span> Tendencias & Tags
          </button>
          <button onclick="switchMainTab('privados'); closeMobileDrawer()" class="w-full text-left px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-[#211A35] transition font-semibold flex items-center gap-2">
            <span>🔒</span> Salas Privadas VIP
          </button>'''
    )

    # 7. Asegurar compatibilidad en switchMainTab con los nuevos títulos
    old_switch_title = "titleElem.innerHTML = `⭐ Directorio Completo de Salas Globales en Vivo <span class=\"text-xs px-2.5 py-0.5 rounded-full gradient-luxury text-white\">42 SALAS ACTIVAS</span>`;"
    new_switch_title = "titleElem.innerHTML = `✨ Transmisiones Globales en Vivo <span class=\"text-xs px-2.5 py-0.5 rounded-full gradient-luxury text-white font-bold\">42 SALAS ACTIVAS</span>`;"
    if old_switch_title in html:
        html = html.replace(old_switch_title, new_switch_title)

    # Guardar cambios
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(html)
    print(f"✓ Guardado exitoso de {file_path}")

if __name__ == '__main__':
    process_file('index.html')
    process_file('platform_showcase.html')
    print("Sincronización completada con éxito.")
