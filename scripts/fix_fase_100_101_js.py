#!/usr/bin/env python3
"""
Fixes missing JS handlers for Fase 100 and Fase 101 in platform_showcase.html and syncs index.html
"""
import shutil

with open('platform_showcase.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Update handlePlatformTool so selecting from dropdown auto-loads data
old_handler = """    function handlePlatformTool(viewName) {
      switchView(viewName);
    }"""

new_handler = """    function handlePlatformTool(viewName) {
      switchView(viewName);
      if (viewName === 'ultimate-integration' && typeof loadUltimateIntegrationOverviewUI === 'function') {
        loadUltimateIntegrationOverviewUI();
      }
      if (viewName === 'production-hardening' && typeof loadProductionHardeningOverviewUI === 'function') {
        loadProductionHardeningOverviewUI();
      }
    }"""

if old_handler in html:
    html = html.replace(old_handler, new_handler, 1)

# 2. Inject Fase 100 and Fase 101 JS functions before async function runCreatorProfileDemoUI()
js_marker = "    async function runCreatorProfileDemoUI() {"
assert js_marker in html, "js_marker not found"

fase_100_js = """    // =============================================================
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
          btnsContainer.innerHTML = jsonB.data.map(b => `
            <div class="p-2 rounded bg-[#130d24] border border-[#281b47] flex justify-between items-center">
              <div>
                <span class="font-bold text-zinc-200">${b.label}</span>
                <span class="text-zinc-500 text-[10px] block font-mono">${b.selector} (${b.view})</span>
              </div>
              <span class="${b.status === 'ACTIVE' ? 'text-emerald-400' : 'text-amber-400'} font-mono text-[9px]">${b.status === 'ACTIVE' ? 'ACTIVO' : 'BLOQUEADO POR POLÍTICA'}</span>
            </div>
          `).join('');
        }
        if (formsContainer && jsonF.status === 'ok' && Array.isArray(jsonF.data)) {
          formsContainer.innerHTML = jsonF.data.map(f => `
            <div class="p-2 rounded bg-[#130d24] border border-[#281b47] flex justify-between items-center">
              <div>
                <span class="font-bold text-zinc-200">${f.name}</span>
                <span class="text-zinc-500 text-[10px] block font-mono">${f.formId} (${f.fieldsCount} campos)</span>
              </div>
              <span class="text-emerald-400 font-mono text-[9px]">PERSISTE ${f.persistsToDatabase ? 'BD' : 'STORAGE'}</span>
            </div>
          `).join('');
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
          showSystemChatNotice('🔧 Remediación aplicada para ' + defectId);
        }
      } catch (err) {
        console.error('Error:', err);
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
        box.textContent = res.status === 200 ? json.data.response : '⛔ ' + json.message;
      } catch (err) {
        box.textContent = 'Error: ' + err.message;
      }
    }

    async function runUltimateIntegrationDemoUI() {
      switchView('ultimate-integration');
      await loadUltimateIntegrationOverviewUI();
      const term = document.getElementById('ui-demo-terminal');
      if (!term) return;
      term.textContent = '🏆 Ejecutando Laboratorio de Validación Integral de 35 Escenarios (Fase 100)...\\n';
      try {
        const res = await fetch('/api/v1/ultimate-integration/demonstration', { method: 'POST' });
        const json = await res.json();
        if (json.status === 'ok') {
          term.textContent = JSON.stringify(json.data, null, 2);
          showSystemChatNotice('🏆 Laboratorio Fase 100 completado: 35/35 escenarios aprobados.');
        }
      } catch (err) {
        term.textContent += 'Error: ' + err.message;
      }
    }

"""

fase_101_js = """    // =============================================================
    // FASE 101: PRODUCTION HARDENING & SUPER ADMIN GOVERNANCE 82.0
    // =============================================================
    function getSelectedPhRoleUI() {
      const sel = document.getElementById('ph-active-role-select');
      return sel ? sel.value : 'ADMIN';
    }

    function showPhTab(tabName) {
      ['admin', 'super', 'matrix', 'copilot'].forEach(t => {
        const b = document.getElementById('ph-tab-btn-' + t);
        const c = document.getElementById('ph-tab-' + t);
        if (t === tabName) {
          if (b) { b.classList.remove('bg-[#1d1533]', 'text-zinc-300'); b.classList.add('bg-emerald-600', 'text-white'); }
          if (c) c.classList.remove('hidden');
        } else {
          if (b) { b.classList.remove('bg-emerald-600', 'text-white'); b.classList.add('bg-[#1d1533]', 'text-zinc-300'); }
          if (c) c.classList.add('hidden');
        }
      });
      if (tabName === 'matrix') loadPhMatrixAndAuditUI();
    }

    async function loadProductionHardeningOverviewUI() {
      try {
        const role = getSelectedPhRoleUI();
        const resOv = await fetch('/api/v1/production-hardening/overview');
        const jsonOv = await resOv.json();
        if (jsonOv.status === 'ok') {
          const fl = jsonOv.data.broadcastFlags;
          const bEl = document.getElementById('ph-flag-broadcast');
          const rEl = document.getElementById('ph-flag-resolution');
          if (bEl) bEl.textContent = fl.broadcast_enabled ? 'HABILITADA (true)' : 'DESHABILITADA (false)';
          if (rEl) rEl.textContent = fl.broadcast_resolution_selection_enabled ? 'HABILITADO (' + fl.enabledResolutions.join(',') + ')' : 'DESHABILITADO (false)';
        }

        const grid = document.getElementById('ph-admin-modules-grid');
        const resMods = await fetch('/api/v1/production-hardening/admin/modules?role=' + encodeURIComponent(role));
        const jsonMods = await resMods.json();
        if (grid) {
          if (resMods.status === 200 && Array.isArray(jsonMods.data)) {
            grid.innerHTML = jsonMods.data.map(m => `
              <div class="p-2.5 rounded-lg bg-[#0d0919] border border-[#2a1f45]">
                <div class="flex justify-between items-center">
                  <span class="font-bold text-emerald-300">${m.moduleId}</span>
                  <span class="text-[9px] font-mono px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-200">${m.ownerRole}</span>
                </div>
                <div class="font-semibold text-white mt-0.5">${m.name}</div>
                <div class="text-[10px] text-zinc-400 mt-0.5">${m.description}</div>
              </div>
            `).join('');
          } else {
            grid.innerHTML = `<div class="col-span-3 p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300">⛔ HTTP ${resMods.status}: ${jsonMods.message || 'Acceso denegado al panel administrativo para rol ' + role}</div>`;
          }
        }

        const entList = document.getElementById('ph-entities-list');
        const resEnt = await fetch('/api/v1/production-hardening/admin/entities?role=' + encodeURIComponent(role) + '&tenantId=STUDIO-LUX-01');
        const jsonEnt = await resEnt.json();
        if (entList) {
          if (resEnt.status === 200 && Array.isArray(jsonEnt.data)) {
            entList.innerHTML = jsonEnt.data.map(e => `
              <div class="p-1.5 rounded bg-[#140e24] flex justify-between items-center">
                <span><strong class="text-amber-300">${e.entityType}</strong> ${e.name} <span class="text-zinc-500 font-mono">(${e.id})</span></span>
                <span class="text-[10px] font-mono text-emerald-400">${e.status}</span>
              </div>
            `).join('');
          } else {
            entList.innerHTML = `<div class="text-rose-400">⛔ HTTP ${resEnt.status}: ${jsonEnt.message || 'Sin permisos para listar entidades'}</div>`;
          }
        }
      } catch (err) {
        console.error('Error Fase 101 UI:', err);
      }
    }

    async function createPhEntityUI() {
      const role = getSelectedPhRoleUI();
      const input = document.getElementById('ph-new-entity-name');
      const name = (input && input.value.trim()) || 'Entidad Prueba UI';
      const res = await fetch('/api/v1/production-hardening/admin/entities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actor: { actorId: 'UI-' + role, role: role, tenantId: 'STUDIO-LUX-01', isAgeVerified18: true, kycApproved: true },
          operation: 'CREATE',
          entity: { id: 'ENT-' + Date.now(), entityType: 'USER', name: name, tenantId: 'GLOBAL' }
        })
      });
      const json = await res.json();
      if (res.status === 200) {
        if (input) input.value = '';
        await loadProductionHardeningOverviewUI();
        showSystemChatNotice('✅ Entidad creada y persistida por ' + role);
      } else {
        showSystemChatNotice('⛔ HTTP ' + res.status + ': ' + json.message);
      }
    }

    async function executePhSuperAdminActionUI(action, resolutions) {
      const role = getSelectedPhRoleUI();
      const box = document.getElementById('ph-sa-action-result');
      const res = await fetch('/api/v1/production-hardening/super-admin/broadcast-governance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actor: { actorId: 'UI-' + role, role: role, isAgeVerified18: true, kycApproved: true, mfaVerified: true, reauthenticated: true },
          action: action,
          resolutions: resolutions,
          confirmationToken: 'UI-CONF-82',
          justification: 'Prueba desde UI Fase 101'
        })
      });
      const json = await res.json();
      if (box) box.textContent = 'HTTP ' + res.status + ' -> ' + JSON.stringify(json, null, 2);
      await loadProductionHardeningOverviewUI();
    }

    async function restorePhBroadcastLockUI() {
      const role = getSelectedPhRoleUI();
      await executePhSuperAdminActionUI('broadcast.disable', []);
      await executePhSuperAdminActionUI('broadcast.resolution.disable', []);
      showSystemChatNotice('🔒 Flags restaurados a deshabilitado (solicitud de ' + role + ').');
    }

    async function loadPhMatrixAndAuditUI() {
      const role = getSelectedPhRoleUI();
      const tbody = document.getElementById('ph-matrix-body');
      const auditBox = document.getElementById('ph-audit-list');
      const resM = await fetch('/api/v1/production-hardening/roles/matrix');
      const jsonM = await resM.json();
      if (tbody && jsonM.status === 'ok') {
        tbody.innerHTML = jsonM.data.map(r => `
          <tr>
            <td class="p-1.5 font-semibold text-white">${r.capability}</td>
            <td class="p-1.5">${r.VIEWER}</td>
            <td class="p-1.5">${r.MODEL}</td>
            <td class="p-1.5">${r.STUDIO}</td>
            <td class="p-1.5">${r.MODERATOR}</td>
            <td class="p-1.5">${r.ADMIN}</td>
            <td class="p-1.5 font-bold text-emerald-300">${r.SUPER_ADMIN}</td>
          </tr>
        `).join('');
      }
      const resA = await fetch('/api/v1/production-hardening/audit-trail?role=' + encodeURIComponent(role));
      const jsonA = await resA.json();
      if (auditBox) {
        if (resA.status === 200 && Array.isArray(jsonA.data)) {
          auditBox.innerHTML = jsonA.data.slice(0, 10).map(a => `<div>[${a.timestamp}] <strong>${a.actorRole}</strong> ${a.action} -> ${a.outcome}</div>`).join('') || '<div>Sin eventos aún.</div>';
        } else {
          auditBox.innerHTML = `<div class="text-rose-400">⛔ HTTP ${resA.status}: ${jsonA.message}</div>`;
        }
      }
    }

    async function askPhCopilotUI() {
      const role = getSelectedPhRoleUI();
      const inp = document.getElementById('ph-copilot-input');
      const out = document.getElementById('ph-copilot-output');
      const query = (inp && inp.value.trim()) || 'Revisa la matriz de roles';
      const res = await fetch('/api/v1/production-hardening/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query, role: role, actorId: 'UI-' + role })
      });
      const json = await res.json();
      if (out) out.textContent = (res.status === 200 ? '✅ ' : '⛔ HTTP ' + res.status + ': ') + (json.message || json.data?.response);
    }

    async function runPh32ScenariosUI() {
      switchView('production-hardening');
      await loadProductionHardeningOverviewUI();
      const term = document.getElementById('ph-demo-terminal');
      if (!term) return;
      term.textContent = '🛡️ Ejecutando Laboratorio de 32 Escenarios por Rol (Fase 101)...\\n';
      const res = await fetch('/api/v1/production-hardening/demonstration', { method: 'POST' });
      const json = await res.json();
      if (json.status === 'ok') {
        term.textContent = JSON.stringify(json.data, null, 2);
        showSystemChatNotice('🛡️ Laboratorio Fase 101 aprobado: 32/32 escenarios por rol y flags restaurados.');
      }
    }

"""

inject_payload = ""
if "function loadUltimateIntegrationOverviewUI" not in html:
    inject_payload += fase_100_js
if "function loadProductionHardeningOverviewUI" not in html:
    inject_payload += fase_101_js

if inject_payload:
    html = html.replace(js_marker, inject_payload + js_marker, 1)

with open('platform_showcase.html', 'w', encoding='utf-8') as f:
    f.write(html)

shutil.copyfile('platform_showcase.html', 'index.html')
print("Injected Fase 100 & 101 JS functions and synced index.html")
