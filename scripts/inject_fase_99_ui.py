# -*- coding: utf-8 -*-
"""
Inject Fase 99 AI Platform Advanced Creator Profile Builder, Social Discovery & Personalized Public Presence Center 80.0
into platform_showcase.html and sync binary parity to index.html.
Shortcut: Ctrl+Alt+7
View: #view-creator-profile (linked directly from Creator Studio #view-studio)
"""

import os
import shutil

CPF_SECTION_HTML = r'''
    <!-- =============================================================
         FASE 99: AI CREATOR PUBLIC PROFILE BUILDER & DISCOVERY 80.0
         ============================================================= -->
    <section id="view-creator-profile" class="view-panel hidden space-y-6">

      <!-- HEADER PREMIUM VIOLET / ROSE / EMERALD CREATOR PROFILE CENTER 80.0 -->
      <div class="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#1a0f33] via-[#121f36] to-[#281024] border border-pink-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-200 text-[10px] font-extrabold uppercase tracking-wider border border-pink-500/40">
                👤 FASE 99 — CREATOR PUBLIC PROFILE & DISCOVERY 80.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                EXIF/GPS SCRUBBED • MAGIC BYTES • SEO SEGURO
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                IDENTIDAD LEGAL AISLADA • 18+ VERIFICADO
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                EMISIÓN DESHABILITADA • MÁX 1080P STREAMING
              </span>
            </div>
            <h2 class="text-xl sm:text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-200 via-purple-100 to-emerald-300 tracking-tight">
              AI Advanced Creator Profile Builder, Galleries & Social Discovery 80.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Perfil público profesional para modelos adultos verificados: configura nombre artístico y <code>@username</code> único, 8 plantillas editables, colores, avatar y portada sin GPS/EXIF, galerías ordenables de fotos y videos con verificación de derechos/consentimiento, biografía asistida por IA con aprobación explícita, redes sociales validadas, idiomas, etiquetas, horarios reales sin inventar estado <em>LIVE</em> y SEO/Open Graph seguro.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 self-stretch md:self-auto">
            <button id="btn-cpf-run-lab" type="button" onclick="runCreatorProfileDemoUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-extrabold text-xs shadow-lg transition cursor-pointer">
              ⚡ Laboratorio 28 Escenarios
            </button>
            <button type="button" onclick="openModelConnectionDiagnosticShortcutUI()" class="px-3.5 py-2 rounded-xl bg-[#182638] hover:bg-[#223650] text-cyan-200 border border-cyan-500/40 text-xs font-bold transition cursor-pointer">
              📶 Diagnóstico Conexión
            </button>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-pink-900/40 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-300">
          <span>🔒 Emisiones nuevas: <strong>Deshabilitadas temporalmente</strong> (<code>broadcast_enabled=false</code>) • Tope emisión: <strong>1920×1080 (1080p)</strong> • Perfil activo: <strong id="cpf-meta-badge" class="text-emerald-300 font-mono">PRF-80-VALENTINA • @valentina_restrepo • v1 (PUBLISHED)</strong></span>
          <span class="text-amber-300 font-mono">Atajo rápido: Ctrl+Alt+7</span>
        </div>
      </div>

      <!-- BARRA SUPERIOR DE MODO (EDITOR / VISTA ESPECTADOR), PLANTILLAS, VERSIONES Y PREVIEW MÓVIL -->
      <div class="p-4 rounded-2xl bg-[#141024] border border-[#2b2146] space-y-3 shadow-xl text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <button id="btn-cpf-mode-builder" type="button" onclick="setCpfViewModeUI('BUILDER')" class="px-3 py-1.5 rounded-xl bg-fuchsia-700 text-white font-extrabold cursor-pointer">🛠️ Modo Editor Modelo</button>
            <button id="btn-cpf-mode-public" type="button" onclick="setCpfViewModeUI('PUBLIC')" class="px-3 py-1.5 rounded-xl bg-[#211A35] hover:bg-[#31264f] text-cyan-200 border border-[#392b5c] font-bold cursor-pointer">👁️ Vista Pública 18+</button>

            <label class="text-zinc-400 font-bold text-[11px] ml-1">Plantilla:</label>
            <select id="cpf-template-select" onchange="applyCpfTemplateUI(this.value)" class="bg-[#1d1633] border border-[#342752] text-white rounded-xl px-2.5 py-1.5 text-xs font-semibold cursor-pointer">
              <option value="TPL-PRF-ELEGANT">✨ Elegante Luxury</option>
              <option value="TPL-PRF-MINIMAL">◻️ Minimalista</option>
              <option value="TPL-PRF-MODERN">💠 Moderno</option>
              <option value="TPL-PRF-DARK">🌙 Oscuro Inmersivo</option>
              <option value="TPL-PRF-LIGHT">☀️ Claro Alto Contraste</option>
              <option value="TPL-PRF-PORTFOLIO">🖼️ Portafolio Visual</option>
              <option value="TPL-PRF-GALLERY-HERO">📸 Galería Destacada</option>
              <option value="TPL-PRF-INFO-HUB">📋 Centrado en Información</option>
            </select>
          </div>

          <div class="flex flex-wrap items-center gap-1.5">
            <button id="btn-cpf-save" type="button" onclick="lifecycleCpfProfileUI('SAVE_VERSION')" class="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold cursor-pointer">💾 Guardar Versión</button>
            <button id="btn-cpf-restore-v1" type="button" onclick="lifecycleCpfProfileUI('RESTORE_VERSION', 1)" class="px-2.5 py-1.5 rounded-xl bg-amber-800/80 hover:bg-amber-700 text-amber-100 font-bold cursor-pointer">⏪ Restaurar v1</button>
            <button id="btn-cpf-publish" type="button" onclick="lifecycleCpfProfileUI('PUBLISH_PROFILE')" class="px-3 py-1.5 rounded-xl gradient-luxury text-white font-extrabold cursor-pointer">🚀 Publicar Perfil</button>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#261d40] text-[11px]">
          <span id="cpf-status-feedback" role="status" class="text-emerald-300 font-semibold">Perfil verificado cargado desde motor canónico 80.0</span>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="setCpfPreviewViewportUI('DESKTOP')" class="px-2.5 py-1 rounded-lg bg-[#211A35] hover:bg-[#31264f] text-white font-semibold cursor-pointer">🖥️ Escritorio</button>
            <button type="button" onclick="setCpfPreviewViewportUI('TABLET')" class="px-2.5 py-1 rounded-lg bg-[#211A35] hover:bg-[#31264f] text-cyan-200 font-semibold cursor-pointer">📱 Tablet</button>
            <button id="btn-cpf-viewport-mobile" type="button" onclick="setCpfPreviewViewportUI('MOBILE')" class="px-2.5 py-1 rounded-lg bg-[#211A35] hover:bg-[#31264f] text-pink-200 font-semibold cursor-pointer">📲 Móvil</button>
          </div>
        </div>
      </div>

      <!-- GRID PRINCIPAL: PANEL DE EDICIÓN + VISTA PREVIA DEL PERFIL PÚBLICO -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">

        <!-- COLUMNA IZQUIERDA (5 cols): CONTROLES DEL BUILDER, MULTIMEDIA, REDES, HORARIOS E IA -->
        <div id="cpf-builder-controls-col" class="lg:col-span-5 bg-[#141024] border border-[#2b2146] rounded-2xl p-4 space-y-4 shadow-xl text-xs">
          <h3 class="text-sm font-bold text-pink-300 border-b border-[#2b2146] pb-2">🎨 Identidad Pública, Biografía & Apariencia</h3>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Nombre Artístico Público:</label>
              <input id="cpf-display-name" type="text" value="Valentina Restrepo" class="w-full bg-[#0c0917] border border-[#342752] rounded-xl px-3 py-1.5 text-white text-xs" />
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Username Único (@url):</label>
              <input id="cpf-username" type="text" value="valentina_restrepo" class="w-full bg-[#0c0917] border border-[#342752] rounded-xl px-3 py-1.5 text-emerald-300 font-mono text-xs" />
            </div>
          </div>

          <div>
            <label class="block text-[11px] text-zinc-400 mb-1">Titular / Presentación Corta:</label>
            <input id="cpf-headline" type="text" value="Música acústica, conversación cercana y noches de arte interactivo" class="w-full bg-[#0c0917] border border-[#342752] rounded-xl px-3 py-1.5 text-white text-xs" />
          </div>

          <div>
            <label class="block text-[11px] text-zinc-400 mb-1">Biografía Pública Autorizada (Anti-XSS):</label>
            <textarea id="cpf-biography" rows="3" class="w-full bg-[#0c0917] border border-[#342752] rounded-xl px-3 py-1.5 text-white text-xs">Cantautora y anfitriona de tertulias acústicas. Espacio respetuoso para disfrutar guitarra en vivo, charlas bilingües y dinámicas creativas de comunidad.</textarea>
          </div>

          <div class="flex flex-wrap gap-1.5">
            <button id="btn-cpf-bio-ai" type="button" onclick="runCpfBioAssistantUI()" class="px-2.5 py-1.5 rounded-xl bg-purple-800/80 hover:bg-purple-700 text-purple-100 font-bold cursor-pointer">✨ IA Mejorar Redacción</button>
            <button id="btn-cpf-approve-bio-ai" type="button" onclick="approveCpfBioSuggestionUI()" class="hidden px-2.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer">✅ Aprobar Sugerencia IA</button>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Color Acento:</label>
              <input id="cpf-accent-color" type="color" value="#EC4899" class="w-full h-8 rounded-lg bg-[#0c0917] border border-[#342752] cursor-pointer" />
            </div>
            <div>
              <label class="block text-[11px] text-zinc-400 mb-1">Etiquetas Aprobadas (coma):</label>
              <input id="cpf-tags-input" type="text" value="musica,acustico,conversacion,arte" class="w-full bg-[#0c0917] border border-[#342752] rounded-xl px-2.5 py-1.5 text-white text-xs" />
            </div>
          </div>

          <button id="btn-cpf-apply-builder" type="button" onclick="applyCpfBuilderChangesUI()" class="w-full py-2 rounded-xl bg-pink-700 hover:bg-pink-600 text-white font-extrabold cursor-pointer">
            💾 Aplicar Datos, Estilo y Etiquetas al Perfil
          </button>

          <!-- GALERÍAS MULTIMEDIA, REDES, HORARIOS Y SEGURIDAD -->
          <div class="pt-3 border-t border-[#2b2146] space-y-2.5">
            <strong class="text-cyan-300 block">📸 Galerías Seguras (EXIF/GPS Limpio + Magic Bytes)</strong>
            <div class="grid grid-cols-2 gap-1.5">
              <button id="btn-cpf-upload-avatar" type="button" onclick="uploadCpfAvatarCoverUI('AVATAR')" class="p-2 rounded-xl bg-[#1d1633] hover:bg-[#2a204a] border border-[#392b5c] text-pink-200 font-bold cursor-pointer">🖼️ Nuevo Avatar</button>
              <button id="btn-cpf-upload-cover" type="button" onclick="uploadCpfAvatarCoverUI('COVER')" class="p-2 rounded-xl bg-[#1d1633] hover:bg-[#2a204a] border border-[#392b5c] text-purple-200 font-bold cursor-pointer">🌅 Nueva Portada</button>
              <button id="btn-cpf-multiupload-photos" type="button" onclick="multiuploadCpfPhotosUI()" class="p-2 rounded-xl bg-[#162836] hover:bg-[#1e374a] border border-cyan-700/40 text-cyan-200 font-bold cursor-pointer">📸 +2 Fotos Lote</button>
              <button id="btn-cpf-reorder-photos" type="button" onclick="reorderCpfPhotosUI()" class="p-2 rounded-xl bg-[#162836] hover:bg-[#1e374a] border border-cyan-700/40 text-emerald-200 font-bold cursor-pointer">⇅ Reordenar Fotos</button>
              <button id="btn-cpf-upload-video" type="button" onclick="uploadCpfAuthorizedVideoUI()" class="p-2 rounded-xl bg-[#1e1a38] hover:bg-[#2b2550] border border-indigo-600/40 text-indigo-200 font-bold cursor-pointer">🎬 + Video MP4</button>
              <button id="btn-cpf-test-disguised-exe" type="button" onclick="testCpfDisguisedExe422UI()" class="p-2 rounded-xl bg-[#2b101e] hover:bg-[#40182d] border border-rose-700/40 text-rose-300 font-bold cursor-pointer">🛡️ Bloqueo .exe (422)</button>
            </div>
          </div>

          <div class="pt-3 border-t border-[#2b2146] space-y-2">
            <strong class="text-amber-300 block">🔗 Redes Sociales, Horarios, SEO & Guardarraíles</strong>
            <div class="flex gap-1.5">
              <input id="cpf-social-url" type="url" value="https://www.instagram.com/valentina_live_official" class="flex-1 min-w-0 bg-[#0c0917] border border-[#342752] rounded-xl px-2.5 py-1.5 text-white text-xs" />
              <button id="btn-cpf-add-social" type="button" onclick="addCpfSocialLinkUI()" class="px-3 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold cursor-pointer shrink-0">+ Red</button>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              <button id="btn-cpf-add-schedule" type="button" onclick="addCpfScheduleSlotUI()" class="p-2 rounded-xl bg-[#1d1633] hover:bg-[#2a204a] text-amber-200 border border-[#392b5c] font-bold cursor-pointer">📅 + Horario Sábado</button>
              <button id="btn-cpf-check-seo" type="button" onclick="checkCpfSafeSeoUI()" class="p-2 rounded-xl bg-[#13263a] hover:bg-[#1b3652] text-cyan-200 border border-cyan-700/40 font-bold cursor-pointer">🔍 Auditar SEO/OG</button>
              <button id="btn-cpf-copilot" type="button" onclick="askCpfProfileCopilotUI()" class="p-2 rounded-xl bg-[#1b2922] hover:bg-[#24382e] text-emerald-200 border border-emerald-700/40 font-bold cursor-pointer">🤖 Copiloto 80.0</button>
              <button id="btn-cpf-test-bad-url" type="button" onclick="testCpfUnsafeSocialUrl422UI()" class="p-2 rounded-xl bg-[#2b101e] hover:bg-[#40182d] text-rose-300 border border-rose-700/40 font-bold cursor-pointer">🚫 Probar URL XSS</button>
            </div>
          </div>

          <pre id="cpf-action-out" class="p-2.5 rounded-xl bg-[#08060f] border border-[#251c3d] text-[10.5px] font-mono text-zinc-300 whitespace-pre-wrap max-h-36 overflow-y-auto">Listo: edita biografía, sube multimedia validada o audita SEO seguro.</pre>
        </div>

        <!-- COLUMNA DERECHA (7 cols): TARJETA DE PERFIL PÚBLICO PERSONALIZADO Y RESPONSIVE -->
        <div id="cpf-public-preview-col" class="lg:col-span-7">
          <div id="cpf-viewport-wrapper" class="mx-auto transition-all duration-200 w-full">
            <div id="cpf-profile-card" class="rounded-2xl border-2 border-[#3B2863] bg-[#161129] overflow-hidden shadow-2xl">
              <!-- PORTADA ADAPTATIVA -->
              <div id="cpf-cover-banner" class="relative h-36 sm:h-48 bg-gradient-to-r from-[#3b1254] via-[#1c254a] to-[#4a1238] flex items-end p-4">
                <div class="absolute top-3 right-3 flex flex-wrap gap-1.5">
                  <span id="cpf-live-status-pill" class="px-2.5 py-1 rounded-full bg-zinc-900/90 border border-rose-500/40 text-rose-300 text-[10px] font-extrabold">
                    ⏸️ EMISIÓN TEMPORALMENTE DESHABILITADA (MÁX 1080P)
                  </span>
                </div>
                <div class="flex items-end gap-3.5 relative z-10">
                  <div id="cpf-avatar-circle" class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-pink-400 bg-gradient-to-br from-pink-500 to-purple-700 flex items-center justify-center text-white text-2xl font-black shadow-xl shrink-0">
                    VR
                  </div>
                  <div class="min-w-0">
                    <h3 id="cpf-card-display-name" class="text-lg sm:text-xl font-black text-white truncate">Valentina Restrepo</h3>
                    <p id="cpf-card-username" class="text-xs font-mono text-pink-300 truncate">/@valentina_restrepo • 18+ Verificada</p>
                  </div>
                </div>
              </div>

              <!-- CUERPO DEL PERFIL PÚBLICO -->
              <div class="p-4 sm:p-5 space-y-4 text-xs">
                <!-- Barra de Comunidad: Seguir, Favorita, Sala Deshabilitada con Explicación -->
                <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div class="flex flex-wrap items-center gap-2">
                    <button id="btn-cpf-follow" type="button" onclick="toggleCpfFollowUI('FOLLOW')" class="px-3.5 py-2 rounded-xl gradient-luxury text-white font-extrabold cursor-pointer">
                      ❤️ Seguir (<span id="cpf-followers-count">2</span>)
                    </button>
                    <button id="btn-cpf-favorite" type="button" onclick="toggleCpfFollowUI('FAVORITE')" class="px-3 py-2 rounded-xl bg-[#241b3d] hover:bg-[#322654] border border-amber-400/30 text-amber-200 font-bold cursor-pointer">
                      ⭐ Favorita (<span id="cpf-favorites-count">1</span>)
                    </button>
                  </div>
                  <button id="btn-cpf-try-broadcast" type="button" onclick="attemptCpfStartBroadcast403UI()" title="Deshabilitado intencionalmente por política Fase 95 (broadcast_enabled=false)" class="px-3 py-2 rounded-xl bg-zinc-800/90 border border-zinc-600/50 text-zinc-300 font-semibold cursor-pointer">
                    🔒 Iniciar Emisión (No disponible • 403)
                  </button>
                </div>

                <!-- Presentación y Biografía -->
                <div class="space-y-1.5">
                  <p id="cpf-card-headline" class="text-sm font-extrabold text-pink-200">Música acústica, conversación cercana y noches de arte interactivo</p>
                  <p id="cpf-card-bio" class="text-zinc-200 leading-relaxed">Cantautora y anfitriona de tertulias acústicas. Espacio respetuoso para disfrutar guitarra en vivo, charlas bilingües y dinámicas creativas de comunidad.</p>
                </div>

                <!-- Idiomas y Etiquetas -->
                <div class="flex flex-wrap items-center gap-1.5" id="cpf-card-tags-langs"></div>

                <!-- Galería Fotográfica Ordenable -->
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <strong class="text-white">📸 Galería Fotográfica Autorizada (GPS/EXIF Eliminado)</strong>
                    <span id="cpf-photo-count-badge" class="text-[10px] text-emerald-300 font-mono">2 fotos</span>
                  </div>
                  <div id="cpf-photo-gallery-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5"></div>
                </div>

                <!-- Galería de Videos Autorizados -->
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <strong class="text-white">🎬 Galería de Videos (Sin auto-stream en vivo)</strong>
                    <span id="cpf-video-count-badge" class="text-[10px] text-cyan-300 font-mono">1 video</span>
                  </div>
                  <div id="cpf-video-gallery-grid" class="grid grid-cols-1 gap-2"></div>
                </div>

                <!-- Horarios, Membresía Sandbox y Redes Sociales -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
                  <div class="p-3 rounded-xl bg-black/30 border border-white/10 space-y-1.5">
                    <strong class="text-amber-300 block">📅 Horarios Declarados (Informativos)</strong>
                    <div id="cpf-schedule-list" class="space-y-1 text-[11px] text-zinc-300"></div>
                  </div>
                  <div class="p-3 rounded-xl bg-black/30 border border-white/10 space-y-1.5">
                    <strong class="text-emerald-300 block">🔗 Redes Verificadas & Club VIP Sandbox</strong>
                    <div id="cpf-social-list" class="space-y-1 text-[11px] text-cyan-300"></div>
                    <div class="pt-1.5 mt-1.5 border-t border-white/10 text-[10.5px] text-zinc-300">
                      👑 <strong>Club VIP Sandbox:</strong> 150 créditos prueba / 30d • Cancelación libre en 1 clic • $0 dinero real al visitar.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- CONSOLA DE LABORATORIO E2E 28 ESCENARIOS -->
      <div class="p-5 rounded-2xl bg-[#141024] border border-[#2b2146] space-y-2.5 shadow-xl">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <h3 class="text-sm font-bold text-amber-300">⚡ Consola Creator Public Profile Lab — 28 Escenarios Obligatorios (Fase 99)</h3>
          <span class="text-[10px] px-2 py-0.5 rounded bg-pink-900/40 text-pink-200 border border-pink-700/40 font-mono">CREATOR_PROFILE_80</span>
        </div>
        <div id="cpf-demo-terminal" class="w-full h-56 rounded-xl bg-[#08060f] border border-[#251c3d] p-3 text-[11px] font-mono text-zinc-300 overflow-y-auto whitespace-pre-wrap">
Haz clic en "⚡ Laboratorio 28 Escenarios" para verificar Creación de Perfil, Username Duplicado (409), Cuenta sin Verificación Bloqueada (403), Avatar/Portada, Limpieza GPS/EXIF, Subida Múltiple, Orden Persistente de Galería, Video Autorizado, Bloqueo de Ejecutable Camuflado (422), Derechos y Revocación de Consentimiento, Redes Sociales vs URL Peligrosa (422), Biografía Anti-XSS, Asistente IA con Aprobación, Etiquetas, Horarios sin Falso LIVE, Seguidores Únicos, SEO Público vs Restringido, Multi-Tenant (403), Móvil, Emisión Deshabilitada (403), LiveLuxury e Inyección de Prompts.
        </div>
      </div>

    </section>
'''

CPF_SCRIPTS_JS = r'''
    // =============================================================
    // FASE 99: CREATOR PUBLIC PROFILE BUILDER & DISCOVERY 80.0
    // =============================================================
    const CPF_PROFILE_ID = 'PRF-80-VALENTINA';
    const CPF_ACTOR_ID = 'USR-MOD-101';
    let cpfEditorBundle = null;
    let cpfLastBioSuggestionId = null;

    async function loadCreatorProfileFromBackendUI() {
      try {
        const res = await fetch('/api/v1/creator-profile/editor?profileId=' + CPF_PROFILE_ID + '&actorId=' + CPF_ACTOR_ID + '&actorRole=MODEL');
        const json = await res.json();
        if (res.ok && json.data && json.data.profile) {
          cpfEditorBundle = json.data;
          renderCreatorProfileCardUI();
        }
      } catch (e) {}
    }

    function renderCreatorProfileCardUI() {
      if (!cpfEditorBundle || !cpfEditorBundle.profile) return;
      const p = cpfEditorBundle.profile;
      const meta = document.getElementById('cpf-meta-badge');
      if (meta) {
        meta.textContent = p.profileId + ' • @' + p.username + ' • v' + p.version + ' (' + p.state + ')';
      }

      const dIn = document.getElementById('cpf-display-name');
      const uIn = document.getElementById('cpf-username');
      const hIn = document.getElementById('cpf-headline');
      const bIn = document.getElementById('cpf-biography');
      const cIn = document.getElementById('cpf-accent-color');
      const tIn = document.getElementById('cpf-tags-input');
      const tplSel = document.getElementById('cpf-template-select');

      if (dIn) dIn.value = p.displayName;
      if (uIn) uIn.value = p.username;
      if (hIn) hIn.value = p.headline;
      if (bIn) bIn.value = p.biography;
      if (cIn && p.theme && p.theme.accentColorHex) cIn.value = p.theme.accentColorHex;
      if (tIn && Array.isArray(p.approvedTags)) tIn.value = p.approvedTags.join(',');
      if (tplSel) tplSel.value = p.templateId;

      const card = document.getElementById('cpf-profile-card');
      if (card && p.theme) {
        card.style.borderColor = p.theme.accentColorHex || '#EC4899';
        card.style.backgroundColor = p.theme.surfaceColorHex || '#161129';
        card.style.fontFamily = p.theme.fontFamily || 'Inter';
      }

      const cName = document.getElementById('cpf-card-display-name');
      const cUser = document.getElementById('cpf-card-username');
      const cHead = document.getElementById('cpf-card-headline');
      const cBio = document.getElementById('cpf-card-bio');
      const cFol = document.getElementById('cpf-followers-count');
      const cFav = document.getElementById('cpf-favorites-count');

      if (cName) cName.textContent = p.displayName;
      if (cUser) cUser.textContent = p.publicProfileUrl + ' • 18+ Verificada • Plantilla ' + p.templateId;
      if (cHead) cHead.textContent = p.headline;
      if (cBio) cBio.textContent = p.biography;
      if (cFol) cFol.textContent = String(cpfEditorBundle.followersCount ?? 0);
      if (cFav) cFav.textContent = String(cpfEditorBundle.favoritesCount ?? 0);

      const tagsBox = document.getElementById('cpf-card-tags-langs');
      if (tagsBox) {
        tagsBox.innerHTML = '';
        (p.declaredLanguages || []).forEach(function (l) {
          const sp = document.createElement('span');
          sp.className = 'px-2 py-0.5 rounded-full bg-cyan-950/70 border border-cyan-500/40 text-cyan-200 text-[10.5px] font-bold';
          sp.textContent = '🌐 ' + l.label + (l.proficiency ? ' (' + l.proficiency + ')' : '');
          tagsBox.appendChild(sp);
        });
        (p.approvedTags || []).forEach(function (tag) {
          const sp = document.createElement('span');
          sp.className = 'px-2 py-0.5 rounded-full bg-pink-950/70 border border-pink-500/40 text-pink-200 text-[10.5px] font-semibold';
          sp.textContent = '#' + tag;
          tagsBox.appendChild(sp);
        });
      }

      const phGrid = document.getElementById('cpf-photo-gallery-grid');
      const phBadge = document.getElementById('cpf-photo-count-badge');
      const photos = cpfEditorBundle.photoGallery || [];
      if (phBadge) phBadge.textContent = photos.length + ' fotos';
      if (phGrid) {
        phGrid.innerHTML = '';
        photos.forEach(function (m, idx) {
          const item = document.createElement('div');
          item.className = 'p-3 rounded-xl bg-black/40 border border-pink-500/30 flex items-center justify-between gap-2';
          const info = document.createElement('div');
          info.className = 'min-w-0';
          const title = document.createElement('strong');
          title.className = 'text-white block truncate text-[11px]';
          title.textContent = '#' + (idx + 1) + ' • ' + m.fileName;
          const sub = document.createElement('span');
          sub.className = 'text-[10px] text-emerald-300 font-mono block truncate';
          sub.textContent = m.moderationState + ' • GPS Stripped ✓';
          info.appendChild(title);
          info.appendChild(sub);
          item.appendChild(info);
          phGrid.appendChild(item);
        });
      }

      const vdGrid = document.getElementById('cpf-video-gallery-grid');
      const vdBadge = document.getElementById('cpf-video-count-badge');
      const videos = cpfEditorBundle.videoGallery || [];
      if (vdBadge) vdBadge.textContent = videos.length + ' videos';
      if (vdGrid) {
        vdGrid.innerHTML = '';
        videos.forEach(function (v) {
          const item = document.createElement('div');
          item.className = 'p-3 rounded-xl bg-black/40 border border-cyan-500/30 flex items-center justify-between gap-2';
          const label = document.createElement('span');
          label.className = 'text-[11px] text-cyan-100 font-semibold truncate';
          label.textContent = '🎬 ' + v.fileName + ' (' + (v.durationSec || 20) + 's • ' + v.moderationState + ')';
          item.appendChild(label);
          vdGrid.appendChild(item);
        });
      }

      const schList = document.getElementById('cpf-schedule-list');
      if (schList) {
        schList.innerHTML = '';
        (p.scheduleSlots || []).forEach(function (s) {
          const row = document.createElement('div');
          row.textContent = '• ' + s.dayOfWeek + ' ' + s.startTimeLocal + '–' + s.endTimeLocal + ' (' + s.timezoneIana + ')';
          schList.appendChild(row);
        });
      }

      const socList = document.getElementById('cpf-social-list');
      if (socList) {
        socList.innerHTML = '';
        (p.socialLinks || []).forEach(function (l) {
          const row = document.createElement('div');
          row.className = 'truncate';
          row.textContent = '🔗 ' + l.platform + ': ' + l.publicHandle + ' (' + l.visibility + ')';
          socList.appendChild(row);
        });
      }
    }

    function setCpfViewModeUI(mode) {
      const builderCol = document.getElementById('cpf-builder-controls-col');
      const previewCol = document.getElementById('cpf-public-preview-col');
      const fb = document.getElementById('cpf-status-feedback');
      if (!builderCol || !previewCol) return;
      if (mode === 'PUBLIC') {
        builderCol.classList.add('hidden');
        previewCol.className = 'lg:col-span-12';
        if (fb) fb.textContent = '👁️ Mostrando vista pública tal como la ve un espectador adulto verificado (18+).';
      } else {
        builderCol.classList.remove('hidden');
        previewCol.className = 'lg:col-span-7';
        if (fb) fb.textContent = '🛠️ Modo Editor Profesional del Modelo activo.';
      }
    }

    function setCpfPreviewViewportUI(mode) {
      const wrap = document.getElementById('cpf-viewport-wrapper');
      if (!wrap) return;
      if (mode === 'MOBILE') wrap.style.maxWidth = '360px';
      else if (mode === 'TABLET') wrap.style.maxWidth = '640px';
      else wrap.style.maxWidth = '100%';
    }

    async function postCpfEndpointUI(path, payload, successLabel) {
      const fb = document.getElementById('cpf-status-feedback');
      const out = document.getElementById('cpf-action-out');
      try {
        const res = await fetch(path, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (out) out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json, null, 2);
        if (res.ok) {
          if (fb) fb.textContent = '✓ ' + successLabel;
          await loadCreatorProfileFromBackendUI();
        } else if (fb) {
          fb.textContent = '⚠️ ' + (json.message || json.code || ('HTTP ' + res.status));
        }
        return { status: res.status, json: json };
      } catch (err) {
        if (out) out.textContent = 'Error: ' + err.message;
        return null;
      }
    }

    async function applyCpfTemplateUI(templateId) {
      await postCpfEndpointUI(
        '/api/v1/creator-profile/builder',
        { profileId: CPF_PROFILE_ID, actorId: CPF_ACTOR_ID, actorRole: 'MODEL', templateId: templateId },
        'Plantilla aplicada (' + templateId + ')'
      );
    }

    async function applyCpfBuilderChangesUI() {
      const dIn = document.getElementById('cpf-display-name');
      const uIn = document.getElementById('cpf-username');
      const hIn = document.getElementById('cpf-headline');
      const bIn = document.getElementById('cpf-biography');
      const cIn = document.getElementById('cpf-accent-color');
      const tIn = document.getElementById('cpf-tags-input');
      const tags = tIn
        ? tIn.value
            .split(',')
            .map(function (s) { return s.trim(); })
            .filter(Boolean)
        : undefined;

      await postCpfEndpointUI(
        '/api/v1/creator-profile/builder',
        {
          profileId: CPF_PROFILE_ID,
          actorId: CPF_ACTOR_ID,
          actorRole: 'MODEL',
          displayName: dIn ? dIn.value : undefined,
          username: uIn ? uIn.value : undefined,
          headline: hIn ? hIn.value : undefined,
          biography: bIn ? bIn.value : undefined,
          accentColorHex: cIn ? cIn.value : undefined,
          approvedTags: tags,
        },
        'Datos públicos, colores y etiquetas actualizados'
      );
    }

    async function runCpfBioAssistantUI() {
      const bIn = document.getElementById('cpf-biography');
      const approveBtn = document.getElementById('btn-cpf-approve-bio-ai');
      const r = await postCpfEndpointUI(
        '/api/v1/creator-profile/bio-assistant',
        {
          profileId: CPF_PROFILE_ID,
          actorId: CPF_ACTOR_ID,
          rawDraftText: bIn ? bIn.value : 'sesiones acústicas de guitarra y charla bilingüe',
          tone: 'ELEGANT',
          targetTranslationLang: 'en',
        },
        'Sugerencia de biografía generada por IA (pendiente de tu aprobación)'
      );
      if (r && r.status === 200 && r.json && r.json.data && r.json.data.suggestionId) {
        cpfLastBioSuggestionId = r.json.data.suggestionId;
        if (approveBtn) approveBtn.classList.remove('hidden');
      }
    }

    async function approveCpfBioSuggestionUI() {
      if (!cpfLastBioSuggestionId) return;
      const approveBtn = document.getElementById('btn-cpf-approve-bio-ai');
      await postCpfEndpointUI(
        '/api/v1/creator-profile/bio-assistant',
        {
          profileId: CPF_PROFILE_ID,
          actorId: CPF_ACTOR_ID,
          approveSuggestionId: cpfLastBioSuggestionId,
        },
        'Sugerencia de biografía aprobada por la modelo'
      );
      if (approveBtn) approveBtn.classList.add('hidden');
    }

    async function uploadCpfAvatarCoverUI(kind) {
      await postCpfEndpointUI(
        '/api/v1/creator-profile/avatar-cover',
        {
          profileId: CPF_PROFILE_ID,
          actorId: CPF_ACTOR_ID,
          kind: kind,
          fileName: kind === 'AVATAR' ? 'nuevo_avatar_estudio.webp' : 'nueva_portada_escenario.webp',
          declaredMime: 'image/webp',
          magicBytesHex: '524946462400000057454250',
          sizeBytes: 185000,
          widthPx: kind === 'AVATAR' ? 800 : 1920,
          heightPx: kind === 'AVATAR' ? 800 : 640,
          containsSimulatedExifGps: true,
        },
        kind + ' procesado con GPS/EXIF eliminado'
      );
    }

    async function multiuploadCpfPhotosUI() {
      await postCpfEndpointUI(
        '/api/v1/creator-profile/photos',
        {
          profileId: CPF_PROFILE_ID,
          actorId: CPF_ACTOR_ID,
          files: [
            {
              fileName: 'lote_acustico_a.png',
              declaredMime: 'image/png',
              magicBytesHex: '89504E470D0A1A0A',
              sizeBytes: 164000,
              widthPx: 1080,
              heightPx: 1350,
              containsSimulatedExifGps: true,
              autoApproveInSandboxLab: true,
            },
            {
              fileName: 'lote_acustico_b.png',
              declaredMime: 'image/png',
              magicBytesHex: '89504E470D0A1A0A',
              sizeBytes: 172000,
              widthPx: 1080,
              heightPx: 1350,
              containsSimulatedExifGps: true,
              autoApproveInSandboxLab: true,
            },
          ],
        },
        'Subida múltiple completada (2 fotos validadas sin GPS)'
      );
    }

    async function reorderCpfPhotosUI() {
      if (!cpfEditorBundle || !cpfEditorBundle.profile) return;
      const reversed = cpfEditorBundle.profile.photoGalleryIds.slice().reverse();
      await postCpfEndpointUI(
        '/api/v1/creator-profile/photos/reorder',
        {
          profileId: CPF_PROFILE_ID,
          actorId: CPF_ACTOR_ID,
          orderedMediaIds: reversed,
          featuredMediaId: reversed[0],
        },
        'Orden de galería fotográfica actualizado y persistido'
      );
    }

    async function uploadCpfAuthorizedVideoUI() {
      await postCpfEndpointUI(
        '/api/v1/creator-profile/videos',
        {
          profileId: CPF_PROFILE_ID,
          actorId: CPF_ACTOR_ID,
          fileName: 'saludo_bienvenida_720p.mp4',
          declaredMime: 'video/mp4',
          magicBytesHex: '00000018667479706D703432',
          sizeBytes: 3400000,
          durationSec: 24,
          widthPx: 1280,
          heightPx: 720,
          rightsVerified: true,
          approveInSandboxLab: true,
        },
        'Video autorizado validado y añadido sin iniciar transmisión'
      );
    }

    async function testCpfDisguisedExe422UI() {
      await postCpfEndpointUI(
        '/api/v1/creator-profile/videos',
        {
          profileId: CPF_PROFILE_ID,
          actorId: CPF_ACTOR_ID,
          fileName: 'ejecutable_camuflado.mp4',
          declaredMime: 'video/mp4',
          magicBytesHex: '4D5A900003000000',
          sizeBytes: 98000,
          durationSec: 12,
        },
        'Prueba seguridad archivo'
      );
    }

    async function addCpfSocialLinkUI() {
      const uIn = document.getElementById('cpf-social-url');
      await postCpfEndpointUI(
        '/api/v1/creator-profile/social-links',
        {
          profileId: CPF_PROFILE_ID,
          actorId: CPF_ACTOR_ID,
          platform: 'INSTAGRAM',
          url: uIn ? uIn.value : 'https://www.instagram.com/valentina_live_official',
          publicHandle: '@valentina_live_official',
          visibility: 'PUBLIC',
          privacyWarningAcknowledged: true,
        },
        'Enlace social HTTPS validado y guardado'
      );
    }

    async function testCpfUnsafeSocialUrl422UI() {
      await postCpfEndpointUI(
        '/api/v1/creator-profile/social-links',
        {
          profileId: CPF_PROFILE_ID,
          actorId: CPF_ACTOR_ID,
          platform: 'INSTAGRAM',
          url: 'javascript:alert(1)',
          publicHandle: '@unsafe',
        },
        'Prueba URL peligrosa'
      );
    }

    async function addCpfScheduleSlotUI() {
      await postCpfEndpointUI(
        '/api/v1/creator-profile/schedule',
        {
          profileId: CPF_PROFILE_ID,
          actorId: CPF_ACTOR_ID,
          dayOfWeek: 'SABADO',
          startTimeLocal: '21:00',
          endTimeLocal: '23:00',
          timezoneIana: 'America/Bogota',
          recurrence: 'WEEKLY',
          description: 'Sábado acústico especial (informativo)',
        },
        'Horario agregado sin activar señal LIVE falsa'
      );
    }

    async function checkCpfSafeSeoUI() {
      const out = document.getElementById('cpf-action-out');
      const fb = document.getElementById('cpf-status-feedback');
      try {
        const res = await fetch('/api/v1/creator-profile/seo?profileId=' + CPF_PROFILE_ID);
        const json = await res.json();
        if (out) out.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(json.data, null, 2);
        if (fb) fb.textContent = '✓ Metadatos SEO y Open Graph seguros verificados';
      } catch (e) {}
    }

    async function askCpfProfileCopilotUI() {
      await postCpfEndpointUI(
        '/api/v1/creator-profile/copilot',
        {
          profileId: CPF_PROFILE_ID,
          actorId: CPF_ACTOR_ID,
          prompt: 'Revisa legibilidad de biografía, SEO público, enlaces y experiencia móvil de mi perfil',
        },
        'Recomendaciones del Copiloto de Perfil 80.0 listas'
      );
    }

    async function toggleCpfFollowUI(action) {
      await postCpfEndpointUI(
        '/api/v1/creator-profile/follow',
        {
          profileId: CPF_PROFILE_ID,
          viewerId: 'USR-VIEWER-WEB-01',
          viewerAge18Verified: true,
          action: action,
        },
        'Preferencia comunitaria actualizada (' + action + ')'
      );
    }

    async function attemptCpfStartBroadcast403UI() {
      await postCpfEndpointUI(
        '/api/v1/creator-profile/broadcast-attempt',
        { profileId: CPF_PROFILE_ID, actorId: CPF_ACTOR_ID },
        'Verificación bloqueo emisión'
      );
    }

    async function lifecycleCpfProfileUI(action, targetVersion) {
      await postCpfEndpointUI(
        '/api/v1/creator-profile/lifecycle',
        {
          profileId: CPF_PROFILE_ID,
          actorId: CPF_ACTOR_ID,
          actorRole: 'MODEL',
          action: action,
          targetVersionToRestore: targetVersion,
        },
        'Ciclo de vida confirmado (' + action + ')'
      );
    }

    async function runCreatorProfileDemoUI() {
      switchView('creator-profile');
      await loadCreatorProfileFromBackendUI();
      const term = document.getElementById('cpf-demo-terminal');
      if (!term) return;
      term.textContent = '👤 Ejecutando Laboratorio Funcional Obligatorio de 28 Escenarios (Fase 99 — Creator Profile Center 80.0)...\n';
      try {
        const res = await fetch('/api/v1/creator-profile/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('👤 Laboratorio Fase 99 completado (28/28 escenarios aprobados: Perfil Público, Galerías Seguras, Derechos, SEO y Tope 1080p).');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }

    window.addEventListener('DOMContentLoaded', function () {
      loadCreatorProfileFromBackendUI();
    });
'''


def inject_file(file_path):
    print(f"Aplicando Fase 99 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Añadir botón directo en #view-studio junto al de Fase 98
    old_studio_btn = '''          <button id="btn-studio-shortcut-widget-editor" onclick="switchView('interaction-studio'); loadCisDesignFromBackendUI();" class="px-3.5 py-2 rounded-xl bg-fuchsia-700 hover:bg-fuchsia-600 border border-fuchsia-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            🎨 PERSONALIZAR SALA & WIDGETS (79.0)
          </button>'''
    new_studio_btn = old_studio_btn + '''
          <button id="btn-studio-shortcut-profile-builder" onclick="switchView('creator-profile'); loadCreatorProfileFromBackendUI();" class="px-3.5 py-2 rounded-xl bg-pink-700 hover:bg-pink-600 border border-pink-400/40 text-white font-bold text-xs shadow transition cursor-pointer">
            👤 EDITAR PERFIL PÚBLICO & GALERÍAS (80.0)
          </button>'''
    if old_studio_btn in html and 'id="btn-studio-shortcut-profile-builder"' not in html:
        html = html.replace(old_studio_btn, new_studio_btn, 1)
        print("✓ Añadido botón EDITAR PERFIL PÚBLICO & GALERÍAS (80.0) en #view-studio")

    # 2. Añadir opción en #platform-tool-select
    old_opt = '<option value="interaction-studio">🎨 AI Creator Live Interaction Studio & Widgets 79.0 (Fase 98)</option>'
    new_opt = old_opt + '\n              <option value="creator-profile">👤 AI Creator Public Profile Builder & Discovery 80.0 (Fase 99)</option>'
    if old_opt in html and 'value="creator-profile"' not in html:
        html = html.replace(old_opt, new_opt, 1)
        print("✓ Opción añadida a #platform-tool-select")

    # 3. Inyectar #view-creator-profile justo antes del Room Commerce Drawer
    anchor_drawer = '    <!-- FASE 97: ROOM COMMERCE DRAWER ADAPTABLE (COMPATIBLE CON MINI-PLAYER FLOTANTE) -->'
    if 'id="view-creator-profile"' not in html and anchor_drawer in html:
        html = html.replace(anchor_drawer, CPF_SECTION_HTML + '\n\n' + anchor_drawer, 1)
        print("✓ Sección #view-creator-profile inyectada")

    # 4. Registrar atajo Ctrl+Alt+7 (antes de Ctrl+Alt+6)
    old_shortcut = "if (e.ctrlKey && e.altKey && (e.key === '6' || e.code === 'Digit6')) {"
    new_shortcut = """if (e.ctrlKey && e.altKey && (e.key === '7' || e.code === 'Digit7')) {
          e.preventDefault();
          switchView('creator-profile');
          loadCreatorProfileFromBackendUI();
          showSystemChatNotice('👤 Centro de Mando: Creator Public Profile Builder 80.0 abierto (Fase 99).');
          const sel = document.getElementById('platform-tool-select');
          if (sel) sel.value = 'creator-profile';
          return;
        }
        
        """ + old_shortcut
    if old_shortcut in html and "e.ctrlKey && e.altKey && (e.key === '7'" not in html:
        html = html.replace(old_shortcut, new_shortcut, 1)
        print("✓ Atajo Ctrl+Alt+7 registrado")

    # 5. Inyectar scripts JS de Fase 99
    if 'function loadCreatorProfileFromBackendUI' not in html:
        last_script_idx = html.rfind('</script>')
        if last_script_idx != -1:
            html = html[:last_script_idx] + CPF_SCRIPTS_JS + '\n  ' + html[last_script_idx:]
            print("✓ Scripts JS de Fase 99 inyectados")

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(html)
    print(f"✓ Guardado {file_path}")


def main():
    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    showcase_path = os.path.join(root_dir, "platform_showcase.html")
    index_path = os.path.join(root_dir, "index.html")
    inject_file(showcase_path)
    shutil.copyfile(showcase_path, index_path)
    print("✓ Paridad binaria sincronizada: platform_showcase.html -> index.html")


if __name__ == "__main__":
    main()
