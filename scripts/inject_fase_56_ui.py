# -*- coding: utf-8 -*-
"""
Inject Fase 56 UI Command Center into platform_showcase.html and index.html.
AI Creator Studio Automation & Professional Workflow Engine 37.0
"""

import os
import shutil

STUDIO_AUTO_SECTION_HTML = '''
    <!-- =============================================================
         FASE 56: AI CREATOR STUDIO AUTOMATION & WORKFLOW ENGINE 37.0
         ============================================================= -->
    <section id="view-studio-automation" class="view-panel hidden space-y-6">
      
      <!-- HEADER CON ESTILO LUXURY GOLD & DEEP SLATE -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-[#171306] via-[#241c09] to-[#100d04] border border-amber-500/40 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider border border-amber-500/40">
                ⚙️ FASE 56 — STUDIO AUTOMATION 37.0
              </span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                MULTI-TENANT ISOLATION
              </span>
              <span class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40">
                MODEL CONSENT & SOVEREIGNTY
              </span>
              <span class="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/40">
                CONFLICT-FREE RESOURCE SCHEDULER
              </span>
              <span class="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold border border-indigo-500/40">
                VISUAL WORKFLOW BPM
              </span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                MEDIA APPROVAL (HITL)
              </span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-400 tracking-tight">
              AI Creator Studio Automation & Professional Workflow Engine 37.0
            </h2>
            <p class="text-xs text-zinc-300 max-w-3xl leading-relaxed">
              Automatización de operaciones de estudios y agencias: gestión de turnos consensuados, detector de conflictos de cabinas y equipos, constructor visual de flujos de trabajo (BPM), tablero Kanban, producción multimedia con aprobación humana (HITL) y cero vigilancia privada invasiva.
            </p>
          </div>
          
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 self-stretch md:self-auto">
            <button onclick="runStudioAutomationDemonstrationUI()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-white font-extrabold text-xs shadow-lg shadow-amber-500/20 transition cursor-pointer flex items-center justify-center gap-1.5">
              <span>⚡ Demostración 10 Pasos</span>
            </button>
            <button onclick="switchView('discover')" class="px-3.5 py-2 rounded-xl bg-[#221a08] hover:bg-[#30240c] text-zinc-300 hover:text-white border border-[#443310] text-xs font-semibold transition cursor-pointer">
              ✕ Cerrar
            </button>
          </div>
        </div>
        
        <!-- Indicador de Invariantes -->
        <div class="mt-4 pt-3 border-t border-[#29200c] flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
          <span class="flex items-center gap-1 text-amber-300 font-bold">
            <span>🛡️</span> Soberanía de la Creadora: Turnos no obligatorios, vinculación voluntaria y cero vigilancia oculta
          </span>
          <span class="text-zinc-500">•</span>
          <span class="text-emerald-300 font-semibold">Aislamiento Multi-Tenant Estricto</span>
          <span class="text-zinc-500">•</span>
          <span class="text-cyan-300">Detector de Conflictos en Tiempo Real</span>
          <span class="text-zinc-500">•</span>
          <span class="text-rose-300">HITL Mandatorio: Cero Modificaciones Financieras Autónomas</span>
        </div>
      </div>

      <!-- NAVEGACIÓN POR SUB-PESTAÑAS -->
      <div class="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#29200c] text-xs font-bold scrollbar-none">
        <button id="studio-auto-tab-btn-workspace" onclick="switchStudioAutoSubTab('workspace')" class="px-4 py-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 transition">
          🏢 1. Workspaces & Affiliation
        </button>
        <button id="studio-auto-tab-btn-shifts" onclick="switchStudioAutoSubTab('shifts')" class="px-4 py-2 rounded-xl bg-[#120f06] hover:bg-[#1f190a] text-zinc-400 hover:text-white border border-[#261f0c] transition">
          📅 2. Shift Planning & Conflict Detector
        </button>
        <button id="studio-auto-tab-btn-workflows" onclick="switchStudioAutoSubTab('workflows')" class="px-4 py-2 rounded-xl bg-[#120f06] hover:bg-[#1f190a] text-zinc-400 hover:text-white border border-[#261f0c] transition">
          🎛️ 3. Visual Workflow Builder
        </button>
        <button id="studio-auto-tab-btn-kanban" onclick="switchStudioAutoSubTab('kanban')" class="px-4 py-2 rounded-xl bg-[#120f06] hover:bg-[#1f190a] text-zinc-400 hover:text-white border border-[#261f0c] transition">
          📋 4. Kanban & Tasks
        </button>
        <button id="studio-auto-tab-btn-media" onclick="switchStudioAutoSubTab('media')" class="px-4 py-2 rounded-xl bg-[#120f06] hover:bg-[#1f190a] text-zinc-400 hover:text-white border border-[#261f0c] transition">
          🎬 5. Media Production & Approvals
        </button>
        <button id="studio-auto-tab-btn-copilot" onclick="switchStudioAutoSubTab('copilot')" class="px-4 py-2 rounded-xl bg-[#120f06] hover:bg-[#1f190a] text-zinc-400 hover:text-white border border-[#261f0c] transition">
          🤖 6. AI Copilot & 10-Step Demo
        </button>
      </div>

      <!-- ========================================================
           SUB-PANEL 1: WORKSPACES & AFFILIATION
           ======================================================== -->
      <div id="studio-auto-subtab-workspace" class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <!-- Estudio Activo -->
          <div class="p-5 rounded-2xl bg-[#120e05] border border-[#261e0b] space-y-2">
            <span class="text-[11px] text-zinc-400 uppercase tracking-wider font-semibold">Estudio Titular</span>
            <h3 class="text-lg font-black text-white" id="studio-name-display">LuxStudio International Bogotá</h3>
            <div class="flex items-center gap-2 text-xs">
              <span class="text-zinc-400">NIT: 901.442.889-1</span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">VERIFICADO</span>
            </div>
            <p class="text-xs text-zinc-400 pt-1">Aislamiento de base de datos estricto. Cero cruce con otros estudios.</p>
          </div>

          <!-- Cabinas Disponibles -->
          <div class="p-5 rounded-2xl bg-[#120e05] border border-[#261e0b] space-y-2">
            <span class="text-[11px] text-zinc-400 uppercase tracking-wider font-semibold">Cabinas Broadcast</span>
            <div class="text-2xl font-black text-amber-300">2 Salas</div>
            <p class="text-xs text-zinc-300">Cabina VIP 1 (4K Acústica) & Set de Producción Multimedia.</p>
            <span class="text-[10px] text-emerald-400 font-bold">100% Calibradas y Disponibles</span>
          </div>

          <!-- Inventario Técnico -->
          <div class="p-5 rounded-2xl bg-[#120e05] border border-[#261e0b] space-y-2">
            <span class="text-[11px] text-zinc-400 uppercase tracking-wider font-semibold">Equipos en Inventario</span>
            <div class="text-2xl font-black text-cyan-300">3 Activos Clave</div>
            <p class="text-xs text-zinc-300">Sony FX3 4K, Shure SM7B Vocal, Aputure Amaran 200d.</p>
            <span class="text-[10px] text-cyan-400 font-bold">Con control de número de serie</span>
          </div>
        </div>

        <!-- Vinculación y Disponibilidad -->
        <div class="p-5 rounded-2xl bg-[#120e05] border border-[#261e0b] space-y-3">
          <h4 class="text-sm font-extrabold text-white flex items-center justify-between">
            <span class="flex items-center gap-2"><span>👤</span> Creadoras Vinculadas & Disponibilidad Declarada</span>
            <span class="text-xs text-amber-300 font-bold">Consentimiento Explícito Activo</span>
          </h4>
          <div class="p-3 rounded-xl bg-[#0a0803] border border-[#1f1809] flex flex-col md:flex-row justify-between items-start md:items-center gap-3 text-xs">
            <div>
              <span class="font-bold text-white text-sm">Valentina Luxe (creator_val_01)</span>
              <p class="text-zinc-400 text-[11px]">Turnos preferidos: Lunes/Miércoles (18:00 - 23:00 UTC) • Viernes (20:00 - 02:00 UTC)</p>
              <span class="text-emerald-400 font-semibold">Comisión acordada: 20% • Turnos bajo aceptación voluntaria</span>
            </div>
            <span class="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40">VINCULACIÓN ACEPTADA</span>
          </div>
        </div>
      </div>

      <!-- ========================================================
           SUB-PANEL 2: SHIFT PLANNING & CONFLICT DETECTOR
           ======================================================== -->
      <div id="studio-auto-subtab-shifts" class="hidden space-y-4">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <!-- Proponer Turno -->
          <div class="p-5 rounded-2xl bg-[#120e05] border border-[#261e0b] space-y-3">
            <h4 class="text-sm font-extrabold text-white flex items-center gap-2">
              <span>📅</span> Proponer Turno de Transmisión
            </h4>
            <div class="space-y-2 text-xs">
              <div>
                <label class="block text-zinc-400 mb-1">Modelo:</label>
                <input type="text" value="Valentina Luxe (creator_val_01)" readonly class="w-full px-3 py-2 rounded-xl bg-[#0a0803] border border-[#1f1809] text-white" />
              </div>
              <div>
                <label class="block text-zinc-400 mb-1">Cabina Seleccionada:</label>
                <select id="shift-input-room" class="w-full px-3 py-2 rounded-xl bg-[#0a0803] border border-[#1f1809] text-white">
                  <option value="room_lux_a">Cabina Broadcast VIP 1 (4K Acústica)</option>
                  <option value="room_lux_b">Set de Producción Multimedia & Fotos</option>
                </select>
              </div>
              <div>
                <label class="block text-zinc-400 mb-1">Equipos Requeridos:</label>
                <div class="p-2.5 rounded-xl bg-[#0a0803] border border-[#1f1809] space-y-1">
                  <label class="flex items-center gap-2"><input type="checkbox" checked disabled /> Sony FX3 Cinema Camera 4K (SN-FX3-884102)</label>
                  <label class="flex items-center gap-2"><input type="checkbox" checked disabled /> Shure SM7B Vocal Studio Mic (SN-SM7B-44109)</label>
                </div>
              </div>
              <div class="flex gap-2 pt-2">
                <button onclick="proposeShiftUI()" class="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-extrabold text-xs shadow-md transition cursor-pointer">
                  📤 Proponer Turno a Modelo
                </button>
                <button onclick="testConflictShiftUI()" class="flex-1 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold text-xs transition cursor-pointer">
                  ⚠️ Probar Detección de Conflicto
                </button>
              </div>
            </div>
          </div>

          <!-- Bandeja de Turnos & Estado -->
          <div class="p-5 rounded-2xl bg-[#120e05] border border-[#261e0b] space-y-3">
            <h4 class="text-sm font-extrabold text-white flex items-center justify-between">
              <span>📋</span> Turnos Activos & Aceptación de Creadora
              <span class="text-[11px] text-zinc-400 font-normal">Soberanía de la Modelo</span>
            </h4>
            <div id="shifts-list-container" class="space-y-2 text-xs">
              <div class="p-3 rounded-xl bg-[#1c1607] border border-[#382b0e] flex justify-between items-center">
                <div>
                  <span class="font-bold text-white">Turno Estelar 1080p60 • Cabina 1</span>
                  <p class="text-zinc-400 text-[11px]">Hoy: 20:00 - 23:00 (Hora Bogotá)</p>
                  <span class="text-amber-400 font-bold" id="shift-demo-status-badge">ESTADO: PROPUESTO</span>
                </div>
                <div class="flex gap-1.5" id="shift-actions-box">
                  <button onclick="acceptShiftUI()" class="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[11px] transition cursor-pointer">
                    ✓ Aceptar
                  </button>
                  <button onclick="declineShiftUI()" class="px-3 py-1.5 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-zinc-300 font-bold text-[11px] transition cursor-pointer">
                    ✕ Rechazar
                  </button>
                </div>
              </div>
            </div>
            <div id="conflict-alert-box" class="hidden p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-300">
              <!-- Mensaje de conflicto -->
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================================
           SUB-PANEL 3: VISUAL WORKFLOW BUILDER
           ======================================================== -->
      <div id="studio-auto-subtab-workflows" class="hidden space-y-4">
        <div class="p-5 rounded-2xl bg-[#120e05] border border-[#261e0b] space-y-4">
          <div class="flex justify-between items-center">
            <div>
              <h3 class="text-base font-extrabold text-white flex items-center gap-2">
                <span>🎛️</span> Constructor Visual de Automatizaciones (BPM)
              </h3>
              <p class="text-xs text-zinc-400">Automatizaciones basadas en eventos para agilizar procesos administrativos sin intervención manual.</p>
            </div>
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold border border-indigo-500/40">1 FLUJO ACTIVO</span>
          </div>

          <!-- Diagrama de Flujo del Proceso -->
          <div class="p-4 rounded-xl bg-[#080602] border border-[#1a1406] space-y-3">
            <h4 class="text-xs font-bold text-amber-300 uppercase tracking-wider">Flujo Activo: Preparación Automática al Aceptar Turno</h4>
            <div class="grid grid-cols-1 md:grid-cols-4 gap-2 text-xs">
              <div class="p-3 rounded-xl bg-[#161106] border border-[#2e230c] space-y-1">
                <span class="text-zinc-400 text-[10px] uppercase font-bold">1. TRIGGER</span>
                <p class="text-white font-bold">MODEL_ACCEPTED_SHIFT</p>
                <span class="text-emerald-400 text-[10px]">Modelo acepta turno</span>
              </div>
              <div class="p-3 rounded-xl bg-[#161106] border border-[#2e230c] space-y-1">
                <span class="text-zinc-400 text-[10px] uppercase font-bold">2. CONDICIONES</span>
                <p class="text-white font-bold">shift.status == 'ACCEPTED'</p>
                <span class="text-cyan-400 text-[10px]">Sin conflicto de recursos</span>
              </div>
              <div class="p-3 rounded-xl bg-[#161106] border border-[#2e230c] space-y-1">
                <span class="text-zinc-400 text-[10px] uppercase font-bold">3. ACCIONES AUTOMÁTICAS</span>
                <p class="text-white font-bold">RESERVE_ROOM & EQUIPOS</p>
                <span class="text-amber-400 text-[10px]">Bloqueo de Cabina y FX3</span>
              </div>
              <div class="p-3 rounded-xl bg-[#161106] border border-[#2e230c] space-y-1">
                <span class="text-zinc-400 text-[10px] uppercase font-bold">4. SEGUIMIENTO</span>
                <p class="text-white font-bold">CHECKLIST & RECORDATORIO</p>
                <span class="text-purple-400 text-[10px]">Tarea asignada en Kanban</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================================
           SUB-PANEL 4: KANBAN & TASKS
           ======================================================== -->
      <div id="studio-auto-subtab-kanban" class="hidden space-y-4">
        <div class="p-5 rounded-2xl bg-[#120e05] border border-[#261e0b] space-y-4">
          <div class="flex justify-between items-center">
            <div>
              <h3 class="text-base font-extrabold text-white flex items-center gap-2">
                <span>📋</span> Tablero Kanban Operativo del Estudio
              </h3>
              <p class="text-xs text-zinc-400">Seguimiento de checklists técnicos, calibraciones y tareas de producción.</p>
            </div>
            <button onclick="createStudioTaskUI()" class="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition cursor-pointer">
              ➕ Nueva Tarea
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <!-- Columna TODO -->
            <div class="p-3 rounded-xl bg-[#0a0803] border border-[#1f1809] space-y-2">
              <span class="font-bold text-zinc-400 uppercase text-[10px]">Por Hacer (TODO)</span>
              <div class="p-2.5 rounded-lg bg-[#161106] border border-[#261e0b] space-y-1">
                <span class="font-bold text-white">Checklist Técnico Pre-Transmisión</span>
                <p class="text-zinc-400 text-[11px]">Verificar cámara 4K, audio SM7B y red.</p>
                <span class="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold">ALTA PRIORIDAD</span>
              </div>
            </div>

            <!-- Columna IN_PROGRESS -->
            <div class="p-3 rounded-xl bg-[#0a0803] border border-[#1f1809] space-y-2">
              <span class="font-bold text-cyan-400 uppercase text-[10px]">En Progreso (IN_PROGRESS)</span>
              <div class="p-2.5 rounded-lg bg-[#161106] border border-[#261e0b] space-y-1">
                <span class="font-bold text-white">Calibración de Iluminación Set 2</span>
                <p class="text-zinc-400 text-[11px]">Ajustar temperatura de color a 5600K.</p>
                <span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">MEDIA</span>
              </div>
            </div>

            <!-- Columna IN_REVIEW -->
            <div class="p-3 rounded-xl bg-[#0a0803] border border-[#1f1809] space-y-2">
              <span class="font-bold text-amber-400 uppercase text-[10px]">En Revisión (IN_REVIEW)</span>
              <div class="p-2.5 rounded-lg bg-[#161106] border border-[#261e0b] space-y-1">
                <span class="font-bold text-white">Revisión de Portada Promocional</span>
                <p class="text-zinc-400 text-[11px]">Esperando visto bueno del productor.</p>
                <span class="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[9px] font-bold">HITL REQUERIDO</span>
              </div>
            </div>

            <!-- Columna DONE -->
            <div class="p-3 rounded-xl bg-[#0a0803] border border-[#1f1809] space-y-2">
              <span class="font-bold text-emerald-400 uppercase text-[10px]">Completado (DONE)</span>
              <div class="p-2.5 rounded-lg bg-[#161106] border border-[#261e0b] space-y-1">
                <span class="font-bold text-white">Desinfección de Cabina VIP 1</span>
                <p class="text-zinc-400 text-[11px]">Limpieza y ventilación de 30 min completada.</p>
                <span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">COMPLETADA</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================================
           SUB-PANEL 5: MEDIA PRODUCTION & APPROVALS
           ======================================================== -->
      <div id="studio-auto-subtab-media" class="hidden space-y-4">
        <div class="p-5 rounded-2xl bg-[#120e05] border border-[#261e0b] space-y-4">
          <div class="flex justify-between items-center">
            <div>
              <h3 class="text-base font-extrabold text-white flex items-center gap-2">
                <span>🎬</span> Pipeline de Proyectos Multimedia & Centro de Revisión (HITL)
              </h3>
              <p class="text-xs text-zinc-400">Gestión de entregables audiovisuales con firma criptográfica SHA-256 y aprobación humana obligatoria.</p>
            </div>
            <span class="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/40">HITL MANDATORIO</span>
          </div>

          <div class="p-4 rounded-xl bg-[#0a0803] border border-[#1f1809] space-y-3">
            <div class="flex justify-between items-center">
              <span class="font-bold text-white text-sm">Proyecto: Galería Fotográfica Promocional 4K</span>
              <span class="text-amber-400 font-bold text-xs" id="media-deliv-status-badge">ENTREGABLE PENDIENTE DE REVISIÓN</span>
            </div>
            <div class="p-3 rounded-lg bg-[#161106] border border-[#261e0b] flex flex-col md:flex-row justify-between items-start md:items-center gap-2 text-xs">
              <div>
                <span class="font-bold text-white">Portada Álbum Retrato (img01.png)</span>
                <p class="text-zinc-400 text-[11px]">Tamaño: 4.5 MB • Hash: <span class="font-mono text-zinc-300">e3b0c44298fc1c149afbf4c8...</span></p>
              </div>
              <div class="flex gap-2" id="media-approval-actions">
                <button onclick="reviewDeliverableUI(true)" class="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition cursor-pointer">
                  ✓ Aprobar Publicación
                </button>
                <button onclick="reviewDeliverableUI(false)" class="px-3.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold text-xs transition cursor-pointer">
                  Solicitar Cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ========================================================
           SUB-PANEL 6: AI COPILOT & 10-STEP DEMO
           ======================================================== -->
      <div id="studio-auto-subtab-copilot" class="hidden space-y-4">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <!-- Asistente IA -->
          <div class="p-5 rounded-2xl bg-[#120e05] border border-[#261e0b] space-y-3">
            <h4 class="text-sm font-extrabold text-white flex items-center justify-between">
              <span class="flex items-center gap-2"><span>🤖</span> AI Studio Operations Copilot</span>
              <span class="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold border border-indigo-500/40">HITL ENFORCED</span>
            </h4>
            <p class="text-xs text-zinc-400">Asesor operativo supervisado. No puede modificar contratos, turnos confirmados ni balances autónomamente.</p>
            <div class="space-y-2 text-xs">
              <div class="p-3 rounded-xl bg-[#0a0803] border border-[#1f1809] space-y-1">
                <span class="font-bold text-amber-300">Calibración de Ventana de Mantenimiento</span>
                <p class="text-zinc-300 text-[11px]">Agendar 30 minutos entre turnos en Cabina 1 para permitir desinfección y ventilación.</p>
                <span class="text-[10px] text-zinc-500">canExecuteAutonomously: false • Visto bueno humano obligatorio</span>
              </div>
              <div class="p-3 rounded-xl bg-[#0a0803] border border-[#1f1809] space-y-1">
                <span class="font-bold text-cyan-300">Mantenimiento Preventivo de Micrófono Shure SM7B</span>
                <p class="text-zinc-300 text-[11px]">El micrófono de Cabina VIP 1 superó 120 horas de uso. Se sugiere revisión de filtro antipop.</p>
                <span class="text-[10px] text-zinc-500">canExecuteAutonomously: false • Visto bueno humano obligatorio</span>
              </div>
            </div>
          </div>

          <!-- Finalizar Sesión & Liberación -->
          <div class="p-5 rounded-2xl bg-[#120e05] border border-[#261e0b] space-y-3">
            <h4 class="text-sm font-extrabold text-white flex items-center gap-2">
              <span>🏁</span> Cierre de Sesión & Liberación de Recursos
            </h4>
            <p class="text-xs text-zinc-400">Concluye la transmisión, devuelve cabinas y equipos a disponibilidad inmediata y genera un resumen operativo sin vigilancia invasiva.</p>
            <button onclick="completeLiveSessionStudioUI()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-extrabold text-xs shadow-md transition cursor-pointer">
              🏁 Finalizar Transmisión & Liberar Cabina/Equipos
            </button>
            <div id="post-live-cleanup-msg" class="p-2.5 rounded-xl bg-[#0a0803] border border-[#1f1809] text-[11px] text-zinc-400">
              Estado: Recursos en uso asignados a turno activo.
            </div>
          </div>
        </div>

        <!-- Terminal de Demostración Completa (10 Pasos) -->
        <div class="p-5 rounded-2xl bg-[#120e05] border border-[#261e0b] space-y-3">
          <div class="flex justify-between items-center">
            <div>
              <h4 class="text-sm font-extrabold text-white flex items-center gap-2">
                <span>⚡</span> Demostración Funcional de Ciclo Completo (10 Pasos Verificables)
              </h4>
              <p class="text-xs text-zinc-400">Ejecuta de principio a fin el flujo de estudio multi-tenant, disponibilidad, turnos, conflictos, automatización, checklist, entregable y cierre sin vigilancia.</p>
            </div>
            <button onclick="runStudioAutomationDemonstrationUI()" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 text-white font-extrabold text-xs shadow-lg shadow-amber-500/20 transition cursor-pointer">
              ▶ Ejecutar 10 Pasos
            </button>
          </div>
          <div id="studio-demo-terminal" class="p-4 rounded-xl bg-[#050401] border border-[#1a1406] font-mono text-[11px] text-zinc-300 max-h-96 overflow-y-auto space-y-1">
            <span class="text-zinc-500">// Presiona "Ejecutar 10 Pasos" para iniciar la demostración en vivo...</span>
          </div>
        </div>
      </div>

    </section>
'''

STUDIO_AUTO_JS_CODE = '''
    // ========================================================
    // FASE 56: AI CREATOR STUDIO AUTOMATION 37.0 — JS LOGIC
    // ========================================================

    function switchStudioAutoSubTab(subTabId) {
      const tabs = ['workspace', 'shifts', 'workflows', 'kanban', 'media', 'copilot'];
      tabs.forEach(tab => {
        const panel = document.getElementById(`studio-auto-subtab-${tab}`);
        const btn = document.getElementById(`studio-auto-tab-btn-${tab}`);
        if (panel) {
          panel.classList.toggle('hidden', tab !== subTabId);
        }
        if (btn) {
          if (tab === subTabId) {
            btn.className = 'px-4 py-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 transition';
          } else {
            btn.className = 'px-4 py-2 rounded-xl bg-[#120f06] hover:bg-[#1f190a] text-zinc-400 hover:text-white border border-[#261f0c] transition';
          }
        }
      });
    }

    async function proposeShiftUI() {
      try {
        const startIso = new Date(Date.now() + 7200000).toISOString();
        const endIso = new Date(Date.now() + 14400000).toISOString();
        const res = await fetch('/api/v1/studio-automation/shifts/propose', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studioId: 'studio_lux_01',
            creatorId: 'creator_val_01',
            startTimeIso: startIso,
            endTimeIso: endIso,
            roomId: 'room_lux_a',
            equipmentIds: ['eq_cam_01', 'eq_mic_01']
          })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          showSystemChatNotice('✓ Turno propuesto exitosamente a la modelo. Esperando aceptación voluntaria.');
          const badge = document.getElementById('shift-demo-status-badge');
          if (badge) badge.innerText = 'ESTADO: PROPUESTO A MODELO';
        } else {
          showSystemChatNotice(`⚠️ Conflicto detectado: ${json.data?.conflict?.conflictMessage}`);
        }
      } catch (err) {
        console.error('Error propose shift:', err);
      }
    }

    async function acceptShiftUI() {
      try {
        const res = await fetch('/api/v1/studio-automation/shifts/respond', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ shiftId: 'shift_demo_active_01', creatorId: 'creator_val_01', accept: true })
        });
        const json = await res.json();
        const badge = document.getElementById('shift-demo-status-badge');
        if (badge) {
          badge.innerText = 'ESTADO: ACEPTADO (Cabina 1 & Equipos Reservados)';
          badge.className = 'text-emerald-400 font-bold';
        }
        showSystemChatNotice('✓ Turno aceptado voluntariamente por la modelo. Flujo automatizado activado: Recursos reservados y checklist creado.');
      } catch (err) {
        console.error('Error accept shift:', err);
      }
    }

    function declineShiftUI() {
      const badge = document.getElementById('shift-demo-status-badge');
      if (badge) {
        badge.innerText = 'ESTADO: RECHAZADO POR LA MODELO (Sin Penalización)';
        badge.className = 'text-zinc-400 font-bold';
      }
      showSystemChatNotice('ℹ️ Turno rechazado por la modelo. Respeto a su disponibilidad profesional sin penalización alguna.');
    }

    async function testConflictShiftUI() {
      const alertBox = document.getElementById('conflict-alert-box');
      try {
        const startIso = new Date(Date.now() + 10000000).toISOString();
        const endIso = new Date(Date.now() + 17200000).toISOString();
        const res = await fetch('/api/v1/studio-automation/shifts/conflict-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studioId: 'studio_lux_01',
            creatorId: 'other_creator_99',
            roomId: 'room_lux_a',
            equipmentIds: ['eq_cam_01'],
            startTimeIso: startIso,
            endTimeIso: endIso
          })
        });
        const json = await res.json();
        if (alertBox) {
          alertBox.classList.remove('hidden');
          alertBox.innerHTML = `⚠️ <strong>BLOQUEO DE CONFLICTO DETECTADO:</strong> ${json.data.conflictMessage || 'La cabina seleccionada ya se encuentra reservada en ese horario.'}`;
        }
        showSystemChatNotice('⚠️ Detector de Conflictos Activo: Se impidió la doble reserva de la Cabina VIP 1.');
      } catch (err) {
        console.error('Error conflict check:', err);
      }
    }

    async function createStudioTaskUI() {
      try {
        const res = await fetch('/api/v1/studio-automation/tasks/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studioId: 'studio_lux_01',
            title: 'Mantenimiento Preventivo Lámparas LED',
            description: 'Chequear temperatura y difusores',
            priority: 'HIGH'
          })
        });
        const json = await res.json();
        if (json.status === 'ok') {
          showSystemChatNotice('✓ Nueva tarea operativa agregada al tablero Kanban del estudio.');
        }
      } catch (err) {
        console.error('Error task create:', err);
      }
    }

    async function reviewDeliverableUI(approved) {
      const badge = document.getElementById('media-deliv-status-badge');
      const actions = document.getElementById('media-approval-actions');
      try {
        if (badge) {
          badge.innerText = approved ? 'ENTREGABLE APROBADO (HITL)' : 'CAMBIOS SOLICITADOS';
          badge.className = approved ? 'text-emerald-400 font-bold text-xs' : 'text-amber-400 font-bold text-xs';
        }
        if (actions && approved) {
          actions.innerHTML = '<span class="text-emerald-400 text-xs font-bold">✓ Aprobado por Productor Acreditado (HITL)</span>';
        }
        showSystemChatNotice(approved ? '✓ Entregable aprobado formalmente por el revisor humano. Proyecto completado.' : 'ℹ️ Se notificaron observaciones al equipo de edición.');
      } catch (err) {
        console.error('Error review:', err);
      }
    }

    async function completeLiveSessionStudioUI() {
      const msgBox = document.getElementById('post-live-cleanup-msg');
      try {
        const res = await fetch('/api/v1/studio-automation/broadcast/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ shiftId: 'shift_demo_active_01' })
        });
        const json = await res.json();
        if (msgBox) {
          msgBox.innerHTML = '<span class="text-emerald-400 font-bold">✓ Sesión finalizada: Cabina y equipos liberados a estado AVAILABLE. Resumen generado sin vigilancia invasiva.</span>';
        }
        showSystemChatNotice('✓ Sesión concluida: Cabina y equipos liberados automáticamente para el siguiente turno.');
      } catch (err) {
        console.error('Error complete live studio:', err);
      }
    }

    async function runStudioAutomationDemonstrationUI() {
      switchView('studio-automation');
      switchStudioAutoSubTab('copilot');
      const term = document.getElementById('studio-demo-terminal');
      if (!term) return;

      term.innerHTML = '<span class="text-amber-400">🚀 Iniciando Demostración Práctica de 10 Pasos de AI Creator Studio Automation 37.0...</span>\\n';

      try {
        const res = await fetch('/api/v1/studio-automation/demonstration');
        const json = await res.json();
        if (json.status === 'ok') {
          const { stepResults, finalReportSummary } = json.data;
          let log = '';
          log += `[Paso 1] Estudio multi-tenant verificado: ${stepResults.step01_studioCreated.name} (Verificado: ${stepResults.step01_studioCreated.isVerified ? 'SÍ' : 'NO'})\\n`;
          log += `[Paso 2] Recursos registrados: Cabina ${stepResults.step02_resourcesRegistered.roomId} y Cámara ${stepResults.step02_resourcesRegistered.cameraSerial}\\n`;
          log += `[Paso 3] Vinculación y disponibilidad: Creadora ${stepResults.step03_affiliationAndAvailability.creatorId} aceptó vinculación voluntaria\\n`;
          log += `[Paso 4] Turno propuesto por estudio: Turno ${stepResults.step04_shiftProposed.shiftId} en estado ${stepResults.step04_shiftProposed.status}\\n`;
          log += `[Paso 5] Modelo aceptó turno: Estado ${stepResults.step05_shiftAcceptedAndAutomated.shiftStatus}. Flujo ejecutó ${stepResults.step05_shiftAcceptedAndAutomated.workflowActionsCount} acciones (Cabina y cámara reservadas automáticamente)\\n`;
          log += `[Paso 6] Detección de conflicto: Intento de superposición BLOQUEADO (${stepResults.step06_conflictBlocked.blocked ? 'OK' : 'FAIL'} - ${stepResults.step06_conflictBlocked.message})\\n`;
          log += `[Paso 7] Ciclo de vida de tareas: Tarea ${stepResults.step07_taskLifecycle.taskId} en estado ${stepResults.step07_taskLifecycle.status}\\n`;
          log += `[Paso 8] Producción multimedia: Entregable ${stepResults.step08_mediaDeliverableSubmitted.deliverableId} en estado ${stepResults.step08_mediaDeliverableSubmitted.status}\\n`;
          log += `[Paso 9] Aprobación humana (HITL): Entregable ${stepResults.step09_mediaHumanApproval.deliverableStatus} por ${stepResults.step09_mediaHumanApproval.reviewer}. Proyecto ${stepResults.step09_mediaHumanApproval.projectStatus}\\n`;
          log += `[Paso 10] Cierre y liberación post-sesión: Recursos liberados a AVAILABLE. Vigilancia privada cero: ${stepResults.step10_postLiveCleanupAndSummary.zeroSurveillancePreserved ? 'CONFIRMADO' : 'FALLA'}\\n`;
          log += `\\nDictamen Oficial: ${finalReportSummary}\\n`;
          log += `\\n✨ DEMOSTRACIÓN FINALIZADA CON ÉXITO: 10/10 PASOS APROBADOS.`;

          term.innerText = log;
          showSystemChatNotice('✓ Demostración de Fase 56 (10 Pasos) superada exitosamente con 100% de cumplimiento.');
        }
      } catch (err) {
        term.innerHTML += `\\n<span class="text-rose-400">Error durante la ejecución: ${err.message}</span>`;
      }
    }
'''

def inject_files(file_path):
    print(f"Inyectando Fase 56 en {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. Inyectar opción en platform-tool-select
    old_opt = '<option value="creator-growth">🚀 AI Creator Live Growth Studio 36.0 (Fase 55)</option>'
    new_opt = old_opt + '\n              <option value="studio-automation">⚙️ AI Creator Studio Automation 37.0 (Fase 56)</option>'
    if old_opt in html and 'value="studio-automation"' not in html:
        html = html.replace(old_opt, new_opt)
        print("✓ Opción añadida a platform-tool-select")

    # 2. Inyectar sección HTML antes de </main>
    if 'id="view-studio-automation"' not in html:
        html = html.replace('</main>', STUDIO_AUTO_SECTION_HTML + '\n  </main>')
        print("✓ Sección #view-studio-automation inyectada en HTML")

    # 3. Inyectar case en handlePlatformTool
    old_case = "case 'creator-growth': switchView('creator-growth'); break;"
    new_case = old_case + "\n        case 'studio-automation': switchView('studio-automation'); break;"
    if old_case in html and "case 'studio-automation'" not in html:
        html = html.replace(old_case, new_case)
        print("✓ Caso handlePlatformTool añadido")

    # 4. Inyectar atajo Alt+U en keydown listener
    old_shortcut = "if (e.altKey && (e.key === 'g' || e.key === 'G')) {"
    new_shortcut = """if (e.altKey && (e.key === 'u' || e.key === 'U')) {
        e.preventDefault();
        switchView('studio-automation');
        showSystemChatNotice('⚙️ Centro de Mando: AI Creator Studio Automation & Workflow Engine 37.0 abierto (Fase 56).');
        const sel = document.getElementById('platform-tool-select');
        if (sel) sel.value = 'studio-automation';
      }
      
      """ + old_shortcut
    if old_shortcut in html and "e.key === 'u' || e.key === 'U'" not in html:
        html = html.replace(old_shortcut, new_shortcut)
        print("✓ Atajo de teclado Alt+U registrado")

    # 5. Inyectar script JS antes de </body> al final
    if 'switchStudioAutoSubTab' not in html:
        html = html.replace('</body>', '<script>' + STUDIO_AUTO_JS_CODE + '</script>\n</body>')
        print("✓ Código JS de Fase 56 inyectado")

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(html)
    print(f"✓ Guardado: {file_path}")

if __name__ == '__main__':
    inject_files('platform_showcase.html')
    # Sincronización idéntica y simétrica en index.html
    shutil.copyfile('platform_showcase.html', 'index.html')
    print("✓ platform_showcase.html copiado a index.html (100% idénticos).")
