/**
 * =============================================================================
 * MOTOR API REST Y VALIDADOR RUT — SGI CENTRO DE CAPACITACIÓN LABORAL
 * Conexión 100% dinámica con backend PHP 8.3 + MariaDB 11.4 (sin datos simulados)
 * =============================================================================
 */

window.ApandiCrypto = {
  normalizeRut: function (value) {
    return String(value || '')
      .replace(/\./g, '')
      .replace(/-/g, '')
      .trim()
      .toUpperCase();
  },

  isValidRut: function (value) {
    const rut = this.normalizeRut(value);
    if (!/^\d{7,8}[0-9K]$/.test(rut)) return false;
    const body = rut.slice(0, -1);
    const provided = rut.slice(-1);
    let sum = 0;
    let multiplier = 2;
    for (let index = body.length - 1; index >= 0; index -= 1) {
      sum += Number(body[index]) * multiplier;
      multiplier = multiplier === 7 ? 2 : multiplier + 1;
    }
    const result = 11 - (sum % 11);
    const expected = result === 11 ? '0' : result === 10 ? 'K' : String(result);
    return provided === expected;
  },

  formatRut: function (rut) {
    const clean = String(rut || '').replace(/[^0-9kK]/g, '').toUpperCase();
    if (clean.length < 2) return clean;
    const body = clean.slice(0, -1);
    const dv = clean.slice(-1);
    return body.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + dv;
  }
};

window.APANDI_D83_GLOSA_BUILDER = function (
  nivelIndividual,
  cursoNombre,
  codigoActa = 'ACTA-D83-2026',
  respaldoPie = 'PIE / PACI VIGENTE',
  tipoCurso = 'BASICO_COMBINADO'
) {
  const mod =
    tipoCurso === 'BASICO_COMBINADO'
      ? `conservando su nivel educativo individual (${nivelIndividual || 'Nivel Básico'}) dentro del curso combinado ${cursoNombre || 'Educación Básica Especial (1° a 8° Básico)'}`
      : `en el nivel ${nivelIndividual || 'Nivel Laboral'} (${cursoNombre || 'Centro de Capacitación Laboral'})`;
  return `CERTIFICACIÓN NORMATIVA MINEDUC (CENTRO DE CAPACITACIÓN LABORAL): Se deja constancia explícita de que el presente estado académico de aprobación y/o promoción se otorga aplicando Adecuación Curricular por Acta (${codigoActa}) conforme al Decreto Exento N° 83/2015, en base al Programa de Integración Escolar (PIE) y su respectivo Plan de Adecuación Curricular Individual (PACI — Respaldo: ${respaldoPie}), bajo el marco normativo de Educación Especial para Discapacidad Intelectual del Decreto Exento N° 87/1990 y Decreto N° 170/2009, ${mod}.`;
};

window.ApandiAPIClient = class ApandiAPIClient {
  constructor() {
    this.token = sessionStorage.getItem('apandi_token') || localStorage.getItem('apandi_token') || null;
    this.user = null;
    this.dbMode = 'MARIADB_LIVE';
    this.onUnauthorized = null;
    this.sosChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('apandi_sos_channel') : null;
  }

  onSosAlert(callback) {
    if (this.sosChannel) {
      this.sosChannel.onmessage = function (event) {
        if (event.data && event.data.type === 'SOS_ALERT') {
          callback(event.data.payload);
        }
      };
    }
  }

  broadcastSosAlert(alertaPayload) {
    if (this.sosChannel) {
      this.sosChannel.postMessage({ type: 'SOS_ALERT', payload: alertaPayload });
    }
  }

  setSession(token, user, remember = true) {
    this.token = token || null;
    this.user = user || null;
    if (token) {
      if (remember) {
        localStorage.setItem('apandi_token', token);
        sessionStorage.removeItem('apandi_token');
      } else {
        sessionStorage.setItem('apandi_token', token);
        localStorage.removeItem('apandi_token');
      }
    } else {
      localStorage.removeItem('apandi_token');
      sessionStorage.removeItem('apandi_token');
    }
    localStorage.removeItem('apandi_user');
  }

  clearSession() {
    this.token = null;
    this.user = null;
    localStorage.removeItem('apandi_token');
    localStorage.removeItem('apandi_user');
    sessionStorage.removeItem('apandi_token');
  }

  async request(route, options = {}) {
    const method = options.method || 'GET';
    const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    if (this.token) {
      headers.Authorization = 'Bearer ' + this.token;
    }

    let response;
    try {
      response = await fetch('/api/index.php?route=' + encodeURIComponent(route), {
        method: method,
        headers: headers,
        credentials: 'same-origin',
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined
      });
    } catch (networkErr) {
      const connErr = new Error('No fue posible conectar con el servidor institucional. Verifique su conexión e intente nuevamente.');
      connErr.status = 0;
      throw connErr;
    }

    const contentType = response.headers.get('content-type') || '';
    let data = null;
    if (contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const txt = await response.text();
      data = { ok: false, error: txt ? 'Respuesta inesperada del servidor.' : 'Error de comunicación con el servidor.' };
    }

    this.dbMode = 'MARIADB_LIVE';

    if (!response.ok) {
      const apiErr = new Error(data?.error || `Error en la operación (${response.status})`);
      apiErr.status = response.status;
      apiErr.data = data;
      if (response.status === 401 && route !== 'auth/login' && route !== 'auth/logout' && !options.skipAuthRedirect) {
        this.clearSession();
        if (typeof this.onUnauthorized === 'function') {
          this.onUnauthorized(apiErr);
        }
      }
      throw apiErr;
    }

    return data;
  }

  async login(emailOrRut, password, remember = true) {
    const res = await this.request('auth/login', {
      method: 'POST',
      body: { emailOrRut, password, remember: !!remember }
    });
    this.setSession(res.token, res.user, remember);
    return res;
  }

  async me(silent = false) {
    const res = await this.request('auth/me', { method: 'GET', skipAuthRedirect: !!silent });
    this.user = res.user;
    return res;
  }

  async logout() {
    try {
      await this.request('auth/logout', { method: 'POST', body: {} });
    } catch {
      // Limpiar estado local incluso si el token ya expiró
    } finally {
      this.clearSession();
    }
  }

  async getCatalogs() {
    return this.request('catalogos/sistema', { method: 'GET' });
  }
};
