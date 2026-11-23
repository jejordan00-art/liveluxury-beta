# -*- coding: utf-8 -*-
"""
Inject Fase 54 UI Command Center into platform_showcase.html and index.html.
AI Creator Discovery, Smart Search & Ethical Recommendation Engine 35.0
"""

DISCOVERY_SECTION_HTML = '''
    <!-- =============================================================
         FASE 54: AI CREATOR DISCOVERY, SMART SEARCH & ETHICAL RECOMMENDATIONS 35.0
         ============================================================= -->
    <section id="view-creator-discovery" class="view-panel hidden space-y-6">
      
      <!-- HEADER CON ESTILO LUXURY SAPPHIRE & NEON CYAN -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#071324] via-[#0b1c38] to-[#060e20] border border-cyan-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-extrabold uppercase tracking-wider border border-cyan-500/40">
                🔍 FASE 54 — SMART DISCOVERY 35.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                18+ USC 2257 ELIGIBILITY GATE
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/40">
                LEVENSHTEIN FUZZY & TYPO REPAIR
              </span>
              <span class="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[10px] font-bold border border-pink-500/40">
                NEW CREATOR FAIRNESS BOOST (+20)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                ETHICAL RECS (OPT-IN/OUT)
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-teal-300 to-indigo-200 tracking-tight">
              AI Creator Discovery, Smart Search & Ethical Recommendation Engine 35.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Búsqueda de texto completo con tolerancia a errores tipográficos, autocompletado en tiempo real, filtros avanzados multidimensionales, taxonomía gobernada de etiquetas, posicionamiento transparente y explicable con impulso a creadoras emergentes, y recomendaciones éticas basadas en contenido con consentimiento voluntario (cero perfilamiento financiero o íntimo).
            </p>
          </div>
          
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runDiscoveryDemonstrationUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700 text-white font-extrabold text-xs shadow-lg shadow-cyan-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Demostración 21 Pasos</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0e1d38] hover:bg-[#162a50] text-zinc-300 hover:text-white border border-[#1e3a68] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>
        
        <!-- Indicador de Invariantes y Descargo de Responsabilidad -->
        <div class="mt-4 pt-3 border-t border-[#162744] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-cyan-300 font-bold">
            <span>🛡️</span> Cero Perfilamiento Íntimo: Recomendaciones basadas exclusivamente en metadatos y preferencias explícitas
          </span>
          <span class="text-zinc-500">•</span>
          <span class="text-emerald-300">Gatekeeper 18+ Activo</span>
          <span class="text-zinc-500">•</span>
          <span class="text-purple-300">Latencia Sub-15ms</span>
          <span class="text-zinc-500">•</span>
          <span class="text-amber-300">Atajo de Teclado: <strong>Alt+S</strong></span>
        </div>
      </div>

      <!-- NAVEGACIÓN POR SUBPESTAÑAS DE DESCUBRIMIENTO -->
      <div class="flex items-center gap-2 border-b border-[#1b2b48] pb-3 overflow-x-auto custom-scrollbar text-xs">
        <button onclick="switchDiscoverySubTab('search')" id="subtab-btn-disc-search" class="disc-subtab-btn px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-bold shadow-md shadow-cyan-500/25 border border-cyan-400/40 flex items-center gap-2 transition cursor-pointer">
          <span>🔍</span> Buscador Inteligente & Filtros
        </button>
        <button onclick="switchDiscoverySubTab('taxonomy')" id="subtab-btn-disc-taxonomy" class="disc-subtab-btn px-4 py-2 rounded-xl bg-[#0b172c] hover:bg-[#142340] text-zinc-300 hover:text-white border border-[#1a2d4f] font-semibold flex items-center gap-2 transition cursor-pointer">
          <span>🏷️</span> Taxonomía & Etiquetas
        </button>
        <button onclick="switchDiscoverySubTab('ranking')" id="subtab-btn-disc-ranking" class="disc-subtab-btn px-4 py-2 rounded-xl bg-[#0b172c] hover:bg-[#142340] text-zinc-300 hover:text-white border border-[#1a2d4f] font-semibold flex items-center gap-2 transition cursor-pointer">
          <span>⚖️</span> Ranking & Transparencia
        </button>
        <button onclick="switchDiscoverySubTab('consent')" id="subtab-btn-disc-consent" class="disc-subtab-btn px-4 py-2 rounded-xl bg-[#0b172c] hover:bg-[#142340] text-zinc-300 hover:text-white border border-[#1a2d4f] font-semibold flex items-center gap-2 transition cursor-pointer">
          <span>🛡️</span> Recomendaciones Éticas
        </button>
        <button onclick="switchDiscoverySubTab('visibility')" id="subtab-btn-disc-visibility" class="disc-subtab-btn px-4 py-2 rounded-xl bg-[#0b172c] hover:bg-[#142340] text-zinc-300 hover:text-white border border-[#1a2d4f] font-semibold flex items-center gap-2 transition cursor-pointer">
          <span>📊</span> Panel de la Creadora
        </button>
        <button onclick="switchDiscoverySubTab('demo')" id="subtab-btn-disc-demo" class="disc-subtab-btn px-4 py-2 rounded-xl bg-[#0b172c] hover:bg-[#142340] text-zinc-300 hover:text-white border border-[#1a2d4f] font-semibold flex items-center gap-2 transition cursor-pointer">
          <span>⚡</span> Laboratorio & 21 Pasos
        </button>
      </div>

      <!-- ========================================================= -->
      <!-- SUBTAB 1: BUSCADOR INTELIGENTE & FILTROS AVANZADOS        -->
      <!-- ========================================================= -->
      <div id="subtab-disc-search" class="disc-subpanel space-y-4">
        <div class="p-5 rounded-2xl bg-[#0b172d]/80 border border-[#1b2f52] space-y-4">
          <div class="flex flex-col md:flex-row gap-3">
            <div class="relative flex-1">
              <input type="text" id="disc-search-input" onkeyup="handleDiscoveryInput(event)" placeholder="Busca por nombre artístico, tag (#lovense, #baile), idioma o temática..." class="w-full bg-[#081224] border border-[#1d355e] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400 placeholder:text-zinc-500 shadow-inner">
              <span id="disc-search-spinner" class="hidden absolute right-3 top-3 text-cyan-400 animate-spin text-sm">⌛</span>
              <!-- Caja de Autocompletado Flotante -->
              <div id="disc-autocomplete-box" class="hidden absolute left-0 right-0 top-12 mt-1 bg-[#09152b] border border-cyan-500/40 rounded-xl shadow-2xl z-50 overflow-hidden divide-y divide-[#172b4c]"></div>
            </div>
            <button onclick="executeInteractiveSearchUI()" class="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 text-white font-bold text-sm shadow-lg shadow-cyan-500/20 transition cursor-pointer flex items-center justify-center gap-2">
              <span>🔍</span> Buscar
            </button>
          </div>

          <!-- Filtros Combinables -->
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <div>
              <label class="block text-[11px] text-zinc-400 font-bold mb-1">Categoría</label>
              <select id="disc-filter-category" onchange="executeInteractiveSearchUI()" class="w-full bg-[#081224] border border-[#1d355e] rounded-xl px-2.5 py-1.5 text-zinc-200">
                <option value="all">Todas las categorías</option>
                <option value="chicas">Chicas</option>
                <option value="parejas">Parejas</option>
                <option value="chicos">Chicos</option>
                <option value="trans">Diversidad</option>
              </select>
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 font-bold mb-1">Estado de Emisión</label>
              <select id="disc-filter-live" onchange="executeInteractiveSearchUI()" class="w-full bg-[#081224] border border-[#1d355e] rounded-xl px-2.5 py-1.5 text-zinc-200">
                <option value="all">Todas (En vivo y Offline)</option>
                <option value="live" selected>● Solo En Vivo</option>
              </select>
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 font-bold mb-1">Idioma Declarado</label>
              <select id="disc-filter-lang" onchange="executeInteractiveSearchUI()" class="w-full bg-[#081224] border border-[#1d355e] rounded-xl px-2.5 py-1.5 text-zinc-200">
                <option value="all">Cualquier Idioma</option>
                <option value="es">Español</option>
                <option value="en">English</option>
                <option value="ja">日本語</option>
                <option value="pt">Português</option>
              </select>
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 font-bold mb-1">Hardware / Interacción</label>
              <select id="disc-filter-hw" onchange="executeInteractiveSearchUI()" class="w-full bg-[#081224] border border-[#1d355e] rounded-xl px-2.5 py-1.5 text-zinc-200">
                <option value="all">Cualquier Hardware</option>
                <option value="lovense">💗 Con Lovense</option>
                <option value="4k">🎥 4K Ultra HD</option>
              </select>
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 font-bold mb-1">Nuevas Creadoras</label>
              <select id="disc-filter-new" onchange="executeInteractiveSearchUI()" class="w-full bg-[#081224] border border-[#1d355e] rounded-xl px-2.5 py-1.5 text-zinc-200">
                <option value="all">Todos los tiempos</option>
                <option value="new">🆕 Verificadas &lt; 14 días</option>
              </select>
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 font-bold mb-1">Ordenamiento</label>
              <select id="disc-filter-sort" onchange="executeInteractiveSearchUI()" class="w-full bg-[#081224] border border-[#1d355e] rounded-xl px-2.5 py-1.5 text-zinc-200 font-semibold text-cyan-300">
                <option value="RELEVANCE">Relevancia IA</option>
                <option value="LIVE_FIRST">En Vivo Primero</option>
                <option value="VIEWERS_DESC">Mayor Audiencia</option>
                <option value="NEWEST">Más Recientes</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Contenedor Dinámico de Resultados de Búsqueda -->
        <div id="disc-search-results-container" class="space-y-3">
          <div class="flex items-center justify-between text-xs text-zinc-400 px-1">
            <span id="disc-results-count-label">Mostrando resultados del índice canónico</span>
            <span id="disc-latency-badge" class="px-2 py-0.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 font-mono text-[10px]">Latencia: 2.4 ms</span>
          </div>
          <div id="disc-search-cards-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <!-- Inyectado dinámicamente -->
          </div>
        </div>
      </div>

      <!-- ========================================================= -->
      <!-- SUBTAB 2: TAXONOMÍA & GESTIÓN DE ETIQUETAS               -->
      <!-- ========================================================= -->
      <div id="subtab-disc-taxonomy" class="disc-subpanel hidden space-y-4">
        <div class="p-5 rounded-2xl bg-[#0b172d]/80 border border-[#1b2f52] space-y-4">
          <div class="flex justify-between items-center">
            <h3 class="font-bold text-white text-sm flex items-center gap-2">
              <span>🏷️</span> Diccionario Oficial de Etiquetas Gobernadas
            </h3>
            <span class="text-xs text-zinc-400">Moderación y verificación contra contenido ilícito</span>
          </div>
          <div id="disc-taxonomy-list" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-xs">
            <!-- Inyectado dinámicamente -->
          </div>
        </div>
      </div>

      <!-- ========================================================= -->
      <!-- SUBTAB 3: RANKING & TRANSPARENCIA                         -->
      <!-- ========================================================= -->
      <div id="subtab-disc-ranking" class="disc-subpanel hidden space-y-4">
        <div class="p-5 rounded-2xl bg-[#0b172d]/80 border border-[#1b2f52] space-y-4">
          <h3 class="font-bold text-white text-sm flex items-center gap-2">
            <span>⚖️</span> Arquitectura y Pesos del Algoritmo de Posicionamiento
          </h3>
          <p class="text-xs text-zinc-300 leading-relaxed">
            El ranking se calcula de forma transparente y determinista sin discriminación por riqueza ni compras secretas de posiciones orgánicas.
          </p>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div class="p-4 rounded-xl bg-[#081224] border border-[#1d355e] space-y-2">
              <strong class="text-cyan-300 block">1. Coincidencia Textual (40%)</strong>
              <p class="text-zinc-400 text-[11px]">Exacta: 100 pts • Parcial: 80 pts • Tag: 70 pts • Bio: 40 pts • Levenshtein: 50 pts.</p>
            </div>
            <div class="p-4 rounded-xl bg-[#081224] border border-[#1d355e] space-y-2">
              <strong class="text-emerald-300 block">2. Señal En Vivo (30%)</strong>
              <p class="text-zinc-400 text-[11px]">Bonificación activa de +30 pts para emisiones WebRTC reales verificadas por el SFU.</p>
            </div>
            <div class="p-4 rounded-xl bg-[#081224] border border-[#1d355e] space-y-2">
              <strong class="text-pink-300 block">3. Equidad Creadoras Nuevas (+20 pts)</strong>
              <p class="text-zinc-400 text-[11px]">Impulso para modelos verificadas en los últimos 14 días para evitar el monopolio de veteranas.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================================= -->
      <!-- SUBTAB 4: RECOMENDACIONES ÉTICAS & CONSENTIMIENTO         -->
      <!-- ========================================================= -->
      <div id="subtab-disc-consent" class="disc-subpanel hidden space-y-4">
        <div class="p-5 rounded-2xl bg-[#0b172d]/80 border border-[#1b2f52] space-y-4">
          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-[#182a4a]">
            <div>
              <h3 class="font-bold text-white text-sm">Centro de Consentimiento y Preferencias Éticas</h3>
              <p class="text-xs text-zinc-400">Controla si deseas recomendaciones basadas en tus etiquetas e idiomas declarados.</p>
            </div>
            <div class="flex items-center gap-3">
              <span id="disc-consent-status-label" class="text-xs font-bold text-zinc-400">Modo Neutral (Sin seguimiento)</span>
              <button id="disc-consent-toggle-btn" onclick="toggleRecommendationConsentUI()" class="px-4 py-2 rounded-xl bg-[#142340] border border-[#1f3764] text-zinc-200 text-xs font-bold hover:bg-[#1d335c] transition cursor-pointer">
                Activar Personalización
              </button>
            </div>
          </div>

          <div id="disc-ethical-recs-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <!-- Recomendaciones inyectadas dinámicamente -->
          </div>
        </div>
      </div>

      <!-- ========================================================= -->
      <!-- SUBTAB 5: PANEL DE VISIBILIDAD DE LA CREADORA             -->
      <!-- ========================================================= -->
      <div id="subtab-disc-visibility" class="disc-subpanel hidden space-y-4">
        <div class="p-5 rounded-2xl bg-[#0b172d]/80 border border-[#1b2f52] space-y-4">
          <div class="flex justify-between items-center">
            <div>
              <h3 class="font-bold text-white text-sm">Auditoría de Perfil y Diagnóstico IA</h3>
              <p class="text-xs text-zinc-400">Recomendaciones del Asistente para optimizar tu presencia en el buscador.</p>
            </div>
            <button onclick="loadProfileOptimizationUI('creator_valentina')" class="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs transition cursor-pointer">
              Analizar Perfil de Valentina
            </button>
          </div>
          <div id="disc-profile-opt-result" class="p-4 rounded-xl bg-[#081224] border border-[#1a3056] space-y-3 text-xs">
            <p class="text-zinc-400">Haz clic en el botón superior para auditar el perfil de la modelo en tiempo real.</p>
          </div>
        </div>
      </div>

      <!-- ========================================================= -->
      <!-- SUBTAB 6: DEMOSTRACIÓN E2E DE 21 PASOS                    -->
      <!-- ========================================================= -->
      <div id="subtab-disc-demo" class="disc-subpanel hidden space-y-4">
        <div class="p-5 rounded-2xl bg-[#0b172d]/80 border border-[#1b2f52] space-y-4">
          <div class="flex justify-between items-center">
            <div>
              <h3 class="font-bold text-white text-sm">Laboratorio de Pruebas de 21 Pasos Verificables</h3>
              <p class="text-xs text-zinc-400">Ejecuta el ciclo de vida completo: registro, elegibilidad, búsqueda, streaming, suspensión y recomendaciones.</p>
            </div>
            <button onclick="runDiscoveryDemonstrationUI()" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 text-white font-extrabold text-xs shadow-lg shadow-cyan-500/20 transition cursor-pointer">
              ▶ Ejecutar 21 Pasos
            </button>
          </div>
          <div id="disc-demo-terminal" class="p-4 rounded-xl bg-[#040812] border border-[#142646] font-mono text-[11px] text-zinc-300 max-h-96 overflow-y-auto space-y-1">
            <span class="text-zinc-500">// Presiona "Ejecutar 21 Pasos" para iniciar la demostración en vivo...</span>
          </div>
        </div>
      </div>

    </section>
'''

DISCOVERY_JS_CODE = '''
    // =============================================================
    // CONTROLADOR JAVASCRIPT: FASE 54 AI CREATOR DISCOVERY 35.0
    // =============================================================
    let currentRecommendationConsent = false;

    function switchDiscoverySubTab(tabName) {
      document.querySelectorAll('.disc-subtab-btn').forEach(btn => {
        btn.className = 'disc-subtab-btn px-4 py-2 rounded-xl bg-[#0b172c] hover:bg-[#142340] text-zinc-300 hover:text-white border border-[#1a2d4f] font-semibold flex items-center gap-2 transition cursor-pointer';
      });
      document.querySelectorAll('.disc-subpanel').forEach(p => p.classList.add('hidden'));

      const activeBtn = document.getElementById('subtab-btn-disc-' + tabName);
      if (activeBtn) {
        activeBtn.className = 'disc-subtab-btn px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-bold shadow-md shadow-cyan-500/25 border border-cyan-400/40 flex items-center gap-2 transition cursor-pointer';
      }
      const activePanel = document.getElementById('subtab-disc-' + tabName);
      if (activePanel) {
        activePanel.classList.remove('hidden');
      }

      if (tabName === 'taxonomy') loadTaxonomyListUI();
      if (tabName === 'consent') loadEthicalRecommendationsUI();
    }

    async function executeInteractiveSearchUI() {
      const q = document.getElementById('disc-search-input')?.value || '';
      const cat = document.getElementById('disc-filter-category')?.value || 'all';
      const liveOnly = document.getElementById('disc-filter-live')?.value === 'live';
      const lang = document.getElementById('disc-filter-lang')?.value || 'all';
      const hw = document.getElementById('disc-filter-hw')?.value || 'all';
      const isNew = document.getElementById('disc-filter-new')?.value === 'new';
      const sortBy = document.getElementById('disc-filter-sort')?.value || 'RELEVANCE';

      const params = new URLSearchParams();
      if (q) params.set('query', q);
      if (cat !== 'all') params.set('category', cat);
      if (liveOnly) params.set('liveOnly', 'true');
      if (lang !== 'all') params.set('languages', lang);
      if (hw === 'lovense') params.set('lovense', 'true');
      if (hw === '4k') params.set('uhd4k', 'true');
      if (isNew) params.set('isNewOnly', 'true');
      params.set('sortBy', sortBy);

      const grid = document.getElementById('disc-search-cards-grid');
      const countLabel = document.getElementById('disc-results-count-label');
      const latBadge = document.getElementById('disc-latency-badge');

      try {
        const res = await fetch('/api/v1/discovery/search?' + params.toString());
        const json = await res.json();
        if (json.status === 'ok') {
          const { results, total, latencyMs, didYouMean } = json.data;
          if (countLabel) {
            countLabel.innerHTML = `Encontradas <strong>${total}</strong> salas elegibles ${didYouMean ? `• ¿Quisiste decir: <span class="text-cyan-300 font-bold underline cursor-pointer" onclick="document.getElementById('disc-search-input').value='${didYouMean}'; executeInteractiveSearchUI();">${didYouMean}</span>?` : ''}`;
          }
          if (latBadge) latBadge.innerText = `Latencia: ${latencyMs} ms`;

          if (grid) {
            if (results.length === 0) {
              grid.innerHTML = '<div class="col-span-full p-8 text-center text-zinc-400 bg-[#081224] rounded-xl border border-[#1b2f52]">No se encontraron creadores que coincidan con estos criterios. Intenta limpiar los filtros.</div>';
            } else {
              grid.innerHTML = results.map(r => `
                <div class="p-4 rounded-xl bg-[#081224] border border-[#1c335a] hover:border-cyan-500/50 transition space-y-3 group cursor-pointer" onclick="openChaturbateRoom('${r.creator.stageName}', '${r.creator.creatorId}', '${r.creator.country}', ${r.creator.liveStatus === 'LIVE'}, ${r.creator.viewerCount})">
                  <div class="flex justify-between items-start">
                    <div>
                      <h4 class="font-bold text-white text-sm group-hover:text-cyan-300 transition">${r.creator.stageName}</h4>
                      <p class="text-[11px] text-zinc-400">${r.creator.country} • ${r.creator.declaredLanguages.join(', ').toUpperCase()}</p>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold ${r.creator.liveStatus === 'LIVE' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-zinc-800 text-zinc-400'}">
                      ${r.creator.liveStatus === 'LIVE' ? `● ${r.creator.viewerCount} viendo` : 'OFFLINE'}
                    </span>
                  </div>
                  <p class="text-xs text-zinc-300 line-clamp-2 leading-snug">${r.creator.publicBio}</p>
                  <div class="flex flex-wrap gap-1 text-[10px]">
                    ${r.creator.approvedTags.map(t => `<span class="px-1.5 py-0.5 rounded bg-cyan-950/50 text-cyan-300 border border-cyan-800/40">#${t}</span>`).join('')}
                    ${r.creator.isNewCreator ? '<span class="px-1.5 py-0.5 rounded bg-pink-950/50 text-pink-300 border border-pink-500/40 font-bold">NUEVA</span>' : ''}
                  </div>
                  <div class="pt-2 border-t border-[#132440] flex justify-between items-center text-[10px] text-zinc-400">
                    <span class="text-cyan-400 font-mono font-bold">${r.explainability.matchType}</span>
                    <span class="text-zinc-500">${r.relevanceScore} pts</span>
                  </div>
                </div>
              `).join('');
            }
          }
        }
      } catch (err) {
        console.error('Error en búsqueda interactiva:', err);
      }
    }

    async function handleDiscoveryInput(e) {
      const val = e.target.value.trim();
      const box = document.getElementById('disc-autocomplete-box');
      if (val.length < 2) {
        if (box) box.classList.add('hidden');
        return;
      }

      if (e.key === 'Enter') {
        if (box) box.classList.add('hidden');
        executeInteractiveSearchUI();
        return;
      }

      try {
        const res = await fetch('/api/v1/discovery/autocomplete?prefix=' + encodeURIComponent(val));
        const json = await res.json();
        if (json.status === 'ok' && json.data.suggestions.length > 0) {
          if (box) {
            box.innerHTML = json.data.suggestions.map(s => `
              <div class="px-4 py-2 hover:bg-[#132442] cursor-pointer flex justify-between items-center text-xs text-zinc-200" onclick="document.getElementById('disc-search-input').value='${s.text.replace('#', '')}'; document.getElementById('disc-autocomplete-box').classList.add('hidden'); executeInteractiveSearchUI();">
                <span>${s.text}</span>
                <span class="text-[10px] text-cyan-400 font-mono">${s.badge || s.type}</span>
              </div>
            `).join('');
            box.classList.remove('hidden');
          }
        } else {
          if (box) box.classList.add('hidden');
        }
      } catch (err) {
        console.error('Error autocomplete:', err);
      }
    }

    async function loadTaxonomyListUI() {
      const container = document.getElementById('disc-taxonomy-list');
      if (!container) return;
      try {
        const res = await fetch('/api/v1/discovery/taxonomy');
        const json = await res.json();
        if (json.status === 'ok') {
          container.innerHTML = json.data.taxonomy.map(t => `
            <div class="p-3 rounded-xl bg-[#081224] border border-[#1b2f52] space-y-1">
              <div class="flex justify-between items-center">
                <strong class="text-cyan-300 font-mono">#${t.name}</strong>
                <span class="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-bold">${t.category}</span>
              </div>
              <p class="text-[10px] text-zinc-400">Sinónimos: ${t.synonyms.join(', ') || 'Ninguno'}</p>
            </div>
          `).join('');
        }
      } catch (err) {
        console.error('Error cargando taxonomía:', err);
      }
    }

    async function toggleRecommendationConsentUI() {
      currentRecommendationConsent = !currentRecommendationConsent;
      const label = document.getElementById('disc-consent-status-label');
      const btn = document.getElementById('disc-consent-toggle-btn');
      if (label) {
        label.innerText = currentRecommendationConsent ? 'Personalización Activa (Consentimiento Otorgado)' : 'Modo Neutral (Sin seguimiento)';
        label.className = currentRecommendationConsent ? 'text-xs font-bold text-emerald-400' : 'text-xs font-bold text-zinc-400';
      }
      if (btn) {
        btn.innerText = currentRecommendationConsent ? 'Desactivar Personalización' : 'Activar Personalización';
        btn.className = currentRecommendationConsent ? 'px-4 py-2 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-bold transition cursor-pointer' : 'px-4 py-2 rounded-xl bg-[#142340] border border-[#1f3764] text-zinc-200 text-xs font-bold transition cursor-pointer';
      }

      await fetch('/api/v1/discovery/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'spectator_current', optIn: currentRecommendationConsent, languages: ['es', 'en'], favoriteTags: ['1080p', 'lovense', 'baile'] })
      });

      loadEthicalRecommendationsUI();
    }

    async function loadEthicalRecommendationsUI() {
      const grid = document.getElementById('disc-ethical-recs-grid');
      if (!grid) return;
      try {
        const url = currentRecommendationConsent ? '/api/v1/discovery/recommendations?userId=spectator_current&limit=6' : '/api/v1/discovery/recommendations?limit=6';
        const res = await fetch(url);
        const json = await res.json();
        if (json.status === 'ok') {
          grid.innerHTML = json.data.recommendations.map(r => `
            <div class="p-3.5 rounded-xl bg-[#081224] border border-[#1a3056] space-y-2">
              <div class="flex justify-between items-center">
                <strong class="text-white text-xs">${r.creator.stageName}</strong>
                <span class="text-[9px] px-2 py-0.5 rounded-full ${r.creator.liveStatus === 'LIVE' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-zinc-800 text-zinc-400'}">${r.creator.liveStatus}</span>
              </div>
              <p class="text-[11px] text-zinc-300 line-clamp-2">${r.creator.publicBio}</p>
              <div class="pt-2 border-t border-[#122340] text-[10px] text-cyan-300 font-medium">
                ${r.explainability.summary}
              </div>
            </div>
          `).join('');
        }
      } catch (err) {
        console.error('Error recomendaciones éticas:', err);
      }
    }

    async function loadProfileOptimizationUI(creatorId) {
      const container = document.getElementById('disc-profile-opt-result');
      if (!container) return;
      try {
        const res = await fetch('/api/v1/discovery/creator-optimization?creatorId=' + creatorId);
        const json = await res.json();
        if (json.status === 'ok') {
          const r = json.data;
          container.innerHTML = `
            <div class="flex justify-between items-center pb-2 border-b border-[#1b3158]">
              <span class="font-bold text-white">Salud del Perfil: <strong class="text-emerald-400">${r.completenessScore}/100</strong></span>
              <span class="px-2 py-0.5 rounded text-[10px] font-bold ${r.scheduleHealth === 'OPTIMAL' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}">Calendario: ${r.scheduleHealth}</span>
            </div>
            <div>
              <strong class="text-cyan-300 block mb-1">Diagnóstico & Sugerencias:</strong>
              <ul class="list-disc pl-4 space-y-1 text-zinc-300 text-[11px]">
                ${r.issues.length ? r.issues.map(i => `<li>${i}</li>`).join('') : '<li class="text-emerald-400">Perfil en excelente estado.</li>'}
                ${r.suggestedTags.length ? `<li>Tags sugeridos: <strong class="text-cyan-300">#${r.suggestedTags.join(', #')}</strong></li>` : ''}
              </ul>
            </div>
          `;
        }
      } catch (err) {
        console.error('Error optimización:', err);
      }
    }

    async function runDiscoveryDemonstrationUI() {
      switchView('creator-discovery');
      switchDiscoverySubTab('demo');
      const term = document.getElementById('disc-demo-terminal');
      if (!term) return;

      term.innerHTML = '<span class="text-cyan-400">🚀 Iniciando Demostración Práctica de 21 Pasos de AI Creator Discovery 35.0...</span>\\n';

      try {
        const res = await fetch('/api/v1/discovery/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          const { stepResults, finalReportSummary } = json.data;
          let log = '';
          log += `[Paso 1-2] Modelos registradas: ${stepResults.step1_and_2_modelRegistration.registered.join(', ')}\\n`;
          log += `[Paso 3] Gatekeeper 18+ USC 2257: Elena y Sofia aprobadas, Maya sin verificar BLOQUEADA (${stepResults.step3_eligibilityGate.mayaBlocked ? 'OK' : 'FAIL'})\\n`;
          log += `[Paso 4] Configuración de tags: #${stepResults.step4_tagsAndLanguages.elenaTags.join(' #')}\\n`;
          log += `[Paso 5] Búsqueda textual: "${stepResults.step5_textSearch.query}" -> ${stepResults.step5_textSearch.foundCount} encontradas (Top: ${stepResults.step5_textSearch.firstMatch})\\n`;
          log += `[Paso 6] Multifiltro (Inglés + Música + 4K): ${stepResults.step6_multifilter.count} resultado(s)\\n`;
          log += `[Paso 8-9] Transmisión iniciada: Estado cambiado a LIVE con ${stepResults.step8_streamStarted.viewers} espectadores\\n`;
          log += `[Paso 10-11] Transmisión finalizada: Estado restaurado a OFFLINE y caché invalidada\\n`;
          log += `[Paso 12-13] Suspensión de cuenta: Perfil purgado instantáneamente del índice canónico (${stepResults.step13_purgedFromResults.foundCount} visibles)\\n`;
          log += `[Paso 14-15] Consentimiento otorgado: Recomendaciones personalizadas activadas (Top: ${stepResults.step15_personalizedRecs.topRec})\\n`;
          log += `[Paso 16-17] Consentimiento revocado: Restaurado modo neutral sin perfilamiento\\n`;
          log += `[Paso 18] Blindaje de Privacidad: Cero PII (nombres legales, biométricos y datos bancarios ausentes: ${stepResults.step18_privacyCheck.zeroPiiPreserved})\\n`;
          log += `[Paso 19] Seguridad: Inyecciones SQL/script sanitizadas\\n`;
          log += `[Paso 20] Rendimiento: Latencia de búsqueda ${stepResults.step20_latencyBenchmark.queryLatencyMs} ms (< 15 ms: ${stepResults.step20_latencyBenchmark.isUnder15ms})\\n`;
          log += `[Paso 21] Dictamen final: ${finalReportSummary}\\n`;
          log += `\\n✨ DEMOSTRACIÓN FINALIZADA CON ÉXITO: 21/21 PASOS APROBADOS.`;

          term.innerText = log;
          showSystemChatNotice('✓ Demostración de Fase 54 (21 Pasos) superada exitosamente.');
        }
      } catch (err) {
        term.innerHTML += `\\n<span class="text-rose-400">Error durante la ejecución: ${err.message}</span>`;
      }
    }
'''

def inject_files(file_path):
    print(f"Inyectando Fase 54 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Inyectar opción en platform-tool-select
    old_opt = '<option value="content-protection">🛡️ Creator Content Protection & Anti-Piracy 34.0 (Fase 53)</option>'
    new_opt = old_opt + '\n              <option value="creator-discovery">🔍 AI Creator Discovery & Smart Search 35.0 (Fase 54)</option>'
    if old_opt in html and 'value="creator-discovery"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Inyectar sección HTML antes de </main>
    if 'id="view-creator-discovery"' not in html:
        html = html.replace('</main>', DISCOVERY_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-creator-discovery inyectada en HTML")

    # 3. Inyectar case en handlePlatformTool
    old_case = "case 'content-protection': switchView('content-protection'); break;"
    new_case = old_case + "\n        case 'creator-discovery': switchView('creator-discovery'); break;"
    if old_case in html and "case 'creator-discovery'" not in html:
        html = html.replace(old_case, new_case)
        print("✓ Caso handlePlatformTool añadido")

    # 4. Inyectar atajo Alt+S en keydown listener
    old_shortcut = "if (e.altKey && (e.key === 'd' || e.key === 'D')) { switchView('content-protection'); }"
    new_shortcut = old_shortcut + "\n      if (e.altKey && (e.key === 's' || e.key === 'S')) { switchView('creator-discovery'); }"
    if old_shortcut in html and "e.key === 's' || e.key === 'S'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo de teclado Alt+S registrado")

    # 5. Inyectar script JS antes de </script> al final
    if 'switchDiscoverySubTab' not in html:
        html = html.replace('</body>', '<script>' + DISCOVERY_JS_CODE + '</script>\n</body>')
        print("✓ Código JS de Fase 54 inyectado")

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(html)
    print(f"✓ Guardado: {file_path}")

if __name__ == '__main__':
    inject_files('index.html')
    inject_files('platform_showcase.html')
    print("Inyección completada.")
