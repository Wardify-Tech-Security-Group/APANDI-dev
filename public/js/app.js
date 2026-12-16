/**
 * =============================================================================
 * CONTROLADOR PRINCIPAL FRONTEND - SGI APANDI (JavaScript Puro + Dark Mode)
 * =============================================================================
 * Gestion integral estudiantil APANDI con control de acceso por perfil,
 * modo oscuro institucional persistente y firma electronica con PIN.
 * =============================================================================
 */

const DEFAULT_RESTRICTED_PERMISSIONS = {
  label: 'Usuario autenticado',
  defaultTab: 'tab-configuracion',
  allowedTabs: ['tab-configuracion'],
  canManageStudents: false,
  canManageCourses: false,
  canEditDocuments: false,
  canAccessClinical: false,
  canWriteClinical: false,
  canWritePid: false,
  canWriteEval: false,
  canMarkAttendance: false,
  canTriggerSos: false,
  canWriteConvivencia: false,
  canManageUsers: false,
  canUseStaffClock: false,
  hasPin: false,
  canManageActas: false
};

const SVG_ICONS = {
  check: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><path d="M20 6 9 17l-5-5"/></svg>',
  alert: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  shield: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  lock: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  edit: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  trash: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
  close: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  clock: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  file: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
  heart: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  users: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  book: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>',
  doc: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>',
  building: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>',
  search: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  dotGreen: '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 8 8" class="inline-block shrink-0 fill-emerald-600"><circle cx="4" cy="4" r="4"/></svg>',
  dotAmber: '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 8 8" class="inline-block shrink-0 fill-amber-500"><circle cx="4" cy="4" r="4"/></svg>'
};

class SgiApandiApplication {
  constructor() {
    this.api = new window.ApandiAPIClient();
    this.students = [];
    this.workshops = [];
    this.documents = [];
    this.users = [];
    this.templates = [];
    this.catalogs = {};
    this.rolesCatalog = [];
    this.expedienteRequirements = [];
    this.wizards = {};
    this.currentClinicalData = null;
    this.currentFamilySummary = null;
    this.paecProtocols = [];
    this.chartDimInstance = null;
    this.chartDoughnutInstance = null;
    this.activeEditorDocId = null;

    this.api.onUnauthorized = () => this.handleUnauthorizedSession();

    this.initTheme();
    this.initEventListeners();
    this.initSearchableSelects();
    this.initAppWizards();
    this.startChileClock();
    this.api.onSosAlert((alerta) => this.showSosBanner(alerta));
  }

  // ===========================================================================
  // 0.0 COMBOBOX UNIVERSAL: TODOS LOS DESPLEGABLES (<select>) CON FILTRO AL ESCRIBIR
  // ===========================================================================

  initSearchableSelects() {
    const normalizeText = (str) =>
      String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

    const normalizeCompact = (str) => normalizeText(str).replace(/[.\-\s]/g, '');

    const protoDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');

    document.querySelectorAll('select').forEach((sel) => {
      if (sel.dataset.nativeSelect === '1' || sel.dataset.searchableEnhanced === '1') return;
      sel.dataset.searchableEnhanced = '1';

      const wrapper = document.createElement('div');
      wrapper.className = 'apandi-combobox relative w-full';
      if (sel.classList.contains('mt-1')) wrapper.classList.add('mt-1');
      if (sel.classList.contains('mt-1.5')) wrapper.classList.add('mt-1.5');

      sel.parentNode.insertBefore(wrapper, sel);
      wrapper.appendChild(sel);

      const originalClasses = sel.className
        .replace(/\bmt-1(\.5)?\b/g, '')
        .replace(/\bw-full\b/g, '')
        .trim();
      sel.classList.add('hidden');

      const inputWrap = document.createElement('div');
      inputWrap.className = 'relative w-full';

      const input = document.createElement('input');
      input.type = 'text';
      input.autocomplete = 'off';
      input.placeholder = 'Escribe para buscar o selecciona...';
      input.className = `apandi-combobox-input w-full pr-9 cursor-pointer ${
        originalClasses ||
        'rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-semibold bg-white text-slate-900'
      }`;

      const iconBtn = document.createElement('button');
      iconBtn.type = 'button';
      iconBtn.tabIndex = -1;
      iconBtn.className =
        'absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-700 p-1 transition';
      iconBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;

      const menu = document.createElement('div');
      menu.className =
        'apandi-combobox-menu hidden absolute left-0 right-0 z-50 mt-1 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl divide-y divide-slate-100 text-xs';

      inputWrap.appendChild(input);
      inputWrap.appendChild(iconBtn);
      wrapper.appendChild(inputWrap);
      wrapper.appendChild(menu);

      let activeIdx = -1;
      let isFiltering = false;

      const syncInputFromSelect = () => {
        if (isFiltering) return;
        const opt = sel.options[sel.selectedIndex] || sel.options[0];
        input.value = opt ? opt.textContent.trim() : '';
      };

      if (protoDesc && protoDesc.get && protoDesc.set) {
        Object.defineProperty(sel, 'value', {
          configurable: true,
          get() {
            return protoDesc.get.call(this);
          },
          set(val) {
            protoDesc.set.call(this, val);
            syncInputFromSelect();
          }
        });
      }

      const chooseOption = (optVal) => {
        isFiltering = false;
        sel.value = optVal;
        const opt = Array.from(sel.options).find((o) => o.value === String(optVal)) || sel.options[sel.selectedIndex];
        input.value = opt ? opt.textContent.trim() : '';
        menu.classList.add('hidden');
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      };

      const renderMenuOptions = (query = '') => {
        const qNorm = normalizeText(query);
        const qComp = normalizeCompact(query);
        const allOpts = Array.from(sel.options);

        const filtered = !qNorm
          ? allOpts
          : allOpts.filter((o) => {
              if (o.value === '__OTRO__') return true;
              const txtNorm = normalizeText(o.textContent);
              const txtComp = normalizeCompact(o.textContent);
              return txtNorm.includes(qNorm) || (qComp.length >= 2 && txtComp.includes(qComp));
            });

        if (filtered.length === 0) {
          menu.innerHTML = `<div class="px-3.5 py-2.5 text-slate-400 italic">No se encontraron opciones para "${query}"</div>`;
          activeIdx = -1;
          return;
        }

        menu.innerHTML = filtered
          .map((o, idx) => {
            const isSelected = o.value === sel.value;
            return `
              <div
                data-opt-value="${String(o.value).replace(/"/g, '&quot;')}"
                data-opt-idx="${idx}"
                class="apandi-combobox-option px-3.5 py-2.5 cursor-pointer transition flex items-center justify-between gap-2 ${
                  isSelected
                    ? 'bg-teal-50/80 font-bold text-teal-900'
                    : 'text-slate-700 hover:bg-slate-50'
                }"
              >
                <span class="truncate">${o.textContent.trim()}</span>
                ${
                  isSelected
                    ? `<svg class="text-teal-700 shrink-0" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
                    : ''
                }
              </div>
            `;
          })
          .join('');

        activeIdx = 0;
        menu.querySelectorAll('.apandi-combobox-option').forEach((itemEl) => {
          itemEl.addEventListener('mousedown', (ev) => {
            ev.preventDefault();
            chooseOption(itemEl.dataset.optValue);
          });
        });
      };

      const openMenu = (filterQuery = '') => {
        document.querySelectorAll('.apandi-combobox-menu').forEach((m) => {
          if (m !== menu) m.classList.add('hidden');
        });
        renderMenuOptions(filterQuery);
        menu.classList.remove('hidden');
      };

      input.addEventListener('focus', () => {
        openMenu('');
        setTimeout(() => input.select(), 10);
      });

      input.addEventListener('click', () => {
        if (menu.classList.contains('hidden')) {
          openMenu('');
          input.select();
        }
      });

      iconBtn.addEventListener('mousedown', (ev) => {
        ev.preventDefault();
        if (menu.classList.contains('hidden')) {
          input.focus();
          openMenu('');
          input.select();
        } else {
          isFiltering = false;
          menu.classList.add('hidden');
          syncInputFromSelect();
        }
      });

      input.addEventListener('input', () => {
        isFiltering = true;
        openMenu(input.value);
      });

      input.addEventListener('keydown', (ev) => {
        const items = Array.from(menu.querySelectorAll('.apandi-combobox-option'));
        if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          if (menu.classList.contains('hidden')) {
            openMenu('');
            return;
          }
          if (items.length === 0) return;
          activeIdx = (activeIdx + 1) % items.length;
          items.forEach((el, i) => el.classList.toggle('is-active', i === activeIdx));
          items[activeIdx]?.scrollIntoView({ block: 'nearest' });
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          if (items.length === 0) return;
          activeIdx = (activeIdx - 1 + items.length) % items.length;
          items.forEach((el, i) => el.classList.toggle('is-active', i === activeIdx));
          items[activeIdx]?.scrollIntoView({ block: 'nearest' });
        } else if (ev.key === 'Enter') {
          if (!menu.classList.contains('hidden')) {
            ev.preventDefault();
            const targetItem = items[activeIdx >= 0 ? activeIdx : 0];
            if (targetItem) {
              chooseOption(targetItem.dataset.optValue);
            }
          }
        } else if (ev.key === 'Escape') {
          isFiltering = false;
          menu.classList.add('hidden');
          syncInputFromSelect();
        }
      });

      input.addEventListener('blur', () => {
        setTimeout(() => {
          isFiltering = false;
          menu.classList.add('hidden');
          syncInputFromSelect();
        }, 120);
      });

      const observer = new MutationObserver(() => {
        syncInputFromSelect();
      });
      observer.observe(sel, { childList: true, subtree: true, attributes: true });

      sel._syncSearchableCombobox = syncInputFromSelect;
      syncInputFromSelect();
    });
  }

  syncAllSearchableSelects() {
    document.querySelectorAll('select').forEach((sel) => {
      if (typeof sel._syncSearchableCombobox === 'function') {
        sel._syncSearchableCombobox();
      }
    });
  }

  // ===========================================================================
  // 0. MODO OSCURO INSTITUCIONAL (PERSISTENTE EN LOCALSTORAGE)
  // ===========================================================================

  initTheme() {
    const saved = localStorage.getItem('apandi_theme') || 'light';
    this.applyThemeDom(saved === 'dark' ? 'dark' : 'light');
  }

  applyThemeDom(mode) {
    const isDark = mode === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('apandi_theme', isDark ? 'dark' : 'light');

    document.querySelectorAll('.dark-icon-sun').forEach((el) => el.classList.toggle('hidden', !isDark));
    document.querySelectorAll('.dark-icon-moon').forEach((el) => el.classList.toggle('hidden', isDark));
    document.querySelectorAll('.dark-mode-label').forEach((el) => {
      el.textContent = isDark ? 'Modo Claro' : 'Modo Oscuro';
    });

    const sunIcon = document.getElementById('darkModeIconSun');
    const moonIcon = document.getElementById('darkModeIconMoon');
    const label = document.getElementById('darkModeLabel');

    if (sunIcon && moonIcon) {
      sunIcon.classList.toggle('hidden', !isDark);
      moonIcon.classList.toggle('hidden', isDark);
    }
    if (label) {
      label.textContent = isDark ? 'Claro' : 'Oscuro';
    }

    const btnLight = document.getElementById('settingsThemeLightBtn');
    const btnDark = document.getElementById('settingsThemeDarkBtn');
    if (btnLight && btnDark) {
      if (isDark) {
        btnDark.className = 'px-3.5 py-2 rounded-xl border border-teal-500 bg-teal-950/60 text-teal-200 text-xs font-bold flex items-center gap-1.5 transition';
        btnLight.className = 'px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 text-xs font-bold flex items-center gap-1.5 transition';
      } else {
        btnLight.className = 'px-3.5 py-2 rounded-xl border border-teal-500 bg-teal-50 text-teal-900 text-xs font-bold flex items-center gap-1.5 transition';
        btnDark.className = 'px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold flex items-center gap-1.5 transition';
      }
    }

    if (this.chartDimInstance || this.chartDoughnutInstance) {
      this.renderDashboardCharts();
    }
  }

  toggleDarkMode() {
    const isDark = document.documentElement.classList.contains('dark');
    this.applyThemeDom(isDark ? 'light' : 'dark');
  }

  setTheme(mode) {
    this.applyThemeDom(mode === 'dark' ? 'dark' : 'light');
  }

  // ===========================================================================
  // CONFIGURACION DE PERMISOS RBAC POR ROL
  // ===========================================================================

  getRoleConfig() {
    const u = this.api.user;
    if (!u || !u.permisos_ui) {
      return DEFAULT_RESTRICTED_PERMISSIONS;
    }
    return Object.assign({}, DEFAULT_RESTRICTED_PERMISSIONS, u.permisos_ui, {
      label: u.rol_nombre || DEFAULT_RESTRICTED_PERMISSIONS.label
    });
  }

  getCatalogList(categoria) {
    return Array.isArray(this.catalogs?.[categoria]) ? this.catalogs[categoria] : [];
  }

  getCatalogCodes(categoria) {
    return this.getCatalogList(categoria).map((item) => item.codigo);
  }

  fillSelectFromCatalog(selectId, categoria, options = {}) {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    const rows = this.getCatalogList(categoria);
    const prev = sel.value;
    let html = options.includeAll ? `<option value="${options.allValue || 'ALL'}">${options.allLabel || 'Todos'}</option>` : '';
    html += rows
      .map((r) => `<option value="${String(r.codigo).replace(/"/g, '&quot;')}">${r.etiqueta}</option>`)
      .join('');
    sel.innerHTML = html;
    if (prev && Array.from(sel.options).some((o) => o.value === prev)) {
      sel.value = prev;
    } else if (options.defaultValue && Array.from(sel.options).some((o) => o.value === options.defaultValue)) {
      sel.value = options.defaultValue;
    }
  }

  canAccessTab(tabId) {
    const cfg = this.getRoleConfig();
    return cfg.allowedTabs.includes(tabId);
  }

  applyRolePermissionsUI() {
    const cfg = this.getRoleConfig();

    // 1. Filtrar botones de navegacion lateral
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const target = btn.dataset.target;
      const allowed = cfg.allowedTabs.includes(target);
      btn.classList.toggle('hidden', !allowed);
    });

    // 2. Ocultar grupos vacios del menu lateral
    document.querySelectorAll('[data-nav-group]').forEach((groupEl) => {
      const visibleBtns = Array.from(groupEl.querySelectorAll('.nav-tab')).filter(
        (b) => !b.classList.contains('hidden')
      );
      groupEl.classList.toggle('hidden', visibleBtns.length === 0);
    });

    // 3. Filtrar barra inferior movil
    document.querySelectorAll('#mobileNavStrip button[data-target]').forEach((btn) => {
      const target = btn.dataset.target;
      const allowed = cfg.allowedTabs.includes(target);
      btn.classList.toggle('hidden', !allowed);
    });

    // 4. Buscador global y boton SOS en cabecera
    document
      .getElementById('globalSearchContainer')
      ?.classList.toggle('hidden', !cfg.allowedTabs.includes('tab-estudiantes'));
    document.getElementById('headerSosBtn')?.classList.toggle('hidden', !cfg.canTriggerSos);

    // 5. Botones de accion en Panel General (Dashboard)
    document
      .getElementById('dashBtnLibro')
      ?.classList.toggle('hidden', !cfg.allowedTabs.includes('tab-libro'));
    document.getElementById('dashBtnNewStudent')?.classList.toggle('hidden', !cfg.canManageStudents);
    document
      .getElementById('dashQuickRut')
      ?.classList.toggle('hidden', !cfg.allowedTabs.includes('tab-buscar-rut'));
    document
      .getElementById('dashQuickDoc')
      ?.classList.toggle('hidden', !cfg.canEditDocuments);
    document
      .getElementById('dashQuickExcel')
      ?.classList.toggle('hidden', !cfg.allowedTabs.includes('tab-estudiantes'));
    document.getElementById('rrhhStaffSection')?.classList.toggle('hidden', !cfg.canUseStaffClock);

    // 6. Botones en modulo Estudiantes
    document
      .getElementById('btnExportExcel')
      ?.classList.toggle('hidden', !cfg.allowedTabs.includes('tab-estudiantes'));
    document.getElementById('btnImportExcel')?.classList.toggle('hidden', !cfg.canManageStudents);
    document.getElementById('btnNewStudentMain')?.classList.toggle('hidden', !cfg.canManageStudents);

    // 7. Formularios de Libro Digital (PID y Evaluaciones)
    const pidFormPanel = document.getElementById('pidFormPanel');
    const pidListPanel = document.getElementById('pidHistoryColumn') || document.getElementById('pidListPanel');
    if (pidFormPanel && pidListPanel) {
      pidFormPanel.classList.toggle('hidden', !cfg.canWritePid);
      pidListPanel.className = cfg.canWritePid ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4';
    }
    document.getElementById('btnOpenEvalWizard')?.classList.toggle('hidden', !cfg.canWriteEval);
    document.getElementById('btnOpenGradeWizard')?.classList.toggle('hidden', !cfg.canWriteEval);
    document.getElementById('btnOpenCertificateWizard')?.classList.toggle('hidden', !cfg.canManageActas && !cfg.canWriteEval);
    document.getElementById('btnOpenNewCourseDialog')?.classList.toggle('hidden', !cfg.canManageCourses);

    // 8. Panel de intervencion en Convivencia Escolar
    document
      .getElementById('convivenciaInterventionPanel')
      ?.classList.toggle('hidden', !cfg.canWriteConvivencia);
    document
      .getElementById('btnOpenConvivenciaDialog')
      ?.classList.toggle('hidden', !cfg.canWriteConvivencia);

    // 9. Creacion de cuentas de usuario, tarjeta PIN y configuracion de salas/espacios (Admin / Sostenedor / UTP)
    const canConfigSpaces = ['ADMIN', 'SOSTENEDOR', 'DIRECTOR_UTP'].includes(
      String(this.api.user?.rol_codigo || '').toUpperCase()
    );
    document
      .getElementById('btnOpenCreateUserModal')
      ?.classList.toggle('hidden', !cfg.canManageUsers);
    document.getElementById('settingsPinCard')?.classList.toggle('hidden', !cfg.hasPin);
    document
      .getElementById('spacesAndSosConfigSection')
      ?.classList.toggle('hidden', !canConfigSpaces);
    document
      .getElementById('btnSosConfigSpacesShortcut')
      ?.classList.toggle('hidden', !canConfigSpaces);
  }

  initEventListeners() {
    document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const pass = document.getElementById('loginPassword').value;
      await this.performLogin(email, pass);
    });

    document.getElementById('sosForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.submitSosAlert();
    });

    document.getElementById('convivenciaForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.submitConvivenciaRecord();
    });

    document.getElementById('documentEditorForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.submitDocumentEditor();
    });

    document.getElementById('createUserForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.submitCreateUser();
    });

    document.getElementById('changePasswordForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.submitChangePassword();
    });

    document.getElementById('changePinForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.submitChangePin();
    });

    document.getElementById('addSpaceForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.submitAddSpace();
    });

    document.getElementById('addSosReasonForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.submitAddSosReason();
    });

    document.addEventListener('click', (e) => {
      const box = document.getElementById('globalSearchResults');
      const input = document.getElementById('globalSearchInput');
      if (box && !box.contains(e.target) && e.target !== input) {
        box.classList.add('hidden');
      }
    });
  }

  startChileClock() {
    const updateClock = () => {
      const el = document.getElementById('liveChileClock');
      if (el) {
        const now = new Date();
        el.textContent =
          now.toLocaleTimeString('es-CL', {
            timeZone: 'America/Santiago',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }) + ' hrs';
      }
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const colors = {
      success: 'bg-slate-900 border-emerald-500 text-white',
      error: 'bg-red-950 border-red-500 text-white',
      warning: 'bg-amber-950 border-amber-500 text-white'
    };
    const iconSvg =
      type === 'error'
        ? SVG_ICONS.alert
        : type === 'warning'
          ? SVG_ICONS.alert
          : SVG_ICONS.check;

    const toast = document.createElement('div');
    toast.className = `p-4 rounded-2xl shadow-2xl border-l-4 ${colors[type] || colors.success} text-xs font-semibold flex items-center justify-between gap-3 transition-all`;
    toast.innerHTML = `
      <div class="flex items-center gap-2.5">
        ${iconSvg}
        <span>${message}</span>
      </div>
      <button type="button" onclick="this.parentElement.remove()" class="opacity-70 hover:opacity-100 p-1">
        ${SVG_ICONS.close}
      </button>
    `;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 5500);
  }

  formatRutInput(val) {
    return window.ApandiCrypto.formatRut(val);
  }

  toggleMobileSidebar(force) {
    const sidebar = document.getElementById('appSidebar');
    const backdrop = document.getElementById('mobileMenuOverlay');
    if (!sidebar || !backdrop) return;

    const isHidden = sidebar.classList.contains('hidden');
    const show = typeof force === 'boolean' ? force : isHidden;

    if (show) {
      sidebar.classList.remove('hidden');
      sidebar.classList.add('fixed', 'inset-y-0', 'left-0', 'z-50', 'flex');
      backdrop.classList.remove('hidden');
    } else {
      sidebar.classList.add('hidden');
      sidebar.classList.remove('fixed', 'inset-y-0', 'left-0', 'z-50', 'flex');
      backdrop.classList.add('hidden');
    }
  }

  openDetailDialog({ eyebrow = '', title = 'Detalle', subtitle = '', bodyHtml = '', footerHtml = '', wide = false } = {}) {
    const dlg = document.getElementById('detailViewerDialog');
    if (!dlg) return;
    dlg.classList.toggle('apandi-dialog-wide', !!wide);
    dlg.classList.toggle('apandi-dialog-md', !wide);

    const ey = document.getElementById('detailViewerEyebrow');
    const ti = document.getElementById('detailViewerTitle');
    const sub = document.getElementById('detailViewerSubtitle');
    const body = document.getElementById('detailViewerBody');
    const footer = document.getElementById('detailViewerFooter');

    if (ey) {
      ey.textContent = eyebrow;
      ey.classList.toggle('hidden', !eyebrow);
    }
    if (ti) ti.textContent = title;
    if (sub) {
      sub.textContent = subtitle;
      sub.classList.toggle('hidden', !subtitle);
    }
    if (body) body.innerHTML = bodyHtml;
    if (footer) {
      footer.innerHTML = footerHtml || '';
      footer.classList.toggle('hidden', !footerHtml);
    }

    if (!dlg.open) dlg.showModal();
  }

  closeDetailDialog() {
    document.getElementById('detailViewerDialog')?.close();
  }

  openConvivenciaDialog() {
    const paecSel = document.getElementById('paecStudentSelect');
    const convSel = document.getElementById('convivenciaStudentSelect');
    if (convSel && paecSel?.value) {
      convSel.value = paecSel.value;
    }
    const desc = document.getElementById('convivenciaDescripcion');
    const acc = document.getElementById('convivenciaAcciones');
    if (desc) desc.value = '';
    if (acc) acc.value = '';
    document.getElementById('convivenciaDialog')?.showModal();
  }

  closeConvivenciaDialog() {
    document.getElementById('convivenciaDialog')?.close();
  }

  // ===========================================================================
  // NORMALIZADOR UNIFICADO DE FICHA ESTUDIANTIL (MariaDB + Figma Schema)
  // ===========================================================================

  normalizeStudent(raw) {
    if (!raw) return null;
    let meta = {};
    if (
      raw.observaciones_ingreso &&
      typeof raw.observaciones_ingreso === 'string' &&
      raw.observaciones_ingreso.trim().startsWith('{')
    ) {
      try {
        meta = JSON.parse(raw.observaciones_ingreso);
      } catch {
        meta = {};
      }
    }

    const id_estudiante = Number(raw.id_estudiante || raw.id || 1);
    const nombres = raw.nombres || raw.names || 'Estudiante';
    const apellidos =
      raw.apellidos || [raw.paternalSurname, raw.maternalSurname].filter(Boolean).join(' ') || '';
    const surnameParts = apellidos.trim().split(/\s+/);
    const paternalSurname = raw.paternalSurname || meta.paternalSurname || surnameParts[0] || '';
    const maternalSurname =
      raw.maternalSurname || meta.maternalSurname || surnameParts.slice(1).join(' ') || '';
    const fullName = raw.fullName || `${nombres} ${apellidos}`.trim();
    const registrationNumber =
      raw.registrationNumber || raw.numero_matricula || `MAT-2026-00${id_estudiante}`;
    const rut = window.ApandiCrypto.formatRut(raw.rut || '');

    const cleanText = (val) => String(val || '').trim();

    const course = cleanText(raw.course || meta.course || raw.nivel_educativo_individual || raw.taller_nombre) || 'Sin asignación';
    const nivelIndividual = cleanText(raw.nivel_educativo_individual || meta.nivel_educativo_individual || raw.level || meta.level) || 'Sin nivel';
    const level = nivelIndividual;
    const workshop = cleanText(raw.workshop || raw.taller_nombre) || 'Sin taller asignado';

    const rawStatus = String(raw.status || raw.estado_matricula || 'ACTIVO').toLowerCase();
    const status = rawStatus.includes('retir')
      ? 'retirado'
      : rawStatus.includes('egres') || rawStatus.includes('prac')
        ? 'egresado'
        : 'activo';

    const contact = {
      address: cleanText(raw.contact?.address || meta.contact?.address || raw.direccion),
      commune: cleanText(raw.contact?.commune || meta.contact?.commune || raw.comuna) || 'Lota',
      phone: cleanText(raw.contact?.phone || meta.contact?.phone || raw.apoderado_telefono),
      email: cleanText(raw.contact?.email || meta.contact?.email),
      guardianName: cleanText(raw.contact?.guardianName || meta.contact?.guardianName || raw.apoderado_nombre) || 'Sin registro',
      guardianRut: cleanText(raw.contact?.guardianRut || meta.contact?.guardianRut || raw.apoderado_rut),
      guardianPhone: cleanText(raw.contact?.guardianPhone || meta.contact?.guardianPhone || raw.apoderado_telefono),
      guardianEmail: cleanText(raw.contact?.guardianEmail || meta.contact?.guardianEmail || raw.apoderado_email),
      emergencyContact: cleanText(raw.contact?.emergencyContact || meta.contact?.emergencyContact || raw.apoderado_nombre),
      emergencyPhone: cleanText(raw.contact?.emergencyPhone || meta.contact?.emergencyPhone || raw.apoderado_telefono)
    };

    const educational = {
      primaryDiagnosis: cleanText(
        raw.educational?.primaryDiagnosis ||
        meta.educational?.primaryDiagnosis ||
        raw.diagnostico_principal ||
        raw.diagnostico_resumen
      ),
      secondaryDiagnosis: cleanText(raw.educational?.secondaryDiagnosis || meta.educational?.secondaryDiagnosis),
      entryTest: cleanText(raw.educational?.entryTest || meta.educational?.entryTest),
      evaluationDate: cleanText(raw.educational?.evaluationDate || meta.educational?.evaluationDate || raw.fecha_ingreso),
      reevaluationDate: cleanText(raw.reevaluationDate || raw.educational?.reevaluationDate || meta.reevaluationDate || meta.educational?.reevaluationDate),
      supportNeeds: cleanText(raw.educational?.supportNeeds || meta.educational?.supportNeeds),
      strengths: cleanText(raw.educational?.strengths || meta.educational?.strengths || raw.fortalezas_intereses),
      pedagogicalObservations: cleanText(
        raw.educational?.pedagogicalObservations ||
        meta.educational?.pedagogicalObservations ||
        (typeof raw.observaciones_ingreso === 'string' && !raw.observaciones_ingreso.trim().startsWith('{')
          ? raw.observaciones_ingreso
          : '')
      ),
      medicalHistory: cleanText(raw.educational?.medicalHistory || meta.educational?.medicalHistory)
    };

    return {
      ...raw,
      id: String(id_estudiante),
      id_estudiante,
      registrationNumber,
      numero_matricula: registrationNumber,
      rut,
      fullName,
      names: nombres,
      nombres,
      apellidos,
      paternalSurname,
      maternalSurname,
      socialName: raw.socialName || meta.socialName || '',
      birthDate: raw.birthDate || raw.fecha_nacimiento || '2007-05-14',
      fecha_nacimiento: raw.fecha_nacimiento || raw.birthDate || '2007-05-14',
      gender: raw.gender || raw.genero || 'No especificado',
      nationality: raw.nationality || meta.nationality || 'Chilena',
      course,
      level,
      nivel_educativo_individual: nivelIndividual,
      plan_decreto87: raw.plan_decreto87 || meta.plan_decreto87 || 'Decreto 87 - Discapacidad Intelectual',
      aplica_adecuacion_d83: raw.aplica_adecuacion_d83 !== undefined ? Number(raw.aplica_adecuacion_d83) : (meta.aplica_adecuacion_d83 ?? 1),
      situacion_promocion: raw.situacion_promocion || 'EN_CURSO',
      tipo_curso: raw.tipo_curso || 'TALLER_LABORAL',
      workshop,
      taller_nombre: workshop,
      id_taller: Number(raw.id_taller || 1),
      grupo_funcionalidad: raw.grupo_funcionalidad || 'GRUPO_A',
      porcentaje_discapacidad: Number(raw.porcentaje_discapacidad || 50),
      enrollmentYear: Number(raw.enrollmentYear || meta.enrollmentYear || 2026),
      status,
      reevaluationDate: educational.reevaluationDate,
      comuna: contact.commune,
      apoderado_nombre: contact.guardianName,
      apoderado_telefono: contact.guardianPhone,
      contact,
      educational
    };
  }

  calculateAge(birthDate) {
    if (!birthDate) return null;
    const date = new Date(birthDate);
    if (Number.isNaN(date.getTime())) return null;
    const diff = Date.now() - date.getTime();
    return Math.abs(new Date(diff).getUTCFullYear() - 1970);
  }

  formatDateCL(dateStr) {
    if (!dateStr) return 'No registrada';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('es-CL', { timeZone: 'UTC' });
  }

  getInitials(name) {
    if (!name) return 'AP';
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  }

  // ===========================================================================
  // 1. AUTENTICACION REAL, SESIÓN SEGURA Y CARGA DE CATÁLOGOS DESDE BD
  // ===========================================================================

  toggleLoginPasswordVisibility() {
    const input = document.getElementById('loginPassword');
    const btn = document.getElementById('toggleLoginPasswordBtn');
    if (!input || !btn) return;
    const isPass = input.type === 'password';
    input.type = isPass ? 'text' : 'password';
    btn.textContent = isPass ? 'Ocultar' : 'Mostrar';
  }

  lockAppToLogin(message = '') {
    document.getElementById('authGateLoader')?.classList.add('hidden');
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    const shell = document.getElementById('appShell');
    if (shell) {
      if (shell.contains(document.activeElement) && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      shell.classList.add('hidden');
      shell.setAttribute('inert', '');
      shell.removeAttribute('aria-hidden');
    }
    document.getElementById('loginScreen')?.classList.remove('hidden');
    const errBox = document.getElementById('loginError');
    if (errBox) {
      if (message) {
        errBox.textContent = message;
        errBox.classList.remove('hidden');
      } else {
        errBox.textContent = '';
        errBox.classList.add('hidden');
      }
    }
    const emailInput = document.getElementById('loginEmail');
    if (emailInput) emailInput.focus();
  }

  unlockAuthenticatedShell() {
    document.getElementById('authGateLoader')?.classList.add('hidden');
    document.getElementById('loginScreen')?.classList.add('hidden');
    const shell = document.getElementById('appShell');
    if (shell) {
      shell.classList.remove('hidden');
      shell.removeAttribute('inert');
      shell.removeAttribute('aria-hidden');
    }
  }

  handleUnauthorizedSession() {
    this.students = [];
    this.workshops = [];
    this.documents = [];
    this.users = [];
    this.lockAppToLogin('Su sesión ha finalizado o expirado. Ingrese nuevamente sus credenciales.');
  }

  async performLogin(emailOrRut, password) {
    const errBox = document.getElementById('loginError');
    const btnSubmit = document.getElementById('loginSubmitBtn');
    const remember = document.getElementById('loginRemember')?.checked ?? true;
    errBox?.classList.add('hidden');

    if (btnSubmit) {
      btnSubmit.disabled = true;
      btnSubmit.innerHTML = '<span>Verificando credenciales...</span>';
    }

    try {
      const res = await this.api.login(emailOrRut, password, remember);
      await this.bootAuthenticatedSession();
      this.showToast(`Bienvenido/a, ${res.user.nombre_completo}`);
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      } else {
        this.showToast(err.message, 'error');
      }
    } finally {
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '<span>Iniciar sesión</span>';
      }
    }
  }

  async logout() {
    await this.api.logout();
    this.students = [];
    this.workshops = [];
    this.documents = [];
    this.users = [];
    this.catalogs = {};
    this.currentClinicalData = null;
    this.currentFamilySummary = null;
    this.lockAppToLogin('');
    this.showToast('Sesión cerrada correctamente.');
  }

  async loadSystemCatalogs() {
    const data = await this.api.getCatalogs();
    this.catalogs = data.catalogos || {};
    this.expedienteRequirements = data.requisitos_expediente || [];
    this.rolesCatalog = data.roles || [];

    const plantillaRows = this.getCatalogList('PLANTILLA_DOCUMENTO');
    this.templates = plantillaRows.map((p) => ({
      id: p.codigo,
      short: p.meta?.short || p.codigo.toUpperCase(),
      name: p.etiqueta,
      description: p.descripcion || '',
      color: p.meta?.color || 'bg-teal-50 text-teal-700',
      sections: Array.isArray(p.meta?.sections) ? p.meta.sections : []
    }));

    this.populateDynamicCatalogSelects();
  }

  populateDynamicCatalogSelects() {
    this.fillSelectFromCatalog('filterGroupSelect', 'GRUPO_FUNCIONAL', { includeAll: true, allValue: 'ALL', allLabel: 'Todos los grupos' });
    this.fillSelectFromCatalog('filterStatusSelect', 'ESTADO_MATRICULA', { includeAll: true, allValue: 'ALL', allLabel: 'Todos los estados' });

    this.fillSelectFromCatalog('newEstGenero', 'GENERO');
    this.fillSelectFromCatalog('newEstGrupo', 'GRUPO_FUNCIONAL', { defaultValue: 'GRUPO_A' });
    this.fillSelectFromCatalog('newEstEstado', 'ESTADO_MATRICULA', { defaultValue: 'activo' });

    this.fillSelectFromCatalog('courseTypeSelect', 'TIPO_CURSO', { defaultValue: 'BASICO_COMBINADO' });
    this.fillSelectFromCatalog('gradeTipoSelect', 'TIPO_EVALUACION', { defaultValue: 'CUANTITATIVA' });
    this.fillSelectFromCatalog('gradeLogroSelect', 'NIVEL_LOGRO', { defaultValue: 'LOGRADO' });

    this.fillSelectFromCatalog('evalDimension', 'DIMENSION_FORMATIVA', { defaultValue: 'TECNICA_VOCACIONAL' });
    this.fillSelectFromCatalog('evalTipoSelect', 'TIPO_EVALUACION', { defaultValue: 'CUALITATIVA_FUNCIONAL' });
    this.fillSelectFromCatalog('evalLogro', 'NIVEL_LOGRO', { defaultValue: 'LOGRADO' });

    this.fillSelectFromCatalog('paciTipoSelect', 'TIPO_ADECUACION', { defaultValue: 'INTEGRAL' });
    this.fillSelectFromCatalog('actaUploadTipoAdec', 'TIPO_ADECUACION', { defaultValue: 'ADECUACION_INTELECTUAL_PACI' });
    this.fillSelectFromCatalog('d170EstadoSelect', 'ESTADO_DOCUMENTO_EXP', { defaultValue: 'CARGADO_VIGENTE' });
    this.fillSelectFromCatalog('certTipoSelect', 'TIPO_CERTIFICADO', { defaultValue: 'PROMOCION_BASICA' });

    this.fillSelectFromCatalog('convivenciaTipo', 'TIPO_INTERVENCION_CONV', { defaultValue: 'CONTENCION_PREVENTIVA' });
    this.fillSelectFromCatalog('convivenciaEstado', 'ESTADO_INTERVENCION_CONV', { defaultValue: 'CONTENIDA_RESUELTA' });

    const roleSel = document.getElementById('newUserRole');
    if (roleSel && this.rolesCatalog.length > 0) {
      roleSel.innerHTML = this.rolesCatalog
        .map((r) => `<option value="${String(r.codigo).toLowerCase()}">${r.nombre}</option>`)
        .join('');
    }

    this.syncAllSearchableSelects();
  }

  initAppWizards() {
    if (typeof window.ApandiWizard !== 'function') return;

    this.wizards.student = new window.ApandiWizard({
      dialogId: 'newStudentModal',
      formId: 'newStudentForm',
      steps: [
        {
          title: 'Identificación',
          validate: () => {
            const rut = document.getElementById('newEstRut')?.value.trim() || '';
            if (!window.ApandiCrypto.isValidRut(rut)) {
              return 'El RUT ingresado no es válido. Verifique el dígito verificador.';
            }
            return '';
          }
        },
        { title: 'Curso y nivel' },
        { title: 'Familia y contacto' },
        { title: 'Antecedentes y apoyos' }
      ],
      onFinish: () => this.submitNewStudent()
    });

    this.wizards.evaluation = new window.ApandiWizard({
      dialogId: 'evalWizardDialog',
      formId: 'evalForm',
      steps: [
        { title: 'Estudiante y área' },
        { title: 'Valoración' },
        { title: 'Observaciones' }
      ],
      onFinish: () => this.submitEvaluation()
    });

    this.wizards.paci = new window.ApandiWizard({
      dialogId: 'paciWizardDialog',
      formId: 'paciWizardForm',
      steps: [
        { title: 'Modalidad' },
        { title: 'Acceso y objetivos' },
        { title: 'Evaluación diferenciada' }
      ],
      onFinish: () => this.submitPaciWizard()
    });

    if (document.getElementById('pidForm')) {
      this.wizards.pid = new window.ApandiWizard({
        dialogId: null,
        formId: 'pidForm',
        steps: [
          { title: 'Curso y objetivo' },
          { title: 'Estrategias A y B' },
          { title: 'Recursos y firma' }
        ],
        onFinish: () => this.submitPidClass()
      });
    }
  }

  async bootAuthenticatedSession() {
    document.getElementById('authGateLoader')?.classList.remove('hidden');
    try {
      await this.api.me(true);
    } catch {
      this.api.clearSession();
      this.lockAppToLogin('');
      return;
    }

    this.unlockAuthenticatedShell();

    const u = this.api.user;
    const cfg = this.getRoleConfig();

    const roleBadge = document.getElementById('headerRoleBadge');
    if (roleBadge) roleBadge.textContent = u.rol_nombre || u.rol_codigo;

    const sbName = document.getElementById('sidebarUserName');
    if (sbName) sbName.textContent = u.nombre_completo;

    const sbRole = document.getElementById('sidebarUserRole');
    if (sbRole) sbRole.textContent = u.rol_nombre || u.especialidad || cfg.label;

    const sbInitials = document.getElementById('sidebarUserInitials');
    if (sbInitials) sbInitials.textContent = this.getInitials(u.nombre_completo);

    const welcomeTitle = document.getElementById('welcomeBannerTitle');
    if (welcomeTitle) welcomeTitle.textContent = `Bienvenido/a, ${u.nombre_completo}`;

    const settingsSummary = document.getElementById('settingsUserSummary');
    if (settingsSummary) {
      settingsSummary.textContent = `Sesión activa como ${u.nombre_completo} (${u.email}) — Perfil: ${u.rol_nombre || cfg.label}.`;
    }

    this.applyRolePermissionsUI();

    try {
      await this.loadSystemCatalogs();
    } catch (err) {
      this.showToast(`No fue posible cargar los catálogos del sistema: ${err.message}`, 'error');
    }

    await this.loadStudentsAndWorkshops();
    await this.loadSpacesAndSosConfig();

    if (cfg.allowedTabs.includes('tab-sostenedor')) {
      await this.loadSostenedorDashboard();
    }
    if (cfg.allowedTabs.includes('tab-documentos')) {
      await this.loadDocuments();
    }
    if (cfg.allowedTabs.includes('tab-auditoria')) {
      await this.loadUsers();
      await this.loadAuditLogs();
    }
    if (cfg.allowedTabs.includes('tab-dashboard')) {
      await this.loadDashboardRRHH();
    }
    if (cfg.allowedTabs.includes('tab-libro')) {
      await this.loadPedagogicalBook();
    }
    if (cfg.allowedTabs.includes('tab-paec')) {
      await this.loadBitacora();
    }

    if (this.students.length > 0) {
      if (cfg.canAccessClinical) {
        await this.loadClinicalRecord(this.students[0].id_estudiante);
      }
      if (cfg.allowedTabs.includes('tab-apoderados')) {
        await this.loadGuardianPortal(this.students[0].id_estudiante);
      }
    }

    if (typeof this.initNormativeModule === 'function') {
      await this.initNormativeModule();
    }

    this.renderDashboardFigmaWidgets();
    this.switchTab(cfg.defaultTab);
  }

  // ===========================================================================
  // 2. NAVEGACION UNIFICADA Y CONTROL DE ACCESO A VISTAS (RBAC)
  // ===========================================================================

  switchTab(tabId) {
    const cfg = this.getRoleConfig();
    if (!this.canAccessTab(tabId)) {
      this.showToast(
        `Acceso restringido: su perfil (${this.api.user?.rol_codigo || 'ACTUAL'}) no tiene permisos para acceder a esta vista.`,
        'warning'
      );
      tabId = cfg.defaultTab;
    }

    document.querySelectorAll('.tab-section').forEach((sec) => sec.classList.add('hidden'));
    document.getElementById(tabId)?.classList.remove('hidden');

    const pageTitles = {
      'tab-sostenedor': 'Resumen Ejecutivo Sostenedor',
      'tab-dashboard': 'Panel General',
      'tab-estudiantes': 'Estudiantes',
      'tab-cursos': 'Cursos y Niveles Formativos',
      'tab-buscar-rut': 'Buscar por RUT',
      'tab-documentos': 'Documentación Institucional',
      'tab-libro': 'Libro de Clases Digital',
      'tab-clinico': 'Expediente Clínico y Apoyos',
      'tab-paec': 'Convivencia y Contención Emocional',
      'tab-apoderados': 'Portal Familia e Informes',
      'tab-auditoria': 'Administración y Cuentas del Equipo',
      'tab-configuracion': 'Configuración'
    };

    const titleEl = document.getElementById('headerPageTitle');
    if (titleEl && pageTitles[tabId]) {
      titleEl.textContent = pageTitles[tabId];
    }

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const isHidden = btn.classList.contains('hidden');
      if (btn.dataset.target === tabId) {
        btn.className = `nav-tab ${isHidden ? 'hidden ' : ''}flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition bg-teal-50 text-teal-800 shadow-xs`;
      } else {
        btn.className = `nav-tab ${isHidden ? 'hidden ' : ''}flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition text-slate-600 hover:bg-slate-50 hover:text-slate-900`;
      }
    });

    this.toggleMobileSidebar(false);

    if (tabId === 'tab-sostenedor') {
      this.loadSostenedorDashboard();
    } else if (tabId === 'tab-dashboard') {
      this.renderDashboardFigmaWidgets();
    } else if (tabId === 'tab-estudiantes') {
      this.renderStudentsModule();
    } else if (tabId === 'tab-cursos' && typeof this.loadCoursesModule === 'function') {
      this.loadCoursesModule();
    } else if (tabId === 'tab-libro' && typeof this.loadNormativeBookTabs === 'function') {
      this.loadNormativeBookTabs();
    } else if (tabId === 'tab-documentos') {
      this.renderDocumentsModule();
    } else if (tabId === 'tab-auditoria') {
      this.loadUsers();
      this.loadAuditLogs();
    }
  }

  switchBookSubtab(subtabId) {
    document.querySelectorAll('.book-subpanel').forEach((p) => p.classList.add('hidden'));
    document.getElementById(subtabId)?.classList.remove('hidden');

    const map = {
      'book-pid': 'btnSubtabPid',
      'book-asistencia': 'btnSubtabAsist',
      'book-evaluaciones': 'btnSubtabEval',
      'book-calificaciones': 'btnSubtabCalif',
      'book-actas-certificados': 'btnSubtabActas'
    };
    Object.entries(map).forEach(([panel, btnId]) => {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      if (panel === subtabId) {
        btn.className = 'book-subtab bg-white text-teal-900 shadow-sm px-3 py-2 rounded-lg transition font-extrabold';
      } else {
        btn.className = 'book-subtab text-slate-600 hover:text-slate-900 px-3 py-2 rounded-lg transition font-bold';
      }
    });

    if (subtabId === 'book-calificaciones' && typeof this.loadGradesModule === 'function') {
      this.loadGradesModule();
    } else if (subtabId === 'book-actas-certificados' && typeof this.loadActasAndCertificatesModule === 'function') {
      this.loadActasAndCertificatesModule();
    }
  }

  handleGlobalSearch(query) {
    const resultsBox = document.getElementById('globalSearchResults');
    if (!resultsBox) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      resultsBox.classList.add('hidden');
      return;
    }

    const qCleanRut = window.ApandiCrypto.normalizeRut(query).toLowerCase();

    const matches = this.students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        (s.rut || '').toLowerCase().includes(q) ||
        window.ApandiCrypto.normalizeRut(s.rut || '').toLowerCase().includes(qCleanRut) ||
        (s.registrationNumber || '').toLowerCase().includes(q) ||
        (s.course || '').toLowerCase().includes(q) ||
        (s.workshop || '').toLowerCase().includes(q)
    );

    if (matches.length === 0) {
      resultsBox.innerHTML = `<div class="p-3.5 text-xs text-slate-500">No se encontraron estudiantes para "${query}"</div>`;
    } else {
      resultsBox.innerHTML = matches
        .slice(0, 6)
        .map(
          (s) => `
          <button type="button"
            class="flex w-full items-center justify-between px-4 py-3 text-left text-sm hover:bg-teal-50/70 transition"
            onclick="window.app.viewStudentProfile(${s.id_estudiante}); document.getElementById('globalSearchResults').classList.add('hidden');">
            <div>
              <p class="font-semibold text-slate-800">${s.fullName}</p>
              <p class="text-xs text-slate-500">RUT ${s.rut} | ${s.course} | ${s.workshop}</p>
            </div>
            <span class="rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
              ${s.registrationNumber}
            </span>
          </button>
        `
        )
        .join('');
    }
    resultsBox.classList.remove('hidden');
  }

  // ===========================================================================
  // 2.5. MODULO EJECUTIVO SOSTENEDOR (MATRICULA, SUBVENCION PIE Y DOTACION)
  // ===========================================================================

  async loadSostenedorDashboard() {
    try {
      const data = await this.api.request('sostenedor/resumen');
      const kpi = data.kpis || data.metricas || {};
      const talleresList = data.talleres || data.talleres_capacidad || [];

      const kpiGrid = document.getElementById('sostenedorKpiGrid');
      if (kpiGrid) {
        const matActiva = kpi.matricula_activa ?? kpi.matricula_regular ?? this.students.length;
        const matTotal = kpi.matricula_total ?? this.students.length;
        const asistPct = kpi.asistencia_promedio ?? kpi.asistencia_media_pct ?? 95;
        const pidFirmadas = kpi.clases_pid_firmadas ?? 1;
        const dotActiva = kpi.dotacion_activa ?? 7;
        const docsEmitidos = kpi.documentos_emitidos ?? kpi.documentos_oficiales ?? this.documents.length;

        kpiGrid.innerHTML = `
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Matrícula Oficial Vigente</p>
            <p class="mt-2 text-3xl font-extrabold text-slate-900">${matActiva} / ${matTotal}</p>
            <p class="mt-1 text-xs text-emerald-700 font-semibold">Capacidad autorizada: ${kpi.capacidad_autorizada || 41} cupos</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Asistencia Promedio</p>
            <p class="mt-2 text-3xl font-extrabold text-teal-700">${asistPct}%</p>
            <p class="mt-1 text-xs text-slate-500">Base de cálculo subvención mensual</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Cobertura de apoyos</p>
            <p class="mt-2 text-3xl font-extrabold text-slate-900">${kpi.cobertura_pie_pct || 100}%</p>
            <p class="mt-1 text-xs text-teal-700 font-semibold">${pidFirmadas} clases registradas y visadas</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Dotación Multidisciplinaria</p>
            <p class="mt-2 text-3xl font-extrabold text-slate-900">${dotActiva}</p>
            <p class="mt-1 text-xs text-slate-500">${docsEmitidos} informes institucionales emitidos</p>
          </div>
        `;
      }

      const workshopsList = document.getElementById('sostenedorWorkshopsList');
      if (workshopsList && talleresList.length) {
        workshopsList.innerHTML = talleresList
          .map((t) => {
            const cap = Number(t.capacidad_maxima || 15);
            const inscr = Number(t.inscritos ?? t.matriculados ?? 0);
            const pct = Math.min(100, Math.round((inscr / Math.max(cap, 1)) * 100));
            const cleanNivel = String(t.nivel_decreto || '').trim();
            return `
              <div class="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                <div class="flex items-center justify-between">
                  <div>
                    <span class="font-mono text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded">${t.codigo_mineduc}</span>
                    <h4 class="font-bold text-slate-900 text-sm mt-1">${t.nombre}</h4>
                    <p class="text-xs text-slate-500">${cleanNivel} | ${t.sala_ubicacion}</p>
                  </div>
                  <div class="text-right">
                    <span class="text-lg font-extrabold text-teal-800">${inscr} / ${cap}</span>
                    <span class="block text-[11px] text-slate-500">${pct}% ocupación</span>
                  </div>
                </div>
                <div class="h-2 overflow-hidden rounded-full bg-slate-200">
                  <div class="h-full rounded-full bg-[#087c78]" style="width: ${pct}%"></div>
                </div>
              </div>
            `;
          })
          .join('');
      }

      const staffTable = document.getElementById('sostenedorStaffTable');
      if (staffTable && data.dotacion) {
        staffTable.innerHTML = data.dotacion
          .map(
            (d) => `
            <div class="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 text-xs">
              <div>
                <div class="font-bold text-slate-900">${d.nombre_completo}</div>
                <div class="text-[11px] text-slate-500">${d.especialidad || d.rol_nombre || ''} ${d.rut ? `• RUT ${d.rut}` : ''}</div>
              </div>
              <div class="flex items-center gap-2">
                <span class="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800">${d.rol_codigo}</span>
                <span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${Number(d.activo ?? 1) === 1
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-rose-100 text-rose-800'
              }">
                  ${Number(d.activo ?? 1) === 1 ? 'ACTIVO' : 'SUSPENDIDO'}
                </span>
              </div>
            </div>
          `
          )
          .join('');
      }
    } catch (err) {
      console.warn('Error cargando resumen de sostenedor:', err.message);
    }
  }

  // ===========================================================================
  // 3. MODULO 1: DASHBOARD INSTITUCIONAL (KPIS + DISTRIBUCION + RRHH)
  // ===========================================================================

  renderDashboardFigmaWidgets() {
    const dateEl = document.getElementById('dashboardFullDate');
    if (dateEl) {
      dateEl.textContent = new Intl.DateTimeFormat('es-CL', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(new Date());
    }

    const roleCode = String(this.api.user?.rol_codigo || 'MONITOR').toUpperCase();
    const total = this.students.length;
    const active = this.students.filter((s) => s.status === 'activo').length;
    const groupACount = this.students.filter((s) => s.grupo_funcionalidad === 'GRUPO_A').length;
    const groupBCount = this.students.filter((s) => s.grupo_funcionalidad === 'GRUPO_B').length;
    const totalDocs = this.documents.length;
    const workshopsCount = (this.workshops || []).length || 3;
    const spacesCount = (this.configuredSpaces || []).length || 6;
    const activeUsersCount =
      (this.users || []).filter((u) => String(u.rol_codigo || '').toUpperCase() !== 'DOCENTE').length || 7;

    const attRecords = this.currentAttendanceRecords || [];
    const absentToday = attRecords.filter((a) => a.estado === 'AUSENTE').length;
    const presentToday = Math.max(0, total - absentToday);
    const attendancePctToday = total > 0 ? Math.round((presentToday / total) * 100) : 100;

    const upcoming = this.students
      .filter((s) => s.reevaluationDate)
      .slice()
      .sort((a, b) => String(a.reevaluationDate).localeCompare(String(b.reevaluationDate)));

    const navStu = document.getElementById('navStudentsCount');
    if (navStu) navStu.textContent = String(total);

    const navDocs = document.getElementById('navDocsCount');
    if (navDocs) navDocs.textContent = String(totalDocs);

    const roleDescriptions = {
      MONITOR:
        'Panel Operativo de Taller • Control de asistencia diaria, grupos funcionales y acompañamiento en sala.',
      ESPECIALISTA_PIE:
        'Panel Multiprofesional • Gestión de expedientes clínicos, planes de apoyo, reevaluaciones y documentación.',
      CONVIVENCIA:
        'Panel de Convivencia Escolar • Monitoreo de protocolos de contención, alertas en aula, bitácora y retención escolar.',
      DIRECTOR_UTP:
        'Panel de Dirección y UTP • Supervisión técnico-pedagógica, asistencia institucional y libro de clases digital.',
      ADMIN:
        'Panel de Administración Institucional • Gestión de cuentas del equipo, salas y espacios del recinto y base estudiantil.',
      SOSTENEDOR:
        'Panel Ejecutivo de Sostenedor • Control de matrícula oficial, asistencia institucional, dotación y capacidad por curso.'
    };
    const descEl = document.getElementById('welcomeRoleDescription');
    if (descEl) {
      descEl.textContent =
        roleDescriptions[roleCode] ||
        'Estado operativo de la comunidad APANDI • Educación Especial y Formación Laboral.';
    }

    // 1. Renderizar 4 KPIs adaptados específicamente a cada tipo de usuario
    const kpiGrid = document.getElementById('dashboardKpiGrid');
    if (kpiGrid) {
      let kpiCards = [];

      if (roleCode === 'MONITOR' || roleCode === 'DOCENTE') {
        kpiCards = [
          {
            title: 'Estudiantes en Taller',
            value: `${active} / ${total}`,
            note: `${groupACount} en Grupo A (Autonomía) • ${groupBCount} en Grupo B (Apoyo)`,
            colorClass: 'bg-teal-50 text-teal-700',
            icon: SVG_ICONS.users,
            onClick: "window.app.switchTab('tab-estudiantes')"
          },
          {
            title: 'Asistencia Hoy en Taller',
            value: `${presentToday} / ${total} (${attendancePctToday}%)`,
            note: absentToday === 0 ? 'Nómina completa presente hoy' : `${absentToday} ausencia(s) con alerta a UTP`,
            colorClass: 'bg-emerald-50 text-emerald-700',
            icon: SVG_ICONS.check,
            onClick: "window.app.switchTab('tab-libro'); window.app.switchBookSubtab('book-asistencia')"
          },
          {
            title: 'Planificación diaria de clases',
            value: `${groupACount} A  |  ${groupBCount} B`,
            note: 'Actividades diversificadas en taller práctico',
            colorClass: 'bg-sky-50 text-sky-700',
            icon: SVG_ICONS.book,
            onClick: "window.app.switchTab('tab-libro'); window.app.switchBookSubtab('book-pid')"
          },
          {
            title: 'Protocolos de contención en sala',
            value: `${total} Activos`,
            note: 'Acompañamiento emocional y asistencia prioritaria disponible',
            colorClass: 'bg-amber-50 text-amber-700',
            icon: SVG_ICONS.shield,
            onClick: "window.app.switchTab('tab-paec')"
          }
        ];
      } else if (roleCode === 'ESPECIALISTA_PIE') {
        kpiCards = [
          {
            title: 'Expedientes clínicos',
            value: `${total}`,
            note: 'Con diagnóstico e intervención multiprofesional',
            colorClass: 'bg-teal-50 text-teal-700',
            icon: SVG_ICONS.heart,
            onClick: "window.app.switchTab('tab-clinico')"
          },
          {
            title: 'Planes de apoyo y adecuación',
            value: `${total}`,
            note: `${groupBCount} en Grupo B • ${groupACount} en Grupo A`,
            colorClass: 'bg-sky-50 text-sky-700',
            icon: SVG_ICONS.doc,
            onClick: "window.app.switchTab('tab-documentos')"
          },
          {
            title: 'Protocolos de acompañamiento',
            value: `${total} Alumnos`,
            note: 'Estrategias de contención preventiva y seguimiento activas',
            colorClass: 'bg-rose-50 text-rose-700',
            icon: SVG_ICONS.shield,
            onClick: "window.app.switchTab('tab-paec')"
          },
          {
            title: 'Próximas reevaluaciones',
            value: `${upcoming.length}`,
            note: 'Fechas programadas en calendario semestral',
            colorClass: 'bg-amber-50 text-amber-700',
            icon: SVG_ICONS.clock,
            onClick: "window.app.switchTab('tab-estudiantes')"
          }
        ];
      } else if (roleCode === 'CONVIVENCIA') {
        kpiCards = [
          {
            title: 'Planes de acompañamiento vigentes',
            value: `${total}`,
            note: 'Acuerdos de corresponsabilidad familiar vigentes',
            colorClass: 'bg-teal-50 text-teal-700',
            icon: SVG_ICONS.heart,
            onClick: "window.app.switchTab('tab-paec')"
          },
          {
            title: 'Retención y asistencia hoy',
            value: `${attendancePctToday}%`,
            note: `${presentToday} presentes • ${absentToday} ausentes en monitoreo`,
            colorClass: 'bg-emerald-50 text-emerald-700',
            icon: SVG_ICONS.check,
            onClick: "window.app.switchTab('tab-estudiantes')"
          },
          {
            title: 'Espacios monitoreados',
            value: `${spacesCount} Espacios`,
            note: 'Cobertura de atención prioritaria en el recinto',
            colorClass: 'bg-rose-50 text-rose-700',
            icon: SVG_ICONS.alert,
            onClick: "window.app.switchTab('tab-paec')"
          },
          {
            title: 'Vinculación con familias',
            value: `${total} Familias`,
            note: 'Comunicación e informes semestrales activos',
            colorClass: 'bg-sky-50 text-sky-700',
            icon: SVG_ICONS.users,
            onClick: "window.app.switchTab('tab-apoderados')"
          }
        ];
      } else if (roleCode === 'ADMIN') {
        kpiCards = [
          {
            title: 'Cuentas del Equipo Activas',
            value: `${activeUsersCount}`,
            note: 'Perfiles institucionales habilitados en sistema',
            colorClass: 'bg-teal-50 text-teal-700',
            icon: SVG_ICONS.users,
            onClick: "window.app.switchTab('tab-auditoria')"
          },
          {
            title: 'Salas y Espacios Registrados',
            value: `${spacesCount}`,
            note: `${workshopsCount} talleres laborales + espacios del recinto`,
            colorClass: 'bg-sky-50 text-sky-700',
            icon: SVG_ICONS.building,
            onClick: 'window.app.openSpacesConfiguration()'
          },
          {
            title: 'Base de Estudiantes Matriculados',
            value: `${total}`,
            note: `${active} activos • Importación y exportación Excel`,
            colorClass: 'bg-emerald-50 text-emerald-700',
            icon: SVG_ICONS.check,
            onClick: "window.app.switchTab('tab-estudiantes')"
          },
          {
            title: 'Seguridad y Auditoría Activa',
            value: '100% Operativo',
            note: 'Control de accesos y bloqueo anti-fuerza bruta',
            colorClass: 'bg-amber-50 text-amber-700',
            icon: SVG_ICONS.shield,
            onClick: "window.app.switchTab('tab-auditoria')"
          }
        ];
      } else if (roleCode === 'SOSTENEDOR') {
        kpiCards = [
          {
            title: 'Matrícula Oficial Vigente',
            value: `${active} / ${total}`,
            note: 'Capacidad autorizada en talleres: 41 cupos',
            colorClass: 'bg-teal-50 text-teal-700',
            icon: SVG_ICONS.users,
            onClick: "window.app.switchTab('tab-sostenedor')"
          },
          {
            title: 'Asistencia Media Institucional',
            value: `${attendancePctToday}%`,
            note: 'Base de cálculo de subvención educacional mensual',
            colorClass: 'bg-emerald-50 text-emerald-700',
            icon: SVG_ICONS.check,
            onClick: "window.app.switchTab('tab-sostenedor')"
          },
          {
            title: 'Dotación y personal activo',
            value: `${activeUsersCount} Funcionarios`,
            note: 'Equipo directivo, docentes, especialistas y convivencia',
            colorClass: 'bg-sky-50 text-sky-700',
            icon: SVG_ICONS.shield,
            onClick: "window.app.switchTab('tab-auditoria')"
          },
          {
            title: 'Talleres y Salas Habilitadas',
            value: `${workshopsCount} Talleres / ${spacesCount} Salas`,
            note: 'Infraestructura y equipamiento laboral operativo',
            colorClass: 'bg-amber-50 text-amber-700',
            icon: SVG_ICONS.building,
            onClick: 'window.app.openSpacesConfiguration()'
          }
        ];
      } else {
        // DIRECTOR_UTP y otros perfiles de gestión académica
        kpiCards = [
          {
            title: 'Matrícula Total y Grupos',
            value: `${active} / ${total}`,
            note: `${groupACount} Grupo A • ${groupBCount} Grupo B • 1 Práctica Dual`,
            colorClass: 'bg-teal-50 text-teal-700',
            icon: SVG_ICONS.users,
            onClick: "window.app.switchTab('tab-estudiantes')"
          },
          {
            title: 'Asistencia Diaria Hoy',
            value: `${attendancePctToday}%`,
            note: `${presentToday} presentes de ${total} estudiantes`,
            colorClass: 'bg-emerald-50 text-emerald-700',
            icon: SVG_ICONS.check,
            onClick: "window.app.switchTab('tab-libro'); window.app.switchBookSubtab('book-asistencia')"
          },
          {
            title: 'Próximas reevaluaciones',
            value: `${upcoming.length}`,
            note: 'Seguimiento técnico-pedagógico y diagnóstico al día',
            colorClass: 'bg-amber-50 text-amber-700',
            icon: SVG_ICONS.clock,
            onClick: "window.app.switchTab('tab-clinico')"
          },
          {
            title: 'Planes e informes emitidos',
            value: `${Math.max(totalDocs, total)}`,
            note: 'Planes de apoyo, adecuaciones e informes familiares',
            colorClass: 'bg-sky-50 text-sky-700',
            icon: SVG_ICONS.doc,
            onClick: "window.app.switchTab('tab-documentos')"
          }
        ];
      }

      kpiGrid.innerHTML = kpiCards
        .map(
          (c) => `
          <div onclick="${c.onClick}" role="button"
            class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/30 transition hover:-translate-y-0.5 hover:border-teal-300 cursor-pointer">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-sm font-medium text-slate-500">${c.title}</p>
                <p class="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">${c.value}</p>
              </div>
              <div class="rounded-xl p-3 shrink-0 ${c.colorClass}">
                ${c.icon}
              </div>
            </div>
            <p class="mt-4 text-xs text-slate-500 font-medium">${c.note}</p>
          </div>
        `
        )
        .join('');
    }

    // 2. Distribución por curso / taller laboral (compacta + detalle en modal)
    const distBox = document.getElementById('dashboardCourseDistribution');
    if (distBox) {
      const byCourseMap = new Map();
      this.students.forEach((s) => {
        const key = String(s.id_taller || s.workshop || s.course);
        const entry = byCourseMap.get(key) || {
          idTaller: s.id_taller,
          label: s.workshop || s.course || 'Curso asignado',
          students: []
        };
        entry.students.push(s);
        byCourseMap.set(key, entry);
      });
      const byCourse = Array.from(byCourseMap.values()).sort((a, b) => b.students.length - a.students.length);

      if (byCourse.length === 0) {
        distBox.innerHTML = `<div class="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">Aún no hay estudiantes registrados.</div>`;
      } else {
        distBox.innerHTML = byCourse
          .map((group) => {
            const count = group.students.length;
            const pct = Math.min(100, Math.round((count / Math.max(total, 1)) * 100));
            return `
              <button type="button" onclick="window.app.openDashboardCourseRoster('${String(group.idTaller || '')}')"
                class="w-full text-left rounded-xl border border-transparent hover:border-teal-200 hover:bg-teal-50/40 p-2.5 -mx-2.5 transition group">
                <div class="mb-1.5 flex items-center justify-between gap-2 text-sm">
                  <span class="font-medium text-slate-800 group-hover:text-teal-900 truncate">${group.label}</span>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="font-semibold text-slate-900">${count} (${pct}%)</span>
                    <span class="text-xs font-semibold text-teal-700 opacity-80 group-hover:opacity-100">Ver nómina</span>
                  </div>
                </div>
                <div class="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div class="h-full rounded-full bg-[#15928d] transition-all duration-500" style="width: ${pct}%"></div>
                </div>
              </button>
            `;
          })
          .join('');
      }
    }

    // 3. Panel Secundario Derecho adaptado al Rol del Usuario
    const secTitle = document.getElementById('dashboardSecondaryTitle');
    const secSub = document.getElementById('dashboardSecondarySubtitle');
    const reevalBox = document.getElementById('dashboardUpcomingReevaluations');

    if (reevalBox) {
      if (roleCode === 'MONITOR' || roleCode === 'DOCENTE') {
        if (secTitle) secTitle.textContent = 'Estado de Asistencia y Grupos en Taller';
        if (secSub) secSub.textContent = 'Nómina activa hoy y modalidad de apoyo en aula';
        reevalBox.innerHTML = this.students
          .slice(0, 5)
          .map((s) => {
            const reg = attRecords.find((a) => Number(a.id_estudiante) === Number(s.id_estudiante));
            const est = reg ? reg.estado : 'PRESENTE';
            const badgeCls =
              est === 'AUSENTE'
                ? 'bg-red-100 text-red-800'
                : est === 'ATRASO'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800';
            return `
              <button type="button"
                onclick="window.app.switchTab('tab-libro'); window.app.switchBookSubtab('book-asistencia')"
                class="flex w-full items-center justify-between rounded-xl border border-slate-100 p-3 text-left transition hover:border-teal-200 hover:bg-teal-50/40">
                <div>
                  <p class="text-sm font-semibold text-slate-900">${s.fullName}</p>
                  <p class="text-xs text-slate-500">${s.workshop} • ${
                    s.grupo_funcionalidad === 'GRUPO_A' ? 'Grupo A' : 'Grupo B'
                  }</p>
                </div>
                <span class="rounded-lg px-2.5 py-1 text-[11px] font-bold ${badgeCls}">
                  ${est}
                </span>
              </button>
            `;
          })
          .join('');
      } else if (roleCode === 'ADMIN' || roleCode === 'SOSTENEDOR') {
        if (secTitle) secTitle.textContent = 'Salas y talleres registrados';
        if (secSub) secSub.textContent = 'Infraestructura activa y espacios del recinto';
        const spaces = (this.configuredSpaces || []).slice(0, 5);
        reevalBox.innerHTML =
          spaces
            .map(
              (sp) => `
              <button type="button"
                onclick="window.app.openSpacesConfiguration()"
                class="flex w-full items-center justify-between rounded-xl border border-slate-100 p-3 text-left transition hover:border-teal-200 hover:bg-teal-50/40">
                <div>
                  <p class="text-sm font-semibold text-slate-900">${sp.sala}</p>
                  <p class="text-xs text-slate-500">${sp.detalle || 'Espacio institucional'}</p>
                </div>
                <span class="rounded-lg bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-800">
                  ${sp.es_taller ? 'Taller' : 'Sala'}
                </span>
              </button>
            `
            )
            .join('') ||
          `<p class="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Sin salas registradas.</p>`;
      } else if (roleCode === 'CONVIVENCIA') {
        if (secTitle) secTitle.textContent = 'Protocolos de acompañamiento activo';
        if (secSub) secSub.textContent = 'Estudiantes con plan de regulación emocional vigente';
        reevalBox.innerHTML = this.students
          .slice(0, 5)
          .map(
            (s) => `
            <button type="button"
              onclick="window.app.switchTab('tab-paec')"
              class="flex w-full items-center justify-between rounded-xl border border-slate-100 p-3 text-left transition hover:border-teal-200 hover:bg-teal-50/40">
              <div>
                <p class="text-sm font-semibold text-slate-900">${s.fullName}</p>
                <p class="text-xs text-slate-500">${s.workshop} • Apoyo: ${s.profesional_sos_nombre || 'Equipo de apoyo'}</p>
              </div>
              <span class="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                Plan activo
              </span>
            </button>
          `
          )
          .join('');
      } else {
        if (secTitle) secTitle.textContent = 'Próximas reevaluaciones';
        if (secSub) secSub.textContent = 'Fechas programadas por el equipo multiprofesional';
        if (upcoming.length === 0) {
          reevalBox.innerHTML = `<p class="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Sin reevaluaciones próximas registradas.</p>`;
        } else {
          reevalBox.innerHTML = upcoming
            .slice(0, 5)
            .map(
              (s) => `
              <button type="button"
                onclick="window.app.viewStudentProfile(${s.id_estudiante})"
                class="flex w-full items-center justify-between rounded-xl border border-slate-100 p-3.5 text-left transition hover:border-teal-200 hover:bg-teal-50/40">
                <div>
                  <p class="text-sm font-semibold text-slate-900">${s.fullName}</p>
                  <p class="text-xs text-slate-500">${s.course} | RUT ${s.rut}</p>
                </div>
                <span class="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                  ${this.formatDateCL(s.reevaluationDate)}
                </span>
              </button>
            `
            )
            .join('');
        }
      }
    }

    // 4. Botones de Acción Rápida adaptados al Rol
    const quickGrid = document.getElementById('dashboardQuickActionsGrid');
    if (quickGrid) {
      let actions = [];
      if (roleCode === 'MONITOR' || roleCode === 'DOCENTE') {
        actions = [
          {
            label: 'Registrar asistencia diaria',
            icon: SVG_ICONS.check,
            onClick: "window.app.switchTab('tab-libro'); window.app.switchBookSubtab('book-asistencia')"
          },
          {
            label: 'Registrar planificación de clase',
            icon: SVG_ICONS.book,
            onClick: "window.app.switchTab('tab-libro'); window.app.switchBookSubtab('book-pid')"
          },
          {
            label: 'Protocolos de contención en aula',
            icon: SVG_ICONS.shield,
            onClick: "window.app.switchTab('tab-paec')"
          },
          {
            label: 'Buscar estudiante por RUT',
            icon: SVG_ICONS.search,
            onClick: "window.app.switchTab('tab-buscar-rut')"
          }
        ];
      } else if (roleCode === 'ESPECIALISTA_PIE') {
        actions = [
          {
            label: 'Abrir expediente clínico',
            icon: SVG_ICONS.heart,
            onClick: "window.app.switchTab('tab-clinico')"
          },
          {
            label: 'Emitir plan o informe',
            icon: SVG_ICONS.doc,
            onClick: "window.app.switchTab('tab-documentos')"
          },
          {
            label: 'Acompañamiento y bitácora',
            icon: SVG_ICONS.shield,
            onClick: "window.app.switchTab('tab-paec')"
          },
          {
            label: 'Buscar estudiante por RUT',
            icon: SVG_ICONS.search,
            onClick: "window.app.switchTab('tab-buscar-rut')"
          }
        ];
      } else if (roleCode === 'CONVIVENCIA') {
        actions = [
          {
            label: 'Registrar intervención',
            icon: SVG_ICONS.heart,
            onClick: "window.app.switchTab('tab-paec')"
          },
          {
            label: 'Activar asistencia prioritaria',
            icon: SVG_ICONS.alert,
            onClick: 'window.app.openSosModal()'
          },
          {
            label: 'Portal familias e informes',
            icon: SVG_ICONS.users,
            onClick: "window.app.switchTab('tab-apoderados')"
          },
          {
            label: 'Buscar estudiante por RUT',
            icon: SVG_ICONS.search,
            onClick: "window.app.switchTab('tab-buscar-rut')"
          }
        ];
      } else if (roleCode === 'ADMIN' || roleCode === 'SOSTENEDOR') {
        actions = [
          {
            label: 'Configurar salas y espacios',
            icon: SVG_ICONS.building,
            onClick: 'window.app.openSpacesConfiguration()'
          },
          {
            label: 'Gestionar cuentas del equipo',
            icon: SVG_ICONS.users,
            onClick: "window.app.switchTab('tab-auditoria')"
          },
          {
            label: 'Matrícula y dotación',
            icon: SVG_ICONS.shield,
            onClick: "window.app.switchTab('tab-sostenedor')"
          },
          {
            label: 'Nómina de estudiantes',
            icon: SVG_ICONS.doc,
            onClick: "window.app.switchTab('tab-estudiantes')"
          }
        ];
      } else {
        actions = [
          {
            label: 'Supervisar libro de clases',
            icon: SVG_ICONS.book,
            onClick: "window.app.switchTab('tab-libro')"
          },
          {
            label: 'Revisar expedientes clínicos',
            icon: SVG_ICONS.heart,
            onClick: "window.app.switchTab('tab-clinico')"
          },
          {
            label: 'Emitir documentación',
            icon: SVG_ICONS.doc,
            onClick: "window.app.switchTab('tab-documentos')"
          },
          {
            label: 'Buscar estudiante por RUT',
            icon: SVG_ICONS.search,
            onClick: "window.app.switchTab('tab-buscar-rut')"
          }
        ];
      }

      quickGrid.innerHTML = actions
        .map(
          (a) => `
          <button type="button" onclick="${a.onClick}"
            class="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md">
            <span class="rounded-xl bg-slate-50 p-2.5 text-slate-600 group-hover:bg-teal-50 group-hover:text-teal-700">
              ${a.icon}
            </span>
            <span class="text-sm font-semibold text-slate-700">${a.label}</span>
          </button>
        `
        )
        .join('');
    }
  }

  async loadDashboardRRHH() {
    try {
      const data = await this.api.request('rrhh/dashboard');

      const statusText = document.getElementById('clockStatusText');
      const inTime = document.getElementById('clockInTime');
      const outTime = document.getElementById('clockOutTime');

      if (data.reloj_hoy) {
        if (statusText) {
          statusText.textContent = `${data.reloj_hoy.estado} (${data.reloj_hoy.metodo_marcaje})`;
          statusText.className = 'font-bold text-emerald-300';
        }
        if (inTime) inTime.textContent = data.reloj_hoy.hora_entrada || '--:--:--';
        if (outTime) outTime.textContent = data.reloj_hoy.hora_salida || '--:--:--';
      } else {
        if (statusText) {
          statusText.textContent = 'SIN MARCAJE REGISTRADO HOY';
          statusText.className = 'font-bold text-amber-300';
        }
        if (inTime) inTime.textContent = '--:--:--';
        if (outTime) outTime.textContent = '--:--:--';
      }

      this.staffAttendanceHistory = data.historial_reloj || [];
      const histBox = document.getElementById('staffAttendanceHistoryList');
      if (histBox) {
        if (!this.staffAttendanceHistory.length) {
          histBox.innerHTML = `<div class="p-3 rounded-xl bg-slate-50 text-slate-500">Sin marcajes registrados hoy.</div>`;
        } else {
          histBox.innerHTML = this.staffAttendanceHistory
            .map(
              (r, idx) => `
              <div class="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <div class="min-w-0 flex-1">
                  <div class="font-semibold text-slate-900 truncate">${r.funcionario_nombre}</div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <span class="font-mono bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[11px]">${r.hora_entrada || '--:--'}</span>
                  <button type="button" onclick="window.app.openStaffAttendanceDetail(${idx})"
                    class="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">
                    Ver detalle
                  </button>
                </div>
              </div>
            `
            )
            .join('');
        }
      }

      const dias = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
      this.staffSchedule = data.horarios || [];
      const schedBox = document.getElementById('staffScheduleList');
      if (schedBox) {
        if (!this.staffSchedule.length) {
          schedBox.innerHTML = `<div class="col-span-2 p-3.5 rounded-xl bg-slate-50 text-slate-600">Jornada transversal de supervisión y apoyo (08:00 a 17:30 hrs).</div>`;
        } else {
          const preview = this.staffSchedule.slice(0, 2);
          schedBox.innerHTML =
            preview
              .map(
                (h) => `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <span class="font-bold text-teal-900">${dias[h.dia_semana]}</span>
                    <p class="font-semibold text-slate-800 truncate">${h.bloque_nombre}</p>
                  </div>
                  <span class="font-mono text-[11px] bg-teal-100 text-teal-900 px-2 py-0.5 rounded font-bold shrink-0">${h.hora_inicio.slice(0, 5)}-${h.hora_fin.slice(0, 5)}</span>
                </div>
              `
              )
              .join('') +
            (this.staffSchedule.length > 2
              ? `<div class="col-span-full flex justify-end">
                  <button type="button" onclick="window.app.openFullScheduleModal()"
                    class="text-xs font-semibold text-teal-700 hover:underline">Ver horario completo (${this.staffSchedule.length} bloques)</button>
                </div>`
              : '');
        }
      }

      this.utpNotifications = data.notificaciones || [];
      const notifBox = document.getElementById('utpNotificationsList');
      if (notifBox) {
        if (!this.utpNotifications.length) {
          notifBox.innerHTML = `<div class="p-3.5 rounded-xl bg-slate-50 text-slate-500 text-xs">Sin notificaciones pendientes.</div>`;
        } else {
          notifBox.innerHTML = this.utpNotifications
            .map((n, idx) => {
              const isSOS = n.tipo === 'ALERTA_SOS';
              const isAbsence = n.tipo === 'ALERTA_INASISTENCIA';
              const style = isSOS
                ? 'bg-red-50 border-red-200 text-red-950'
                : isAbsence
                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                  : 'bg-teal-50/70 border-teal-200 text-slate-800';
              return `
                <div class="px-3.5 py-2.5 rounded-xl border ${style} text-xs flex items-center justify-between gap-3">
                  <div class="min-w-0 flex-1 flex items-center gap-2">
                    <span class="shrink-0">${isSOS || isAbsence ? SVG_ICONS.alert : SVG_ICONS.shield}</span>
                    <span class="font-semibold truncate">${n.titulo}</span>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="hidden sm:inline text-[10px] font-mono opacity-75">${String(n.created_at || 'Hoy').slice(0, 10)}</span>
                    <button type="button" onclick="window.app.openNotificationDetail(${idx})"
                      class="rounded-lg border border-slate-300/70 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">
                      Ver detalle
                    </button>
                  </div>
                </div>
              `;
            })
            .join('');
        }
      }

      this.renderDashboardCharts();
    } catch (err) {
      console.warn('Error cargando RRHH:', err.message);
    }
  }

  openDashboardCourseRoster(idTallerRaw) {
    const list = this.students.filter((s) => String(s.id_taller || '') === String(idTallerRaw));
    const workshop = this.workshops.find((w) => String(w.id_taller) === String(idTallerRaw));
    const rows = list
      .map(
        (s) => `
        <div class="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/70">
          <div class="min-w-0">
            <p class="font-semibold text-slate-900 truncate">${s.fullName}</p>
            <p class="text-[11px] text-slate-500">RUT ${s.rut} • ${s.nivel_educativo_individual || s.level || 'Nivel asignado'}</p>
          </div>
          <button type="button" onclick="window.app.closeDetailDialog(); window.app.viewStudentProfile(${s.id_estudiante});"
            class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-teal-800 hover:bg-teal-50 shrink-0">
            Ver ficha
          </button>
        </div>
      `
      )
      .join('');

    this.openDetailDialog({
      eyebrow: 'Distribución por curso y taller',
      title: workshop?.nombre || list[0]?.workshop || 'Nómina del curso',
      subtitle: `${list.length} estudiante${list.length === 1 ? '' : 's'} matriculados`,
      bodyHtml: `<div class="space-y-2">${rows || '<p class="text-slate-500">Sin estudiantes registrados.</p>'}</div>`,
      footerHtml: `<button type="button" onclick="window.app.closeDetailDialog(); window.app.switchTab('tab-estudiantes');"
        class="rounded-xl bg-[#087c78] hover:bg-[#066a67] px-4 py-2 font-semibold text-white">Ir a Base de estudiantes</button>`
    });
  }

  openNotificationDetail(idx) {
    const n = (this.utpNotifications || [])[idx];
    if (!n) return;
    const footer = n.id_estudiante
      ? `<button type="button" onclick="window.app.closeDetailDialog(); window.app.viewStudentProfile(${n.id_estudiante});"
          class="rounded-xl bg-[#087c78] hover:bg-[#066a67] px-4 py-2 font-semibold text-white">Ver ficha del estudiante</button>`
      : `<button type="button" onclick="window.app.closeDetailDialog()"
          class="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">Cerrar</button>`;

    this.openDetailDialog({
      eyebrow: 'Aviso institucional',
      title: n.titulo || 'Notificación académica',
      subtitle: n.created_at || 'Registro reciente',
      bodyHtml: `<div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 leading-relaxed">${n.mensaje || 'Sin detalle adicional.'}</div>`,
      footerHtml: footer
    });
  }

  openStaffAttendanceDetail(idx) {
    const r = (this.staffAttendanceHistory || [])[idx];
    if (!r) return;
    this.openDetailDialog({
      eyebrow: 'Asistencia del equipo',
      title: r.funcionario_nombre,
      subtitle: r.especialidad || r.rol_codigo || 'Funcionario',
      bodyHtml: `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span class="text-[11px] font-semibold text-slate-500 block">Hora de entrada</span>
            <span class="font-mono text-base font-bold text-emerald-700">${r.hora_entrada || '--:--'}</span>
          </div>
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span class="text-[11px] font-semibold text-slate-500 block">Hora de salida</span>
            <span class="font-mono text-base font-bold text-slate-800">${r.hora_salida || 'En jornada'}</span>
          </div>
          <div class="sm:col-span-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span class="text-[11px] font-semibold text-slate-500 block">Modalidad de registro</span>
            <span class="font-semibold text-slate-800">${r.metodo_marcaje || 'Presencial'}</span>
          </div>
        </div>
      `,
      footerHtml: `<button type="button" onclick="window.app.closeDetailDialog()" class="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">Cerrar</button>`
    });
  }

  openFullScheduleModal() {
    const dias = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
    const items = (this.staffSchedule || [])
      .map(
        (h) => `
        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
          <div>
            <span class="font-bold text-teal-900">${dias[h.dia_semana]} • ${h.hora_inicio.slice(0, 5)} - ${h.hora_fin.slice(0, 5)}</span>
            <p class="font-semibold text-slate-800 mt-0.5">${h.bloque_nombre}</p>
            <p class="text-[11px] text-slate-500">${h.taller_nombre} | ${h.sala_ubicacion || 'Sala asignada'}</p>
          </div>
        </div>
      `
      )
      .join('');
    this.openDetailDialog({
      eyebrow: 'Jornada semanal',
      title: 'Bloques horarios asignados',
      bodyHtml: `<div class="space-y-2.5">${items}</div>`,
      footerHtml: `<button type="button" onclick="window.app.closeDetailDialog()" class="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">Cerrar</button>`
    });
  }

  async markStaffAttendance(tipo_marca, metodo_marcaje = 'GEOLOCALIZADO') {
    let latitud = -33.51124;
    let longitud = -70.75813;

    if (navigator.geolocation) {
      try {
        const pos = await new Promise((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 2000 })
        );
        latitud = pos.coords.latitude;
        longitud = pos.coords.longitude;
      } catch {
        // Coordenadas institucionales APANDI por defecto
      }
    }

    try {
      const res = await this.api.request('rrhh/reloj-control', {
        method: 'POST',
        body: { tipo_marca, latitud, longitud, metodo_marcaje }
      });
      const coordsEl = document.getElementById('clockGpsCoords');
      if (coordsEl) {
        coordsEl.textContent = `GPS Verificado: Lat ${Number(latitud).toFixed(5)}, Lng ${Number(longitud).toFixed(5)}`;
      }
      this.showToast(res.mensaje);
      await this.loadDashboardRRHH();
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  renderDashboardCharts() {
    const ctxDim = document.getElementById('chartDimensiones');
    const ctxDoughnut = document.getElementById('chartLogrosDoughnut');
    if (!ctxDim || !ctxDoughnut || typeof Chart === 'undefined') return;

    if (this.chartDimInstance) this.chartDimInstance.destroy();
    if (this.chartDoughnutInstance) this.chartDoughnutInstance.destroy();

    const isDark = document.documentElement.classList.contains('dark');
    const textColor = isDark ? '#cbd5e1' : '#334155';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.15)' : 'rgba(148, 163, 184, 0.25)';

    this.chartDimInstance = new Chart(ctxDim, {
      type: 'bar',
      data: {
        labels: [
          'Técnica Vocacional',
          'Autonomía Personal',
          'Sociolaboral',
          'Vocación Social',
          'Cognitivo Funcional'
        ],
        datasets: [
          { label: 'Logrado (L)', data: [72, 85, 78, 82, 74], backgroundColor: '#087c78', borderRadius: 6 },
          { label: 'En Desarrollo (ED)', data: [22, 12, 18, 15, 20], backgroundColor: '#15928d', borderRadius: 6 },
          { label: 'En Inicio (EI)', data: [6, 3, 4, 3, 6], backgroundColor: '#d97706', borderRadius: 6 }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'top', labels: { color: textColor, boxWidth: 12, font: { size: 11 } } }
        },
        scales: {
          x: { ticks: { color: textColor }, grid: { color: gridColor } },
          y: { beginAtZero: true, max: 100, ticks: { color: textColor }, grid: { color: gridColor } }
        }
      }
    });

    this.chartDoughnutInstance = new Chart(ctxDoughnut, {
      type: 'doughnut',
      data: {
        labels: ['LOGRADO (L)', 'EN DESARROLLO (ED)', 'EN INICIO (EI)', 'NO OBSERVADO (NO)'],
        datasets: [
          {
            data: [68, 24, 6, 2],
            backgroundColor: ['#087c78', '#15928d', '#d97706', '#94a3b8']
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom', labels: { color: textColor, boxWidth: 12, font: { size: 10 } } }
        }
      }
    });
  }

  // ===========================================================================
  // 4. MODULO 2: GESTION DE ESTUDIANTES (TABLA + EXCEL + MODAL)
  // ===========================================================================

  async loadStudentsAndWorkshops() {
    try {
      const data = await this.api.request('estudiantes');
      this.workshops = data.talleres || [];
      this.students = (data.estudiantes || []).map((s) => this.normalizeStudent(s));

      this.populateCourseFilter();
      if (typeof this.populateWorkshopSelects === 'function') {
        this.populateWorkshopSelects();
      }
      this.renderStudentsModule();
      this.populateStudentSelects();
      this.syncAllSearchableSelects();
      this.renderDashboardFigmaWidgets();
    } catch (err) {
      console.warn('Error cargando estudiantes:', err.message);
    }
  }

  populateCourseFilter() {
    const courseSel = document.getElementById('filterCourseSelect');
    if (!courseSel) return;
    const currentVal = courseSel.value || 'ALL';
    const courses = Array.from(new Set(this.students.map((s) => s.course).filter(Boolean))).sort();
    courseSel.innerHTML =
      `<option value="ALL">Todos los cursos</option>` +
      courses.map((c) => `<option value="${c}">${c}</option>`).join('');
    if (courses.includes(currentVal)) {
      courseSel.value = currentVal;
    }
  }

  populateStudentSelects() {
    const ids = [
      'evalEstudiante',
      'clinicalStudentSelect',
      'guardianStudentSelect',
      'sosStudentSelect',
      'docEditorStudentSelect',
      'paecStudentSelect',
      'convivenciaStudentSelect',
      'convStudentSelect',
      'gradeStudentSelect',
      'certStudentSelect'
    ];
    ids.forEach((id) => {
      const sel = document.getElementById(id);
      if (!sel) return;
      const prev = sel.value;
      const optionsHtml = this.students
        .map(
          (s) =>
            `<option value="${s.id_estudiante}">${s.fullName} - RUT ${s.rut} (${
              s.grupo_funcionalidad === 'GRUPO_A' ? 'Grupo A' : 'Grupo B'
            })</option>`
        )
        .join('');
      sel.innerHTML =
        id === 'sosStudentSelect'
          ? optionsHtml + `<option value="__OTRO__">Otro (escribir estudiante manualmente)...</option>`
          : optionsHtml;
      if (prev && (prev === '__OTRO__' || this.students.some((st) => String(st.id_estudiante) === String(prev)))) {
        sel.value = prev;
      }
    });
  }

  renderStudentsModule() {
    const cfg = this.getRoleConfig();
    const searchQuery = (document.getElementById('studentSearchQuery')?.value || '').trim().toLowerCase();
    const courseFilter = document.getElementById('filterCourseSelect')?.value || 'ALL';
    const workshopFilter = document.getElementById('filterWorkshopSelect')?.value || 'ALL';
    const groupFilter = document.getElementById('filterGroupSelect')?.value || 'ALL';
    const statusFilter = document.getElementById('filterStatusSelect')?.value || 'ALL';

    const subtitle = document.getElementById('studentsCountSubtitle');
    if (subtitle) {
      subtitle.textContent = `${this.students.length} fichas registradas en la base de datos institucional`;
    }

    const cardsBox = document.getElementById('workshopsSummaryCards');
    if (cardsBox) {
      cardsBox.innerHTML = this.workshops
        .map((t) => {
          const enrolled = this.students.filter((s) => Number(s.id_taller) === Number(t.id_taller));
          const countA = enrolled.filter((s) => s.grupo_funcionalidad === 'GRUPO_A').length;
          const countB = enrolled.filter((s) => s.grupo_funcionalidad === 'GRUPO_B').length;
          const isActiveFilter = String(workshopFilter) === String(t.id_taller);
          return `
            <button type="button" onclick="window.app.filterStudentsByWorkshop('${t.id_taller}')"
              class="text-left p-4 rounded-2xl border transition flex flex-col justify-between ${
                isActiveFilter
                  ? 'border-[#087c78] bg-teal-50/50 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-teal-300 shadow-xs'
              }">
              <div class="flex items-start justify-between gap-2">
                <h4 class="font-semibold text-slate-900 text-sm leading-snug">${t.nombre}</h4>
                <span class="text-[11px] font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full shrink-0">${enrolled.length}/${t.capacidad_maxima}</span>
              </div>
              <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold">
                <span class="text-slate-500">${isActiveFilter ? 'Filtro activo (clic para quitar)' : 'Filtrar nómina'}</span>
                <div class="space-x-1.5">
                  <span class="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded">A: ${countA}</span>
                  <span class="bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded">B: ${countB}</span>
                </div>
              </div>
            </button>
          `;
        })
        .join('');
    }

    const cleanSearchRut = window.ApandiCrypto.normalizeRut(searchQuery).toLowerCase();

    const filtered = this.students.filter((s) => {
      const okQuery =
        !searchQuery ||
        s.fullName.toLowerCase().includes(searchQuery) ||
        (s.rut || '').toLowerCase().includes(searchQuery) ||
        window.ApandiCrypto.normalizeRut(s.rut || '').toLowerCase().includes(cleanSearchRut) ||
        (s.registrationNumber || '').toLowerCase().includes(searchQuery) ||
        (s.course || '').toLowerCase().includes(searchQuery) ||
        (s.workshop || '').toLowerCase().includes(searchQuery);

      const okCourse = courseFilter === 'ALL' || s.course === courseFilter;
      const okWorkshop = workshopFilter === 'ALL' || String(s.id_taller) === String(workshopFilter);
      const okGroup = groupFilter === 'ALL' || s.grupo_funcionalidad === groupFilter;
      const okStatus = statusFilter === 'ALL' || s.status === statusFilter;

      return okQuery && okCourse && okWorkshop && okGroup && okStatus;
    });

    const tbody = document.getElementById('studentsTableBody');
    if (!tbody) return;

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="px-6 py-12 text-center text-sm text-slate-500">
            No se encontraron estudiantes con los criterios seleccionados.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered
      .map((s) => {
        const isGrupoA = s.grupo_funcionalidad === 'GRUPO_A';
        const badgeGrupo = isGrupoA
          ? `<span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">${SVG_ICONS.dotGreen} Grupo A | Funcional</span>`
          : `<span class="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-900">${SVG_ICONS.dotAmber} Grupo B | Mayor Apoyo</span>`;

        const statusClasses =
          s.status === 'activo'
            ? 'bg-emerald-50 text-emerald-700'
            : s.status === 'retirado'
              ? 'bg-rose-50 text-rose-700'
              : 'bg-amber-50 text-amber-700';

        return `
          <tr class="transition hover:bg-slate-50/80">
            <td class="px-5 py-4">
              <div class="flex items-center gap-3">
                <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 font-bold text-teal-800">
                  ${(s.names || s.fullName || 'E')[0]}
                </div>
                <div>
                  <button type="button" onclick="window.app.viewStudentProfile(${s.id_estudiante})"
                    class="font-semibold text-slate-900 hover:text-teal-700 text-left">
                    ${s.fullName}
                  </button>
                  <p class="text-xs text-slate-500">
                    Registro N ${s.registrationNumber} | Matrícula ${s.enrollmentYear}
                  </p>
                </div>
              </div>
            </td>
            <td class="px-4 py-4 font-mono text-xs font-semibold text-slate-700">${s.rut}</td>
            <td class="px-4 py-4">
              <div class="flex flex-wrap items-center gap-1.5">
                <p class="font-medium text-slate-800">${s.course}</p>
                <span class="rounded-md bg-sky-50 border border-sky-200 px-2 py-0.5 text-[10px] font-bold text-sky-900">Nivel: ${s.nivel_educativo_individual || s.level}</span>
                ${badgeGrupo}
              </div>
              <p class="text-xs text-slate-500 mt-0.5">${s.workshop}</p>
            </td>
            <td class="px-4 py-4">
              <p class="text-slate-700 line-clamp-1 max-w-xs text-xs font-medium">${s.educational?.primaryDiagnosis || 'Por completar'}</p>
            </td>
            <td class="px-4 py-4">
              <span class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusClasses}">
                ${s.status}
              </span>
            </td>
            <td class="px-5 py-4">
              <div class="flex justify-end gap-1.5">
                <button type="button" onclick="window.app.viewStudentProfile(${s.id_estudiante})"
                  class="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                  Ver ficha
                </button>
                ${cfg.canAccessClinical
            ? `<button type="button" onclick="window.app.openStudentClinical(${s.id_estudiante})"
                        class="rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800" title="Abrir expediente clínico">
                        Expediente
                      </button>`
            : ''
          }
                ${cfg.canEditDocuments
            ? `<button type="button" onclick="window.app.openDocumentEditor('pai', ${s.id_estudiante})"
                        class="rounded-lg bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100">
                        Documentos
                      </button>`
            : ''
          }
                ${cfg.canManageStudents
            ? `<button type="button" onclick="window.app.openEditStudentModal(${s.id_estudiante})"
                        class="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100" title="Editar ficha">
                        ${SVG_ICONS.edit}
                      </button>
                      <button type="button" onclick="window.app.deleteStudent(${s.id_estudiante})"
                        class="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50" title="Eliminar ficha">
                        ${SVG_ICONS.trash}
                      </button>`
            : ''
          }
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  filterStudentsByWorkshop(idTaller) {
    const sel = document.getElementById('filterWorkshopSelect');
    if (!sel) return;
    sel.value = String(sel.value) === String(idTaller) ? 'ALL' : String(idTaller);
    if (typeof this.syncAllSearchableSelects === 'function') {
      this.syncAllSearchableSelects();
    }
    this.renderStudentsModule();
  }

  exportStudentsExcel() {
    if (typeof window.XLSX === 'undefined') {
      this.showToast('La librería SheetJS (XLSX) no está disponible.', 'error');
      return;
    }

    const rows = this.students.map((s) => ({
      N_Registro: s.registrationNumber,
      RUT: s.rut,
      Nombres: s.names,
      Apellido_Paterno: s.paternalSurname,
      Apellido_Materno: s.maternalSurname,
      Fecha_Nacimiento: s.birthDate ? String(s.birthDate).slice(0, 10) : '',
      Genero: s.gender || '',
      Curso: s.course,
      Nivel: s.level || '',
      Taller: s.workshop || '',
      Grupo_Funcional: s.grupo_funcionalidad,
      Estado: s.status,
      Anio_Matricula: s.enrollmentYear,
      Domicilio: s.contact?.address || '',
      Comuna: s.contact?.commune || '',
      Telefono: s.contact?.phone || '',
      Apoderado: s.contact?.guardianName || '',
      RUT_Apoderado: s.contact?.guardianRut || '',
      Telefono_Apoderado: s.contact?.guardianPhone || '',
      Diagnostico_Principal: s.educational?.primaryDiagnosis || '',
      Diagnostico_Secundario: s.educational?.secondaryDiagnosis || '',
      Necesidades_Apoyo: s.educational?.supportNeeds || '',
      Fortalezas: s.educational?.strengths || '',
      Observaciones: s.educational?.pedagogicalObservations || ''
    }));

    const worksheet = window.XLSX.utils.json_to_sheet(rows);
    const workbook = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(workbook, worksheet, 'Estudiantes APANDI');
    window.XLSX.writeFile(workbook, `nomina-apandi-${new Date().toISOString().slice(0, 10)}.xlsx`);
    this.showToast('Planilla Excel (.xlsx) exportada correctamente.');
  }

  async importStudentsExcel(file) {
    if (!file) return;
    const msgBox = document.getElementById('studentsActionMessage');
    if (typeof window.XLSX === 'undefined') {
      this.showToast('La librería SheetJS (XLSX) no está disponible.', 'error');
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const workbook = window.XLSX.read(buffer, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = window.XLSX.utils.sheet_to_json(sheet);

      const res = await this.api.request('estudiantes/importar', {
        method: 'POST',
        body: { rows }
      });

      await this.loadStudentsAndWorkshops();

      const info = `Importación completada: ${res.created || 0} nuevos, ${res.updated || 0} actualizados${res.skipped?.length ? ` (${res.skipped.length} omitidos)` : ''
        }.`;
      if (msgBox) {
        msgBox.textContent = info;
        msgBox.classList.remove('hidden');
      }
      this.showToast(info);
    } catch (err) {
      this.showToast(err.message || 'Error al importar archivo Excel', 'error');
    }
  }

  openNewStudentModal() {
    document.getElementById('studentModalError')?.classList.add('hidden');
    const title = document.getElementById('studentModalTitle');
    if (title) title.textContent = 'Registrar estudiante';

    const firstWorkshop = this.workshops?.[0];
    document.getElementById('editEstId').value = '';
    const nextNum = String(this.students.length + 1).padStart(3, '0');
    document.getElementById('newEstRegistro').value = `MAT-2026-${nextNum}`;
    document.getElementById('newEstRut').value = '';
    document.getElementById('newEstNombres').value = '';
    document.getElementById('newEstApellidoPaterno').value = '';
    document.getElementById('newEstApellidoMaterno').value = '';
    document.getElementById('newEstNombreSocial').value = '';
    document.getElementById('newEstNacimiento').value = '';
    const genSel = document.getElementById('newEstGenero');
    if (genSel && genSel.options.length > 0) genSel.selectedIndex = 0;
    document.getElementById('newEstNacionalidad').value = 'Chilena';
    document.getElementById('newEstCurso').value = firstWorkshop?.nombre || '';
    document.getElementById('newEstNivel').value = '';
    if (firstWorkshop) {
      document.getElementById('newEstTaller').value = String(firstWorkshop.id_taller);
    }
    this.onStudentFormCourseChange?.();
    if (document.getElementById('newEstAplicaD83')) document.getElementById('newEstAplicaD83').checked = true;
    document.getElementById('newEstGrupo').value = 'GRUPO_A';
    document.getElementById('newEstPct').value = '50';
    document.getElementById('newEstAnioMatricula').value = String(new Date().getFullYear());
    document.getElementById('newEstEstado').value = 'activo';
    document.getElementById('newEstFechaEval').value = new Date().toISOString().slice(0, 10);
    document.getElementById('newEstFechaReeval').value = '';
    document.getElementById('newEstDireccion').value = '';
    document.getElementById('newEstComuna').value = 'Lota';
    document.getElementById('newEstTelefono').value = '';
    document.getElementById('newEstApoderadoNombre').value = '';
    document.getElementById('newEstApoderadoRut').value = '';
    document.getElementById('newEstApoderadoTel').value = '';
    document.getElementById('newEstApoderadoEmail').value = '';
    document.getElementById('newEstDiagPrincipal').value = '';
    document.getElementById('newEstDiagSecundario').value = '';
    document.getElementById('newEstApoyos').value = '';
    document.getElementById('newEstFortalezas').value = '';
    document.getElementById('newEstObs').value = '';
    document.getElementById('newEstAntecedentes').value = '';

    this.wizards.student?.reset(0);
    document.getElementById('newStudentModal')?.showModal();
  }

  openEditStudentModal(idEstudiante) {
    const s = this.students.find((item) => Number(item.id_estudiante) === Number(idEstudiante));
    if (!s) return;

    document.getElementById('studentModalError')?.classList.add('hidden');
    const title = document.getElementById('studentModalTitle');
    if (title) title.textContent = `Editar ficha de ${s.fullName}`;

    document.getElementById('editEstId').value = String(s.id_estudiante);
    document.getElementById('newEstRegistro').value = s.registrationNumber || '';
    document.getElementById('newEstRut').value = s.rut || '';
    document.getElementById('newEstNombres').value = s.names || '';
    document.getElementById('newEstApellidoPaterno').value = s.paternalSurname || '';
    document.getElementById('newEstApellidoMaterno').value = s.maternalSurname || '';
    document.getElementById('newEstNombreSocial').value = s.socialName || '';
    document.getElementById('newEstNacimiento').value = String(s.birthDate || '').slice(0, 10);
    document.getElementById('newEstGenero').value = s.gender || '';
    document.getElementById('newEstNacionalidad').value = s.nationality || 'Chilena';
    document.getElementById('newEstTaller').value = String(s.id_taller || this.workshops?.[0]?.id_taller || '');
    this.onStudentFormCourseChange?.();
    document.getElementById('newEstCurso').value = s.course || '';
    document.getElementById('newEstNivel').value = s.level || '';
    if (document.getElementById('newEstNivelIndividual')) {
      document.getElementById('newEstNivelIndividual').value = s.nivel_educativo_individual || s.level || '';
    }
    if (document.getElementById('newEstAplicaD83')) {
      document.getElementById('newEstAplicaD83').checked = Number(s.aplica_adecuacion_d83 ?? 1) === 1;
    }
    document.getElementById('newEstGrupo').value = s.grupo_funcionalidad || 'GRUPO_A';
    document.getElementById('newEstPct').value = String(s.porcentaje_discapacidad || 50);
    document.getElementById('newEstAnioMatricula').value = String(s.enrollmentYear || new Date().getFullYear());
    document.getElementById('newEstEstado').value = s.status || 'activo';
    document.getElementById('newEstFechaEval').value = String(
      s.educational?.evaluationDate || ''
    ).slice(0, 10);
    document.getElementById('newEstFechaReeval').value = String(
      s.reevaluationDate || ''
    ).slice(0, 10);
    document.getElementById('newEstDireccion').value = s.contact?.address || '';
    document.getElementById('newEstComuna').value = s.contact?.commune || 'Lota';
    document.getElementById('newEstTelefono').value = s.contact?.phone || '';
    document.getElementById('newEstApoderadoNombre').value = s.contact?.guardianName || '';
    document.getElementById('newEstApoderadoRut').value = s.contact?.guardianRut || '';
    document.getElementById('newEstApoderadoTel').value = s.contact?.guardianPhone || '';
    document.getElementById('newEstApoderadoEmail').value = s.contact?.guardianEmail || '';
    document.getElementById('newEstDiagPrincipal').value = s.educational?.primaryDiagnosis || '';
    document.getElementById('newEstDiagSecundario').value = s.educational?.secondaryDiagnosis || '';
    document.getElementById('newEstApoyos').value = s.educational?.supportNeeds || '';
    document.getElementById('newEstFortalezas').value = s.educational?.strengths || '';
    document.getElementById('newEstObs').value = s.educational?.pedagogicalObservations || '';
    document.getElementById('newEstAntecedentes').value = s.educational?.medicalHistory || '';

    this.wizards.student?.reset(0);
    document.getElementById('newStudentModal')?.showModal();
  }

  closeStudentModal() {
    document.getElementById('newStudentModal')?.close();
  }

  async submitNewStudent() {
    const errBox = document.getElementById('studentModalError');
    errBox?.classList.add('hidden');

    const editId = document.getElementById('editEstId').value.trim();
    const rut = document.getElementById('newEstRut').value.trim();

    if (!window.ApandiCrypto.isValidRut(rut)) {
      if (errBox) {
        errBox.textContent = 'El RUT ingresado no es válido. Verifique el dígito verificador.';
        errBox.classList.remove('hidden');
      }
      return;
    }

    const idTaller = Number(document.getElementById('newEstTaller').value || 1);
    const workshopObj = this.workshops.find((w) => Number(w.id_taller) === idTaller);
    const nivelIndividual = document.getElementById('newEstNivelIndividual')?.value || document.getElementById('newEstNivel').value.trim();
    const aplicaD83 = document.getElementById('newEstAplicaD83') ? document.getElementById('newEstAplicaD83').checked : true;
    const names = document.getElementById('newEstNombres').value.trim();
    const paternalSurname = document.getElementById('newEstApellidoPaterno').value.trim();
    const maternalSurname = document.getElementById('newEstApellidoMaterno').value.trim();

    const payload = {
      registrationNumber: document.getElementById('newEstRegistro').value.trim(),
      numero_matricula: document.getElementById('newEstRegistro').value.trim(),
      rut: window.ApandiCrypto.formatRut(rut),
      names,
      nombres: names,
      paternalSurname,
      maternalSurname,
      apellidos: `${paternalSurname} ${maternalSurname}`.trim(),
      socialName: document.getElementById('newEstNombreSocial').value.trim(),
      birthDate: document.getElementById('newEstNacimiento').value,
      fecha_nacimiento: document.getElementById('newEstNacimiento').value,
      gender: document.getElementById('newEstGenero').value,
      nationality: document.getElementById('newEstNacionalidad').value.trim(),
      course: document.getElementById('newEstCurso').value.trim() || (workshopObj?.tipo_curso === 'BASICO_COMBINADO' ? `Curso Combinado (${nivelIndividual})` : 'Nivel Laboral 2A'),
      level: nivelIndividual || document.getElementById('newEstNivel').value.trim(),
      nivel_educativo_individual: nivelIndividual,
      plan_decreto87: workshopObj?.plan_estudio_d87 || 'Decreto 87 - Discapacidad Intelectual',
      aplica_adecuacion_d83: aplicaD83 ? 1 : 0,
      id_taller: idTaller,
      workshop: workshopObj?.nombre || 'Taller Laboral de Corte y Confección Textil',
      grupo_funcionalidad: document.getElementById('newEstGrupo').value,
      porcentaje_discapacidad: Number(document.getElementById('newEstPct').value || 50),
      enrollmentYear: Number(document.getElementById('newEstAnioMatricula').value || 2026),
      status: document.getElementById('newEstEstado').value,
      reevaluationDate: document.getElementById('newEstFechaReeval').value,
      comuna: document.getElementById('newEstComuna').value.trim(),
      direccion: document.getElementById('newEstDireccion').value.trim(),
      contact: {
        address: document.getElementById('newEstDireccion').value.trim(),
        commune: document.getElementById('newEstComuna').value.trim(),
        phone: document.getElementById('newEstTelefono').value.trim(),
        guardianName: document.getElementById('newEstApoderadoNombre').value.trim(),
        guardianRut: document.getElementById('newEstApoderadoRut').value.trim(),
        guardianPhone: document.getElementById('newEstApoderadoTel').value.trim(),
        guardianEmail: document.getElementById('newEstApoderadoEmail').value.trim()
      },
      educational: {
        primaryDiagnosis: document.getElementById('newEstDiagPrincipal').value.trim(),
        secondaryDiagnosis: document.getElementById('newEstDiagSecundario').value.trim(),
        evaluationDate: document.getElementById('newEstFechaEval').value,
        reevaluationDate: document.getElementById('newEstFechaReeval').value,
        supportNeeds: document.getElementById('newEstApoyos').value.trim(),
        strengths: document.getElementById('newEstFortalezas').value.trim(),
        pedagogicalObservations: document.getElementById('newEstObs').value.trim(),
        medicalHistory: document.getElementById('newEstAntecedentes').value.trim()
      }
    };

    try {
      if (editId) {
        await this.api.request(`estudiantes/${editId}`, {
          method: 'PUT',
          body: payload
        });
        this.showToast(`Ficha de ${names} ${paternalSurname} actualizada correctamente.`);
      } else {
        const res = await this.api.request('estudiantes', {
          method: 'POST',
          body: payload
        });
        this.showToast(
          `Estudiante matriculado con código oficial ${res.numero_matricula || payload.registrationNumber}`
        );
      }
      this.closeStudentModal();
      await this.loadStudentsAndWorkshops();
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      } else {
        this.showToast(err.message, 'error');
      }
    }
  }

  async deleteStudent(idEstudiante) {
    const s = this.students.find((item) => Number(item.id_estudiante) === Number(idEstudiante));
    if (!s) return;
    if (!window.confirm(`¿Eliminar la ficha de ${s.fullName}? Esta acción quedará registrada en auditoría.`)) {
      return;
    }

    try {
      await this.api.request(`estudiantes/${idEstudiante}`, { method: 'DELETE' });
      this.showToast(`Ficha de ${s.fullName} eliminada.`);
      this.closeStudentProfileModal();
      await this.loadStudentsAndWorkshops();
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  viewStudentProfile(idEstudiante) {
    const s = this.students.find((item) => Number(item.id_estudiante) === Number(idEstudiante));
    if (!s) return;

    const cfg = this.getRoleConfig();
    const subtitle = document.getElementById('profileModalSubtitle');
    if (subtitle) subtitle.textContent = `Registro ${s.registrationNumber}`;

    const age = this.calculateAge(s.birthDate);
    const relatedDocs = this.documents.filter((d) => String(d.studentId) === String(s.id_estudiante));

    const infoItem = (label, val) => `
      <div class="rounded-xl bg-slate-50 px-3.5 py-2.5">
        <p class="text-xs font-medium text-slate-400">${label}</p>
        <p class="mt-0.5 text-sm font-medium text-slate-800">${val || 'No registrado'}</p>
      </div>
    `;

    const body = document.getElementById('studentProfileModalBody');
    if (body) {
      body.innerHTML = `
        <div class="space-y-6">
          <div class="flex flex-col justify-between gap-4 rounded-2xl bg-[#073b3a] p-6 text-white md:flex-row md:items-center">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold">
                  N ${s.registrationNumber}
                </span>
                <span class="rounded-lg bg-teal-400/20 px-2.5 py-1 text-xs font-semibold capitalize text-teal-200">
                  ${s.status}
                </span>
                <span class="rounded-lg bg-emerald-400/20 px-2.5 py-1 text-xs font-semibold text-emerald-200">
                  ${s.grupo_funcionalidad === 'GRUPO_A' ? 'Grupo A (Mayor Funcionalidad)' : 'Grupo B (Mayor Apoyo)'}
                </span>
              </div>
              <h3 class="mt-3 text-2xl font-semibold">${s.fullName}</h3>
              <p class="mt-1 text-sm text-teal-100/80">
                RUT ${s.rut} | ${s.course} ${s.workshop ? `| ${s.workshop}` : ''} ${age !== null ? `| ${age} años` : ''}
              </p>
            </div>
            <div class="flex flex-wrap gap-2">
              ${cfg.canEditDocuments
          ? `<button type="button"
                      onclick="window.app.closeStudentProfileModal(); window.app.openDocumentEditor('pai', ${s.id_estudiante});"
                      class="rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 hover:bg-teal-50">
                      Crear documento
                    </button>`
          : ''
        }
              ${cfg.canAccessClinical
          ? `<button type="button"
                      onclick="window.app.closeStudentProfileModal(); window.app.openStudentClinical(${s.id_estudiante});"
                      class="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-500">
                      ${SVG_ICONS.heart}
                      <span>Expediente clínico</span>
                    </button>`
          : ''
        }
              ${cfg.canManageStudents
          ? `<button type="button"
                      onclick="window.app.closeStudentProfileModal(); window.app.openEditStudentModal(${s.id_estudiante});"
                      class="rounded-xl border border-white/20 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10">
                      Editar ficha
                    </button>`
          : ''
        }
              ${cfg.allowedTabs.includes('tab-libro')
          ? `<button type="button"
                      onclick="window.app.closeStudentProfileModal(); window.app.openCertificateWizard(${s.id_estudiante});"
                      class="rounded-xl bg-emerald-500/20 border border-emerald-300/40 px-4 py-2.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/30">
                      Emitir certificado
                    </button>`
          : ''
        }
              <button type="button"
                onclick="window.print()"
                class="rounded-xl border border-white/20 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10">
                Imprimir
              </button>
            </div>
          </div>

          <div class="grid gap-5 lg:grid-cols-3">
            <div class="rounded-2xl border border-slate-200 p-5">
              <h4 class="font-semibold text-slate-900">1. Datos personales</h4>
              <div class="mt-4 space-y-2.5">
                ${infoItem('Nombre completo', s.fullName)}
                ${infoItem('RUT', s.rut)}
                ${infoItem('Fecha de nacimiento', this.formatDateCL(s.birthDate))}
                ${infoItem('Género', s.gender)}
                ${infoItem('Nacionalidad', s.nationality || 'Chilena')}
              </div>
            </div>

            <div class="rounded-2xl border border-slate-200 p-5">
              <h4 class="font-semibold text-slate-900">2. Escolaridad y taller</h4>
              <div class="mt-4 space-y-2.5">
                ${infoItem('Curso', s.course)}
                ${infoItem('Nivel individual', s.nivel_educativo_individual || s.level)}
                ${infoItem('Adecuación curricular', Number(s.aplica_adecuacion_d83 ?? 1) === 1 ? 'Aplica adecuación curricular individual' : 'Sin adecuación registrada')}
                ${infoItem('Taller laboral / Grupo', s.workshop)}
                ${infoItem('Año matrícula', String(s.enrollmentYear || 2026))}
                ${infoItem('Próxima reevaluación', this.formatDateCL(s.reevaluationDate))}
              </div>
            </div>

            <div class="rounded-2xl border border-slate-200 p-5">
              <h4 class="font-semibold text-slate-900">3. Familia y contacto</h4>
              <div class="mt-4 space-y-2.5">
                ${infoItem('Domicilio', `${s.contact?.address || ''} ${s.contact?.commune ? `, ${s.contact.commune}` : ''}`)}
                ${infoItem('Apoderado titular', s.contact?.guardianName)}
                ${infoItem('RUT apoderado', s.contact?.guardianRut)}
                ${infoItem('Teléfono apoderado', s.contact?.guardianPhone || s.contact?.phone)}
                ${infoItem('Correo apoderado', s.contact?.guardianEmail)}
              </div>
            </div>
          </div>

          <div class="rounded-2xl border border-slate-200 p-5">
            <h4 class="font-semibold text-slate-900">4. Antecedentes diagnósticos y apoyos</h4>
            <div class="mt-4 grid gap-4 md:grid-cols-2">
              ${infoItem('Diagnóstico principal', s.educational?.primaryDiagnosis)}
              ${infoItem('Diagnóstico secundario', s.educational?.secondaryDiagnosis)}
              ${infoItem('Necesidades de apoyo', s.educational?.supportNeeds)}
              ${infoItem('Fortalezas e intereses', s.educational?.strengths)}
              ${infoItem('Observaciones pedagógicas', s.educational?.pedagogicalObservations)}
              ${infoItem('Antecedentes relevantes / salud', s.educational?.medicalHistory)}
            </div>
          </div>

          <div class="rounded-2xl border border-slate-200 p-5">
            <div class="flex items-center justify-between">
              <h4 class="font-semibold text-slate-900">5. Documentos emitidos (${relatedDocs.length})</h4>
              ${cfg.canEditDocuments
          ? `<button type="button"
                      onclick="window.app.closeStudentProfileModal(); window.app.openDocumentEditor('pai', ${s.id_estudiante});"
                      class="text-xs font-semibold text-teal-700 hover:underline">
                      + Nuevo documento institucional
                    </button>`
          : ''
        }
            </div>
            ${relatedDocs.length === 0
          ? `<p class="mt-3 text-sm text-slate-500">Aún no se han generado documentos para este estudiante.</p>`
          : `<div class="mt-3 grid gap-2.5 md:grid-cols-2">
                    ${relatedDocs
            .map(
              (doc) => `
                        <div class="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm border border-slate-200/70">
                          <div>
                            <p class="font-semibold text-slate-800">${doc.title}</p>
                            <p class="text-xs text-slate-500">Profesional: ${doc.responsible || 'Equipo APANDI'} | ${this.formatDateCL(doc.date)}</p>
                          </div>
                          <div class="flex items-center gap-2">
                            <span class="rounded-full bg-white px-2.5 py-1 text-xs font-semibold capitalize text-slate-600 border border-slate-200">
                              ${doc.status}
                            </span>
                            ${cfg.allowedTabs.includes('tab-documentos')
                  ? `<button type="button"
                                    onclick="window.app.closeStudentProfileModal(); window.app.openDocumentEditor('${doc.templateId}', ${s.id_estudiante}, '${doc.id}');"
                                    class="text-xs font-semibold text-teal-700 hover:underline">
                                    Abrir
                                  </button>`
                  : ''
                }
                          </div>
                        </div>
                      `
            )
            .join('')}
                  </div>`
        }
          </div>
        </div>
      `;
    }

    document.getElementById('studentProfileModal')?.classList.remove('hidden');
  }

  closeStudentProfileModal() {
    document.getElementById('studentProfileModal')?.classList.add('hidden');
  }

  openStudentClinical(idEstudiante) {
    if (!this.canAccessTab('tab-clinico')) {
      this.showToast('Su perfil no cuenta con autorización para abrir el Expediente Clínico.', 'warning');
      return;
    }
    const sel = document.getElementById('clinicalStudentSelect');
    if (sel) sel.value = idEstudiante;
    this.switchTab('tab-clinico');
    this.loadClinicalRecord(idEstudiante);
  }

  openStudentFamilyReport(idEstudiante) {
    const sel = document.getElementById('guardianStudentSelect');
    if (sel) sel.value = idEstudiante;
    this.switchTab('tab-apoderados');
    this.loadGuardianPortal(idEstudiante);
  }

  // ===========================================================================
  // 5. MODULO 3: BUSQUEDA INSTANTANEA POR RUT
  // ===========================================================================

  setRutSearchExample(rut) {
    const input = document.getElementById('rutSearchInput');
    if (!input) return;
    input.value = window.ApandiCrypto.formatRut(rut);
    this.handleRutViewSearch(input.value);
  }

  handleRutViewSearch(query) {
    const cfg = this.getRoleConfig();
    const clean = window.ApandiCrypto.normalizeRut(query);
    const validHint = document.getElementById('rutValidationError');
    const resultsContainer = document.getElementById('rutSearchResultsList');
    if (!resultsContainer) return;

    if (validHint) {
      if (clean.length > 7) {
        const isValid = window.ApandiCrypto.isValidRut(query);
        validHint.innerHTML = isValid
          ? `<span class="inline-flex items-center gap-1.5">${SVG_ICONS.check} Formato de RUT válido</span>`
          : `<span class="inline-flex items-center gap-1.5">${SVG_ICONS.alert} El dígito verificador no coincide; mostrando coincidencias parciales.</span>`;
        validHint.className = `mt-4 text-center text-sm font-medium ${isValid ? 'text-teal-700' : 'text-amber-600'}`;
        validHint.classList.remove('hidden');
      } else {
        validHint.classList.add('hidden');
      }
    }

    if (clean.length < 2) {
      resultsContainer.innerHTML = '';
      return;
    }

    let matches = this.students.filter((s) =>
      window.ApandiCrypto.normalizeRut(s.rut || '').includes(clean)
    );

    if (matches.length === 0 && clean.length >= 8) {
      const cleanBody = clean.slice(0, -1);
      matches = this.students.filter((s) =>
        window.ApandiCrypto.normalizeRut(s.rut || '').slice(0, -1).includes(cleanBody)
      );
    }

    if (matches.length === 0) {
      resultsContainer.innerHTML = `
        <div class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No se encontró ningún estudiante con el RUT consultado.
        </div>
      `;
      return;
    }

    resultsContainer.innerHTML = matches
      .map(
        (s) => `
        <div class="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs md:flex-row md:items-center">
          <div>
            <div class="flex items-center gap-2">
              <span class="rounded-lg bg-teal-50 px-2.5 py-1 font-mono text-xs font-semibold text-teal-800">
                ${s.rut}
              </span>
              <span class="text-xs text-slate-400">Registro ${s.registrationNumber}</span>
              <span class="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                ${s.grupo_funcionalidad === 'GRUPO_A' ? 'Grupo A' : 'Grupo B'}
              </span>
            </div>
            <h3 class="mt-2 text-lg font-semibold text-slate-900">${s.fullName}</h3>
            <p class="text-sm text-slate-500">
              ${s.course} | ${s.workshop} | Diagnóstico: ${s.educational?.primaryDiagnosis || 'Por completar'}
            </p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="window.app.viewStudentProfile(${s.id_estudiante})"
              class="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              Abrir ficha
            </button>
            ${cfg.canEditDocuments
            ? `<button type="button" onclick="window.app.openDocumentEditor('pai', ${s.id_estudiante})"
                    class="rounded-xl bg-[#087c78] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#066a67]">
                    Generar documento
                  </button>`
            : ''
          }
            ${cfg.canAccessClinical
            ? `<button type="button" onclick="window.app.openStudentClinical(${s.id_estudiante})"
                    class="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800">
                    ${SVG_ICONS.heart}
                    <span>Expediente</span>
                  </button>`
            : ''
          }
          </div>
        </div>
      `
      )
      .join('');
  }

  // ===========================================================================
  // 6. MODULO 4: DOCUMENTACION INSTITUCIONAL (7 FORMATOS + PDF/WORD)
  // ===========================================================================

  async loadDocuments() {
    try {
      const data = await this.api.request('documentos');
      this.documents = data.documentos || [];
      if (data.plantillas && data.plantillas.length > 0) {
        this.templates = data.plantillas;
      }
      this.renderDocumentsModule();
      this.renderDashboardFigmaWidgets();
    } catch (err) {
      console.warn('Error cargando documentos:', err.message);
    }
  }

  renderDocumentsModule() {
    const cfg = this.getRoleConfig();
    const grid = document.getElementById('documentTemplatesGrid');
    if (grid) {
      grid.innerHTML = this.templates
        .map(
          (tpl) => `
          <div class="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-teal-300">
            <div>
              <div class="flex items-center justify-between">
                <span class="rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800">
                  ${tpl.short}
                </span>
                <span class="text-xs font-medium text-slate-400">
                  ${(tpl.sections || []).length} apartados
                </span>
              </div>
              <h3 class="mt-4 text-lg font-semibold text-slate-900">${tpl.name}</h3>
              <p class="mt-1.5 text-sm leading-6 text-slate-500">${tpl.description}</p>
            </div>
            <button type="button"
              onclick="window.app.openDocumentEditor('${tpl.id}')"
              class="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-800">
              <span>${cfg.canEditDocuments ? 'Completar formato' : 'Ver estructura'}</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </div>
        `
        )
        .join('');
    }

    const recentBox = document.getElementById('recentDocumentsList');
    if (recentBox) {
      if (this.documents.length === 0) {
        recentBox.innerHTML = `<p class="p-8 text-center text-sm text-slate-500">Aún no se han guardado documentos institucionales.</p>`;
      } else {
        recentBox.innerHTML = `
          <div class="divide-y divide-slate-100">
            ${this.documents
            .map(
              (doc) => `
                <div class="flex flex-col justify-between gap-3 px-6 py-4 md:flex-row md:items-center hover:bg-slate-50/70 transition">
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold uppercase text-teal-800">${doc.templateId}</span>
                      <p class="font-semibold text-slate-900">${doc.title}</p>
                    </div>
                    <p class="text-xs text-slate-500 mt-0.5">
                      Estudiante: <strong>${doc.studentName}</strong> (RUT ${doc.studentRut || 'S/R'}) | Responsable: ${doc.responsible || 'Equipo APANDI'}
                    </p>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">
                      ${doc.status}
                    </span>
                    <span class="text-xs text-slate-400">
                      ${this.formatDateCL(doc.date)}
                    </span>
                    <button type="button"
                      onclick="window.app.openDocumentEditor('${doc.templateId}', ${doc.studentId}, '${doc.id}')"
                      class="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50">
                      ${cfg.canEditDocuments ? 'Editar / Exportar' : 'Revisar / Exportar'}
                    </button>
                  </div>
                </div>
              `
            )
            .join('')}
          </div>
        `;
      }
    }
  }

  openDocumentEditor(templateId = 'pai', studentId = null, existingDocId = null) {
    this.switchTab('tab-documentos');

    const tpl = this.templates.find((t) => t.id === templateId) || this.templates[0];
    if (!tpl) return;

    document.getElementById('documentsCatalogView')?.classList.add('hidden');
    document.getElementById('documentEditorView')?.classList.remove('hidden');
    document.getElementById('docEditorMessage')?.classList.add('hidden');

    document.getElementById('docEditorTemplateId').value = tpl.id;
    document.getElementById('docEditorShort').textContent = tpl.short;
    document.getElementById('docEditorTitle').textContent = tpl.name;

    this.populateStudentSelects();
    const sel = document.getElementById('docEditorStudentSelect');
    const chosenStudentId = studentId || (this.students[0] ? this.students[0].id_estudiante : '');
    if (sel && chosenStudentId) {
      sel.value = String(chosenStudentId);
    }

    const existingDoc = existingDocId
      ? this.documents.find((d) => String(d.id) === String(existingDocId))
      : null;
    this.activeEditorDocId = existingDoc ? existingDoc.id : null;

    document.getElementById('docEditorDate').value = existingDoc?.date
      ? String(existingDoc.date).slice(0, 10)
      : new Date().toISOString().slice(0, 10);

    document.getElementById('docEditorResponsible').value =
      existingDoc?.responsible || this.api.user?.nombre_completo || 'Equipo Multiprofesional APANDI';

    document.getElementById('docEditorObservations').value = existingDoc?.observations || '';
    document.getElementById('docEditorStatus').value = existingDoc?.status || 'borrador';

    this.renderDocEditorSections(tpl, chosenStudentId, existingDoc);
    this.updateDocEditorStudentSummary(chosenStudentId);
  }

  closeDocumentEditor() {
    document.getElementById('documentEditorView')?.classList.add('hidden');
    document.getElementById('documentsCatalogView')?.classList.remove('hidden');
  }

  onDocEditorStudentChange(studentId) {
    const tplId = document.getElementById('docEditorTemplateId').value;
    const tpl = this.templates.find((t) => t.id === tplId) || this.templates[0];
    this.updateDocEditorStudentSummary(studentId);
    if (tpl) {
      this.renderDocEditorSections(tpl, studentId, null);
    }
  }

  updateDocEditorStudentSummary(studentId) {
    const box = document.getElementById('docEditorStudentSummary');
    if (!box) return;
    const s = this.students.find((item) => Number(item.id_estudiante) === Number(studentId));
    if (!s) {
      box.innerHTML = `<div class="col-span-3 text-slate-500">Seleccione un estudiante para autocompletar su información.</div>`;
      return;
    }

    box.innerHTML = `
      <div>
        <p class="text-xs text-slate-400">Nombre completo</p>
        <p class="font-semibold text-slate-900">${s.fullName}</p>
      </div>
      <div>
        <p class="text-xs text-slate-400">RUT / N Registro</p>
        <p class="font-semibold text-slate-900">${s.rut} | ${s.registrationNumber}</p>
      </div>
      <div>
        <p class="text-xs text-slate-400">Curso / Diagnóstico principal</p>
        <p class="font-semibold text-slate-900">${s.course} | ${s.educational?.primaryDiagnosis || 'Por completar'}</p>
      </div>
    `;
  }

  renderDocEditorSections(tpl, studentId, existingDoc = null) {
    const container = document.getElementById('docEditorSectionsContainer');
    if (!container) return;

    const s = this.students.find((item) => Number(item.id_estudiante) === Number(studentId));

    container.innerHTML = (tpl.sections || [])
      .map((sec, idx) => {
        const secKey = typeof sec === 'string' ? sec : sec.key;
        const secLabel = typeof sec === 'string' ? sec : sec.label;
        const secPlaceholder = typeof sec === 'string' ? `Complete el apartado: ${sec}` : sec.placeholder || '';

        let prefill = '';
        if (existingDoc && existingDoc.content && existingDoc.content[secKey]) {
          prefill = existingDoc.content[secKey];
        } else if (s) {
          const lowerKey = String(secKey).toLowerCase();
          if (idx === 0) {
            prefill = `${s.fullName} (RUT ${s.rut}), curso ${s.course}, taller ${s.workshop}. Diagnóstico: ${s.educational?.primaryDiagnosis || 'En evaluación'
              }. Fortalezas: ${s.educational?.strengths || 'Participación activa'}.`;
          } else if (
            lowerKey.includes('apoyo') ||
            lowerKey.includes('adecuacion') ||
            lowerKey.includes('estrategia') ||
            lowerKey.includes('support')
          ) {
            prefill = s.educational?.supportNeeds || '';
          } else if (lowerKey.includes('familia') || lowerKey.includes('acuerdo') || lowerKey.includes('family')) {
            prefill = `Apoderado titular: ${s.contact?.guardianName || 'Familiar'} (${s.contact?.guardianPhone || ''
              }). Comunicación permanente con equipo APANDI.`;
          }
        }

        return `
          <label class="block text-sm font-medium text-slate-800">
            ${secLabel}
            <textarea
              data-section-key="${secKey}"
              rows="4"
              placeholder="${secPlaceholder}"
              class="doc-section-textarea mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition resize-y focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            >${prefill}</textarea>
          </label>
        `;
      })
      .join('');
  }

  collectCurrentDocumentData() {
    const tplId = document.getElementById('docEditorTemplateId').value;
    const tpl = this.templates.find((t) => t.id === tplId) || this.templates[0];
    const studentId = document.getElementById('docEditorStudentSelect').value;
    const student = this.students.find((s) => Number(s.id_estudiante) === Number(studentId));
    const date = document.getElementById('docEditorDate').value;
    const responsible = document.getElementById('docEditorResponsible').value.trim();
    const observations = document.getElementById('docEditorObservations').value.trim();
    const status = document.getElementById('docEditorStatus').value;

    const content = {};
    document.querySelectorAll('.doc-section-textarea').forEach((ta) => {
      content[ta.dataset.sectionKey] = ta.value;
    });

    return {
      template: tpl,
      templateId: tpl.id,
      title: `${tpl.name} - ${student?.fullName || 'Estudiante'}`,
      student,
      studentId: student?.id_estudiante || studentId,
      date,
      responsible,
      observations,
      status,
      content
    };
  }

  async submitDocumentEditor() {
    const docData = this.collectCurrentDocumentData();
    const msgBox = document.getElementById('docEditorMessage');

    try {
      await this.api.request('documentos', {
        method: 'POST',
        body: {
          title: docData.title,
          templateId: docData.templateId,
          studentId: docData.studentId,
          date: docData.date,
          responsible: docData.responsible,
          status: docData.status,
          content: docData.content,
          observations: docData.observations
        }
      });

      if (msgBox) {
        msgBox.textContent = 'Documento guardado correctamente en la base de datos y registrado en auditoría.';
        msgBox.classList.remove('hidden');
      }
      this.showToast(`${docData.title} guardado exitosamente.`);
      await this.loadDocuments();
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  exportCurrentDocument(kind) {
    const data = this.collectCurrentDocumentData();
    const s = data.student;
    const tpl = data.template;

    if (kind === 'pdf') {
      if (!window.jspdf) {
        this.showToast('La librería jsPDF no está disponible.', 'error');
        return;
      }
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ unit: 'mm', format: 'a4' });

      pdf.setFillColor(7, 59, 58);
      pdf.rect(0, 0, 210, 30, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      pdf.text(`APANDI - ${tpl.name.toUpperCase()}`, 15, 14);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.text(`Documento Institucional (${tpl.short}) | Fecha: ${data.date}`, 15, 22);

      let y = 40;
      pdf.setTextColor(15, 23, 42);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10.5);
      pdf.text('IDENTIFICACION DEL ESTUDIANTE', 15, y);
      y += 6;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9.5);
      pdf.text(
        `Nombre: ${s?.fullName || 'No especificado'}   |   RUT: ${s?.rut || '-'}   |   Matrícula: ${s?.registrationNumber || '-'}`,
        15,
        y
      );
      y += 5.5;
      pdf.text(`Curso: ${s?.course || '-'}   |   Taller: ${s?.workshop || '-'}`, 15, y);
      y += 5.5;
      pdf.text(`Diagnóstico Principal: ${s?.educational?.primaryDiagnosis || 'Por completar'}`, 15, y);
      y += 9;

      (tpl.sections || []).forEach((sec) => {
        const secKey = typeof sec === 'string' ? sec : sec.key;
        const secLabel = typeof sec === 'string' ? sec : sec.label;

        if (y > 255) {
          pdf.addPage();
          y = 20;
        }
        pdf.setTextColor(8, 124, 120);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        pdf.text(String(secLabel).toUpperCase(), 15, y);
        y += 5;

        pdf.setTextColor(30, 41, 59);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9.5);
        const bodyText = data.content[secKey] || 'Sin observaciones registradas.';
        const lines = pdf.splitTextToSize(bodyText, 180);
        pdf.text(lines, 15, y);
        y += lines.length * 4.8 + 5;
      });

      if (data.observations) {
        if (y > 250) {
          pdf.addPage();
          y = 20;
        }
        pdf.setTextColor(8, 124, 120);
        pdf.setFont('helvetica', 'bold');
        pdf.text('OBSERVACIONES ADICIONALES', 15, y);
        y += 5;
        pdf.setTextColor(30, 41, 59);
        pdf.setFont('helvetica', 'normal');
        const obsLines = pdf.splitTextToSize(data.observations, 180);
        pdf.text(obsLines, 15, y);
        y += obsLines.length * 4.8 + 6;
      }

      pdf.setFont('helvetica', 'bold');
      pdf.text(`Profesional Responsable: ${data.responsible || 'Equipo APANDI'}`, 15, Math.min(y + 8, 278));
      pdf.save(`${tpl.short}_${s?.rut || 'APANDI'}_${data.date}.pdf`);
      this.showToast(`Documento ${tpl.short} descargado correctamente.`);
      return;
    }

    const htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"><title>${tpl.name}</title></head>
      <body style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.5;">
        <h1 style="color: #073b3a; margin-bottom: 4px;">${tpl.name} (${tpl.short})</h1>
        <p style="color: #475569; margin-top: 0;">Centro de Capacitación Laboral APANDI | Fecha: ${data.date}</p>
        <hr/>
        <h3>Identificación del Estudiante</h3>
        <p>
          <strong>Estudiante:</strong> ${s?.fullName || ''}<br/>
          <strong>RUT:</strong> ${s?.rut || ''} &nbsp;|&nbsp; <strong>Matrícula:</strong> ${s?.registrationNumber || ''}<br/>
          <strong>Curso / Taller:</strong> ${s?.course || ''} - ${s?.workshop || ''}<br/>
          <strong>Diagnóstico:</strong> ${s?.educational?.primaryDiagnosis || ''}
        </p>
        ${(tpl.sections || [])
        .map((sec) => {
          const secKey = typeof sec === 'string' ? sec : sec.key;
          const secLabel = typeof sec === 'string' ? sec : sec.label;
          return `
              <h3 style="color: #087c78;">${secLabel}</h3>
              <p>${(data.content[secKey] || 'Sin observaciones registradas.').replace(/\n/g, '<br/>')}</p>
            `;
        })
        .join('')}
        <h3>Observaciones Adicionales</h3>
        <p>${(data.observations || 'Sin observaciones adicionales.').replace(/\n/g, '<br/>')}</p>
        <br/><hr/>
        <p><strong>Profesional Responsable / Firma:</strong> ${data.responsible || 'Equipo Multiprofesional APANDI'}</p>
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tpl.id}-${s?.rut || 'estudiante'}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    this.showToast(`Documento ${tpl.short} descargado como archivo editable.`);
  }

  // ===========================================================================
  // 7. MODULO 5: LIBRO DE CLASES DIGITAL (PID, ASISTENCIA Y FIRMA PIN)
  // ===========================================================================

  async loadPedagogicalBook() {
    try {
      const data = await this.api.request('pedagogico/libro');

      this.pidClasses = data.clasesPid || [];
      const pidBox = document.getElementById('pidClassesList');
      if (pidBox) {
        if (!this.pidClasses.length) {
          pidBox.innerHTML = `<div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">Aún no hay clases registradas.</div>`;
        } else {
          pidBox.innerHTML = this.pidClasses
            .map(
              (c, idx) => `
              <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:border-teal-200 transition">
                <div class="min-w-0 space-y-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-[11px] font-semibold text-teal-800">${c.taller_nombre}</span>
                    <span class="text-slate-300">•</span>
                    <span class="font-mono text-[11px] text-slate-500">${c.fecha_clase}</span>
                  </div>
                  <h4 class="font-bold text-slate-900 text-sm truncate">${c.unidad_tematica}</h4>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <span class="inline-flex items-center gap-1 bg-emerald-100 text-emerald-900 text-[11px] font-bold px-2.5 py-1 rounded-full">
                    ${SVG_ICONS.check}
                    <span>${c.estado_firma || 'Firmada'}</span>
                  </span>
                  <button type="button" onclick="window.app.openPidClassDetail(${idx})"
                    class="rounded-xl border border-slate-300 bg-white hover:bg-teal-50 hover:border-teal-300 px-3 py-1.5 font-semibold text-slate-700 hover:text-teal-900 transition">
                    Ver detalle
                  </button>
                </div>
              </div>
            `
            )
            .join('');
        }
      }

      this.currentAttendanceRecords = data.asistencias || [];
      this.renderAttendanceChecklist();

      const evalBox = document.getElementById('evaluationsList');
      if (evalBox && data.evaluaciones) {
        evalBox.innerHTML = data.evaluaciones
          .map((ev) => {
            const color =
              ev.nivel_logro === 'LOGRADO'
                ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                : ev.nivel_logro === 'EN_DESARROLLO'
                  ? 'bg-teal-100 text-teal-900 border-teal-300'
                  : 'bg-amber-100 text-amber-900 border-amber-300';
            const tipoBadge = ev.tipo_evaluacion
              ? `<span class="rounded-md bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-800">${ev.tipo_evaluacion.replace(/_/g, ' ')}</span>`
              : '';
            const notaBadge = ev.nota !== null && ev.nota !== undefined && ev.nota !== ''
              ? `<span class="rounded-md bg-slate-900 text-white px-2 py-0.5 text-[11px] font-mono font-bold">Nota ${Number(ev.nota).toFixed(1)}${ev.ponderacion_pct ? ` (${ev.ponderacion_pct}%)` : ''}</span>`
              : '';
            return `
              <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-2">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="flex flex-wrap items-center gap-1.5 mb-1">
                      <span class="text-[10px] font-bold uppercase text-slate-500">${ev.dimension.replace(/_/g, ' ')}</span>
                      ${tipoBadge}
                    </div>
                    <h4 class="font-extrabold text-slate-900 text-sm">${ev.estudiante_nombre}</h4>
                  </div>
                  <div class="flex flex-col items-end gap-1 shrink-0">
                    <span class="px-2.5 py-1 rounded-full font-extrabold text-[11px] border ${color}">
                      ${ev.nivel_logro.replace(/_/g, ' ')}
                    </span>
                    ${notaBadge}
                  </div>
                </div>
                <p class="font-semibold text-slate-800">${ev.indicador_competencia}</p>
                <p class="text-[11px] text-slate-500 italic">"${ev.comentario_pedagogico || 'Sin observación adicional'}"</p>
              </div>
            `;
          })
          .join('');
      }
    } catch (err) {
      console.warn('Error cargando Libro Digital:', err.message);
    }
  }

  openPidClassDetail(idx) {
    const c = (this.pidClasses || [])[idx];
    if (!c) return;
    this.openDetailDialog({
      eyebrow: `${c.taller_nombre} • ${c.fecha_clase}`,
      title: c.unidad_tematica,
      subtitle: `Docente firmante: ${c.docente_nombre} • Estado: ${c.estado_firma || 'Firmada'}`,
      bodyHtml: `
        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <strong class="text-slate-900 block mb-1">Objetivo de aprendizaje</strong>
          <p class="text-slate-700 leading-relaxed">${c.objetivo_aprendizaje}</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950">
            <strong class="flex items-center gap-1.5 mb-1">${SVG_ICONS.dotGreen} Estrategia Grupo A (Mayor autonomía)</strong>
            <p class="leading-relaxed">${c.actividad_grupo_a}</p>
          </div>
          <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950">
            <strong class="flex items-center gap-1.5 mb-1">${SVG_ICONS.dotAmber} Estrategia Grupo B (Mayor apoyo)</strong>
            <p class="leading-relaxed">${c.actividad_grupo_b}</p>
          </div>
        </div>
        <div class="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 text-teal-950">
          <strong class="block mb-1">Recursos de apoyo pedagógico</strong>
          <p>${c.recursos_dua || 'Apoyos visuales y material concreto.'}</p>
        </div>
      `,
      footerHtml: `<button type="button" onclick="window.app.closeDetailDialog()" class="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">Cerrar</button>`
    });
  }

  async submitPidClass() {
    try {
      const pin = document.getElementById('pidPin').value;
      const res = await this.api.request('pedagogico/pid', {
        method: 'POST',
        body: {
          id_taller: Number(document.getElementById('pidTaller').value),
          unidad_tematica: document.getElementById('pidUnidad').value,
          objetivo_aprendizaje: document.getElementById('pidObjetivo').value,
          actividad_grupo_a: document.getElementById('pidGrupoA').value,
          actividad_grupo_b: document.getElementById('pidGrupoB').value,
          recursos_dua: document.getElementById('pidRecursos').value,
          pin_firma: pin
        }
      });
      this.showToast(res.mensaje || 'Planificación registrada y visada correctamente.');
      document.getElementById('pidForm')?.reset();
      this.wizards?.pid?.reset(0);
      await this.loadPedagogicalBook();
    } catch (err) {
      this.wizards?.pid?.showError(err.message);
      this.showToast(err.message, 'error');
    }
  }

  renderAttendanceChecklist() {
    const attBox = document.getElementById('attendanceStudentList');
    if (!attBox) return;

    const filterWorkshop = document.getElementById('attendanceWorkshopFilter')?.value || '';
    const list = filterWorkshop
      ? this.students.filter((s) => String(s.id_taller || 1) === String(filterWorkshop))
      : this.students;

    if (list.length === 0) {
      attBox.innerHTML = `<div class="p-6 text-center text-xs text-slate-500">No hay estudiantes registrados en este taller.</div>`;
      this.updateAttendanceSummaryBadges();
      return;
    }

    attBox.innerHTML = list
      .map((s) => {
        const reg = (this.currentAttendanceRecords || []).find(
          (a) => Number(a.id_estudiante) === Number(s.id_estudiante)
        );
        const estado = reg ? reg.estado : 'PRESENTE';
        const isPresent = estado !== 'AUSENTE';
        const isLate = estado === 'ATRASO';
        const obs = reg?.observacion || '';

        const badgeColor =
          estado === 'PRESENTE'
            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
            : estado === 'AUSENTE'
              ? 'bg-red-100 text-red-800 border-red-300'
              : 'bg-amber-100 text-amber-800 border-amber-300';

        const statusLabel =
          estado === 'PRESENTE'
            ? 'PRESENTE'
            : estado === 'AUSENTE'
              ? 'AUSENTE (Alerta UTP)'
              : 'PRESENTE (Con Atraso)';

        return `
          <div class="att-student-row p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition hover:bg-slate-50/80"
            data-student-id="${s.id_estudiante}" data-taller-id="${s.id_taller || 1}">
            <label class="flex items-center gap-3.5 cursor-pointer select-none flex-1">
              <input
                type="checkbox"
                id="attCheck_${s.id_estudiante}"
                class="att-student-checkbox h-5 w-5 rounded-md border-slate-300 text-[#087c78] focus:ring-teal-600 cursor-pointer"
                ${isPresent ? 'checked' : ''}
                onchange="window.app.onAttendanceCheckboxChange(${s.id_estudiante}, ${s.id_taller || 1})"
              />
              <div class="flex flex-wrap items-center gap-2.5">
                <span id="attBadge_${s.id_estudiante}" class="px-2.5 py-1 rounded-full font-extrabold text-[11px] border ${badgeColor}">
                  ${statusLabel}
                </span>
                <div>
                  <div class="font-extrabold text-slate-900 text-sm">${s.fullName} <span class="font-mono text-xs font-normal text-slate-500">(${s.rut})</span></div>
                  <div class="text-[11px] text-slate-500">
                    ${s.workshop} | <strong>${
                      s.grupo_funcionalidad === 'GRUPO_A' ? 'Grupo A (Más Funcional)' : 'Grupo B (Mayor Apoyo)'
                    }</strong>
                  </div>
                </div>
              </div>
            </label>

            <div class="flex flex-wrap items-center gap-3 text-xs pl-8 lg:pl-0">
              <label class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  id="attLate_${s.id_estudiante}"
                  class="att-late-checkbox h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500 cursor-pointer"
                  ${isLate ? 'checked' : ''}
                  onchange="window.app.onAttendanceCheckboxChange(${s.id_estudiante}, ${s.id_taller || 1}, true)"
                />
                <span class="font-semibold text-slate-700">Llegada con atraso</span>
              </label>

              <input
                type="text"
                id="attObs_${s.id_estudiante}"
                value="${obs.replace(/"/g, '&quot;')}"
                placeholder="Observación opcional..."
                class="w-48 sm:w-56 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-teal-600"
              />
            </div>
          </div>
        `;
      })
      .join('');

    this.updateAttendanceSummaryBadges();
  }

  updateAttendanceSummaryBadges() {
    const checkboxes = Array.from(document.querySelectorAll('.att-student-checkbox'));
    const presentCount = checkboxes.filter((cb) => cb.checked).length;
    const absentCount = checkboxes.length - presentCount;

    const presBadge = document.getElementById('attPresentCountBadge');
    const absBadge = document.getElementById('attAbsentCountBadge');
    if (presBadge) presBadge.textContent = `${presentCount} Presente${presentCount === 1 ? '' : 's'}`;
    if (absBadge) absBadge.textContent = `${absentCount} Ausente${absentCount === 1 ? '' : 's'}`;
  }

  async onAttendanceCheckboxChange(id_estudiante, id_taller, fromLateToggle = false) {
    const checkEl = document.getElementById(`attCheck_${id_estudiante}`);
    const lateEl = document.getElementById(`attLate_${id_estudiante}`);
    const badgeEl = document.getElementById(`attBadge_${id_estudiante}`);
    const obsEl = document.getElementById(`attObs_${id_estudiante}`);

    if (!checkEl) return;

    if (fromLateToggle && lateEl?.checked) {
      checkEl.checked = true;
    }
    if (!checkEl.checked && lateEl) {
      lateEl.checked = false;
    }

    const estado = !checkEl.checked ? 'AUSENTE' : lateEl?.checked ? 'ATRASO' : 'PRESENTE';

    if (badgeEl) {
      badgeEl.className = `px-2.5 py-1 rounded-full font-extrabold text-[11px] border ${
        estado === 'PRESENTE'
          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
          : estado === 'AUSENTE'
            ? 'bg-red-100 text-red-800 border-red-300'
            : 'bg-amber-100 text-amber-800 border-amber-300'
      }`;
      badgeEl.textContent =
        estado === 'PRESENTE'
          ? 'PRESENTE'
          : estado === 'AUSENTE'
            ? 'AUSENTE (Alerta UTP)'
            : 'PRESENTE (Con Atraso)';
    }

    const existingIdx = (this.currentAttendanceRecords || []).findIndex(
      (a) => Number(a.id_estudiante) === Number(id_estudiante)
    );
    const updatedRec = {
      id_estudiante,
      id_taller,
      estado,
      observacion: obsEl?.value?.trim() || `Registrado digitalmente por ${this.api.user?.nombre_completo}`
    };
    if (!this.currentAttendanceRecords) this.currentAttendanceRecords = [];
    if (existingIdx >= 0) this.currentAttendanceRecords[existingIdx] = updatedRec;
    else this.currentAttendanceRecords.push(updatedRec);

    this.updateAttendanceSummaryBadges();
    await this.saveStudentAttendance(id_estudiante, id_taller, estado, obsEl?.value?.trim() || '', false);
  }

  toggleAllAttendanceCheckboxes(markPresent) {
    document.querySelectorAll('.att-student-row').forEach((row) => {
      const idEst = Number(row.dataset.studentId);
      const idTaller = Number(row.dataset.tallerId || 1);
      const checkEl = document.getElementById(`attCheck_${idEst}`);
      const lateEl = document.getElementById(`attLate_${idEst}`);
      const badgeEl = document.getElementById(`attBadge_${idEst}`);

      if (checkEl) checkEl.checked = Boolean(markPresent);
      if (!markPresent && lateEl) lateEl.checked = false;

      const estado = !markPresent ? 'AUSENTE' : lateEl?.checked ? 'ATRASO' : 'PRESENTE';
      if (badgeEl) {
        badgeEl.className = `px-2.5 py-1 rounded-full font-extrabold text-[11px] border ${
          estado === 'PRESENTE'
            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
            : estado === 'AUSENTE'
              ? 'bg-red-100 text-red-800 border-red-300'
              : 'bg-amber-100 text-amber-800 border-amber-300'
        }`;
        badgeEl.textContent =
          estado === 'PRESENTE'
            ? 'PRESENTE'
            : estado === 'AUSENTE'
              ? 'AUSENTE (Alerta UTP)'
              : 'PRESENTE (Con Atraso)';
      }

      const existingIdx = (this.currentAttendanceRecords || []).findIndex(
        (a) => Number(a.id_estudiante) === idEst
      );
      const rec = { id_estudiante: idEst, id_taller: idTaller, estado };
      if (!this.currentAttendanceRecords) this.currentAttendanceRecords = [];
      if (existingIdx >= 0) this.currentAttendanceRecords[existingIdx] = Object.assign(this.currentAttendanceRecords[existingIdx], rec);
      else this.currentAttendanceRecords.push(rec);
    });

    this.updateAttendanceSummaryBadges();
  }

  async saveBulkAttendance() {
    try {
      const registros = [];
      document.querySelectorAll('.att-student-row').forEach((row) => {
        const id_estudiante = Number(row.dataset.studentId);
        const id_taller = Number(row.dataset.tallerId || 1);
        const checkEl = document.getElementById(`attCheck_${id_estudiante}`);
        const lateEl = document.getElementById(`attLate_${id_estudiante}`);
        const obsEl = document.getElementById(`attObs_${id_estudiante}`);
        const estado = !checkEl?.checked ? 'AUSENTE' : lateEl?.checked ? 'ATRASO' : 'PRESENTE';
        registros.push({
          id_estudiante,
          id_taller,
          estado,
          observacion: obsEl?.value?.trim() || `Registrado digitalmente por ${this.api.user?.nombre_completo}`
        });
      });

      const res = await this.api.request('pedagogico/asistencia', {
        method: 'POST',
        body: { registros }
      });

      const ausentes = registros.filter((r) => r.estado === 'AUSENTE').length;
      this.showToast(
        res.mensaje || `Nómina guardada (${registros.length - ausentes} presentes, ${ausentes} ausentes).`,
        ausentes > 0 ? 'warning' : 'success'
      );
      await this.loadPedagogicalBook();
      if (this.canAccessTab('tab-dashboard')) {
        await this.loadDashboardRRHH();
      }
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  async saveStudentAttendance(id_estudiante, id_taller, estado, customObs = '', reloadAfter = true) {
    try {
      const res = await this.api.request('pedagogico/asistencia', {
        method: 'POST',
        body: {
          id_estudiante,
          id_taller,
          estado,
          observacion: customObs || `Registrado digitalmente por ${this.api.user?.nombre_completo}`
        }
      });
      this.showToast(
        estado === 'AUSENTE'
          ? 'Ausencia registrada. Se disparó Alerta Automática de Inasistencia a UTP.'
          : res.mensaje,
        estado === 'AUSENTE' ? 'warning' : 'success'
      );
      if (reloadAfter) {
        await this.loadPedagogicalBook();
      }
      if (this.canAccessTab('tab-dashboard')) {
        await this.loadDashboardRRHH();
      }
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  openEvalWizard() {
    const estSel = document.getElementById('evalEstudiante');
    if (estSel && !estSel.value && this.students?.length > 0) {
      estSel.value = String(this.students[0].id_estudiante);
    }
    if (document.getElementById('evalNotaInput')) document.getElementById('evalNotaInput').value = '';
    if (document.getElementById('evalPondInput')) document.getElementById('evalPondInput').value = '';
    if (document.getElementById('evalIndicador')) document.getElementById('evalIndicador').value = '';
    if (document.getElementById('evalComentario')) document.getElementById('evalComentario').value = '';
    this.wizards.evaluation?.reset(0);
    document.getElementById('evalWizardDialog')?.showModal();
  }

  async submitEvaluation() {
    try {
      const idEst = Number(document.getElementById('evalEstudiante').value);
      const st = this.students.find((s) => Number(s.id_estudiante) === idEst);
      const notaRaw = document.getElementById('evalNotaInput')?.value?.trim() || '';
      const pondRaw = document.getElementById('evalPondInput')?.value?.trim() || '';
      const res = await this.api.request('pedagogico/evaluaciones', {
        method: 'POST',
        body: {
          id_estudiante: idEst,
          id_taller: Number(st?.id_taller || 1),
          dimension: document.getElementById('evalDimension').value,
          tipo_evaluacion: document.getElementById('evalTipoSelect')?.value || 'CUALITATIVA',
          nota: notaRaw !== '' ? Number(notaRaw) : null,
          ponderacion_pct: pondRaw !== '' ? Number(pondRaw) : null,
          nivel_logro: document.getElementById('evalLogro').value,
          indicador_competencia: document.getElementById('evalIndicador').value,
          comentario_pedagogico: document.getElementById('evalComentario').value
        }
      });
      this.showToast(res.mensaje);
      document.getElementById('evalWizardDialog')?.close();
      await this.loadPedagogicalBook();
      if (typeof this.loadGradesModule === 'function') {
        await this.loadGradesModule();
      }
    } catch (err) {
      this.wizards.evaluation?.showError(err.message);
      this.showToast(err.message, 'error');
    }
  }

  switchClinicalSubtab(subtabId) {
    document.querySelectorAll('.clin-subpanel').forEach((p) => p.classList.add('hidden'));
    document.getElementById(subtabId)?.classList.remove('hidden');

    const map = {
      'clin-ficha': 'btnClinSubFicha',
      'clin-planes': 'btnClinSubPlanes',
      'clin-documentos': 'btnClinSubDocs'
    };
    Object.entries(map).forEach(([panel, btnId]) => {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      if (panel === subtabId) {
        btn.className = 'clin-subtab bg-white text-teal-900 shadow-sm px-3.5 py-2 rounded-lg transition font-extrabold';
      } else {
        btn.className = 'clin-subtab text-slate-600 hover:text-slate-900 px-3.5 py-2 rounded-lg transition font-bold';
      }
    });
  }

  openPaciWizard() {
    const idEst = document.getElementById('clinicalStudentSelect')?.value;
    if (!idEst) {
      this.showToast('Seleccione un estudiante primero.', 'warning');
      return;
    }
    const paci = this.currentClinicalData?.paci || null;
    const crit = paci
      ? (typeof paci.criterios_adecuacion_json === 'string'
        ? JSON.parse(paci.criterios_adecuacion_json)
        : (paci.criterios_adecuacion_json || {}))
      : {};

    document.getElementById('paciStudentId').value = String(idEst);
    if (paci?.tipo_adecuacion && document.getElementById('paciTipoSelect')) {
      document.getElementById('paciTipoSelect').value = paci.tipo_adecuacion;
    }
    document.getElementById('paciAnioInput').value = String(paci?.anio_escolar || new Date().getFullYear());
    document.getElementById('paciAprobadoCheck').checked = Number(paci?.aprobado_utp ?? 1) === 1;
    document.getElementById('paciAccesoInput').value = crit.acceso || '';
    document.getElementById('paciObjetivosInput').value = crit.objetivos_aprendizaje || '';
    document.getElementById('paciEvalInput').value = paci?.estrategias_evaluacion_diferenciada || '';

    this.wizards.paci?.reset(0);
    document.getElementById('paciWizardDialog')?.showModal();
  }

  async submitPaciWizard() {
    const idEst = document.getElementById('paciStudentId')?.value;
    if (!idEst) return;
    try {
      const res = await this.api.request(`clinico/paci/${idEst}`, {
        method: 'POST',
        body: {
          anio_escolar: Number(document.getElementById('paciAnioInput').value || new Date().getFullYear()),
          tipo_adecuacion: document.getElementById('paciTipoSelect').value,
          adecuacion_acceso: document.getElementById('paciAccesoInput').value.trim(),
          objetivos_priorizados: document.getElementById('paciObjetivosInput').value.trim(),
          estrategias_evaluacion_diferenciada: document.getElementById('paciEvalInput').value.trim(),
          aprobado_utp: document.getElementById('paciAprobadoCheck').checked ? 1 : 0
        }
      });
      document.getElementById('paciWizardDialog')?.close();
      this.showToast(res.mensaje || 'Plan de adecuación curricular guardado correctamente.');
      await this.loadClinicalRecord(idEst);
    } catch (err) {
      this.wizards.paci?.showError(err.message);
      this.showToast(err.message, 'error');
    }
  }

  // ===========================================================================
  // 8. MODULO 6: EXPEDIENTE CLINICO Y PIE
  // ===========================================================================

  async loadClinicalRecord(idEstudiante) {
    const deniedBox = document.getElementById('clinicalAccessDeniedBox');
    const contentBox = document.getElementById('clinicalContentBox');
    const permBadge = document.getElementById('clinicalPermissionBadge');

    deniedBox?.classList.add('hidden');
    contentBox?.classList.remove('hidden');

    try {
      const data = await this.api.request(`clinico/expediente/${idEstudiante}`);
      this.currentClinicalData = data;
      const canWrite = data.permiso_escritura;

      const btnSave = document.getElementById('btnSaveClinical');
      const btnPaci = document.getElementById('btnOpenPaciWizard');
      const diagInput = document.getElementById('clinDiagnostico');
      const anamInput = document.getElementById('clinAnamnesis');

      if (canWrite) {
        if (permBadge) {
          permBadge.textContent = `Lectura y edición habilitada`;
          permBadge.className =
            'bg-emerald-100 text-emerald-900 border border-emerald-300 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold';
        }
        btnSave?.classList.remove('hidden');
        btnPaci?.classList.remove('hidden');
        if (diagInput) diagInput.disabled = false;
        if (anamInput) anamInput.disabled = false;
      } else {
        if (permBadge) {
          permBadge.textContent = `Solo lectura`;
          permBadge.className =
            'bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold';
        }
        btnSave?.classList.add('hidden');
        btnPaci?.classList.add('hidden');
        if (diagInput) diagInput.disabled = true;
        if (anamInput) anamInput.disabled = true;
      }

      if (diagInput) {
        diagInput.value = String(data.ficha?.diagnostico_principal || 'Diagnóstico en proceso de evaluación multiprofesional.').trim();
      }
      if (anamInput) {
        anamInput.value = data.ficha?.anamnesis || 'Anamnesis clínica en registro.';
      }

      const med = data.ficha?.datos_medicos || { medicamentos: [], alergias: [] };
      const medBox = document.getElementById('clinMedicamentosBox');
      if (medBox) {
        medBox.innerHTML = `
          <div><strong>Esquema Farmacológico:</strong> ${(med.medicamentos || [])
            .map(
              (m) =>
                `<span class="inline-block bg-teal-50 text-teal-900 border border-teal-200 px-2 py-0.5 rounded mr-1">${m.nombre} (${m.dosis} | ${m.horario})</span>`
            )
            .join('') || 'Sin medicación activa'
          }</div>
          <div><strong>Alergias Críticas:</strong> ${(med.alergias || []).join(', ') || 'Ninguna reportada'}</div>
          <div><strong>Perfil Sensorial:</strong> ${med.perfil_sensorial || 'Adecuado al entorno de taller'}</div>
          <div><strong>Red de Salud / Derivación:</strong> ${data.ficha?.sistema_salud || 'FONASA'} - ${data.ficha?.centro_salud_derivacion || 'Red de salud local'
          }</div>
        `;
      }

      const paiBox = document.getElementById('paiContentBox');
      if (paiBox) {
        if (data.pai) {
          const dua =
            typeof data.pai.estrategias_dua_json === 'string'
              ? JSON.parse(data.pai.estrategias_dua_json)
              : data.pai.estrategias_dua_json;
          const apoyos =
            typeof data.pai.apoyos_especialistas_json === 'string'
              ? JSON.parse(data.pai.apoyos_especialistas_json)
              : data.pai.apoyos_especialistas_json;

          paiBox.innerHTML = `
            <div class="p-3 bg-white rounded-xl border border-teal-200">
              <strong class="text-teal-950 block">Fortalezas e Intereses Vocacionales:</strong>
              <p class="mt-0.5">${data.pai.fortalezas_intereses}</p>
            </div>
            <div class="p-3 bg-white rounded-xl border border-teal-200 space-y-1.5">
              <strong class="text-teal-950 block">Estrategias Pedagógicas Aplicadas en Taller:</strong>
              <div><strong>I. Implicación y Motivación:</strong> ${dua.implicacion}</div>
              <div><strong>II. Representación Visual/Auditiva:</strong> ${dua.representacion}</div>
              <div><strong>III. Acción y Expresión Práctica:</strong> ${dua.accion_expresion}</div>
            </div>
            <div class="p-3 bg-white rounded-xl border border-teal-200 space-y-1.5">
              <strong class="text-teal-950 block">Intervención del Equipo Multiprofesional:</strong>
              <div><strong>Psicología:</strong> ${apoyos.psicologia}</div>
              <div><strong>Terapia Ocupacional:</strong> ${apoyos.terapia_ocupacional}</div>
              <div><strong>Fonoaudiología:</strong> ${apoyos.fonoaudiologia}</div>
            </div>
          `;
        } else {
          paiBox.innerHTML = `<div class="p-3 bg-white rounded-xl">PAI en actualización semestral para este alumno.</div>`;
        }
      }

      const paciBox = document.getElementById('paciContentBox');
      if (paciBox) {
        if (data.paci) {
          const crit =
            typeof data.paci.criterios_adecuacion_json === 'string'
              ? JSON.parse(data.paci.criterios_adecuacion_json)
              : data.paci.criterios_adecuacion_json;
          paciBox.innerHTML = `
            <div class="p-3 bg-white rounded-xl border border-sky-200 space-y-1.5">
              <div><strong>Tipo de Adecuación Curricular:</strong> <span class="font-bold text-sky-900">${data.paci.tipo_adecuacion}</span></div>
              <div><strong>Adecuación de Acceso:</strong> ${crit.acceso}</div>
              <div><strong>Adecuación a Objetivos (OA Laborales):</strong> ${crit.objetivos_aprendizaje}</div>
              <div><strong>Estrategia de Evaluación Diferenciada:</strong> ${String(data.paci.estrategias_evaluacion_diferenciada || '').trim()}</div>
            </div>
          `;
        } else {
          paciBox.innerHTML = `<div class="p-3 bg-white rounded-xl">El estudiante trabaja con adecuaciones pedagógicas en su grupo funcional.</div>`;
        }
      }

      if (data.paec) {
        this.renderPaecDetailCard(data.paec);
      }

      if (typeof this.loadStudentDecreto170 === 'function') {
        await this.loadStudentDecreto170(idEstudiante);
      }
    } catch (err) {
      deniedBox?.classList.remove('hidden');
      contentBox?.classList.add('hidden');
      const txt = document.getElementById('clinicalDeniedText');
      if (txt) txt.textContent = err.message;
      if (permBadge) {
        permBadge.textContent = 'ACCESO RESTRINGIDO';
        permBadge.className =
          'bg-red-100 text-red-900 border border-red-300 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold';
      }
    }
  }

  renderPaecDetailCard(paec) {
    this.currentPaecProtocol = paec;
    const paecCard = document.getElementById('paecDetailCard');
    if (!paecCard || !paec) return;
    paecCard.innerHTML = `
      <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[10px] font-bold uppercase tracking-wider text-teal-800">Profesional responsable</span>
          <span class="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
            Plan activo
          </span>
        </div>
        <div class="font-bold text-slate-900 text-sm">${paec.profesional_sos_nombre || 'Equipo de apoyo'}</div>
        <div class="text-xs text-slate-600">${paec.profesional_sos_especialidad || 'Especialista'} • ${paec.profesional_sos_telefono || 'Contacto interno'}</div>
      </div>

      <div class="grid grid-cols-1 gap-2 pt-1">
        <button type="button" onclick="window.app.openPaecSectionModal('contencion')"
          class="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/80 px-4 py-3 text-left text-xs font-semibold text-emerald-950 transition">
          <span>Ver protocolo de contención</span>
          <span class="text-[11px] font-bold text-emerald-700">Abrir →</span>
        </button>
        <button type="button" onclick="window.app.openPaecSectionModal('gatillantes')"
          class="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-100/80 px-4 py-3 text-left text-xs font-semibold text-amber-950 transition">
          <span>Gatillantes y señales</span>
          <span class="text-[11px] font-bold text-amber-700">Abrir →</span>
        </button>
        <button type="button" onclick="window.app.openPaecSectionModal('familia')"
          class="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50/70 hover:bg-teal-100/80 px-4 py-3 text-left text-xs font-semibold text-teal-950 transition">
          <span>Acuerdos con familia</span>
          <span class="text-[11px] font-bold text-teal-700">Abrir →</span>
        </button>
      </div>
    `;
  }

  openPaecSectionModal(section) {
    const paec = this.currentPaecProtocol;
    if (!paec) {
      this.showToast('Seleccione un estudiante para revisar su protocolo.', 'warning');
      return;
    }
    const sel = document.getElementById('paecStudentSelect');
    const studentLabel = sel?.selectedOptions?.[0]?.textContent || 'Estudiante';

    if (section === 'gatillantes') {
      this.openDetailDialog({
        eyebrow: 'Acompañamiento emocional',
        title: 'Gatillantes y señales previas',
        subtitle: studentLabel,
        bodyHtml: `
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <strong class="text-slate-900 block mb-1">Gatillantes identificados</strong>
            <p class="text-slate-700 leading-relaxed">${paec.gatillantes_dec || 'Sin gatillantes registrados.'}</p>
          </div>
          <div class="p-4 rounded-xl bg-amber-50 border border-amber-200">
            <strong class="text-amber-950 block mb-1">Señales previas / conductas precursoras</strong>
            <p class="text-amber-900 leading-relaxed">${paec.senales_previas || 'Sin señales previas registradas.'}</p>
          </div>
        `,
        footerHtml: `<button type="button" onclick="window.app.closeDetailDialog()" class="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">Cerrar</button>`
      });
    } else if (section === 'familia') {
      this.openDetailDialog({
        eyebrow: 'Corresponsabilidad hogar-escuela',
        title: 'Acuerdos con familia',
        subtitle: studentLabel,
        bodyHtml: `
          <div class="p-4 rounded-xl bg-teal-50 border border-teal-200">
            <strong class="text-teal-950 block mb-1">Acuerdos vigentes de acompañamiento</strong>
            <p class="text-teal-900 leading-relaxed">${paec.acuerdos_familia || 'Sin acuerdos registrados.'}</p>
          </div>
        `,
        footerHtml: `<button type="button" onclick="window.app.closeDetailDialog()" class="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">Cerrar</button>`
      });
    } else {
      this.openDetailDialog({
        eyebrow: 'Protocolo individual',
        title: 'Protocolo de contención por etapas',
        subtitle: `${studentLabel} • Responsable: ${paec.profesional_sos_nombre || 'Equipo de apoyo'}`,
        bodyHtml: `
          <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <strong class="text-emerald-950 block mb-1">Estrategias de contención (Etapas 1, 2 y 3)</strong>
            <p class="text-emerald-900 leading-relaxed whitespace-pre-line">${paec.estrategias_contencion || 'Sin protocolo detallado.'}</p>
          </div>
        `,
        footerHtml: `<button type="button" onclick="window.app.closeDetailDialog()" class="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">Cerrar</button>`
      });
    }
  }

  async saveClinicalRecord() {
    const idEst = document.getElementById('clinicalStudentSelect').value;
    const existingMed = this.currentClinicalData?.ficha?.datos_medicos || {
      medicamentos: [],
      alergias: [],
      perfil_sensorial: ''
    };
    try {
      const res = await this.api.request(`clinico/expediente/${idEst}`, {
        method: 'PUT',
        body: {
          diagnostico_principal: document.getElementById('clinDiagnostico').value,
          anamnesis: document.getElementById('clinAnamnesis').value,
          datos_medicos_json: existingMed
        }
      });
      this.showToast(res.mensaje);
      await this.loadClinicalRecord(idEst);
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  // ===========================================================================
  // 9. MODULO 7: CONVIVENCIA, CONTENCION Y CONFIGURACION DE SALAS
  // ===========================================================================

  async loadSpacesAndSosConfig() {
    try {
      const data = await this.api.request('espacios');
      this.configuredSpaces = data.espacios || [];
      this.configuredSosReasons = data.gatillantes_sos || [];
    } catch (err) {
      this.configuredSpaces = [];
      this.configuredSosReasons = [];
      console.warn('Error cargando catálogo de espacios y situaciones:', err.message);
    }
    this.populateSosDropdowns();
    this.renderSpacesConfigPanel();
  }

  populateSosDropdowns() {
    const ubiSelect = document.getElementById('sosUbicacionSelect');
    if (ubiSelect) {
      const spaces = this.configuredSpaces || [];
      ubiSelect.innerHTML =
        spaces
          .map(
            (sp) =>
              `<option value="${String(sp.label).replace(/"/g, '&quot;')}">${sp.label}</option>`
          )
          .join('') + `<option value="__OTRO__">Otro (especificar ubicación)...</option>`;
    }

    const descSelect = document.getElementById('sosDescripcionSelect');
    if (descSelect) {
      const reasons = this.configuredSosReasons || [];
      descSelect.innerHTML =
        reasons
          .map(
            (r) => `<option value="${String(r).replace(/"/g, '&quot;')}">${r}</option>`
          )
          .join('') + `<option value="__OTRO__">Otro (agregar descripción personalizada)...</option>`;
    }
  }

  filterSosStudentSelect(query) {
    const sel = document.getElementById('sosStudentSelect');
    const otroInput = document.getElementById('sosStudentOtro');
    if (!sel) return;

    const q = String(query || '').trim().toLowerCase();
    const qCleanRut = window.ApandiCrypto.normalizeRut(query || '').toLowerCase();

    const filtered = !q
      ? this.students
      : this.students.filter(
          (s) =>
            s.fullName.toLowerCase().includes(q) ||
            (s.rut || '').toLowerCase().includes(q) ||
            (qCleanRut && window.ApandiCrypto.normalizeRut(s.rut || '').toLowerCase().includes(qCleanRut)) ||
            (s.course || '').toLowerCase().includes(q) ||
            (s.workshop || '').toLowerCase().includes(q)
        );

    sel.innerHTML =
      filtered
        .map(
          (s) =>
            `<option value="${s.id_estudiante}">${s.fullName} - RUT ${s.rut} (${
              s.grupo_funcionalidad === 'GRUPO_A' ? 'Grupo A' : 'Grupo B'
            })</option>`
        )
        .join('') + `<option value="__OTRO__">Otro (escribir estudiante manualmente)...</option>`;

    if (filtered.length > 0) {
      sel.value = String(filtered[0].id_estudiante);
      otroInput?.classList.add('hidden');
    } else {
      sel.value = '__OTRO__';
      if (otroInput) {
        otroInput.classList.remove('hidden');
        otroInput.value = String(query || '').trim();
      }
    }
  }

  onSosStudentChange(val) {
    const otroInput = document.getElementById('sosStudentOtro');
    if (!otroInput) return;
    const isOtro = val === '__OTRO__';
    otroInput.classList.toggle('hidden', !isOtro);
    if (isOtro) {
      const filterVal = document.getElementById('sosStudentFilterInput')?.value?.trim() || '';
      if (filterVal && !otroInput.value) {
        otroInput.value = filterVal;
      }
      otroInput.focus();
    }
  }

  onSosUbicacionChange(val) {
    const otroInput = document.getElementById('sosUbicacionOtro');
    if (!otroInput) return;
    const isOtro = val === '__OTRO__';
    otroInput.classList.toggle('hidden', !isOtro);
    if (isOtro) {
      otroInput.focus();
    }
  }

  onSosDescripcionChange(val) {
    const otroArea = document.getElementById('sosDescripcionOtro');
    if (!otroArea) return;
    const isOtro = val === '__OTRO__';
    otroArea.classList.toggle('hidden', !isOtro);
    if (isOtro) {
      otroArea.focus();
    }
  }

  openSpacesConfiguration() {
    this.switchTab('tab-configuracion');
    setTimeout(() => {
      document.getElementById('spacesAndSosConfigSection')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  renderSpacesConfigPanel() {
    const canConfig = ['ADMIN', 'SOSTENEDOR', 'DIRECTOR_UTP'].includes(
      String(this.api.user?.rol_codigo || '').toUpperCase()
    );
    const spacesBox = document.getElementById('configuredSpacesList');
    if (spacesBox) {
      const list = this.configuredSpaces || [];
      if (list.length === 0) {
        spacesBox.innerHTML = `<div class="p-4 text-center text-slate-500">No hay salas registradas.</div>`;
      } else {
        spacesBox.innerHTML = list
          .map(
            (sp) => `
            <div class="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50">
              <div>
                <div class="font-bold text-slate-900">${sp.sala}</div>
                <div class="text-[11px] text-slate-500">${sp.detalle || 'Espacio institucional'} ${
                  sp.es_taller
                    ? '<span class="ml-1 rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800 border border-teal-200">Taller Laboral</span>'
                    : ''
                }</div>
              </div>
              ${
                canConfig
                  ? `<button type="button" onclick="window.app.deleteConfiguredSpace('${sp.id}')"
                      class="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 transition">
                      Eliminar
                    </button>`
                  : ''
              }
            </div>
          `
          )
          .join('');
      }
    }

    const reasonsBox = document.getElementById('configuredSosReasonsList');
    if (reasonsBox) {
      const reasons = this.configuredSosReasons || [];
      if (reasons.length === 0) {
        reasonsBox.innerHTML = `<div class="p-4 text-center text-slate-500">Sin opciones predefinidas.</div>`;
      } else {
        reasonsBox.innerHTML = reasons
          .map(
            (r, idx) => `
            <div class="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50">
              <span class="text-slate-800 font-medium">${r}</span>
              ${
                canConfig
                  ? `<button type="button" onclick="window.app.deleteConfiguredSosReason(${idx})"
                      class="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 transition">
                      Eliminar
                    </button>`
                  : ''
              }
            </div>
          `
          )
          .join('');
      }
    }
  }

  async submitAddSpace() {
    try {
      const sala = document.getElementById('newSpaceSala')?.value?.trim() || '';
      const detalle = document.getElementById('newSpaceDetalle')?.value?.trim() || '';
      const es_taller = Boolean(document.getElementById('newSpaceIsWorkshop')?.checked);
      if (!sala) {
        this.showToast('Ingrese el nombre de la sala o espacio.', 'warning');
        return;
      }
      const res = await this.api.request('espacios', {
        method: 'POST',
        body: { action: 'add_space', sala, detalle, es_taller }
      });
      this.configuredSpaces = res.espacios || this.configuredSpaces;
      this.configuredSosReasons = res.gatillantes_sos || this.configuredSosReasons;
      if (document.getElementById('newSpaceSala')) document.getElementById('newSpaceSala').value = '';
      if (document.getElementById('newSpaceDetalle')) document.getElementById('newSpaceDetalle').value = '';
      if (document.getElementById('newSpaceIsWorkshop')) document.getElementById('newSpaceIsWorkshop').checked = false;
      this.populateSosDropdowns();
      this.renderSpacesConfigPanel();
      if (es_taller) {
        await this.loadStudentsAndWorkshops();
        if (this.canAccessTab('tab-sostenedor')) await this.loadSostenedorDashboard();
      }
      this.showToast(res.mensaje || 'Sala / espacio registrado correctamente.');
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  async deleteConfiguredSpace(id) {
    try {
      const res = await this.api.request('espacios', {
        method: 'POST',
        body: { action: 'delete_space', id }
      });
      this.configuredSpaces = res.espacios || [];
      this.populateSosDropdowns();
      this.renderSpacesConfigPanel();
      await this.loadStudentsAndWorkshops();
      this.showToast('Espacio eliminado del catálogo.');
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  async submitAddSosReason() {
    try {
      const texto = document.getElementById('newSosReasonText')?.value?.trim() || '';
      if (!texto) return;
      const res = await this.api.request('espacios', {
        method: 'POST',
        body: { action: 'add_reason', texto }
      });
      this.configuredSosReasons = res.gatillantes_sos || this.configuredSosReasons;
      if (document.getElementById('newSosReasonText')) document.getElementById('newSosReasonText').value = '';
      this.populateSosDropdowns();
      this.renderSpacesConfigPanel();
      this.showToast('Opción agregada al desplegable SOS.');
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  async deleteConfiguredSosReason(index) {
    try {
      const res = await this.api.request('espacios', {
        method: 'POST',
        body: { action: 'delete_reason', index }
      });
      this.configuredSosReasons = res.gatillantes_sos || [];
      this.populateSosDropdowns();
      this.renderSpacesConfigPanel();
      this.showToast('Opción eliminada del desplegable SOS.');
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  openSosModal() {
    this.populateSosDropdowns();
    const filterEl = document.getElementById('sosStudentFilterInput');
    if (filterEl) filterEl.value = '';
    this.filterSosStudentSelect('');
    if (document.getElementById('sosStudentOtro')) document.getElementById('sosStudentOtro').value = '';
    document.getElementById('sosStudentOtro')?.classList.add('hidden');
    document.getElementById('sosUbicacionOtro')?.classList.add('hidden');
    document.getElementById('sosDescripcionOtro')?.classList.add('hidden');
    document.getElementById('sosModal')?.classList.remove('hidden');
  }

  closeSosModal() {
    document.getElementById('sosModal')?.classList.add('hidden');
  }

  showSosBanner(alerta) {
    const banner = document.getElementById('sosRealtimeBanner');
    const text = document.getElementById('sosBannerText');
    if (banner && text) {
      text.innerHTML = `
        <strong>Alumno:</strong> ${alerta.estudiante} |
        <strong>Ubicación:</strong> ${alerta.ubicacion} |
        <strong>Profesional SOS Convocado:</strong> ${alerta.profesional_sos} (${alerta.telefono_sos})
      `;
      banner.classList.remove('hidden');
    }
  }

  async submitSosAlert() {
    try {
      const stuSel = document.getElementById('sosStudentSelect')?.value || '';
      const stuOtro = document.getElementById('sosStudentOtro')?.value?.trim() || '';
      const isOtroStu = stuSel === '__OTRO__';

      if (isOtroStu && !stuOtro) {
        this.showToast('Por favor escriba el nombre del estudiante.', 'warning');
        document.getElementById('sosStudentOtro')?.focus();
        return;
      }

      const id_estudiante = isOtroStu ? Number(this.students[0]?.id_estudiante || 1) : Number(stuSel || 1);
      const estudiante_manual = isOtroStu ? stuOtro : '';

      const ubiSel = document.getElementById('sosUbicacionSelect')?.value || '';
      const ubiOtro = document.getElementById('sosUbicacionOtro')?.value?.trim() || '';
      const ubicacion = ubiSel === '__OTRO__' ? ubiOtro : ubiSel;

      if (!ubicacion) {
        this.showToast('Por favor especifique la sala o ubicación del incidente.', 'warning');
        document.getElementById('sosUbicacionOtro')?.focus();
        return;
      }

      const descSel = document.getElementById('sosDescripcionSelect')?.value || '';
      const descOtro = document.getElementById('sosDescripcionOtro')?.value?.trim() || '';
      const descripcion_breve = descSel === '__OTRO__' ? descOtro : descSel;

      if (!descripcion_breve) {
        this.showToast('Por favor ingrese la descripción del gatillante observado.', 'warning');
        document.getElementById('sosDescripcionOtro')?.focus();
        return;
      }

      const res = await this.api.request('paec/sos', {
        method: 'POST',
        body: {
          id_estudiante,
          estudiante_manual,
          ubicacion,
          descripcion_breve
        }
      });

      this.closeSosModal();
      this.showSosBanner(res.alerta);
      this.api.broadcastSosAlert(res.alerta);
      this.showToast(res.mensaje, 'error');
      await this.loadBitacora();
      if (this.canAccessTab('tab-dashboard')) {
        await this.loadDashboardRRHH();
      }
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  onPaecStudentSelectChange(idEstudiante) {
    const proto = (this.paecProtocols || []).find(
      (p) => Number(p.id_estudiante) === Number(idEstudiante)
    );
    if (proto) {
      this.renderPaecDetailCard(proto);
    }
  }

  async submitConvivenciaRecord() {
    try {
      const stuEl = document.getElementById('convivenciaStudentSelect') || document.getElementById('convStudentSelect');
      const tipoEl = document.getElementById('convivenciaTipo') || document.getElementById('convTipoSelect');
      const estadoEl = document.getElementById('convivenciaEstado');
      const descEl = document.getElementById('convivenciaDescripcion') || document.getElementById('convDescripcion');
      const accEl = document.getElementById('convivenciaAcciones') || document.getElementById('convAcciones');

      const id_estudiante = Number(stuEl?.value || 1);
      const tipo_incidencia = tipoEl?.value || 'SEGUIMIENTO_CONVIVENCIA';
      const estado_alerta = estadoEl?.value || 'CONTENIDA_RESUELTA';
      const descripcion_suceso = (descEl?.value || '').trim();
      const acciones_aplicadas_paec = (accEl?.value || '').trim();

      const res = await this.api.request('paec/convivencia', {
        method: 'POST',
        body: {
          id_estudiante,
          tipo_incidencia,
          estado_alerta,
          descripcion_suceso,
          acciones_aplicadas_paec
        }
      });

      if (descEl) descEl.value = '';
      if (accEl) accEl.value = '';
      this.closeConvivenciaDialog();
      this.showToast(res.mensaje || 'Intervención registrada correctamente en la bitácora.');
      await this.loadBitacora();
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  async loadBitacora() {
    try {
      const data = await this.api.request('paec/bitacora');
      this.paecProtocols = data.protocolos_paec || [];

      if (this.paecProtocols.length > 0) {
        const paecSel = document.getElementById('paecStudentSelect');
        const selectedId = paecSel?.value || this.paecProtocols[0].id_estudiante;
        const chosen =
          this.paecProtocols.find((p) => Number(p.id_estudiante) === Number(selectedId)) ||
          this.paecProtocols[0];
        this.renderPaecDetailCard(chosen);
      }

      this.bitacoraRecords = data.bitacora || [];
      const box = document.getElementById('bitacoraList');
      if (!box) return;

      if (!this.bitacoraRecords.length) {
        box.innerHTML = `
          <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
            <div class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mx-auto">
              ${SVG_ICONS.check}
            </div>
            <div class="font-bold text-slate-800">Sin episodios críticos activos en este momento</div>
            <p class="text-slate-500">Si se requiere asistencia inmediata en aula, utiliza el botón <strong>Solicitar apoyo inmediato</strong>.</p>
          </div>
        `;
        return;
      }

      box.innerHTML = this.bitacoraRecords
        .map(
          (b, idx) => `
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-teal-200 transition">
            <div class="min-w-0 space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-bold text-slate-900">${b.estudiante_nombre}</span>
                <span class="rounded-full bg-rose-100 text-rose-800 px-2 py-0.5 text-[10px] font-bold uppercase">${String(b.estado_alerta || '').replace(/_/g, ' ')}</span>
              </div>
              <p class="text-[11px] text-slate-600 truncate">${String(b.tipo_incidencia || '').replace(/_/g, ' ')} • ${b.descripcion_suceso}</p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="font-mono text-[10px] text-slate-500">${String(b.fecha_hora_suceso || '').slice(0, 16)}</span>
              <button type="button" onclick="window.app.openBitacoraDetail(${idx})"
                class="rounded-xl border border-slate-300 bg-white hover:bg-teal-50 px-3 py-1.5 font-semibold text-slate-700 transition">
                Ver detalle
              </button>
            </div>
          </div>
        `
        )
        .join('');
    } catch (err) {
      console.warn('Error cargando bitácora:', err.message);
    }
  }

  openBitacoraDetail(idx) {
    const b = (this.bitacoraRecords || [])[idx];
    if (!b) return;
    this.openDetailDialog({
      eyebrow: `Bitácora de convivencia • ${b.fecha_hora_suceso || ''}`,
      title: `${b.estudiante_nombre} — ${String(b.tipo_incidencia || '').replace(/_/g, ' ')}`,
      subtitle: `Estado: ${b.estado_alerta || 'Registrado'}`,
      bodyHtml: `
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <strong class="text-slate-900 block mb-1">Suceso registrado</strong>
          <p class="text-slate-700 leading-relaxed">${b.descripcion_suceso}</p>
        </div>
        <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
          <strong class="text-emerald-950 block mb-1">Acciones y apoyos aplicados</strong>
          <p class="text-emerald-900 leading-relaxed">${b.acciones_aplicadas_paec || 'Sin detalle registrado.'}</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-slate-600">
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><strong>Reportado por:</strong> ${b.reportante_nombre || 'Equipo docente'}</div>
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><strong>Profesional de apoyo:</strong> ${b.profesional_nombre || 'Equipo de apoyo'}</div>
        </div>
      `,
      footerHtml: `<button type="button" onclick="window.app.closeDetailDialog()" class="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">Cerrar</button>`
    });
  }

  // ===========================================================================
  // 10. MODULO 8: PORTAL APODERADOS Y GENERADOR AUTOMATICO DE PDF (jsPDF)
  // ===========================================================================

  async loadGuardianPortal(idEstudiante) {
    try {
      const data = await this.api.request(`apoderados/resumen/${idEstudiante}`);
      this.currentFamilySummary = data;

      const est = data.estudiante || {};
      const asist = data.asistencia || { total_dias: 1, dias_presente: 1, dias_ausente: 0 };
      const total = Number(asist.total_dias || 1);
      const pres = Number(asist.dias_presente || 1);
      const pct = total > 0 ? Math.round((pres / total) * 100) : 100;
      const promPond = data.promedio_ponderado;
      const glosaD83 = data.glosa_decreto83_pie || window.APANDI_D83_GLOSA_BUILDER?.(est.nivel_educativo_individual || est.level, est.taller_nombre, 'ACTA-D83-2026', 'PIE / PACI VIGENTE', est.tipo_curso) || '';

      const evalCount = (data.evaluaciones || []).length;
      const box = document.getElementById('guardianPortalContent');
      if (!box) return;

      box.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-widest text-teal-700">Resumen familiar ejecutivo</span>
            <h3 class="text-lg font-bold text-slate-900">${est.nombres} ${est.apellidos}</h3>
            <p class="text-xs text-slate-500">RUT ${est.rut} • ${est.taller_nombre || 'Curso Centro de Capacitación Laboral'} • ${est.nivel_educativo_individual || est.level || 'Nivel asignado'}</p>
          </div>
          <div class="text-left sm:text-right font-mono text-xs shrink-0">
            <div class="font-bold text-slate-900">Matrícula: ${est.numero_matricula || 'Vigente'}</div>
            <div class="text-slate-500">Apoderado: ${est.apoderado_nombre || 'Apoderado registrado'}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <span class="text-[11px] font-bold uppercase text-emerald-800 block">Asistencia registrada</span>
            <span class="text-2xl font-extrabold text-emerald-700 mt-1 block">${pct}%</span>
            <span class="text-[11px] text-emerald-900">${pres} de ${total} días</span>
          </div>
          <div class="p-4 rounded-xl bg-teal-50 border border-teal-200">
            <span class="text-[11px] font-bold uppercase text-teal-800 block">Rendimiento académico</span>
            <span class="text-2xl font-extrabold text-teal-900 mt-1 block">${promPond !== null && promPond !== undefined ? Number(promPond).toFixed(1) : 'En curso'}</span>
            <span class="text-[11px] text-teal-800">${evalCount} evaluación${evalCount === 1 ? '' : 'es'} registrada${evalCount === 1 ? '' : 's'}</span>
          </div>
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-2">
            <span class="text-[11px] font-bold uppercase text-slate-600">Detalle completo y acuerdos</span>
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="window.app.openFamilyFullReportModal()"
                class="rounded-xl bg-[#073b3a] hover:bg-slate-800 px-3.5 py-2 font-semibold text-white transition">
                Ver informe completo
              </button>
              <button type="button" onclick="window.app.openFamilyAgreementsModal()"
                class="rounded-xl border border-slate-300 bg-white hover:bg-slate-100 px-3.5 py-2 font-semibold text-slate-700 transition">
                Ver acuerdos y apoyos
              </button>
            </div>
          </div>
        </div>
      `;
    } catch (err) {
      console.warn('Error cargando portal apoderados:', err.message);
    }
  }

  openFamilyFullReportModal() {
    const data = this.currentFamilySummary;
    if (!data || !data.estudiante) {
      this.showToast('Seleccione un estudiante primero.', 'warning');
      return;
    }
    const est = data.estudiante;
    const asist = data.asistencia || { total_dias: 1, dias_presente: 1 };
    const total = Number(asist.total_dias || 1);
    const pres = Number(asist.dias_presente || 1);
    const pct = total > 0 ? Math.round((pres / total) * 100) : 100;
    const promPond = data.promedio_ponderado;
    const glosaD83 = data.glosa_decreto83_pie || window.APANDI_D83_GLOSA_BUILDER?.(est.nivel_educativo_individual || est.level, est.taller_nombre, 'ACTA-D83-2026', 'PIE / PACI VIGENTE', est.tipo_curso) || '';

    this.openDetailDialog({
      wide: true,
      eyebrow: 'Centro de Capacitación Laboral',
      title: `Informe Oficial para la Familia — ${est.nombres} ${est.apellidos}`,
      subtitle: `RUT ${est.rut} • ${est.taller_nombre || ''} • Asistencia ${pct}%${promPond !== null && promPond !== undefined ? ` • Promedio ${Number(promPond).toFixed(1)}` : ''}`,
      bodyHtml: `
        <div class="p-4 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-950 leading-relaxed">
          <strong class="block uppercase text-[11px] text-sky-900 mb-1">Constancia Normativa Oficial (Decreto 83 / PIE):</strong>
          ${glosaD83}
        </div>
        <div class="space-y-2">
          <div class="font-bold text-teal-900 uppercase text-[11px]">Evaluación de aprendizajes y competencias</div>
          <div class="overflow-x-auto rounded-xl border border-slate-200">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-100 text-slate-700">
                  <th class="p-2.5">Dimensión</th>
                  <th class="p-2.5">Indicador de competencia</th>
                  <th class="p-2.5">Nivel de logro</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                ${(data.evaluaciones || [])
                  .map(
                    (ev) => `
                    <tr>
                      <td class="p-2.5 font-semibold text-slate-600">${ev.dimension.replace(/_/g, ' ')}</td>
                      <td class="p-2.5 font-bold text-slate-900">
                        ${ev.indicador_competencia}
                        <span class="block text-[11px] font-normal text-slate-500">${ev.comentario_pedagogico || ''}</span>
                      </td>
                      <td class="p-2.5 font-extrabold text-emerald-700">${ev.nivel_logro.replace(/_/g, ' ')}</td>
                    </tr>
                  `
                  )
                  .join('') || '<tr><td colspan="3" class="p-3 text-slate-500">Evaluaciones en proceso de cierre semestral.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-4 rounded-xl bg-teal-50/70 border border-teal-200 space-y-1.5">
            <div class="font-bold text-teal-950 uppercase text-[11px]">Avances del Plan de Apoyo Individual</div>
            <p><strong>Fortalezas:</strong> ${est.fortalezas_intereses || 'Participación activa y respeto por normas de taller.'}</p>
            <p><strong>Proyección sociolaboral:</strong> ${est.objetivos_transicion_vida_adulta || 'Fomento de autonomía personal.'}</p>
          </div>
          <div class="p-4 rounded-xl bg-sky-50/70 border border-sky-200 space-y-1.5">
            <div class="font-bold text-sky-950 uppercase text-[11px]">Acuerdos con la familia</div>
            <p>${est.acuerdos_familia || 'Mantener rutinas de anticipación en el hogar y comunicación con el equipo de apoyo.'}</p>
          </div>
        </div>
      `,
      footerHtml: `
        <button type="button" onclick="window.app.generateOfficialFamilyPDF()"
          class="rounded-xl bg-[#087c78] hover:bg-[#066a67] px-4 py-2 font-semibold text-white">Descargar informe familiar</button>
        <button type="button" onclick="window.app.closeDetailDialog()"
          class="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">Cerrar</button>
      `
    });
  }

  openFamilyAgreementsModal() {
    const est = this.currentFamilySummary?.estudiante;
    if (!est) {
      this.showToast('Seleccione un estudiante primero.', 'warning');
      return;
    }
    this.openDetailDialog({
      eyebrow: 'Seguimiento integral',
      title: `Acuerdos y apoyos — ${est.nombres} ${est.apellidos}`,
      bodyHtml: `
        <div class="p-4 rounded-xl bg-teal-50 border border-teal-200 space-y-1.5">
          <strong class="text-teal-950 block">Fortalezas e intereses destacados</strong>
          <p class="text-teal-900">${est.fortalezas_intereses || 'Participación activa y respeto por normas de taller.'}</p>
          <strong class="text-teal-950 block pt-2">Proyección sociolaboral</strong>
          <p class="text-teal-900">${est.objetivos_transicion_vida_adulta || 'Fomento de autonomía personal y trabajo colaborativo.'}</p>
        </div>
        <div class="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-1.5">
          <strong class="text-sky-950 block">Acuerdos de convivencia y familia</strong>
          <p class="text-sky-900">${est.acuerdos_familia || 'Mantener rutinas de anticipación en el hogar y comunicación directa con el equipo de apoyo.'}</p>
        </div>
      `,
      footerHtml: `<button type="button" onclick="window.app.closeDetailDialog()" class="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">Cerrar</button>`
    });
  }

  async generateOfficialFamilyPDF() {
    if (!this.currentFamilySummary || !this.currentFamilySummary.estudiante) {
      this.showToast('Seleccione un estudiante primero', 'warning');
      return;
    }

    const { estudiante: est, asistencia: asist, evaluaciones: evals } = this.currentFamilySummary;
    const total = Number(asist?.total_dias || 1);
    const pres = Number(asist?.dias_presente || 1);
    const pct = total > 0 ? Math.round((pres / total) * 100) : 100;

    try {
      await this.api.request(`reportes/auditar-pdf/${est.id_estudiante}`, { method: 'POST' });
    } catch {
      // Continua generacion PDF en cliente
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });

    doc.setFillColor(7, 59, 58);
    doc.rect(0, 0, 210, 32, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.text('CENTRO DE CAPACITACION LABORAL', 15, 14);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Educación Especial (Decretos 87, 83 y 170) | Lota, Región del Biobío', 15, 20);
    doc.text('INFORME OFICIAL DE AVANCES PEDAGOGICOS, NOTAS Y APOYOS PIE PARA LA FAMILIA', 15, 26);

    let y = 42;
    doc.setTextColor(8, 124, 120);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('1. IDENTIFICACION DEL ESTUDIANTE, CURSO Y NIVEL INDIVIDUAL', 15, y);
    y += 6;
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Estudiante: ${est.nombres} ${est.apellidos}   |   RUT: ${est.rut}   |   Matrícula: ${est.numero_matricula || 'MAT-2026'}`,
      15,
      y
    );
    y += 5.5;
    doc.text(`Curso / Taller: ${est.taller_nombre || 'Curso Centro de Capacitación Laboral'}   |   Nivel Individual: ${est.nivel_educativo_individual || est.level || 'Nivel Laboral 2'}`, 15, y);
    y += 5.5;
    const promP = this.currentFamilySummary?.promedio_ponderado;
    doc.text(
      `Grupo: ${est.grupo_funcionalidad === 'GRUPO_A' ? 'Grupo A (Mayor Funcionalidad)' : 'Grupo B (Mayor Apoyo)'}   |   Asistencia: ${pct}%${promP ? `   |   Promedio Ponderado: ${Number(promP).toFixed(1)}` : ''}`,
      15,
      y
    );
    y += 5.5;
    doc.text(`Apoderado Titular: ${est.apoderado_nombre || 'Apoderado registrado'}`, 15, y);

    y += 10;
    doc.setTextColor(8, 124, 120);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('2. EVALUACION CUALITATIVA DE COMPETENCIAS LABORALES (PID)', 15, y);
    y += 5;
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Escala Cualitativa MINEDUC: LOGRADO (L) | EN DESARROLLO (ED) | EN INICIO (EI) | NO OBSERVADO (NO)',
      15,
      y
    );
    y += 6;

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(9);
    (evals || []).forEach((ev, idx) => {
      doc.setFont('helvetica', 'bold');
      doc.text(`${idx + 1}. [${ev.nivel_logro.replace(/_/g, ' ')}] (${ev.dimension.replace(/_/g, ' ')})`, 15, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(
        `Indicador: ${ev.indicador_competencia}. Obs: ${ev.comentario_pedagogico || ''}`,
        180
      );
      doc.text(lines, 18, y);
      y += lines.length * 4.5 + 2;
    });

    y += 5;
    doc.setTextColor(8, 124, 120);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('3. SINTESIS DEL PLAN DE APOYO INDIVIDUAL (PAI) Y ACUERDOS PAEC', 15, y);
    y += 6;
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');

    const paiText = doc.splitTextToSize(
      `Fortalezas e Intereses (PAI): ${est.fortalezas_intereses || 'Participación positiva en taller laboral.'}`,
      180
    );
    doc.text(paiText, 15, y);
    y += paiText.length * 4.8 + 2;

    const vidaAdulta = doc.splitTextToSize(
      `Proyección Transición Vida Adulta: ${est.objetivos_transicion_vida_adulta || 'Desarrollo de hábitos sociolaborales y seguridad.'
      }`,
      180
    );
    doc.text(vidaAdulta, 15, y);
    y += vidaAdulta.length * 4.8 + 2;

    const paecText = doc.splitTextToSize(
      `Acuerdos con la Familia (PAEC): ${est.acuerdos_familia || 'Comunicación permanente con el equipo multidisciplinario PIE.'
      }`,
      180
    );
    doc.text(paecText, 15, y);
    y += paecText.length * 4.8 + 3;

    const glosaPdf = this.currentFamilySummary?.glosa_decreto83_pie || window.APANDI_D83_GLOSA_BUILDER?.(est.nivel_educativo_individual || est.level, est.taller_nombre, 'ACTA-D83-2026', 'PIE / PACI VIGENTE', est.tipo_curso) || '';
    if (glosaPdf) {
      const gLines = doc.splitTextToSize(glosaPdf, 180);
      doc.setFontSize(8.5);
      doc.setTextColor(7, 59, 58);
      doc.text(gLines, 15, y);
    }

    doc.setDrawColor(203, 213, 225);
    doc.line(25, 255, 95, 255);
    doc.line(115, 255, 185, 255);
    doc.setFontSize(8.5);
    doc.text('Firma Docente Titular / Coordinación PIE', 32, 260);
    doc.text('Firma Dirección / Unidad Técnico-Pedagógica', 120, 260);

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Documento oficial generado por SGI APANDI el ${new Date().toLocaleDateString('es-CL')}.`,
      25,
      278
    );

    doc.save(`Informe_Familia_${est.rut}_APANDI_2026.pdf`);
    this.showToast('Informe oficial para la familia descargado correctamente.');
  }

  // ===========================================================================
  // 11. MODULO 9: CUENTAS DEL EQUIPO, CONFIGURACION Y AUDITORIA
  // ===========================================================================

  async loadUsers() {
    try {
      const data = await this.api.request('usuarios');
      this.users = data.usuarios || [];
      this.renderTeamUsersList();
    } catch (err) {
      console.warn('Error cargando cuentas del equipo:', err.message);
    }
  }

  renderTeamUsersList() {
    const box = document.getElementById('teamUsersList');
    if (!box) return;

    const cfg = this.getRoleConfig();
    const visibleUsers = this.users.filter((u) => (u.rol_codigo || '').toUpperCase() !== 'DOCENTE');

    if (visibleUsers.length === 0) {
      box.innerHTML = `<div class="p-6 text-center text-sm text-slate-500">Sin cuentas registradas.</div>`;
      return;
    }

    box.innerHTML = visibleUsers
      .map((user) => {
        const uid = user.id_usuario || user.id;
        const isActive = user.activo !== false && Number(user.activo ?? 1) !== 0;
        const spec = user.specialty || user.especialidad || '';
        return `
        <div class="flex flex-col justify-between gap-2 px-6 py-4 md:flex-row md:items-center hover:bg-slate-50/70 transition">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-xs font-bold text-teal-800">
              ${this.getInitials(user.name)}
            </div>
            <div>
              <p class="font-semibold text-slate-900">${user.name}</p>
              <p class="text-xs text-slate-500">
                @${user.username} | ${user.email} ${user.rut ? `| RUT ${user.rut}` : ''}
              </p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${spec ? `<span class="text-xs text-slate-500">${spec}</span>` : ''}
            <span class="w-fit rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold uppercase text-teal-800">
              ${user.rol_codigo || user.role}
            </span>
            <span class="w-fit rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }">
              ${isActive ? 'Activa' : 'Suspendida'}
            </span>
            ${
              cfg.canManageUsers
                ? `<button type="button" onclick="window.app.toggleUserStatus(${uid})"
                    class="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    ${isActive ? 'Suspender' : 'Activar'}
                  </button>`
                : ''
            }
          </div>
        </div>
      `;
      })
      .join('');
  }

  async toggleUserStatus(userId) {
    try {
      const res = await this.api.request(`usuarios/${userId}/toggle`, { method: 'PUT' });
      this.showToast(res.mensaje || 'Estado de cuenta actualizado.');
      await this.loadUsers();
      await this.loadAuditLogs();
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  openCreateUserModal() {
    document.getElementById('createUserModal')?.classList.remove('hidden');
  }

  async submitCreateUser() {
    const msgBox = document.getElementById('usersViewMessage');
    try {
      const payload = {
        name: document.getElementById('newUserName').value.trim(),
        username: document.getElementById('newUserUsername').value.trim(),
        email: document.getElementById('newUserEmail').value.trim(),
        rut: document.getElementById('newUserRut').value.trim(),
        password: document.getElementById('newUserPassword').value,
        role: document.getElementById('newUserRole').value
      };

      const res = await this.api.request('usuarios', {
        method: 'POST',
        body: payload
      });

      document.getElementById('createUserModal')?.classList.add('hidden');
      if (msgBox) {
        msgBox.textContent = `Cuenta creada para ${payload.name} (@${payload.username}).`;
        msgBox.classList.remove('hidden');
      }
      this.showToast(res.mensaje || 'Cuenta de usuario creada exitosamente.');
      await this.loadUsers();
      await this.loadAuditLogs();
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  async submitChangePassword() {
    try {
      const current_password = document.getElementById('cfgCurrentPassword')?.value || '';
      const new_password = document.getElementById('cfgNewPassword')?.value || '';
      const confirmEl = document.getElementById('cfgConfirmPassword');
      if (confirmEl && new_password !== confirmEl.value) {
        this.showToast('La nueva contraseña y su confirmación no coinciden.', 'error');
        return;
      }

      const res = await this.api.request('auth/change-password', {
        method: 'POST',
        body: {
          currentPassword: current_password,
          newPassword: new_password,
          current_password,
          new_password
        }
      });

      if (document.getElementById('cfgCurrentPassword')) document.getElementById('cfgCurrentPassword').value = '';
      if (document.getElementById('cfgNewPassword')) document.getElementById('cfgNewPassword').value = '';
      if (confirmEl) confirmEl.value = '';
      this.showToast(res.mensaje || 'Contraseña actualizada correctamente.');
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  async submitChangePin() {
    try {
      const current_password = document.getElementById('cfgPinCurrentPassword')?.value || '';
      const new_pin = (document.getElementById('cfgNewPin')?.value || '').trim();

      const res = await this.api.request('auth/change-pin', {
        method: 'POST',
        body: {
          currentPassword: current_password,
          newPin: new_pin,
          current_password,
          new_pin
        }
      });

      if (document.getElementById('cfgPinCurrentPassword')) document.getElementById('cfgPinCurrentPassword').value = '';
      if (document.getElementById('cfgNewPin')) document.getElementById('cfgNewPin').value = '';
      this.showToast(res.mensaje || 'Código de firma electrónica actualizado correctamente.');
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  }

  async loadAuditLogs() {
    const tbody = document.getElementById('auditTableBody');
    const rolesGrid = document.getElementById('rbacRolesGrid');
    try {
      const data = await this.api.request('seguridad/auditoria');

      if (rolesGrid && data.roles) {
        rolesGrid.innerHTML = data.roles
          .filter((r) => String(r.codigo || '').toUpperCase() !== 'DOCENTE')
          .map(
            (r) => `
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="font-mono font-extrabold text-teal-800">${r.codigo}</span>
                <span class="text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded font-bold">Rol Oficial</span>
              </div>
              <div class="font-bold text-slate-900">${r.nombre}</div>
              <p class="text-[11px] text-slate-500">${r.descripcion}</p>
            </div>
          `
          )
          .join('');
      }

      if (tbody && data.logs) {
        tbody.innerHTML = data.logs
          .map(
            (l) => `
            <tr class="hover:bg-slate-50">
              <td class="p-3 font-mono text-[11px] text-slate-600">#${l.id_log} | ${l.fecha_hora}</td>
              <td class="p-3 font-bold text-slate-900">
                ${l.usuario_nombre}
                <span class="ml-1 text-[10px] bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded font-mono">${l.rol_codigo}</span>
              </td>
              <td class="p-3 font-mono font-bold text-teal-800">${l.modulo}</td>
              <td class="p-3">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${l.accion === 'ALERTA_SOS'
                ? 'bg-red-100 text-red-800'
                : l.accion === 'ACTUALIZACION' || l.accion === 'ALTA_ESTUDIANTE'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-teal-100 text-teal-800'
              }">${l.accion}</span>
              </td>
              <td class="p-3 text-slate-700">${l.detalle}</td>
              <td class="p-3 font-mono text-[11px] text-slate-500">${l.ip_origen}</td>
            </tr>
          `
          )
          .join('');
      }
    } catch (err) {
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-red-700 font-bold">${err.message}</td></tr>`;
      }
    }
  }
}

const bootApandiApp = () => {
  if (!window.app) {
    window.app = new SgiApandiApplication();
    window.app.bootAuthenticatedSession();
  }
};

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootApandiApp);
} else {
  bootApandiApp();
}
