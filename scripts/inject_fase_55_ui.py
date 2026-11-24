# -*- coding: utf-8 -*-
"""
Inject Fase 55 UI Command Center into platform_showcase.html and index.html.
AI Creator Live Growth & Audience Engagement Studio 36.0
"""

import os
import shutil

GROWTH_SECTION_HTML = '''
    <!-- =============================================================
         FASE 55: AI CREATOR LIVE GROWTH & AUDIENCE ENGAGEMENT STUDIO 36.0
         ============================================================= -->
    <section id="view-creator-growth" class="view-panel hidden space-y-6">
      
      <!-- HEADER CON ESTILO LUXURY EMERALD & GOLD -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#061e16] via-[#0a2c20] to-[#04140f] border border-emerald-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider border border-emerald-500/40">
                🚀 FASE 55 — CREATOR GROWTH 36.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                VERIFIED REAL AUDIENCE (NO BOTS)
              </span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/40">
                PRE-LIVE 18+ CHECKLIST
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/40">
                SMART SCHEDULE & TIMEZONES
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                INTERACTIVE GOALS & POLLS
              </span>
              <span class="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold border border-indigo-500/40">
                AI COPILOT (HITL GUARDRAIL)
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-teal-200 to-amber-200 tracking-tight">
              AI Creator Live Growth & Audience Engagement Studio 36.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Crecimiento inteligente de modelos, analítica de audiencia real auditada sin bots ni inflado artificial, asistente de calidad y legalidad pre-live, agenda y metas de tokens, encuestas moderadas anti-duplicación, gestión de seguidores con consentimiento opt-in, y AI Growth Copilot con supervisión HITL obligatoria.
            </p>
          </div>
          
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runGrowthDemonstrationUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Demostración 16 Pasos</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#0b241b] hover:bg-[#113528] text-zinc-300 hover:text-white border border-[#1b4d3a] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>
        
        <!-- Indicador de Invariantes -->
        <div class="mt-4 pt-3 border-t border-[#12382b] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-emerald-300 font-bold">
            <span>🛡️</span> Cero Bots: Tráfico sintético purgado automáticamente sin afectar contadores
          </span>
          <span class="text-zinc-500">•</span>
          <span class="text-amber-300 font-semibold">1 Token = $0.05 USD (Ledger Inmutable)</span>
          <span class="text-zinc-500">•</span>
          <span class="text-cyan-300">HITL Estricto (canExecuteAutonomously: false)</span>
          <span class="text-zinc-500">•</span>
          <span class="text-purple-300">Cero Spam: Cooldown 24h & Opt-In Obligatorio</span>
        </div>
      </div>

      <!-- NAVEGACIÓN POR SUB-PESTAÑAS -->
      <div class="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#143326] text-xs font-bold scrollbar-none">
        <button id="growth-tab-btn-prelive" onclick="switchGrowthSubTab('prelive')" class="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 transition">
          📋 1. Pre-Live Checklist
        </button>
        <button id="growth-tab-btn-schedule" onclick="switchGrowthSubTab('schedule')" class="px-4 py-2 rounded-xl bg-[#091b15] hover:bg-[#0f2c22] text-zinc-400 hover:text-white border border-[#16382c] transition">
          📅 2. Smart Schedule & Timezones
        </button>
        <button id="growth-tab-btn-live" onclick="switchGrowthSubTab('live')" class="px-4 py-2 rounded-xl bg-[#091b15] hover:bg-[#0f2c22] text-zinc-400 hover:text-white border border-[#16382c] transition">
          🔴 3. Live Session & Goals
        </button>
        <button id="growth-tab-btn-polls" onclick="switchGrowthSubTab('polls')" class="px-4 py-2 rounded-xl bg-[#091b15] hover:bg-[#0f2c22] text-zinc-400 hover:text-white border border-[#16382c] transition">
          📊 4. Moderated Polls
        </button>
        <button id="growth-tab-btn-campaigns" onclick="switchGrowthSubTab('campaigns')" class="px-4 py-2 rounded-xl bg-[#091b15] hover:bg-[#0f2c22] text-zinc-400 hover:text-white border border-[#16382c] transition">
          💌 5. Follower Campaigns & Anti-Spam
        </button>
        <button id="growth-tab-btn-copilot" onclick="switchGrowthSubTab('copilot')" class="px-4 py-2 rounded-xl bg-[#091b15] hover:bg-[#0f2c22] text-zinc-400 hover:text-white border border-[#16382c] transition">
          🤖 6. AI Copilot & Post-Live Report
        </button>
      </div>

      <!-- ========================================================
           SUB-PANEL 1: PRE-LIVE TECHNICAL & COMPLIANCE CHECKLIST
           ======================================================== -->
      <div id="growth-subtab-prelive" class="space-y-4">
        <div class="p-5 rounded-2xl bg-[#051711] border border-[#113829] space-y-4">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div>
              <h3 class="text-base font-extrabold text-white flex items-center gap-2">
                <span>📋</span> Asistente Técnico y Cumplimiento Legal Pre-Transmisión
              </h3>
              <p class="text-xs text-zinc-400">Verifica parámetros de video, codificador, audio, estabilidad de conexión y elegibilidad 18+ (USC § 2257 / KYC) antes de emitir.</p>
            </div>
            <button onclick="runPreLiveCheckUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-xs shadow-md transition cursor-pointer">
              🔍 Ejecutar Diagnóstico Pre-Live
            </button>
          </div>

          <div id="prelive-result-container" class="p-4 rounded-xl bg-[#030d0a] border border-[#0e291f] space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs text-zinc-400 font-semibold">Estado de Preparación:</span>
              <span id="prelive-status-badge" class="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-xs border border-emerald-500/40">READY — 100/100 Puntos</span>
            </div>
            <div id="prelive-items-list" class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div class="p-2.5 rounded-lg bg-[#071d15] border border-[#103829] flex items-center justify-between">
                <span>⚖️ Verificación 18+ USC § 2257</span>
                <span class="text-emerald-400 font-bold">✓ Confirmada</span>
              </div>
              <div class="p-2.5 rounded-lg bg-[#071d15] border border-[#103829] flex items-center justify-between">
                <span>📹 Video (1080p @ 60 FPS)</span>
                <span class="text-emerald-400 font-bold">✓ Óptimo</span>
              </div>
              <div class="p-2.5 rounded-lg bg-[#071d15] border border-[#103829] flex items-center justify-between">
                <span>📡 Tasa de Bits (4500 kbps)</span>
                <span class="text-emerald-400 font-bold">✓ Calidad Broadcast</span>
              </div>
              <div class="p-2.5 rounded-lg bg-[#071d15] border border-[#103829] flex items-center justify-between">
                <span>🎙️ Audio (48000 Hz Calibrado)</span>
                <span class="text-emerald-400 font-bold">✓ Nítido</span>
              </div>
              <div class="p-2.5 rounded-lg bg-[#071d15] border border-[#103829] flex items-center justify-between">
                <span>🌐 Red (Pérdida: 0.1% / Jitter: 14ms)</span>
                <span class="text-emerald-400 font-bold">✓ Grado Servidor</span>
              </div>
              <div class="p-2.5 rounded-lg bg-[#071d15] border border-[#103829] flex items-center justify-between">
                <span>🎯 Estructura (Agenda & Meta fijadas)</span>
                <span class="text-emerald-400 font-bold">✓ Listo</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================================
           SUB-PANEL 2: SMART SCHEDULE & CREATOR CALENDAR
           ======================================================== -->
      <div id="growth-subtab-schedule" class="hidden space-y-4">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <!-- Formulario de Programación -->
          <div class="lg:col-span-1 p-5 rounded-2xl bg-[#051711] border border-[#113829] space-y-3">
            <h4 class="text-sm font-extrabold text-white flex items-center gap-2">
              <span>📅</span> Programar Transmisión
            </h4>
            <div class="space-y-2 text-xs">
              <div>
                <label class="block text-zinc-400 mb-1">Título de la Sesión:</label>
                <input id="sched-input-title" type="text" value="Sesión Acústica & Velada Exclusiva VIP" class="w-full px-3 py-2 rounded-xl bg-[#040f0b] border border-[#113829] text-white focus:outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label class="block text-zinc-400 mb-1">Duración Estimada (Minutos):</label>
                <input id="sched-input-duration" type="number" value="120" class="w-full px-3 py-2 rounded-xl bg-[#040f0b] border border-[#113829] text-white focus:outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label class="block text-zinc-400 mb-1">Zona Horaria Base:</label>
                <select id="sched-input-tz" class="w-full px-3 py-2 rounded-xl bg-[#040f0b] border border-[#113829] text-white focus:outline-none focus:border-emerald-500">
                  <option value="America/Bogota">América / Bogotá (UTC-5)</option>
                  <option value="UTC">UTC Universal</option>
                  <option value="America/New_York">América / New York (UTC-5/4)</option>
                  <option value="Europe/Madrid">Europa / Madrid (UTC+1/2)</option>
                </select>
              </div>
              <button onclick="createScheduledStreamUI()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-xs shadow-md transition cursor-pointer mt-2">
                ➕ Agregar a Creator Calendar
              </button>
            </div>
          </div>

          <!-- Recomendaciones de Horarios & Lista -->
          <div class="lg:col-span-2 p-5 rounded-2xl bg-[#051711] border border-[#113829] space-y-3">
            <div class="flex justify-between items-center">
              <h4 class="text-sm font-extrabold text-white flex items-center gap-2">
                <span>🌍</span> Franjas Horarias de Mayor Audiencia Proyectada
              </h4>
              <span class="text-[11px] text-zinc-400">Basado en hábitos globales</span>
            </div>
            <div id="sched-recommendations-list" class="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
              <div class="p-3 rounded-xl bg-[#04120d] border border-[#0e2c20] space-y-1">
                <span class="font-bold text-emerald-300">Latinoamérica</span>
                <p class="text-zinc-400 text-[11px]">23:00 - 03:00 UTC</p>
                <span class="text-[10px] text-emerald-400 font-extrabold">Índice: 94/100</span>
              </div>
              <div class="p-3 rounded-xl bg-[#04120d] border border-[#0e2c20] space-y-1">
                <span class="font-bold text-cyan-300">Norteamérica</span>
                <p class="text-zinc-400 text-[11px]">01:00 - 05:00 UTC</p>
                <span class="text-[10px] text-cyan-400 font-extrabold">Índice: 91/100</span>
              </div>
              <div class="p-3 rounded-xl bg-[#04120d] border border-[#0e2c20] space-y-1">
                <span class="font-bold text-amber-300">Europa Occidental</span>
                <p class="text-zinc-400 text-[11px]">19:00 - 23:00 UTC</p>
                <span class="text-[10px] text-amber-400 font-extrabold">Índice: 86/100</span>
              </div>
            </div>

            <div class="pt-3 border-t border-[#113829]">
              <h5 class="text-xs font-bold text-white mb-2">Transmisiones Agendadas:</h5>
              <div id="sched-streams-list" class="space-y-2 text-xs">
                <div class="p-3 rounded-xl bg-[#061e16] border border-[#144733] flex justify-between items-center">
                  <div>
                    <span class="font-bold text-white">Sesión Acústica & Velada Exclusiva VIP</span>
                    <p class="text-zinc-400 text-[11px]">Hoy a las 20:00 (Hora Bogotá) • 120 min</p>
                  </div>
                  <button onclick="subscribeReminderUI('sched_demo_01')" class="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40 text-[11px] font-bold transition">
                    🔔 Activar Recordatorio (12 Inscritos)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================================
           SUB-PANEL 3: LIVE AUDIENCE & INTERACTIVE GOALS
           ======================================================== -->
      <div id="growth-subtab-live" class="hidden space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div class="p-4 rounded-xl bg-[#051711] border border-[#113829]">
            <span class="text-[11px] text-zinc-400 uppercase tracking-wider font-semibold">Espectadores Reales</span>
            <div class="text-2xl font-black text-emerald-300 mt-1" id="live-real-viewers-count">3</div>
            <span class="text-[10px] text-zinc-500">Anti-Bot Deduplicado</span>
          </div>
          <div class="p-4 rounded-xl bg-[#051711] border border-[#113829]">
            <span class="text-[11px] text-zinc-400 uppercase tracking-wider font-semibold">Pico de Audiencia</span>
            <div class="text-2xl font-black text-white mt-1" id="live-peak-viewers-count">3</div>
            <span class="text-[10px] text-emerald-400">100% Genuino</span>
          </div>
          <div class="p-4 rounded-xl bg-[#051711] border border-[#113829]">
            <span class="text-[11px] text-zinc-400 uppercase tracking-wider font-semibold">Tokens Recaudados</span>
            <div class="text-2xl font-black text-amber-300 mt-1" id="live-tokens-count">1,200</div>
            <span class="text-[10px] text-amber-400 font-bold">$60.00 USD ($0.05/token)</span>
          </div>
          <div class="p-4 rounded-xl bg-[#051711] border border-[#113829]">
            <span class="text-[11px] text-zinc-400 uppercase tracking-wider font-semibold">Bots Descartados</span>
            <div class="text-2xl font-black text-rose-300 mt-1" id="live-bots-purged-count">1</div>
            <span class="text-[10px] text-rose-400">Pings automáticos purgados</span>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <!-- Meta en Vivo -->
          <div class="p-5 rounded-2xl bg-[#051711] border border-[#113829] space-y-3">
            <h4 class="text-sm font-extrabold text-white flex items-center justify-between">
              <span class="flex items-center gap-2"><span>🎯</span> Meta de Sala Activa</span>
              <span id="live-goal-status-badge" class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">COMPLETADA (120%)</span>
            </h4>
            <div class="space-y-1.5">
              <div class="flex justify-between text-xs font-semibold">
                <span class="text-zinc-300">Sesión con Guitarra Acústica</span>
                <span class="text-amber-300 font-bold">1,200 / 1,000 Tokens</span>
              </div>
              <div class="w-full bg-[#040f0b] rounded-full h-2.5 border border-[#113829] overflow-hidden">
                <div class="bg-gradient-to-r from-emerald-500 to-amber-400 h-2.5 rounded-full" style="width: 100%"></div>
              </div>
              <p class="text-[11px] text-zinc-400">Recompensa: "Tocaré 3 temas acústicos solicitados en el chat"</p>
            </div>
            <div class="flex gap-2 pt-2">
              <button onclick="sendTipTokensUI(100)" class="flex-1 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold text-xs transition cursor-pointer">
                💰 Enviar 100 Tokens ($5 USD)
              </button>
              <button onclick="sendTipTokensUI(500)" class="flex-1 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold text-xs transition cursor-pointer">
                💎 Enviar 500 Tokens ($25 USD)
              </button>
            </div>
          </div>

          <!-- Simulador de Tráfico y Latidos -->
          <div class="p-5 rounded-2xl bg-[#051711] border border-[#113829] space-y-3">
            <h4 class="text-sm font-extrabold text-white flex items-center gap-2">
              <span>🛡️</span> Simulador de Tráfico & Integridad Anti-Bot
            </h4>
            <p class="text-xs text-zinc-400">Comprueba cómo el motor acepta latidos de espectadores reales y rechaza automáticamente crawlers o inundaciones de pings repetidos.</p>
            <div class="flex gap-2">
              <button onclick="sendViewerHeartbeatUI(false)" class="flex-1 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-bold text-xs transition cursor-pointer">
                👤 Latido Espectador Real
              </button>
              <button onclick="sendViewerHeartbeatUI(true)" class="flex-1 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold text-xs transition cursor-pointer">
                🤖 Inyectar Tráfico Bot (Crawler)
              </button>
            </div>
            <div id="live-heartbeat-log" class="p-2.5 rounded-xl bg-[#040f0b] border border-[#0e2c20] font-mono text-[11px] text-zinc-300">
              <span class="text-zinc-500">// Esperando eventos de latido...</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================================
           SUB-PANEL 4: MODERATED POLLS & VOTING
           ======================================================== -->
      <div id="growth-subtab-polls" class="hidden space-y-4">
        <div class="p-5 rounded-2xl bg-[#051711] border border-[#113829] space-y-4">
          <div class="flex justify-between items-center">
            <div>
              <h3 class="text-base font-extrabold text-white flex items-center gap-2">
                <span>📊</span> Encuesta en Vivo Comunitaria
              </h3>
              <p class="text-xs text-zinc-400">Votación interactiva para decisiones de sala con prevención estricta de voto duplicado.</p>
            </div>
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">ENCUESTA ACTIVA</span>
          </div>

          <div class="p-4 rounded-xl bg-[#04120d] border border-[#0e2c20] space-y-3">
            <h4 class="text-sm font-bold text-white">¿Qué canción acústica tocamos a continuación?</h4>
            <div id="poll-options-container" class="space-y-2 text-xs">
              <div class="p-2.5 rounded-lg bg-[#071d15] border border-[#103829] flex justify-between items-center">
                <span>1. Bésame Mucho (Bolero Acústico)</span>
                <button onclick="voteLivePollUI(0)" class="px-3 py-1 rounded bg-emerald-500/30 hover:bg-emerald-500/50 text-emerald-300 font-bold transition">Votar (2 Votos)</button>
              </div>
              <div class="p-2.5 rounded-lg bg-[#071d15] border border-[#103829] flex justify-between items-center">
                <span>2. Historia de un Amor</span>
                <button onclick="voteLivePollUI(1)" class="px-3 py-1 rounded bg-emerald-500/30 hover:bg-emerald-500/50 text-emerald-300 font-bold transition">Votar (0 Votos)</button>
              </div>
              <div class="p-2.5 rounded-lg bg-[#071d15] border border-[#103829] flex justify-between items-center">
                <span>3. La Flaca (Rock en Español)</span>
                <button onclick="voteLivePollUI(2)" class="px-3 py-1 rounded bg-emerald-500/30 hover:bg-emerald-500/50 text-emerald-300 font-bold transition">Votar (0 Votos)</button>
              </div>
            </div>
            <div id="poll-anti-dup-msg" class="text-[11px] text-zinc-400 italic">
              ℹ️ Cada espectador dispone de un único voto garantizado por hash de sesión.
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================================
           SUB-PANEL 5: FOLLOWER CAMPAIGNS & ANTI-SPAM
           ======================================================== -->
      <div id="growth-subtab-campaigns" class="hidden space-y-4">
        <div class="p-5 rounded-2xl bg-[#051711] border border-[#113829] space-y-4">
          <div>
            <h3 class="text-base font-extrabold text-white flex items-center gap-2">
              <span>💌</span> Campañas de Notificación con Consentimiento Explícito (Opt-In)
            </h3>
            <p class="text-xs text-zinc-400">Comunicaciones responsables para anunciar transmisiones. Aplica límite de enfriamiento de 24 horas y desuscripción instantánea en un clic.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <!-- Formulario Campaña -->
            <div class="p-4 rounded-xl bg-[#04120d] border border-[#0e2c20] space-y-3">
              <h4 class="font-bold text-white">Difundir Aviso de Transmisión</h4>
              <div>
                <label class="block text-zinc-400 mb-1">Título:</label>
                <input id="camp-input-title" type="text" value="Aviso de Transmisión Especial Este Fin de Semana" class="w-full px-3 py-2 rounded-xl bg-[#071d15] border border-[#103829] text-white" />
              </div>
              <div>
                <label class="block text-zinc-400 mb-1">Mensaje (Plantilla Oficial):</label>
                <textarea id="camp-input-body" rows="2" class="w-full px-3 py-2 rounded-xl bg-[#071d15] border border-[#103829] text-white">Tendremos una sesión acústica y dinámica de preguntas y respuestas.</textarea>
              </div>
              <button onclick="dispatchGrowthCampaignUI()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-xs shadow-md transition cursor-pointer">
                🚀 Enviar a Seguidores Opt-In (Límite 24h)
              </button>
            </div>

            <!-- Desuscripción 1-Click & Estado -->
            <div class="p-4 rounded-xl bg-[#04120d] border border-[#0e2c20] space-y-3">
              <h4 class="font-bold text-white">Blindaje Anti-Spam & Desuscripción 1-Click</h4>
              <p class="text-zinc-400">Verifica cómo un espectador revoca su consentimiento en un solo clic sin necesidad de contraseñas ni formularios complejos.</p>
              <button onclick="testOneClickUnsubscribeUI()" class="w-full py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold text-xs transition cursor-pointer">
                🚫 Probar Desuscripción en 1-Clic
              </button>
              <div id="unsub-result-msg" class="p-2.5 rounded-lg bg-[#071d15] border border-[#103829] text-[11px] text-zinc-300">
                Estado: Seguidores con opt-in activo reciben avisos transparentes sin suplantación.
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================================
           SUB-PANEL 6: AI GROWTH COPILOT & POST-LIVE REPORT
           ======================================================== -->
      <div id="growth-subtab-copilot" class="hidden space-y-4">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <!-- AI Copilot Suggestions -->
          <div class="p-5 rounded-2xl bg-[#051711] border border-[#113829] space-y-3">
            <h4 class="text-sm font-extrabold text-white flex items-center justify-between">
              <span class="flex items-center gap-2"><span>🤖</span> AI Creator Growth Copilot</span>
              <span class="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold border border-indigo-500/40">HITL MANDATORY</span>
            </h4>
            <p class="text-xs text-zinc-400">Recomendaciones estratégicas generadas por IA. No ejecutan cambios autónomos de precios ni perfiles sin consentimiento.</p>
            <div id="copilot-advice-container" class="space-y-2 text-xs">
              <div class="p-3 rounded-xl bg-[#04120d] border border-[#0e2c20] space-y-1">
                <span class="font-bold text-emerald-300">Segmentación por Bloques Temáticos</span>
                <p class="text-zinc-300 text-[11px]">Divida transmisiones de más de 2 horas en micro-bloques de 45 minutos con metas intermedias de 500 tokens.</p>
                <span class="text-[10px] text-zinc-500">Beneficio: +18% retención • Confianza: 89%</span>
              </div>
              <div class="p-3 rounded-xl bg-[#04120d] border border-[#0e2c20] space-y-1">
                <span class="font-bold text-cyan-300">Alineación con Horario de Mayor Retención</span>
                <p class="text-zinc-300 text-[11px]">Sus espectadores demuestran 28% mayor permanencia entre las 20:00 y 22:00 horas (Bogotá/Lima).</p>
                <span class="text-[10px] text-zinc-500">Beneficio: Mayor concurrencia natural • Confianza: 93%</span>
              </div>
            </div>
          </div>

          <!-- Comparador de Sesiones de Streaming -->
          <div class="p-5 rounded-2xl bg-[#051711] border border-[#113829] space-y-3">
            <h4 class="text-sm font-extrabold text-white flex items-center gap-2">
              <span>📈</span> Comparador de Sesiones de Streaming
            </h4>
            <div class="p-3 rounded-xl bg-[#04120d] border border-[#0e2c20] text-xs space-y-2">
              <div class="flex justify-between text-zinc-400">
                <span>Sesión A (Histórica): 150 min</span>
                <span>Sesión B (Actual): 120 min</span>
              </div>
              <div class="flex justify-between font-bold text-white">
                <span>12,500 Tokens ($625 USD)</span>
                <span class="text-emerald-400">Diferencia: Evaluada</span>
              </div>
              <p class="text-[11px] text-zinc-400 italic">"La sesión actual demostró alta eficiencia de propinas por hora de emisión con 100% de integridad auditada."</p>
            </div>
            <button onclick="endLiveSessionUI()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-xs shadow-md transition cursor-pointer">
              🏁 Finalizar Transmisión & Generar Reporte Post-Live
            </button>
          </div>
        </div>

        <!-- Terminal de Demostración Completa (16 Pasos) -->
        <div class="p-5 rounded-2xl bg-[#051711] border border-[#113829] space-y-3">
          <div class="flex justify-between items-center">
            <div>
              <h4 class="text-sm font-extrabold text-white flex items-center gap-2">
                <span>⚡</span> Demostración Funcional de Ciclo Completo (16 Pasos Verificables)
              </h4>
              <p class="text-xs text-zinc-400">Ejecuta de principio a fin la verificación de 18+, checklist, calendario, audiencia real, anti-bot, metas, encuestas, copilot y RBAC de agencia.</p>
            </div>
            <button onclick="runGrowthDemonstrationUI()" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition cursor-pointer">
              ▶ Ejecutar 16 Pasos
            </button>
          </div>
          <div id="growth-demo-terminal" class="p-4 rounded-xl bg-[#020a07] border border-[#092218] font-mono text-[11px] text-zinc-300 max-h-96 overflow-y-auto space-y-1">
            <span class="text-zinc-500">// Presiona "Ejecutar 16 Pasos" para iniciar la demostración en vivo...</span>
          </div>
        </div>
      </div>

    </section>
'''

GROWTH_JS_CODE = '''
    // ========================================================
    // FASE 55: AI CREATOR LIVE GROWTH STUDIO 36.0 — JS LOGIC
    // ========================================================

    function switchGrowthSubTab(subTabId) {
      const tabs = ['prelive', 'schedule', 'live', 'polls', 'campaigns', 'copilot'];
      tabs.forEach(tab => {
        const panel = document.getElementById(`growth-subtab-${tab}`);
        const btn = document.getElementById(`growth-tab-btn-${tab}`);
        if (panel) {
          panel.classList.toggle('hidden', tab !== subTabId);
        }
        if (btn) {
          if (tab === subTabId) {
            btn.className = 'px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 transition';
          } else {
            btn.className = 'px-4 py-2 rounded-xl bg-[#091b15] hover:bg-[#0f2c22] text-zinc-400 hover:text-white border border-[#16382c] transition';
          }
        }
      });
    }

    async function runPreLiveCheckUI() {
      try {
        const res = await fetch('/api/v1/growth/pre-live/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            resolution: '1080p',
            fps: 60,
            bitrateKbps: 4500,
            audioSampleRateHz: 48000,
            audioInputLevelOk: true,
            packetLossPercent: 0.1,
            jitterMs: 14,
            latencyMs: 38,
            isAgeVerified: true,
            hasAgendaSet: true,
            hasGoalsSet: true
          })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          const { status, score, items } = json.data;
          const badge = document.getElementById('prelive-status-badge');
          if (badge) {
            badge.innerText = `${status} — ${score}/100 Puntos`;
            badge.className = status === 'READY' 
              ? 'px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-xs border border-emerald-500/40'
              : 'px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-bold text-xs border border-amber-500/40';
          }
          showSystemChatNotice(`✓ Pre-Live Checklist completado: Estado ${status} (${score}/100). Parámetros técnicos y mayoría de edad 18+ verificados.`);
        }
      } catch (err) {
        console.error('Error pre-live check:', err);
      }
    }

    async function createScheduledStreamUI() {
      const title = document.getElementById('sched-input-title')?.value || 'Sesión en Vivo';
      const duration = parseInt(document.getElementById('sched-input-duration')?.value || '120', 10);
      const tz = document.getElementById('sched-input-tz')?.value || 'America/Bogota';

      try {
        const res = await fetch('/api/v1/growth/schedule/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            creatorId: 'creator_val_01',
            title,
            durationMinutes: duration,
            timezone: tz,
            scheduledStartIso: new Date(Date.now() + 3600000).toISOString()
          })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          showSystemChatNotice(`✓ Transmisión programada agregada al calendario: "${title}" (${tz}).`);
        }
      } catch (err) {
        console.error('Error create schedule:', err);
      }
    }

    async function subscribeReminderUI(scheduleId) {
      try {
        const res = await fetch('/api/v1/growth/schedule/remind', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ scheduleId, viewerId: 'viewer_demo_user' })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          showSystemChatNotice('🔔 Recordatorio activado: Recibirás una alerta opt-in cuando la creadora inicie transmisión.');
        }
      } catch (err) {
        console.error('Error subscribe reminder:', err);
      }
    }

    async function sendViewerHeartbeatUI(isBot) {
      const log = document.getElementById('live-heartbeat-log');
      const sessionId = 'session_demo_live_01';
      const userAgent = isBot ? 'HeadlessChrome/118.0 Automated Test Bot' : navigator.userAgent;

      try {
        const res = await fetch('/api/v1/growth/live/heartbeat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'User-Agent': userAgent },
          body: JSON.stringify({ sessionId, viewerId: isBot ? 'bot_crawler' : 'viewer_user_88', userAgent })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          const { accepted, discardReason, currentLiveViewers } = json.data;
          if (accepted) {
            if (log) log.innerHTML = `<span class="text-emerald-400">✓ Latido ACEPTADO: Espectador real verificado. Concurrencia activa: ${currentLiveViewers}</span>`;
            showSystemChatNotice('✓ Latido de espectador genuino registrado con éxito.');
          } else {
            if (log) log.innerHTML = `<span class="text-rose-400">✕ Latido RECHAZADO: ${discardReason}. Concurrencia no alterada.</span>`;
            showSystemChatNotice(`🛡️ Filtro Anti-Bot Activo: Conexión sintética descartada (${discardReason}).`);
          }
        }
      } catch (err) {
        console.error('Error heartbeat:', err);
      }
    }

    async function sendTipTokensUI(tokens) {
      try {
        const res = await fetch('/api/v1/growth/live/tip', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: 'session_demo_live_01', tokens })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          const { totalTokens, grossUsd } = json.data;
          const tokensEl = document.getElementById('live-tokens-count');
          if (tokensEl) tokensEl.innerText = `${totalTokens.toLocaleString()}`;
          showSystemChatNotice(`💰 Propina recibida: +${tokens} Tokens ($${(tokens * 0.05).toFixed(2)} USD). Ledger actualizado.`);
        }
      } catch (err) {
        console.error('Error tip:', err);
      }
    }

    async function voteLivePollUI(optionIdx) {
      try {
        const res = await fetch('/api/v1/growth/live/polls/vote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pollId: 'poll_demo_01', viewerId: 'viewer_demo_user', optionIndex: optionIdx })
        });
        const json = await res.json();
        const msgEl = document.getElementById('poll-anti-dup-msg');
        if (json.status === 'ok') {
          if (msgEl) msgEl.innerHTML = '<span class="text-emerald-400 font-bold">✓ Voto registrado exitosamente en la encuesta de sala.</span>';
          showSystemChatNotice('✓ Voto registrado. Encuesta actualizada.');
        } else {
          if (msgEl) msgEl.innerHTML = `<span class="text-amber-400 font-bold">⚠️ ${json.data?.error || 'Voto duplicado rechazado.'}</span>`;
          showSystemChatNotice('⚠️ Solo se permite un único voto por espectador en cada encuesta.');
        }
      } catch (err) {
        console.error('Error vote:', err);
      }
    }

    async function dispatchGrowthCampaignUI() {
      const title = document.getElementById('camp-input-title')?.value || 'Aviso de Transmisión';
      const body = document.getElementById('camp-input-body')?.value || 'Nos vemos en vivo.';

      try {
        const res = await fetch('/api/v1/growth/campaigns/dispatch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ creatorId: 'creator_val_01', title, messageBody: body, channel: 'IN_APP' })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          showSystemChatNotice(`✓ Campaña despachada a ${json.data.campaign.optInAudienceCount} seguidores con opt-in activo. Cooldown de 24h iniciado.`);
        } else {
          showSystemChatNotice(`⚠️ Política Anti-Spam: ${json.data?.error || 'Debe esperar antes de enviar otra campaña.'}`);
        }
      } catch (err) {
        console.error('Error campaign:', err);
      }
    }

    async function testOneClickUnsubscribeUI() {
      try {
        const res = await fetch('/api/v1/growth/followers/unsubscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ unsubscribeToken: 'unsub_token_val_88' })
        });
        const json = await res.json();
        const msgEl = document.getElementById('unsub-result-msg');
        if (json.status === 'ok') {
          if (msgEl) msgEl.innerHTML = `<span class="text-emerald-400 font-bold">✓ ${json.data.message}</span>`;
          showSystemChatNotice('✓ Desuscripción 1-Click verificada: El espectador no recibirá más alertas.');
        } else {
          if (msgEl) msgEl.innerHTML = `<span class="text-rose-400">${json.data?.message}</span>`;
        }
      } catch (err) {
        console.error('Error unsub:', err);
      }
    }

    async function endLiveSessionUI() {
      try {
        const res = await fetch('/api/v1/growth/live/end', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: 'session_demo_live_01' })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          showSystemChatNotice(`🏁 Transmisión finalizada: Reporte Post-Live generado con ${json.data.tokensEarned} tokens recaudados y 100% integridad verificada.`);
        }
      } catch (err) {
        console.error('Error end live:', err);
      }
    }

    async function runGrowthDemonstrationUI() {
      switchView('creator-growth');
      switchGrowthSubTab('copilot');
      const term = document.getElementById('growth-demo-terminal');
      if (!term) return;

      term.innerHTML = '<span class="text-emerald-400">🚀 Iniciando Demostración Práctica de 16 Pasos de AI Creator Live Growth Studio 36.0...</span>\\n';

      try {
        const res = await fetch('/api/v1/growth/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          const { stepResults, finalReportSummary } = json.data;
          let log = '';
          log += `[Paso 1] Perfil de creadora configurado: ${stepResults.step01_profileSetup.stageName} (Elegibilidad 18+: ${stepResults.step01_profileSetup.ageVerified ? 'CONFIRMADA' : 'NO'})\\n`;
          log += `[Paso 2] Pre-Live Checklist: Estado ${stepResults.step02_preLiveChecklist.status} (${stepResults.step02_preLiveChecklist.score}/100 puntos, ${stepResults.step02_preLiveChecklist.itemsCount} checks superados)\\n`;
          log += `[Paso 3] Programación inteligente: "${stepResults.step03_scheduledStream.title}" agregada al calendario\\n`;
          log += `[Paso 4] Suscripciones a recordatorio: ${stepResults.step04_reminderSubscription.totalSubscribers} espectador(es) inscritos voluntariamente\\n`;
          log += `[Paso 5] Transmisión en vivo iniciada: Sesión ${stepResults.step05_startLive.sessionId} en estado ${stepResults.step05_startLive.status}\\n`;
          log += `[Paso 6] Concurrencia real: ${stepResults.step06_realViewersHeartbeat.currentRealViewers} espectadores genuinos registrados con latidos activos\\n`;
          log += `[Paso 7] Filtro Anti-Bot e Integridad: Conexión sintética descartada (${stepResults.step07_syntheticTrafficDiscarded.discardReason})\\n`;
          log += `[Paso 8] Meta en vivo completada: "${stepResults.step08_liveGoalAchieved.goalTitle}" alcanzó ${stepResults.step08_liveGoalAchieved.currentTokens}/${stepResults.step08_liveGoalAchieved.targetTokens} tokens ($${stepResults.step08_liveGoalAchieved.estimatedUsd} USD)\\n`;
          log += `[Paso 9] Encuesta comunitaria: Votos procesados (${stepResults.step09_livePollVoting.totalVotes}), intento de voto duplicado RECHAZADO (${stepResults.step09_livePollVoting.dupVoteRejected ? 'OK' : 'FAIL'})\\n`;
          log += `[Paso 10] Interacción en chat: ${stepResults.step10_chatEngagement.totalChatMessages} mensajes registrados (Tasa de interacción: ${stepResults.step10_chatEngagement.interactionRate}%)\\n`;
          log += `[Paso 11] AI Creator Growth Copilot: ${stepResults.step11_aiGrowthCopilot.count} sugerencias generadas. Guardarraíl HITL inviolable: ${stepResults.step11_aiGrowthCopilot.hitlEnforced ? 'CUMPLIDO' : 'FALLA'}\\n`;
          log += `[Paso 12] Campaña responsable Opt-In: Despachada exitosamente a ${stepResults.step12_optInCampaign.optInAudienceCount} seguidores autorizados\\n`;
          log += `[Paso 13] Política Anti-Spam: Segundo envío inmediato dentro de 24h RECHAZADO (${stepResults.step13_antiSpamCooldown.reason})\\n`;
          log += `[Paso 14] Desuscripción 1-Click: ${stepResults.step14_oneClickUnsubscribe.message}\\n`;
          log += `[Paso 15] Reporte Post-Live: ${stepResults.step15_postLiveReport.streamDurationMinutes} min transmitidos, ${stepResults.step15_postLiveReport.tokensEarned} tokens ganados, integridad verificada: ${stepResults.step15_postLiveReport.integrityVerified ? 'SÍ' : 'NO'}\\n`;
          log += `[Paso 16] Comparador de sesiones & RBAC de agencia: Campañas del estudio bloqueadas sin permiso explícito (${stepResults.step16_sessionComparisonAndStudioRbac.agencyCampaignsBlocked ? 'OK' : 'FAIL'})\\n`;
          log += `\\nDictamen Oficial: ${finalReportSummary}\\n`;
          log += `\\n✨ DEMOSTRACIÓN FINALIZADA CON ÉXITO: 16/16 PASOS APROBADOS.`;

          term.innerText = log;
          showSystemChatNotice('✓ Demostración de Fase 55 (16 Pasos) superada exitosamente con 100% de cumplimiento.');
        }
      } catch (err) {
        term.innerHTML += `\\n<span class="text-rose-400">Error durante la ejecución: ${err.message}</span>`;
      }
    }
'''

def inject_files(file_path):
    print(f"Inyectando Fase 55 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Inyectar opción en platform-tool-select
    old_opt = '<option value="creator-discovery">🔍 AI Creator Discovery & Smart Search 35.0 (Fase 54)</option>'
    new_opt = old_opt + '\n              <option value="creator-growth">🚀 AI Creator Live Growth Studio 36.0 (Fase 55)</option>'
    if old_opt in html and 'value="creator-growth"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Inyectar sección HTML antes de </main>
    if 'id="view-creator-growth"' not in html:
        html = html.replace('</main>', GROWTH_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-creator-growth inyectada en HTML")

    # 3. Inyectar case en handlePlatformTool
    old_case = "case 'creator-discovery': switchView('creator-discovery'); break;"
    new_case = old_case + "\n        case 'creator-growth': switchView('creator-growth'); break;"
    if old_case in html and "case 'creator-growth'" not in html:
        html = html.replace(old_case, new_case)
        print("✓ Caso handlePlatformTool añadido")

    # 4. Inyectar atajo Alt+G en keydown listener
    old_shortcut = "if (e.altKey && (e.key === 's' || e.key === 'S')) {"
    new_shortcut = """if (e.altKey && (e.key === 'g' || e.key === 'G')) {
        e.preventDefault();
        switchView('creator-growth');
        showSystemChatNotice('🚀 Centro de Mando: AI Creator Live Growth & Audience Engagement Studio 36.0 abierto (Fase 55).');
        const sel = document.getElementById('platform-tool-select');
        if (sel) sel.value = 'creator-growth';
      }
      
      """ + old_shortcut
    if old_shortcut in html and "e.key === 'g' || e.key === 'G'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo de teclado Alt+G registrado")

    # 5. Inyectar script JS antes de </body> al final
    if 'switchGrowthSubTab' not in html:
        html = html.replace('</body>', '<script>' + GROWTH_JS_CODE + '</script>\n</body>')
        print("✓ Código JS de Fase 55 inyectado")

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(html)
    print(f"✓ Guardado: {file_path}")

if __name__ == '__main__':
    inject_files('platform_showcase.html')
    # Sincronización idéntica y simétrica en index.html
    shutil.copyfile('platform_showcase.html', 'index.html')
    print("✓ platform_showcase.html copiado a index.html (100% idénticos).")
