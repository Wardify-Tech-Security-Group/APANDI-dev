/**
 * =============================================================================
 * MOTOR REUTILIZABLE DE FLUJOS GUIADOS PASO A PASO (MULTI-STEP WIZARDS)
 * SGI Centro de Capacitación Laboral — Validación por paso, barra <progress> nativa y foco accesible
 * =============================================================================
 */

window.ApandiWizard = class ApandiWizard {
  constructor(config) {
    this.dialogEl = document.getElementById(config.dialogId);
    this.formEl = document.getElementById(config.formId);
    this.steps = Array.isArray(config.steps) ? config.steps : [];
    this.onStepChange = typeof config.onStepChange === 'function' ? config.onStepChange : null;
    this.onFinish = typeof config.onFinish === 'function' ? config.onFinish : null;
    this.currentStep = 0;

    if (!this.formEl || !this.steps.length) return;

    this.stepEls = Array.from(this.formEl.querySelectorAll('[data-wizard-step]'));
    this.progressEl = this.formEl.querySelector('.apandi-wizard-progress');
    this.statusEl = this.formEl.querySelector('[data-wizard-status]');
    this.pillsEl = this.formEl.querySelector('[data-wizard-pills]');
    this.errorEl = this.formEl.querySelector('[data-wizard-error]');
    this.prevBtn = this.formEl.querySelector('[data-wizard-prev]');
    this.nextBtn = this.formEl.querySelector('[data-wizard-next]');
    this.submitBtn = this.formEl.querySelector('[data-wizard-submit]');

    this.bindEvents();
    this.renderStep(0, false);
  }

  bindEvents() {
    this.prevBtn?.addEventListener('click', () => this.prev());
    this.nextBtn?.addEventListener('click', () => this.next());

    this.formEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (this.currentStep < this.steps.length - 1) {
        this.next();
        return;
      }
      if (!this.validateCurrentStep()) return;
      if (this.onFinish) {
        if (this.submitBtn) this.submitBtn.disabled = true;
        try {
          await this.onFinish();
        } catch (err) {
          this.showError(err?.message || 'No se pudo completar el registro.');
        } finally {
          if (this.submitBtn) this.submitBtn.disabled = false;
        }
      }
    });
  }

  showError(msg) {
    if (!this.errorEl) return;
    if (!msg) {
      this.errorEl.textContent = '';
      this.errorEl.classList.add('hidden');
      return;
    }
    this.errorEl.textContent = msg;
    this.errorEl.classList.remove('hidden');
  }

  validateCurrentStep() {
    this.showError('');
    const stepPane = this.stepEls[this.currentStep];
    if (stepPane) {
      const fields = Array.from(stepPane.querySelectorAll('input, select, textarea'));
      for (const field of fields) {
        if (field.disabled || field.type === 'hidden') continue;
        // Sincronizar combobox si el select está oculto
        const isHiddenSelect = field.tagName === 'SELECT' && field.classList.contains('hidden');
        if (!field.checkValidity()) {
          if (isHiddenSelect) {
            const comboInput = field.parentElement?.querySelector('.apandi-combobox-input');
            comboInput?.focus();
            this.showError('Seleccione una opción válida para continuar.');
          } else {
            field.reportValidity();
          }
          return false;
        }
      }
    }

    const stepCfg = this.steps[this.currentStep];
    if (stepCfg && typeof stepCfg.validate === 'function') {
      const customErr = stepCfg.validate();
      if (customErr) {
        this.showError(customErr);
        return false;
      }
    }
    return true;
  }

  next() {
    if (!this.validateCurrentStep()) return;
    if (this.currentStep < this.steps.length - 1) {
      this.renderStep(this.currentStep + 1, true);
    }
  }

  prev() {
    this.showError('');
    if (this.currentStep > 0) {
      this.renderStep(this.currentStep - 1, true);
    }
  }

  reset(stepIndex = 0) {
    this.showError('');
    this.renderStep(stepIndex, false);
  }

  renderStep(index, focusFirst = true) {
    const total = this.steps.length;
    this.currentStep = Math.max(0, Math.min(index, total - 1));

    this.stepEls.forEach((el, idx) => {
      const active = idx === this.currentStep;
      el.classList.toggle('hidden', !active);
      // Desactivar validación nativa en pasos inactivos ocultos
      el.querySelectorAll('input, select, textarea').forEach((f) => {
        if (f.hasAttribute('required')) {
          f.dataset.wizardRequired = '1';
        }
        if (f.dataset.wizardRequired === '1') {
          if (active) f.setAttribute('required', '');
          else f.removeAttribute('required');
        }
      });
    });

    if (this.progressEl) {
      this.progressEl.max = total;
      this.progressEl.value = this.currentStep + 1;
    }

    const currentMeta = this.steps[this.currentStep] || { title: '' };
    if (this.statusEl) {
      this.statusEl.textContent = `Paso ${this.currentStep + 1} de ${total} — ${currentMeta.title}`;
    }

    if (this.pillsEl) {
      this.pillsEl.innerHTML = this.steps
        .map((st, idx) => {
          const isDone = idx < this.currentStep;
          const isCur = idx === this.currentStep;
          const cls = isCur
            ? 'border-[#087c78] bg-[#087c78] text-white'
            : isDone
              ? 'border-teal-200 bg-teal-50 text-teal-800'
              : 'border-slate-200 bg-slate-50 text-slate-400';
          return `
            <div class="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${cls}">
              <span class="inline-flex h-4 w-4 items-center justify-center rounded-full ${isCur ? 'bg-white/20 text-white' : isDone ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-600'} text-[10px] font-bold">
                ${isDone ? '✓' : idx + 1}
              </span>
              <span class="hidden sm:inline">${st.title}</span>
            </div>
          `;
        })
        .join('');
    }

    if (this.prevBtn) {
      this.prevBtn.classList.toggle('hidden', this.currentStep === 0);
    }
    if (this.nextBtn) {
      this.nextBtn.classList.toggle('hidden', this.currentStep >= total - 1);
    }
    if (this.submitBtn) {
      this.submitBtn.classList.toggle('hidden', this.currentStep < total - 1);
    }

    if (this.onStepChange) {
      this.onStepChange(this.currentStep, total);
    }

    if (focusFirst && this.stepEls[this.currentStep]) {
      const target = Array.from(
        this.stepEls[this.currentStep].querySelectorAll('input:not([type="hidden"]):not([readonly]), select:not(.hidden), textarea, .apandi-combobox-input')
      ).find((el) => el.offsetParent !== null && !el.disabled);
      target?.focus();
    }
  }
};
