/**
 * =============================================================================
 * MÓDULO NORMATIVO FRONTEND — CENTRO DE CAPACITACIÓN LABORAL
 * - Cursos Combinados 1° a 8° Básico + Talleres Laborales (Decreto 87)
 * - Calificaciones con Notas (1.0 - 7.0), Ponderaciones y Promedios
 * - Evaluaciones Cuantitativas, Vocación Social y Cognitivo Funcional
 * - Actas con Lógica Decreto 83 / PACI / PIE (Generación y Subida)
 * - Certificados Oficiales (PDF/Word) con Glosa Explícita Decreto 83 / PIE
 * - Checklist Obligatorio, Vigencias y Alertas Decreto 170
 * =============================================================================
 */

(function () {
  if (typeof SgiApandiApplication === 'undefined') return;

  const proto = SgiApandiApplication.prototype;

  proto.initNormativeModule = async function () {
    this.coursesList = [];
    this.selectedCourseId = 4;
    this.gradesData = { calificaciones: [], resumen_estudiantes: [] };
    this.actasList = [];
    this.certificatesList = [];
    this.d170SummaryList = [];
    this.currentStudentD170 = this.currentStudentD170 || null;

    if (!this._normativeListenersBound) {
      this._normativeListenersBound = true;
      this.bindNormativeListeners();
      this.installDialogClosedByFallback();
    }

    this.initNormativeWizards();
    await this.loadCoursesModule();
    await this.loadNormativeBookTabs();
  };

  proto.installDialogClosedByFallback = function () {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e, dialog)) dialog.close();
      });
    });
  };

  proto.bindNormativeListeners = function () {
    document.getElementById('actaUploadFile')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      const nameInput = document.getElementById('actaUploadFileName');
      if (file && nameInput) nameInput.value = file.name;
    });
  };

  proto.initNormativeWizards = function () {
    if (this._normativeWizardsInit || typeof window.ApandiWizard !== 'function') return;
    this._normativeWizardsInit = true;
    this.wizards = this.wizards || {};

    this.wizards.course = new window.ApandiWizard({
      dialogId: 'courseFormDialog',
      formId: 'courseCreateForm',
      steps: [
        { title: 'Datos generales' },
        {
          title: 'Niveles incluidos',
          validate: () => {
            const count = document.querySelectorAll('.course-level-cb:checked').length;
            return count === 0 ? 'Seleccione al menos un nivel formativo incluido en el curso.' : '';
          }
        },
        { title: 'Plan y confirmación' }
      ],
      onStepChange: (stepIdx) => {
        if (stepIdx === 2) this.updateCourseWizardSummary();
      },
      onFinish: () => this.submitCourseForm()
    });

    this.wizards.grade = new window.ApandiWizard({
      dialogId: 'gradeWizardDialog',
      formId: 'gradeForm',
      steps: [
        { title: 'Estudiante y periodo' },
        { title: 'Evaluación y nota' },
        { title: 'Observaciones' }
      ],
      onFinish: () => this.submitGradeForm()
    });

    this.wizards.actaUpload = new window.ApandiWizard({
      dialogId: 'actaUploadDialog',
      formId: 'actaUploadForm',
      steps: [
        { title: 'Curso y periodo' },
        { title: 'Respaldo documental' },
        { title: 'Constancia y confirmación' }
      ],
      onFinish: () => this.submitUploadedActaD83()
    });

    this.wizards.d170Doc = new window.ApandiWizard({
      dialogId: 'd170DocDialog',
      formId: 'd170DocForm',
      steps: [
        { title: 'Estado y vigencia' },
        { title: 'Profesional emisor' },
        { title: 'Respaldo y observaciones' }
      ],
      onFinish: () => this.submitD170DocForm()
    });

    this.wizards.certificate = new window.ApandiWizard({
      dialogId: 'certificateWizardDialog',
      formId: 'certificateForm',
      steps: [
        { title: 'Estudiante y tipo' },
        { title: 'Datos académicos' },
        { title: 'Constancia normativa' }
      ],
      onStepChange: (stepIdx) => {
        if ((stepIdx === 1 || stepIdx === 2) && !document.getElementById('certGlosaTextarea')?.value.trim()) {
          this.onCertificateStudentOrTypeChange();
        }
      },
      onFinish: () => this.submitCertificateForm()
    });
  };

  proto.populateWorkshopSelects = function () {
    const courses = (this.coursesList && this.coursesList.length) ? this.coursesList : (this.workshops || []);
    if (!courses.length) return;

    const buildOpts = (allLabel) => {
      const opts = courses
        .map((c) => `<option value="${c.id_taller}">${c.codigo_mineduc ? c.codigo_mineduc + ' • ' : ''}${c.nombre}</option>`)
        .join('');
      return allLabel ? `<option value="ALL">${allLabel}</option>${opts}` : opts;
    };

    const targets = [
      { id: 'filterWorkshopSelect', allLabel: 'Todos los cursos/talleres' },
      { id: 'pidTaller', allLabel: null },
      { id: 'attendanceWorkshopFilter', allLabel: 'Todos los cursos/talleres' },
      { id: 'newEstTaller', allLabel: null },
      { id: 'gradesCourseFilter', allLabel: 'Todos los cursos/talleres' },
      { id: 'actaCourseSelect', allLabel: null },
      { id: 'actaUploadCourseSelect', allLabel: null }
    ];

    targets.forEach(({ id, allLabel }) => {
      const sel = document.getElementById(id);
      if (!sel) return;
      const prev = sel.value;
      if (id === 'attendanceWorkshopFilter') {
        sel.innerHTML = `<option value="">Todos los cursos/talleres</option>` + courses.map((c) => `<option value="${c.id_taller}">${c.codigo_mineduc ? c.codigo_mineduc + ' • ' : ''}${c.nombre}</option>`).join('');
      } else {
        sel.innerHTML = buildOpts(allLabel);
      }
      if (prev && Array.from(sel.options).some((o) => o.value === prev)) {
        sel.value = prev;
      }
    });

    this.onStudentFormCourseChange();

    if (typeof this.syncAllSearchableSelects === 'function') {
      this.syncAllSearchableSelects();
    }
  };

  proto.onStudentFormCourseChange = function () {
    const idTaller = Number(document.getElementById('newEstTaller')?.value || 1);
    const course = (this.coursesList || this.workshops || []).find((c) => Number(c.id_taller) === idTaller);
    const nivelSel = document.getElementById('newEstNivelIndividual');
    const cursoInput = document.getElementById('newEstCurso');
    const nivelInput = document.getElementById('newEstNivel');
    if (!nivelSel) return;

    const basicLevels = typeof this.getCatalogCodes === 'function' ? this.getCatalogCodes('NIVEL_BASICO') : [];
    const laborLevels = typeof this.getCatalogCodes === 'function' ? this.getCatalogCodes('NIVEL_LABORAL') : [];
    const prevVal = nivelSel.value;

    const escapeAttr = (v) => String(v || '').replace(/"/g, '&quot;');
    let optsHtml = '';
    if (basicLevels.length > 0) {
      optsHtml += `<optgroup label="Educación Básica">${basicLevels.map((l) => `<option value="${escapeAttr(l)}">${l}</option>`).join('')}</optgroup>`;
    }
    if (laborLevels.length > 0) {
      optsHtml += `<optgroup label="Formación Laboral">${laborLevels.map((l) => `<option value="${escapeAttr(l)}">${l}</option>`).join('')}</optgroup>`;
    }
    if (optsHtml) {
      nivelSel.innerHTML = optsHtml;
    }

    const isCombined = course && (course.tipo_curso === 'BASICO_COMBINADO' || course.tipo_curso === 'BASICO_INDIVIDUAL');
    if (prevVal && Array.from(nivelSel.options).some((o) => o.value === prevVal)) {
      nivelSel.value = prevVal;
    }
    if (isCombined && !basicLevels.includes(nivelSel.value) && basicLevels.length > 0) {
      nivelSel.value = basicLevels[0];
    } else if (course && !isCombined && basicLevels.includes(nivelSel.value) && laborLevels.length > 0) {
      nivelSel.value = laborLevels[0];
    } else if (!nivelSel.value && nivelSel.options.length > 0) {
      nivelSel.selectedIndex = 0;
    }

    if (cursoInput && course) {
      cursoInput.value = isCombined ? `Curso Combinado (${nivelSel.value})` : course.nombre;
    }
    if (nivelInput) {
      nivelInput.value = nivelSel.value;
    }
    if (typeof this.syncAllSearchableSelects === 'function') {
      this.syncAllSearchableSelects();
    }
  };

  // ===========================================================================
  // 1. MÓDULO CURSOS COMBINADOS (1° A 8° BÁSICO) Y TALLERES DECRETO 87
  // ===========================================================================

  proto.loadCoursesModule = async function () {
    const cardsGrid = document.getElementById('coursesCardsGrid');
    if (cardsGrid && (!this.coursesList || !this.coursesList.length)) {
      cardsGrid.innerHTML = Array.from({ length: 3 })
        .map(() => '<div class="apandi-skeleton h-40 rounded-2xl"></div>')
        .join('');
    }
    try {
      const data = await this.api.request('cursos');
      this.coursesList = data.cursos || [];
      if (this.coursesList.length && !this.coursesList.some((c) => Number(c.id_taller) === Number(this.selectedCourseId))) {
        const combined = this.coursesList.find((c) => c.tipo_curso === 'BASICO_COMBINADO');
        this.selectedCourseId = combined ? combined.id_taller : this.coursesList[0].id_taller;
      }
      this.workshops = this.coursesList;
      this.populateWorkshopSelects();
      this.renderCoursesModule();
      if (this.selectedCourseId) {
        await this.selectCourseRoster(this.selectedCourseId);
      }
    } catch (err) {
      if (cardsGrid) {
        cardsGrid.innerHTML = `<div class="col-span-full rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">No se pudieron cargar los cursos: ${err.message}</div>`;
      }
    }
  };

  proto.renderCoursesModule = function () {
    const courses = this.coursesList || [];
    const totalCourses = courses.length;
    const combinedCount = courses.filter((c) => c.tipo_curso === 'BASICO_COMBINADO').length;
    const laborCount = courses.filter((c) => c.tipo_curso === 'TALLER_LABORAL').length;
    const totalCap = courses.reduce((acc, c) => acc + Number(c.capacidad_maxima || 15), 0);
    const totalMat = courses.reduce((acc, c) => acc + Number(c.matriculados || 0), 0);

    const kpiGrid = document.getElementById('coursesKpiGrid');
    if (kpiGrid) {
      kpiGrid.innerHTML = `
        <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <p class="text-xs font-bold uppercase text-slate-500">Cursos y Talleres Activos</p>
          <p class="mt-2 text-2xl font-extrabold text-slate-900">${totalCourses}</p>
          <p class="mt-1 text-xs text-teal-800 font-semibold">${combinedCount} Combinado 1°-8° • ${laborCount} Talleres Laborales</p>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <p class="text-xs font-bold uppercase text-slate-500">Matrícula / Cupos Totales</p>
          <p class="mt-2 text-2xl font-extrabold text-teal-800">${totalMat} / ${totalCap}</p>
          <p class="mt-1 text-xs text-slate-500">Centro de Capacitación Laboral</p>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <p class="text-xs font-bold uppercase text-slate-500">Adecuación Curricular</p>
          <p class="mt-2 text-2xl font-extrabold text-sky-800">Activa</p>
          <p class="mt-1 text-xs text-slate-500">Aplicada en actas de cursos básicos</p>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <p class="text-xs font-bold uppercase text-slate-500">Niveles Individuales</p>
          <p class="mt-2 text-2xl font-extrabold text-emerald-800">Conservados</p>
          <p class="mt-1 text-xs text-slate-500">Para actas, reportes y certificados</p>
        </div>
      `;
    }

    const cardsGrid = document.getElementById('coursesCardsGrid');
    if (cardsGrid) {
      cardsGrid.innerHTML = courses
        .map((c) => {
          const isSelected = Number(c.id_taller) === Number(this.selectedCourseId);
          const isCombined = c.tipo_curso === 'BASICO_COMBINADO';
          const badge = isCombined
            ? `<span class="rounded-full bg-sky-100 text-sky-900 border border-sky-200 px-2.5 py-0.5 text-[10px] font-extrabold">Básico Combinado 1° a 8°</span>`
            : `<span class="rounded-full bg-teal-50 text-teal-800 border border-teal-200 px-2.5 py-0.5 text-[10px] font-extrabold">Taller Laboral</span>`;
          return `
            <div class="rounded-2xl border-2 ${isSelected ? 'border-[#087c78] bg-teal-50/40' : 'border-slate-200 bg-white'} p-4 flex flex-col justify-between gap-3 transition">
              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  ${badge}
                </div>
                <h3 class="font-bold text-slate-900 text-sm leading-snug">${c.nombre}</h3>
                <p class="text-[11px] text-slate-500">${c.sala_ubicacion || 'APANDI Lota'}</p>
              </div>
              <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <span class="font-bold text-slate-700">${c.matriculados || 0} / ${c.capacidad_maxima} alumnos</span>
                <button type="button" onclick="window.app.selectCourseRoster(${c.id_taller})"
                  class="rounded-xl ${isSelected ? 'bg-[#087c78] text-white' : 'bg-slate-900 text-white hover:bg-teal-800'} px-3 py-1.5 text-[11px] font-semibold transition">
                  ${isSelected ? 'Nómina activa' : 'Ver nómina'}
                </button>
              </div>
            </div>
          `;
        })
        .join('');
    }

    const navC = document.getElementById('navCoursesCount');
    if (navC) navC.textContent = String(totalCourses);
  };

  proto.selectCourseRoster = async function (idTaller) {
    this.selectedCourseId = Number(idTaller);
    this.renderCoursesModule();
    const tbody = document.getElementById('courseRosterTableBody');
    const titleEl = document.getElementById('courseRosterTitle');
    const subEl = document.getElementById('courseRosterSubtitle');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="8" class="px-4 py-5"><div class="apandi-skeleton h-10 rounded-xl"></div></td></tr>';

    try {
      const data = await this.api.request(`cursos/${idTaller}/nomina`);
      const c = data.curso || {};
      const nomina = data.nomina || [];
      if (titleEl) {
        titleEl.textContent = `Nómina: ${c.nombre || 'Curso'} (${nomina.length} estudiantes)`;
      }
      if (subEl) {
        subEl.textContent = c.tipo_curso === 'BASICO_COMBINADO'
          ? 'Modalidad Combinada 1° a 8° Básico: cada alumno conserva su nivel individual para actas, calificaciones y certificados.'
          : 'Taller de Formación Laboral y Capacitación Especial.';
      }

      if (nomina.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="px-4 py-6 text-center text-slate-500">Aún no hay estudiantes matriculados en este curso.</td></tr>`;
        return;
      }

      tbody.innerHTML = nomina
        .map((al) => {
          const paciOk = Number(al.paci_aprobado_utp || 0) === 1;
          const paciBadge = paciOk
            ? `<span class="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">Plan curricular aprobado</span>`
            : `<span class="rounded-full bg-amber-100 text-amber-900 px-2 py-0.5 text-[10px] font-bold">Plan en revisión</span>`;
          const d170 = al.decreto170_resumen || { porcentaje_completitud: 0, estado_global: 'INCOMPLETO', clave_faltantes_count: 1 };
          const d170Cls = d170.estado_global === 'COMPLETO_VIGENTE'
            ? 'bg-emerald-100 text-emerald-800'
            : 'bg-rose-100 text-rose-800';
          const prom = al.promedio_ponderado !== null && al.promedio_ponderado !== undefined
            ? `<span class="font-mono font-extrabold ${Number(al.promedio_ponderado) >= 4.0 ? 'text-emerald-700' : 'text-rose-700'}">${Number(al.promedio_ponderado).toFixed(1)}</span>`
            : '<span class="text-slate-400">Sin notas</span>';

          return `
            <tr class="hover:bg-slate-50">
              <td class="px-4 py-3">
                <div class="font-bold text-slate-900">${al.nombres} ${al.apellidos}</div>
                <div class="text-[11px] text-slate-500">${al.numero_matricula}</div>
              </td>
              <td class="px-4 py-3 font-mono">${al.rut}</td>
              <td class="px-4 py-3">
                <span class="rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 font-bold text-sky-900">
                  ${al.nivel_educativo_individual || 'Nivel Laboral'}
                </span>
              </td>
              <td class="px-4 py-3 font-semibold">${al.grupo_funcionalidad === 'GRUPO_A' ? 'Grupo A (Funcional)' : 'Grupo B (Apoyo)'}</td>
              <td class="px-4 py-3">${paciBadge}</td>
              <td class="px-4 py-3">
                <span class="rounded-full px-2 py-0.5 text-[10px] font-bold ${d170Cls}">
                  ${d170.porcentaje_completitud}% ${d170.clave_faltantes_count > 0 ? `(${d170.clave_faltantes_count} clave falt.)` : ''}
                </span>
              </td>
              <td class="px-4 py-3">${prom}</td>
              <td class="px-4 py-3 text-right space-x-1">
                <button type="button" onclick="window.app.viewStudentProfile(${al.id_estudiante})" class="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">Ficha</button>
                <button type="button" onclick="window.app.openStudentClinical(${al.id_estudiante})" class="rounded-lg bg-slate-900 px-2 py-1 text-[11px] font-semibold text-white hover:bg-teal-800">Expediente</button>
              </td>
            </tr>
          `;
        })
        .join('');
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="8" class="px-4 py-4 text-center text-red-600">${err.message}</td></tr>`;
    }
  };

  proto.openCourseDialog = function () {
    const form = document.getElementById('courseCreateForm');
    if (form) form.reset();
    if (document.getElementById('courseCapInput')) document.getElementById('courseCapInput').value = '15';
    const typeSel = document.getElementById('courseTypeSelect');
    if (typeSel && !typeSel.value && typeSel.options.length > 0) typeSel.selectedIndex = 0;
    this.onCourseTypeSelectChange(typeSel?.value || 'BASICO_COMBINADO');
    this.wizards?.course?.reset(0);
    document.getElementById('courseFormDialog')?.showModal();
  };

  proto.onCourseTypeSelectChange = function (tipo) {
    const container = document.getElementById('courseLevelsCheckboxes');
    const planInput = document.getElementById('coursePlanInput');
    if (!container) return;
    const isBasic = tipo === 'BASICO_COMBINADO' || tipo === 'BASICO_INDIVIDUAL';
    const levels = isBasic
      ? (typeof this.getCatalogCodes === 'function' ? this.getCatalogCodes('NIVEL_BASICO') : [])
      : (typeof this.getCatalogCodes === 'function' ? this.getCatalogCodes('NIVEL_LABORAL') : []);
    if (planInput) {
      planInput.value = isBasic
        ? 'Ciclo Básico Especial con Adecuación Curricular Individual'
        : 'Ciclo de Formación Laboral y Capacitación';
    }
    container.innerHTML = levels
      .map(
        (lvl, idx) => `
        <label class="inline-flex items-center gap-2 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
          <input type="checkbox" class="course-level-cb rounded border-slate-300 text-[#087c78]" value="${lvl}" ${(tipo === 'BASICO_COMBINADO' || idx === 0) ? 'checked' : ''} />
          <span>${lvl}</span>
        </label>
      `
      )
      .join('') || '<p class="text-xs text-slate-500">No hay niveles disponibles en catálogo.</p>';
  };

  proto.updateCourseWizardSummary = function () {
    const box = document.getElementById('courseWizardSummary');
    if (!box) return;
    const nombre = document.getElementById('courseNameInput')?.value?.trim() || 'Por definir';
    const tipoSel = document.getElementById('courseTypeSelect');
    const tipoLabel = tipoSel?.selectedOptions?.[0]?.textContent || tipoSel?.value || '';
    const codigo = document.getElementById('courseCodeInput')?.value?.trim() || 'Automático';
    const sala = document.getElementById('courseSalaInput')?.value?.trim() || 'Por asignar';
    const cap = document.getElementById('courseCapInput')?.value || '15';
    const niveles = Array.from(document.querySelectorAll('.course-level-cb:checked')).map((el) => el.value);
    box.innerHTML = `
      <div><strong>Curso:</strong> ${nombre} (${codigo})</div>
      <div><strong>Modalidad:</strong> ${tipoLabel}</div>
      <div><strong>Sala / Cupos:</strong> ${sala} • ${cap} estudiantes máx.</div>
      <div><strong>Niveles (${niveles.length}):</strong> ${niveles.join(', ') || 'Ninguno'}</div>
    `;
  };

  proto.submitCourseForm = async function () {
    try {
      const niveles = Array.from(document.querySelectorAll('.course-level-cb:checked')).map((el) => el.value);
      const res = await this.api.request('cursos', {
        method: 'POST',
        body: {
          nombre: document.getElementById('courseNameInput')?.value?.trim(),
          tipo_curso: document.getElementById('courseTypeSelect')?.value || 'BASICO_COMBINADO',
          codigo_mineduc: document.getElementById('courseCodeInput')?.value?.trim(),
          sala_ubicacion: document.getElementById('courseSalaInput')?.value?.trim(),
          plan_estudio_d87: document.getElementById('coursePlanInput')?.value?.trim(),
          capacidad_maxima: Number(document.getElementById('courseCapInput')?.value || 15),
          niveles_incluidos: niveles
        }
      });
      document.getElementById('courseFormDialog')?.close();
      this.showToast(res.mensaje || 'Curso registrado correctamente.');
      await this.loadCoursesModule();
      await this.loadStudentsAndWorkshops();
    } catch (err) {
      this.wizards?.course?.showError(err.message);
      this.showToast(err.message, 'error');
    }
  };

  proto.goToSelectedCourseGrades = function () {
    this.switchTab('tab-libro');
    this.switchBookSubtab('book-calificaciones');
    const sel = document.getElementById('gradesCourseFilter');
    if (sel && this.selectedCourseId) {
      sel.value = String(this.selectedCourseId);
      this.renderGradesModule();
    }
  };

  proto.goToSelectedCourseActas = function () {
    this.switchTab('tab-libro');
    this.switchBookSubtab('book-actas-certificados');
    const sel = document.getElementById('actaCourseSelect');
    if (sel && this.selectedCourseId) {
      sel.value = String(this.selectedCourseId);
      this.onActaCourseChange();
    }
  };

  // ===========================================================================
  // 2. CALIFICACIONES CON NOTAS (1.0 - 7.0), PONDERACIONES Y PROMEDIOS
  // ===========================================================================

  proto.loadNormativeBookTabs = async function () {
    await Promise.all([
      this.loadGradesModule(),
      this.loadActasAndCertificatesModule()
    ]);
  };

  proto.loadGradesModule = async function () {
    const summaryBody = document.getElementById('gradesSummaryTableBody');
    const detailBody = document.getElementById('gradesDetailTableBody');
    if (summaryBody && !this.gradesData?.calificaciones?.length) {
      summaryBody.innerHTML = '<tr><td colspan="7" class="px-4 py-4"><div class="apandi-skeleton h-10 rounded-xl"></div></td></tr>';
    }
    try {
      const data = await this.api.request('pedagogico/calificaciones');
      this.gradesData = {
        calificaciones: data.calificaciones || [],
        resumen_estudiantes: data.resumen_estudiantes || []
      };
      const stuSel = document.getElementById('gradeStudentSelect');
      if (stuSel && stuSel.value) {
        this.onGradeStudentChange(stuSel.value);
      }
      this.renderGradesModule();
    } catch (err) {
      if (detailBody) {
        detailBody.innerHTML = `<tr><td colspan="7" class="px-4 py-4 text-center text-rose-700">No se pudieron cargar las calificaciones: ${err.message}</td></tr>`;
      }
    }
  };

  proto.onGradeStudentChange = function (idEst) {
    const st = (this.students || []).find((s) => Number(s.id_estudiante) === Number(idEst));
    const input = document.getElementById('gradeNivelIndividual');
    if (input && st) {
      input.value = st.nivel_educativo_individual || st.level || 'Nivel Laboral 2';
    }
  };

  proto.renderGradesModule = function () {
    const courseFilter = document.getElementById('gradesCourseFilter')?.value || 'ALL';
    const semFilter = document.getElementById('gradesSemesterFilter')?.value || 'ALL';

    const allCalifs = (this.gradesData?.calificaciones || []).filter((c) => {
      const okC = courseFilter === 'ALL' || String(c.id_taller) === String(courseFilter);
      const okS = semFilter === 'ALL' || String(c.semestre) === String(semFilter);
      return okC && okS;
    });

    const summaryBody = document.getElementById('gradesSummaryTableBody');
    if (summaryBody) {
      const studentsFiltered = (this.students || []).filter(
        (s) => courseFilter === 'ALL' || String(s.id_taller) === String(courseFilter)
      );

      summaryBody.innerHTML = studentsFiltered
        .map((st) => {
          const stNotes = allCalifs.filter((c) => Number(c.id_estudiante) === Number(st.id_estudiante) && c.nota !== null);
          const calcAvg = (list) => {
            let s = 0;
            let w = 0;
            list.forEach((n) => {
              const p = Math.max(1, Number(n.ponderacion_pct || 100));
              s += Number(n.nota) * p;
              w += p;
            });
            return w > 0 ? (s / w).toFixed(1) : '—';
          };
          const promTotal = calcAvg(stNotes);
          const promCuant = calcAvg(stNotes.filter((n) => n.tipo_evaluacion === 'CUANTITATIVA'));
          const promSoc = calcAvg(stNotes.filter((n) => n.tipo_evaluacion === 'VOCACION_SOCIAL'));
          const promCog = calcAvg(stNotes.filter((n) => n.tipo_evaluacion === 'COGNITIVO_FUNCIONAL'));
          const aprobado = promTotal !== '—' ? Number(promTotal) >= 4.0 : null;

          return `
            <tr class="hover:bg-slate-50">
              <td class="px-4 py-3">
                <div class="font-bold text-slate-900">${st.fullName}</div>
                <div class="text-[11px] text-slate-500 font-mono">${st.rut}</div>
              </td>
              <td class="px-4 py-3">
                <div class="font-semibold text-slate-800">${st.workshop}</div>
                <span class="inline-block mt-0.5 rounded bg-sky-50 border border-sky-200 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                  ${st.nivel_educativo_individual || st.level}
                </span>
              </td>
              <td class="px-4 py-3 font-mono font-bold">${promCuant}</td>
              <td class="px-4 py-3 font-mono font-bold text-indigo-800">${promSoc}</td>
              <td class="px-4 py-3 font-mono font-bold text-teal-800">${promCog}</td>
              <td class="px-4 py-3 font-mono text-sm font-extrabold ${aprobado === false ? 'text-rose-700' : 'text-emerald-800'}">${promTotal}</td>
              <td class="px-4 py-3">
                ${aprobado === null
                  ? '<span class="rounded-full bg-slate-100 text-slate-600 px-2 py-0.5 text-[10px] font-bold">Sin notas</span>'
                  : aprobado
                    ? '<span class="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">APROBADO</span>'
                    : '<span class="rounded-full bg-rose-100 text-rose-800 px-2 py-0.5 text-[10px] font-bold">EN APOYO</span>'}
              </td>
            </tr>
          `;
        })
        .join('');
    }

    const detailBody = document.getElementById('gradesDetailTableBody');
    if (detailBody) {
      if (allCalifs.length === 0) {
        detailBody.innerHTML = `<tr><td colspan="7" class="px-4 py-6 text-center text-slate-500">No hay calificaciones registradas para los filtros seleccionados.</td></tr>`;
        return;
      }
      detailBody.innerHTML = allCalifs
        .map((c) => {
          const tipoColors = {
            CUANTITATIVA: 'bg-slate-100 text-slate-800',
            VOCACION_SOCIAL: 'bg-indigo-100 text-indigo-900',
            COGNITIVO_FUNCIONAL: 'bg-teal-100 text-teal-900',
            CUALITATIVA_FUNCIONAL: 'bg-amber-100 text-amber-900'
          };
          return `
            <tr class="hover:bg-slate-50">
              <td class="px-4 py-3">
                <div class="font-bold text-slate-900">${c.estudiante_nombre}</div>
                <span class="text-[10px] font-bold text-sky-800">${c.nivel_educativo_individual || 'Nivel'} • Sem ${c.semestre}</span>
              </td>
              <td class="px-4 py-3">
                <span class="rounded-md px-2 py-0.5 text-[10px] font-bold ${tipoColors[c.tipo_evaluacion] || 'bg-slate-100'}">${String(c.tipo_evaluacion).replace(/_/g, ' ')}</span>
                <div class="text-[11px] font-semibold text-slate-700 mt-0.5">${c.asignatura_area}</div>
              </td>
              <td class="px-4 py-3">
                <div class="font-semibold text-slate-800">${c.titulo_evaluacion}</div>
                <div class="text-[11px] text-slate-500">${c.observacion || ''}</div>
              </td>
              <td class="px-4 py-3 font-mono text-sm font-extrabold ${Number(c.nota) >= 4.0 ? 'text-emerald-800' : 'text-rose-700'}">
                ${c.nota !== null && c.nota !== undefined ? Number(c.nota).toFixed(1) : '—'}
              </td>
              <td class="px-4 py-3 font-mono">${c.ponderacion_pct || 100}%</td>
              <td class="px-4 py-3 text-[11px] font-bold">${(c.nivel_logro || 'LOGRADO').replace(/_/g, ' ')}</td>
              <td class="px-4 py-3 text-right">
                <button type="button" onclick="window.app.deleteGrade(${c.id_calificacion})"
                  class="rounded-lg border border-rose-200 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50">
                  Eliminar
                </button>
              </td>
            </tr>
          `;
        })
        .join('');
    }
  };

  proto.openGradeWizard = function () {
    const stuSel = document.getElementById('gradeStudentSelect');
    if (stuSel && !stuSel.value && this.students?.length > 0) {
      stuSel.value = String(this.students[0].id_estudiante);
    }
    if (stuSel?.value) this.onGradeStudentChange(stuSel.value);
    if (document.getElementById('gradeAreaInput')) document.getElementById('gradeAreaInput').value = '';
    if (document.getElementById('gradeTituloInput')) document.getElementById('gradeTituloInput').value = '';
    if (document.getElementById('gradeNotaInput')) document.getElementById('gradeNotaInput').value = '';
    if (document.getElementById('gradePondInput')) document.getElementById('gradePondInput').value = '100';
    if (document.getElementById('gradeObsInput')) document.getElementById('gradeObsInput').value = '';
    if (document.getElementById('gradeAplicaD83')) document.getElementById('gradeAplicaD83').checked = true;
    this.wizards?.grade?.reset(0);
    document.getElementById('gradeWizardDialog')?.showModal();
  };

  proto.submitGradeForm = async function () {
    try {
      const idEst = Number(document.getElementById('gradeStudentSelect')?.value);
      const st = (this.students || []).find((s) => Number(s.id_estudiante) === idEst);
      const res = await this.api.request('pedagogico/calificaciones', {
        method: 'POST',
        body: {
          id_estudiante: idEst,
          id_taller: Number(st?.id_taller || 1),
          nivel_educativo_individual: document.getElementById('gradeNivelIndividual')?.value || st?.nivel_educativo_individual,
          semestre: Number(document.getElementById('gradeSemestreSelect')?.value || 2),
          asignatura_area: document.getElementById('gradeAreaInput')?.value?.trim(),
          tipo_evaluacion: document.getElementById('gradeTipoSelect')?.value || 'CUANTITATIVA',
          titulo_evaluacion: document.getElementById('gradeTituloInput')?.value?.trim(),
          nota: Number(document.getElementById('gradeNotaInput')?.value),
          ponderacion_pct: Number(document.getElementById('gradePondInput')?.value || 100),
          nivel_logro: document.getElementById('gradeLogroSelect')?.value || 'LOGRADO',
          aplica_adecuacion_d83: document.getElementById('gradeAplicaD83')?.checked ? 1 : 0,
          observacion: document.getElementById('gradeObsInput')?.value?.trim()
        }
      });
      document.getElementById('gradeWizardDialog')?.close();
      this.showToast(res.mensaje || 'Calificación registrada correctamente.');
      await this.loadGradesModule();
      if (this.selectedCourseId) await this.selectCourseRoster(this.selectedCourseId);
    } catch (err) {
      this.wizards?.grade?.showError(err.message);
      this.showToast(err.message, 'error');
    }
  };

  proto.deleteGrade = async function (idCalif) {
    try {
      await this.api.request(`pedagogico/calificaciones/${idCalif}`, { method: 'DELETE' });
      this.showToast('Calificación eliminada.');
      await this.loadGradesModule();
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  };

  // ===========================================================================
  // 3. ACTAS DECRETO 83 Y CERTIFICADOS OFICIALES (GLOSA DECRETO 83 / PIE)
  // ===========================================================================

  proto.loadActasAndCertificatesModule = async function () {
    const actasBox = document.getElementById('actasListContainer');
    if (actasBox && !this.actasList?.length) {
      actasBox.innerHTML = '<div class="apandi-skeleton h-28 rounded-2xl"></div>';
    }
    try {
      const [actasRes, certsRes] = await Promise.all([
        this.api.request('pedagogico/actas'),
        this.api.request('pedagogico/certificados')
      ]);
      this.actasList = actasRes.actas || [];
      this.certificatesList = certsRes.certificados || [];

      const certActaSel = document.getElementById('certActaSelect');
      if (certActaSel) {
        certActaSel.innerHTML = this.actasList
          .map((a) => `<option value="${a.id_acta}">${a.codigo_acta} — ${a.curso_nombre}</option>`)
          .join('') || '<option value="">ACTA-2026 (Respaldo General)</option>';
      }

      this.onActaCourseChange();
      this.renderActasModule();
      this.onCertificateStudentOrTypeChange();
      this.renderCertificatesModule();
    } catch (err) {
      if (actasBox) {
        actasBox.innerHTML = `<div class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">No se pudieron cargar actas ni certificados: ${err.message}</div>`;
      }
    }
  };

  proto.onActaCourseChange = function () {
    const idTaller = Number(document.getElementById('actaCourseSelect')?.value || 4);
    const course = (this.coursesList || this.workshops || []).find((c) => Number(c.id_taller) === idTaller);
    const banner = document.getElementById('actaDecreto83Banner');
    if (!banner || !course) return;
    const isBasic = course.tipo_curso === 'BASICO_COMBINADO' || course.tipo_curso === 'BASICO_INDIVIDUAL';
    banner.textContent = isBasic
      ? `${course.nombre}: aplica adecuación curricular individual conservando niveles 1° a 8° Básico.`
      : `${course.nombre}: integra evaluación cuantitativa, Vocación Social y Cognitivo Funcional.`;
  };

  proto.generateAutomaticActaD83 = async function () {
    try {
      const idTaller = Number(document.getElementById('actaCourseSelect')?.value || 4);
      const res = await this.api.request('pedagogico/actas', {
        method: 'POST',
        body: {
          id_taller: idTaller,
          semestre: 2,
          tipo_acta: 'ACTA_GENERADA',
          aplica_decreto83: 1,
          tipo_adecuacion_global: 'ADECUACION_INTELECTUAL_PACI',
          respaldo_pie_numero: 'RES-PIE-LOTA-2026'
        }
      });
      this.showToast(res.mensaje || 'Acta académica generada correctamente.');
      if (res.alertas_paci && res.alertas_paci.length) {
        this.showToast(`Atención en plan de adecuación: ${res.alertas_paci[0]}`, 'warning');
      }
      await this.loadActasAndCertificatesModule();
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  };

  proto.openActaUploadDialog = function () {
    const selMain = document.getElementById('actaCourseSelect');
    const selModal = document.getElementById('actaUploadCourseSelect');
    if (selMain && selModal) selModal.value = selMain.value;
    if (document.getElementById('actaUploadPieNum')) document.getElementById('actaUploadPieNum').value = '';
    if (document.getElementById('actaUploadFile')) document.getElementById('actaUploadFile').value = '';
    if (document.getElementById('actaUploadFileName')) document.getElementById('actaUploadFileName').value = '';
    if (document.getElementById('actaUploadGlosa')) document.getElementById('actaUploadGlosa').value = '';
    this.wizards?.actaUpload?.reset(0);
    document.getElementById('actaUploadDialog')?.showModal();
  };

  proto.submitUploadedActaD83 = async function () {
    try {
      const fileName = document.getElementById('actaUploadFileName')?.value?.trim() ||
        document.getElementById('actaUploadFile')?.files?.[0]?.name || '';
      const res = await this.api.request('pedagogico/actas', {
        method: 'POST',
        body: {
          id_taller: Number(document.getElementById('actaUploadCourseSelect')?.value || 4),
          semestre: Number(document.getElementById('actaUploadSemestre')?.value || 2),
          tipo_acta: 'ACTA_SUBIDA',
          aplica_decreto83: 1,
          tipo_adecuacion_global: document.getElementById('actaUploadTipoAdec')?.value || 'ADECUACION_INTELECTUAL_PACI',
          respaldo_pie_numero: document.getElementById('actaUploadPieNum')?.value?.trim(),
          archivo_respaldo_nombre: fileName,
          glosa_normativa_d83: document.getElementById('actaUploadGlosa')?.value?.trim()
        }
      });
      document.getElementById('actaUploadDialog')?.close();
      this.showToast(res.mensaje || 'Acta adjuntada y vinculada correctamente.');
      await this.loadActasAndCertificatesModule();
    } catch (err) {
      this.wizards?.actaUpload?.showError(err.message);
      this.showToast(err.message, 'error');
    }
  };

  proto.signActaD83WithPin = async function (idActa) {
    const pin = window.prompt('Ingrese su código de firma electrónica (6 dígitos) para visar oficialmente el acta:');
    if (!pin) return;
    try {
      const res = await this.api.request(`pedagogico/actas/${idActa}/validar`, {
        method: 'PUT',
        body: { pin_firma: pin.trim() }
      });
      this.showToast(res.mensaje || 'Acta visada oficialmente.');
      await this.loadActasAndCertificatesModule();
    } catch (err) {
      this.showToast(err.message, 'error');
    }
  };

  proto.renderActasModule = function () {
    const container = document.getElementById('actasListContainer');
    if (!container) return;
    if (!this.actasList || this.actasList.length === 0) {
      container.innerHTML = `<div class="rounded-xl bg-white border border-slate-200 p-6 text-center text-xs text-slate-500">No hay actas académicas registradas todavía.</div>`;
      return;
    }

    container.innerHTML = this.actasList
      .map((a) => {
        const isSigned = a.estado === 'FIRMADA_OFICIAL';
        const stuCount = (a.detalle_estudiantes || []).length;
        return `
          <div class="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs hover:border-teal-200 transition">
            <div class="min-w-0 space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-mono font-extrabold text-teal-900 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-lg">${a.codigo_acta}</span>
                <span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold ${isSigned ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}">${a.estado}</span>
                <span class="text-slate-500 font-semibold">${stuCount} estudiante${stuCount === 1 ? '' : 's'}</span>
              </div>
              <h4 class="font-bold text-slate-900 text-sm truncate">${a.curso_nombre}</h4>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <button type="button" onclick="window.app.openActaDetailModal(${a.id_acta})"
                class="rounded-xl border border-slate-300 bg-white hover:bg-teal-50 px-3 py-1.5 font-semibold text-slate-700">Ver detalle</button>
              ${!isSigned ? `<button type="button" onclick="window.app.signActaD83WithPin(${a.id_acta})" class="rounded-xl bg-[#073b3a] hover:bg-slate-800 px-3 py-1.5 font-semibold text-white">Visar acta</button>` : ''}
              <button type="button" onclick="window.app.exportActaD83PDF(${a.id_acta})" class="rounded-xl bg-[#087c78] hover:bg-[#066a67] px-3 py-1.5 font-semibold text-white">Descargar documento</button>
            </div>
          </div>
        `;
      })
      .join('');
  };

  proto.openActaDetailModal = function (idActa) {
    const a = (this.actasList || []).find((item) => Number(item.id_acta) === Number(idActa));
    if (!a || typeof this.openDetailDialog !== 'function') return;
    const isSigned = a.estado === 'FIRMADA_OFICIAL';
    const rowsHtml = (a.detalle_estudiantes || [])
      .map(
        (d) => `
        <tr class="border-t border-slate-100">
          <td class="px-3 py-2 font-semibold text-slate-900">${d.nombre} <span class="font-mono text-[10px] text-slate-500">(${d.rut})</span></td>
          <td class="px-3 py-2"><span class="rounded bg-sky-50 px-2 py-0.5 font-bold text-sky-900">${d.nivel_educativo_individual}</span></td>
          <td class="px-3 py-2 font-mono font-bold">${d.promedio_final !== null && d.promedio_final !== undefined ? Number(d.promedio_final).toFixed(1) : '—'}</td>
          <td class="px-3 py-2 font-mono">${d.vocacion_social ?? '—'} / ${d.cognitivo_funcional ?? '—'}</td>
          <td class="px-3 py-2 font-bold text-teal-900">${d.situacion_final}</td>
          <td class="px-3 py-2 text-[11px] text-slate-600">${d.adecuacion_d83}</td>
        </tr>
      `
      )
      .join('');

    this.openDetailDialog({
      wide: true,
      eyebrow: `${a.codigo_acta} • ${a.estado}`,
      title: `Acta Oficial — ${a.curso_nombre}`,
      subtitle: `Respaldo institucional: ${a.respaldo_pie_numero || 'Vigente'}${a.archivo_respaldo_nombre ? ` • Archivo: ${a.archivo_respaldo_nombre}` : ''}`,
      bodyHtml: `
        <div class="rounded-xl bg-teal-50/70 border border-teal-200 p-3.5 text-teal-950 leading-relaxed">
          <strong class="block uppercase text-[11px] text-teal-900 mb-1">Constancia Normativa Oficial</strong>
          ${a.glosa_normativa_d83 || ''}
        </div>
        <div class="overflow-x-auto rounded-xl border border-slate-200">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 text-[10px] uppercase text-slate-500">
              <tr>
                <th class="px-3 py-2">Estudiante</th>
                <th class="px-3 py-2">Nivel Individual</th>
                <th class="px-3 py-2">Promedio</th>
                <th class="px-3 py-2">Voc. Social / Cog. Func.</th>
                <th class="px-3 py-2">Situación Final</th>
                <th class="px-3 py-2">Adecuación Curricular</th>
              </tr>
            </thead>
            <tbody>${rowsHtml || '<tr><td colspan="6" class="px-3 py-3 text-slate-400">Sin estudiantes en el acta.</td></tr>'}</tbody>
          </table>
        </div>
      `,
      footerHtml: `
        ${!isSigned ? `<button type="button" onclick="window.app.closeDetailDialog(); window.app.signActaD83WithPin(${a.id_acta});" class="rounded-xl bg-[#073b3a] hover:bg-slate-800 px-4 py-2 font-semibold text-white">Visar acta</button>` : ''}
        <button type="button" onclick="window.app.exportActaD83PDF(${a.id_acta})" class="rounded-xl bg-[#087c78] hover:bg-[#066a67] px-4 py-2 font-semibold text-white">Descargar documento</button>
        <button type="button" onclick="window.app.closeDetailDialog()" class="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">Cerrar</button>
      `
    });
  };

  proto.exportActaD83PDF = function (idActa) {
    const acta = (this.actasList || []).find((a) => Number(a.id_acta) === Number(idActa));
    if (!acta || !window.jspdf) return;
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    pdf.setFillColor(7, 59, 58);
    pdf.rect(0, 0, 210, 28, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13);
    pdf.text(`ACTA OFICIAL DE EVALUACION Y PROMOCION (${acta.codigo_acta})`, 14, 13);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text(`CENTRO DE CAPACITACIÓN LABORAL | Decreto 87 & Decreto 83 (PIE / PACI) | Estado: ${acta.estado}`, 14, 21);

    let y = 38;
    pdf.setTextColor(15, 23, 42);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.text(`Curso: ${acta.curso_nombre}   |   Respaldo PIE: ${acta.respaldo_pie_numero || 'Vigente'}`, 14, y);
    y += 7;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    const glosaLines = pdf.splitTextToSize(acta.glosa_normativa_d83 || '', 182);
    pdf.text(glosaLines, 14, y);
    y += glosaLines.length * 4.2 + 6;

    (acta.detalle_estudiantes || []).forEach((d, idx) => {
      if (y > 265) {
        pdf.addPage();
        y = 20;
      }
      pdf.setFont('helvetica', 'bold');
      pdf.text(`${idx + 1}. ${d.nombre} (${d.rut}) — Nivel: ${d.nivel_educativo_individual}`, 14, y);
      y += 4.5;
      pdf.setFont('helvetica', 'normal');
      pdf.text(`   Promedio: ${d.promedio_final ?? '-'} | Situacion: ${d.situacion_final} | ${d.adecuacion_d83}`, 14, y);
      y += 6;
    });

    pdf.save(`${acta.codigo_acta}_APANDI_Lota.pdf`);
    this.showToast(`Acta ${acta.codigo_acta} descargada correctamente.`);
  };

  proto.openCertificateWizard = function (preselectStudentId) {
    const stuSel = document.getElementById('certStudentSelect');
    if (stuSel) {
      if (preselectStudentId) {
        stuSel.value = String(preselectStudentId);
      } else if (!stuSel.value && this.students?.length > 0) {
        stuSel.value = String(this.students[0].id_estudiante);
      }
    }
    this.onCertificateStudentOrTypeChange();
    this.wizards?.certificate?.reset(0);
    document.getElementById('certificateWizardDialog')?.showModal();
  };

  proto.onCertificateStudentOrTypeChange = function () {
    const idEst = Number(document.getElementById('certStudentSelect')?.value || 0);
    const st = (this.students || []).find((s) => Number(s.id_estudiante) === idEst);
    const tipo = document.getElementById('certTipoSelect')?.value || 'PROMOCION_BASICA';
    const idActa = document.getElementById('certActaSelect')?.value;
    const acta = (this.actasList || []).find((a) => String(a.id_acta) === String(idActa)) || this.actasList?.[0];

    const nivelInput = document.getElementById('certNivelInput');
    const sitInput = document.getElementById('certSituacionInput');
    const promInput = document.getElementById('certPromedioInput');
    const glosaEl = document.getElementById('certGlosaTextarea');
    if (!st) return;

    const nivelInd = st.nivel_educativo_individual || st.level || 'Nivel Laboral 2';
    if (nivelInput) nivelInput.value = nivelInd;

    const califs = (this.gradesData?.calificaciones || []).filter((c) => Number(c.id_estudiante) === idEst && c.nota !== null);
    if (promInput && califs.length) {
      let s = 0;
      let w = 0;
      califs.forEach((c) => {
        const p = Math.max(1, Number(c.ponderacion_pct || 100));
        s += Number(c.nota) * p;
        w += p;
      });
      if (w > 0) promInput.value = (s / w).toFixed(1);
    }

    if (sitInput) {
      const m = String(nivelInd).match(/^([1-7])°\s*Básico/);
      if (tipo === 'PROMOCION_BASICA' && m) {
        sitInput.value = `PROMOVIDO A ${Number(m[1]) + 1}° BÁSICO (ADECUACIÓN DECRETO 83)`;
      } else if (tipo === 'EGRESO_LABORAL') {
        sitInput.value = 'EGRESADO DE CAPACITACIÓN LABORAL (DECRETO 87 / 83)';
      } else {
        sitInput.value = `APROBADO ${nivelInd.toUpperCase()} CON ADECUACIÓN DECRETO 83 / PIE`;
      }
    }

    if (glosaEl && window.APANDI_D83_GLOSA_BUILDER) {
      glosaEl.value = window.APANDI_D83_GLOSA_BUILDER(
        nivelInd,
        st.taller_nombre || st.workshop,
        acta?.codigo_acta || 'ACTA-D83-2026',
        acta?.respaldo_pie_numero || 'PIE / PACI VIGENTE',
        st.tipo_curso || 'BASICO_COMBINADO'
      );
    }
  };

  proto.submitCertificateForm = async function () {
    try {
      const res = await this.api.request('pedagogico/certificados', {
        method: 'POST',
        body: {
          id_estudiante: Number(document.getElementById('certStudentSelect')?.value),
          tipo_certificado: document.getElementById('certTipoSelect')?.value || 'PROMOCION_BASICA',
          id_acta: document.getElementById('certActaSelect')?.value || null,
          nivel_certificado: document.getElementById('certNivelInput')?.value?.trim(),
          situacion_final: document.getElementById('certSituacionInput')?.value?.trim(),
          promedio_final: Number(document.getElementById('certPromedioInput')?.value || 6.0),
          asistencia_pct: Number(document.getElementById('certAsistenciaInput')?.value || 95),
          glosa_decreto83_pie: document.getElementById('certGlosaTextarea')?.value?.trim()
        }
      });
      document.getElementById('certificateWizardDialog')?.close();
      this.showToast(res.mensaje || 'Certificado emitido correctamente.');
      await this.loadActasAndCertificatesModule();
    } catch (err) {
      this.wizards?.certificate?.showError(err.message);
      this.showToast(err.message, 'error');
    }
  };

  proto.renderCertificatesModule = function () {
    const container = document.getElementById('certificatesListContainer');
    if (!container) return;
    if (!this.certificatesList || this.certificatesList.length === 0) {
      container.innerHTML = `<div class="rounded-xl bg-slate-50 border border-slate-200 p-5 text-center text-xs text-slate-500">Aún no hay certificados emitidos.</div>`;
      return;
    }

    container.innerHTML = this.certificatesList
      .map(
        (c) => `
        <div class="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs hover:border-teal-200 transition">
          <div class="space-y-1 flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono font-extrabold bg-[#073b3a] text-white px-2.5 py-0.5 rounded-lg">${c.folio_certificado}</span>
              <span class="rounded-full bg-emerald-100 text-emerald-900 px-2.5 py-0.5 text-[10px] font-bold">${c.tipo_certificado.replace(/_/g, ' ')}</span>
              <span class="rounded-full bg-sky-100 text-sky-900 px-2.5 py-0.5 text-[10px] font-bold">${c.nivel_certificado}</span>
            </div>
            <div class="font-bold text-slate-900 text-sm truncate">${c.estudiante_nombre} <span class="font-mono text-xs font-normal text-slate-500">(${c.estudiante_rut})</span></div>
            <div class="text-[11px] font-semibold text-teal-800 truncate">${c.situacion_final}</div>
          </div>
          <div class="flex flex-wrap gap-2 shrink-0">
            <button type="button" onclick="window.app.previewCertificate(${c.id_certificado})" class="rounded-xl border border-slate-300 bg-white hover:bg-slate-100 px-3 py-2 font-semibold text-slate-700">Vista previa</button>
            <button type="button" onclick="window.app.exportCertificatePDF(${c.id_certificado})" class="rounded-xl bg-[#087c78] hover:bg-[#066a67] px-3 py-2 font-semibold text-white">Descargar documento</button>
            <button type="button" onclick="window.app.exportCertificateWord(${c.id_certificado})" class="rounded-xl border border-slate-300 bg-white hover:bg-slate-100 px-3 py-2 font-semibold text-slate-700">Documento editable</button>
          </div>
        </div>
      `
      )
      .join('');
  };

  proto.previewCertificate = function (idCert) {
    const c = (this.certificatesList || []).find((item) => Number(item.id_certificado) === Number(idCert));
    const body = document.getElementById('certificatePreviewBody');
    if (!c || !body) return;
    body.innerHTML = `
      <div class="rounded-2xl border-2 border-[#073b3a] p-6 space-y-4 bg-white">
        <div class="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <p class="text-[10px] font-bold uppercase text-teal-700">República de Chile • Ministerio de Educación</p>
            <h2 class="text-lg font-extrabold text-slate-900">CENTRO DE CAPACITACIÓN LABORAL</h2>
          </div>
          <span class="font-mono font-bold text-xs bg-teal-50 text-teal-900 px-3 py-1 rounded-lg border border-teal-200">${c.folio_certificado}</span>
        </div>
        <div class="space-y-1">
          <p><strong>Tipo de Certificado:</strong> ${c.tipo_certificado.replace(/_/g, ' ')}</p>
          <p><strong>Estudiante:</strong> ${c.estudiante_nombre} (RUT: ${c.estudiante_rut})</p>
          <p><strong>Curso / Modalidad:</strong> ${c.curso_nombre}</p>
          <p><strong>Nivel Educativo Individual Certificado:</strong> ${c.nivel_certificado}</p>
          <p><strong>Promedio Final:</strong> ${c.promedio_final ?? '—'} &nbsp;|&nbsp; <strong>Asistencia:</strong> ${c.asistencia_pct ?? 95}%</p>
          <p><strong>Situación Académica Final:</strong> <span class="font-extrabold text-teal-900">${c.situacion_final}</span></p>
        </div>
        <div class="rounded-xl bg-teal-50 border border-teal-200 p-4 text-teal-950 leading-relaxed">
          <strong class="block uppercase text-[11px] mb-1">Constancia Normativa Obligatoria (Decreto 83 / PIE):</strong>
          ${c.glosa_decreto83_pie}
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="window.app.exportCertificatePDF(${c.id_certificado})" class="rounded-xl bg-[#087c78] px-4 py-2 font-semibold text-white">Descargar documento</button>
          <button type="button" onclick="window.app.exportCertificateWord(${c.id_certificado})" class="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700">Documento editable</button>
        </div>
      </div>
    `;
    document.getElementById('certificatePreviewDialog')?.showModal();
  };

  proto.exportCertificatePDF = function (idCert) {
    const c = (this.certificatesList || []).find((item) => Number(item.id_certificado) === Number(idCert));
    if (!c || !window.jspdf) return;
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    pdf.setFillColor(7, 59, 58);
    pdf.rect(0, 0, 210, 32, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text('CENTRO DE CAPACITACION LABORAL', 15, 14);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9.5);
    pdf.text(`CERTIFICADO OFICIAL: ${c.tipo_certificado.replace(/_/g, ' ')} | Folio: ${c.folio_certificado}`, 15, 23);

    let y = 46;
    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(10.5);
    pdf.setFont('helvetica', 'bold');
    pdf.text('ANTECEDENTES DEL ESTUDIANTE Y CURSO', 15, y);
    y += 7;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.text(`Estudiante: ${c.estudiante_nombre}   |   RUT: ${c.estudiante_rut}`, 15, y);
    y += 6;
    pdf.text(`Curso / Modalidad: ${c.curso_nombre}`, 15, y);
    y += 6;
    pdf.text(`Nivel Educativo Individual Certificado: ${c.nivel_certificado}`, 15, y);
    y += 6;
    pdf.text(`Promedio Final: ${c.promedio_final ?? 'Concepto'}   |   Asistencia: ${c.asistencia_pct ?? 95}%   |   Acta: ${c.codigo_acta || 'ACTA-D83-2026'}`, 15, y);
    y += 8;
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(8, 124, 120);
    pdf.text(`SITUACION FINAL: ${c.situacion_final}`, 15, y);
    y += 12;

    pdf.setTextColor(15, 23, 42);
    pdf.text('CONSTANCIA NORMATIVA DECRETO 83 / PIE / PACI', 15, y);
    y += 6;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9.5);
    const glosaLines = pdf.splitTextToSize(c.glosa_decreto83_pie || '', 180);
    pdf.text(glosaLines, 15, y);

    pdf.setDrawColor(148, 163, 184);
    pdf.line(25, 245, 90, 245);
    pdf.line(120, 245, 185, 245);
    pdf.setFontSize(8.5);
    pdf.text('Coordinación PIE / UTP', 40, 251);
    pdf.text('Dirección Centro de Capacitación Laboral', 135, 251);
    pdf.text(`Emitido el ${c.fecha_emision || new Date().toISOString().slice(0, 10)} — Comuna de Lota, Región del Biobío.`, 15, 272);

    pdf.save(`${c.folio_certificado}_${c.estudiante_rut}.pdf`);
    this.showToast(`Certificado ${c.folio_certificado} descargado correctamente.`);
  };

  proto.exportCertificateWord = function (idCert) {
    const c = (this.certificatesList || []).find((item) => Number(item.id_certificado) === Number(idCert));
    if (!c) return;
    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"><title>${c.folio_certificado}</title></head>
      <body style="font-family: Arial, sans-serif; color:#0f172a; line-height:1.6;">
        <h2 style="color:#073b3a;">CENTRO DE CAPACITACIÓN LABORAL</h2>
        <p><strong>Folio:</strong> ${c.folio_certificado} &nbsp;|&nbsp; <strong>Tipo:</strong> ${c.tipo_certificado.replace(/_/g, ' ')}</p>
        <hr/>
        <p><strong>Estudiante:</strong> ${c.estudiante_nombre} (RUT: ${c.estudiante_rut})</p>
        <p><strong>Curso / Modalidad:</strong> ${c.curso_nombre}</p>
        <p><strong>Nivel Educativo Individual:</strong> ${c.nivel_certificado}</p>
        <p><strong>Promedio Final:</strong> ${c.promedio_final ?? '—'} &nbsp;|&nbsp; <strong>Asistencia:</strong> ${c.asistencia_pct ?? 95}%</p>
        <p><strong>Situación Final:</strong> <span style="color:#087c78;font-weight:bold;">${c.situacion_final}</span></p>
        <h3>Constancia Normativa Decreto 83 / PIE</h3>
        <p>${c.glosa_decreto83_pie}</p>
        <br/><p>Lota, ${c.fecha_emision || new Date().toISOString().slice(0, 10)}</p>
      </body>
      </html>
    `;
    const blob = new Blob([html], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${c.folio_certificado}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    this.showToast(`Certificado ${c.folio_certificado} descargado como documento editable.`);
  };

  // ===========================================================================
  // 4. DOCUMENTACIÓN OBLIGATORIA DEL EXPEDIENTE (VIGENCIAS Y ALERTAS)
  // ===========================================================================

  proto.loadStudentDecreto170 = async function (idEstudiante) {
    const tbody = document.getElementById('d170ChecklistTableBody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="6" class="px-4 py-4"><div class="apandi-skeleton h-10 rounded-xl"></div></td></tr>';
    }
    try {
      const data = await this.api.request(`pie/decreto170/${idEstudiante}`);
      this.currentStudentD170 = data;
      this.renderStudentDecreto170Panel(data, idEstudiante);
    } catch (err) {
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="6" class="px-4 py-4 text-center text-rose-700">No se pudo cargar la documentación del expediente: ${err.message}</td></tr>`;
      }
    }
  };

  proto.renderStudentDecreto170Panel = function (data, idEstudiante) {
    const summaryEl = document.getElementById('d170CompletionSummary');
    const alertsEl = document.getElementById('d170AlertsContainer');
    const tbody = document.getElementById('d170ChecklistTableBody');
    if (!tbody || !data) return;

    const res = data.resumen || {};
    const pct = res.porcentaje_completitud ?? 0;
    if (summaryEl) {
      const badgeCls = res.estado_global === 'COMPLETO_VIGENTE'
        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
        : 'bg-rose-100 text-rose-900 border-rose-300';
      summaryEl.innerHTML = `
        <span class="rounded-full border px-3 py-1 font-extrabold ${badgeCls}">
          Completitud: ${pct}% (${res.vigentes || 0}/${res.total_obligatorios || 10})
        </span>
        ${res.clave_faltantes_count > 0 ? `<span class="rounded-full bg-red-600 text-white px-3 py-1 font-bold">${res.clave_faltantes_count} Clave Faltante(s)</span>` : ''}
        ${res.vencidos > 0 ? `<span class="rounded-full bg-amber-600 text-white px-3 py-1 font-bold">${res.vencidos} Vencido(s)</span>` : ''}
      `;
    }

    if (alertsEl) {
      const alertas = data.alertas || [];
      if (alertas.length === 0) {
        alertsEl.innerHTML = `<div class="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">Expediente al día: toda la documentación obligatoria y clave se encuentra cargada y vigente.</div>`;
      } else {
        alertsEl.innerHTML = alertas
          .map((al) => {
            const cls = al.nivel === 'CRITICA' || al.nivel === 'VENCIDO'
              ? 'border-red-300 bg-red-50 text-red-950'
              : 'border-amber-300 bg-amber-50 text-amber-950';
            return `<div class="rounded-xl border p-3 text-xs font-semibold ${cls}"><strong>Alerta de expediente (${al.nivel}):</strong> ${al.mensaje}</div>`;
          })
          .join('');
      }
    }

    const canEdit = ['ESPECIALISTA_PIE', 'DIRECTOR_UTP', 'ADMIN'].includes(String(this.api.user?.rol_codigo || '').toUpperCase());
    const estadoBadge = (est) => {
      if (est === 'CARGADO_VIGENTE') return '<span class="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-bold">CARGADO Y VIGENTE</span>';
      if (est === 'POR_VENCER') return '<span class="rounded-full bg-amber-100 text-amber-900 px-2.5 py-0.5 text-[10px] font-bold">POR VENCER (&le;30d)</span>';
      if (est === 'VENCIDO') return '<span class="rounded-full bg-red-100 text-red-800 px-2.5 py-0.5 text-[10px] font-bold">VENCIDO</span>';
      if (est === 'OBSERVADO') return '<span class="rounded-full bg-sky-100 text-sky-900 px-2.5 py-0.5 text-[10px] font-bold">OBSERVADO</span>';
      return '<span class="rounded-full bg-rose-100 text-rose-800 px-2.5 py-0.5 text-[10px] font-bold">PENDIENTE</span>';
    };

    tbody.innerHTML = (data.documentos || [])
      .map(
        (doc) => `
        <tr class="hover:bg-slate-50">
          <td class="px-4 py-3">
            <div class="font-bold text-slate-900">${doc.nombre_documento}</div>
            <div class="text-[11px] text-slate-500">${doc.archivo_nombre ? `Archivo: ${doc.archivo_nombre}` : 'Sin respaldo adjunto'} ${doc.observaciones ? `• ${doc.observaciones}` : ''}</div>
          </td>
          <td class="px-4 py-3">
            ${Number(doc.es_clave) === 1
              ? '<span class="rounded bg-indigo-100 text-indigo-900 px-2 py-0.5 text-[10px] font-extrabold">Requisito clave</span>'
              : '<span class="rounded bg-slate-100 text-slate-700 px-2 py-0.5 text-[10px] font-semibold">Obligatorio</span>'}
          </td>
          <td class="px-4 py-3">${estadoBadge(doc.estado_efectivo || doc.estado_carga)}</td>
          <td class="px-4 py-3 font-mono text-[11px]">
            <div>Emisión: ${doc.fecha_emision || '—'}</div>
            <div>Vence: ${doc.fecha_vencimiento || 'Sin venc.'}</div>
          </td>
          <td class="px-4 py-3 text-[11px]">
            <div class="font-semibold text-slate-800">${doc.profesional_emisor || 'Por asignar'}</div>
            <div class="font-mono text-slate-500">${doc.registro_mineduc_prof || ''}</div>
          </td>
          <td class="px-4 py-3 text-right">
            ${canEdit
              ? `<button type="button" onclick="window.app.openD170DocDialog(${idEstudiante}, '${doc.codigo_documento}')"
                  class="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-teal-800 hover:bg-teal-50">
                  Actualizar
                </button>`
              : '<span class="text-[10px] text-slate-400">Solo lectura</span>'}
          </td>
        </tr>
      `
      )
      .join('');
  };

  proto.openD170DocDialog = async function (idEstudiante, codigoDoc) {
    if (!this.currentStudentD170 || Number(this.currentStudentD170.estudiante?.id_estudiante) !== Number(idEstudiante)) {
      await this.loadStudentDecreto170(idEstudiante);
    }
    const doc = (this.currentStudentD170?.documentos || []).find((d) => d.codigo_documento === codigoDoc);
    if (!doc) {
      this.showToast('No se encontró el documento seleccionado en el expediente.', 'warning');
      return;
    }
    document.getElementById('d170DocStudentId').value = String(idEstudiante);
    document.getElementById('d170DocCode').value = codigoDoc;
    document.getElementById('d170DocNameLabel').textContent = doc.nombre_documento;
    document.getElementById('d170EstadoSelect').value = doc.estado_carga === 'PENDIENTE' ? 'CARGADO_VIGENTE' : doc.estado_carga;
    document.getElementById('d170EmisionInput').value = doc.fecha_emision ? String(doc.fecha_emision).slice(0, 10) : new Date().toISOString().slice(0, 10);
    document.getElementById('d170VencimientoInput').value = doc.fecha_vencimiento ? String(doc.fecha_vencimiento).slice(0, 10) : '';
    document.getElementById('d170ProfInput').value = doc.profesional_emisor || this.api.user?.nombre_completo || '';
    document.getElementById('d170RegMineducInput').value = doc.registro_mineduc_prof || '';
    document.getElementById('d170ArchivoInput').value = doc.archivo_nombre || '';
    document.getElementById('d170ObsInput').value = doc.observaciones || '';
    this.wizards?.d170Doc?.reset(0);
    document.getElementById('d170DocDialog')?.showModal();
  };

  proto.submitD170DocForm = async function () {
    const idEst = Number(document.getElementById('d170DocStudentId')?.value || 1);
    const codigoDoc = document.getElementById('d170DocCode')?.value || '';
    try {
      const res = await this.api.request(`pie/decreto170/${idEst}`, {
        method: 'PUT',
        body: {
          codigo_documento: codigoDoc,
          estado_carga: document.getElementById('d170EstadoSelect')?.value || 'CARGADO_VIGENTE',
          fecha_emision: document.getElementById('d170EmisionInput')?.value || '',
          fecha_vencimiento: document.getElementById('d170VencimientoInput')?.value || '',
          profesional_emisor: document.getElementById('d170ProfInput')?.value?.trim(),
          registro_mineduc_prof: document.getElementById('d170RegMineducInput')?.value?.trim(),
          archivo_nombre: document.getElementById('d170ArchivoInput')?.value?.trim(),
          observaciones: document.getElementById('d170ObsInput')?.value?.trim()
        }
      });
      document.getElementById('d170DocDialog')?.close();
      this.currentStudentD170 = res;
      this.renderStudentDecreto170Panel(res, idEst);
      if (this.selectedCourseId) await this.selectCourseRoster(this.selectedCourseId);
      this.showToast(res.mensaje || 'Documento del expediente actualizado correctamente.');
    } catch (err) {
      this.wizards?.d170Doc?.showError(err.message);
      this.showToast(err.message, 'error');
    }
  };
})();
