-- =============================================================================
-- SISTEMA DE GESTIÓN INSTITUCIONAL (SGI) - CENTRO DE CAPACITACIÓN LABORAL (ESQUEMA BLINDADO v3.1)
-- Base de Datos Relacional MariaDB / MySQL (Compatible con Docker y cPanel Chile)
-- Normativa: MINEDUC Chile (Decreto 87, Decreto 83, Decreto 170, Ley 19.628 Protección Datos)
-- NOTA DE SEGURIDAD: Nombres de tablas, restricciones y hashes rotados por seguridad.
-- Utiliza automáticamente la base de datos definida en .env (DB_NAME).
-- =============================================================================

SET NAMES utf8mb4;

SET time_zone = '-03:00';

SET FOREIGN_KEY_CHECKS = 0;

-- =============================================================================
-- 1. MÓDULO DE SEGURIDAD, USUARIOS (RBAC) Y AUDITORÍA FORENSE (LEY 19.628)
-- =============================================================================

CREATE TABLE IF NOT EXISTS apx_sec_rbac_perfiles (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(40) NOT NULL UNIQUE COMMENT 'SOSTENEDOR, DIRECTOR_UTP, ADMIN, DOCENTE, MONITOR, ESPECIALISTA_PIE, CONVIVENCIA, APODERADO',
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(255),
    permisos_json JSON NOT NULL COMMENT 'Permisos granulares por módulo (lectura/escritura)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_sec_cuentas_acceso (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    id_rol INT NOT NULL,
    rut VARCHAR(15) NOT NULL UNIQUE COMMENT 'RUT chileno formato 12.345.678-9',
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    telefono VARCHAR(30),
    intentos_fallidos INT NOT NULL DEFAULT 0 COMMENT 'Contador de intentos fallidos Anti-Brute Force',
    bloqueado_hasta TIMESTAMP NULL DEFAULT NULL COMMENT 'Timestamp de bloqueo temporal tras 5 intentos fallidos (15 min)',
    password_hash VARCHAR(255) NOT NULL COMMENT 'Hash Bcrypt Cost 12',
    pin_firma_hash VARCHAR(255) NULL COMMENT 'Hash Bcrypt Cost 12 del PIN de 6 dígitos para Firma Electrónica Simple',
    especialidad VARCHAR(100) NULL COMMENT 'Ej: Ed. Diferencial, Psicólogo, Terapeuta Ocupacional, Fonoaudiólogo',
    horas_contrato INT DEFAULT 44,
    activo TINYINT (1) DEFAULT 1,
    debe_cambiar_clave TINYINT (1) DEFAULT 1 COMMENT '1 = cambio obligatorio de clave, 0 = clave actualizada',
    ultimo_acceso TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_apx_cuenta_perfil FOREIGN KEY (id_rol) REFERENCES apx_sec_rbac_perfiles (id_rol)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_sec_trazabilidad_forense (
    id_log BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_estudiante INT NULL,
    modulo VARCHAR(60) NOT NULL COMMENT 'FICHA_CLINICA, PAI, PACI, PAEC, LIBRO_CLASES, GENERADOR_PDF',
    accion ENUM(
        'LECTURA',
        'CREACION',
        'ACTUALIZACION',
        'ELIMINACION',
        'DESCARGA_PDF',
        'ALERTA_SOS',
        'FIRMA_DIGITAL'
    ) NOT NULL,
    detalle VARCHAR(255) NULL,
    ip_origen VARCHAR(45) NULL,
    user_agent VARCHAR(255) NULL,
    fecha_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_apx_forense_usuario FOREIGN KEY (id_usuario) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =============================================================================
-- 2. MÓDULO PORTAL DOCENTE / RRHH Y UNIDADES DE TALLERES LABORALES
-- =============================================================================

CREATE TABLE IF NOT EXISTS apx_rrhh_marcajes_biometricos (
    id_asistencia_personal INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    fecha DATE NOT NULL,
    hora_entrada TIME NULL,
    hora_salida TIME NULL,
    latitud_entrada DECIMAL(10, 7) NULL,
    longitud_entrada DECIMAL(10, 7) NULL,
    metodo_marcaje ENUM(
        'GEOLOCALIZADO',
        'BIOMETRICO',
        'MANUAL_UTP'
    ) DEFAULT 'GEOLOCALIZADO',
    estado ENUM(
        'PRESENTE',
        'ATRASO',
        'AUSENTE',
        'LICENCIA_MEDICA',
        'PERMISO_ADMINISTRATIVO'
    ) DEFAULT 'PRESENTE',
    observacion VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_apx_marcaje_usuario_dia (id_usuario, fecha),
    CONSTRAINT fk_apx_marcaje_usuario FOREIGN KEY (id_usuario) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_acad_unidades_laborales (
    id_taller INT AUTO_INCREMENT PRIMARY KEY,
    codigo_mineduc VARCHAR(30) NOT NULL UNIQUE,
    nombre VARCHAR(120) NOT NULL COMMENT 'Ej: Corte y Confección, Gastronomía, Horticultura, Curso Combinado 1° a 8° Básico',
    tipo_curso ENUM(
        'TALLER_LABORAL',
        'BASICO_COMBINADO',
        'BASICO_INDIVIDUAL'
    ) NOT NULL DEFAULT 'TALLER_LABORAL',
    nivel_decreto VARCHAR(100) DEFAULT 'Nivel Laboral 1 a 3 (Decreto 87 / Decreto 83)',
    modalidad_decreto VARCHAR(100) NOT NULL DEFAULT 'Decreto 87 / Decreto 83 (Educación Especial DI)',
    niveles_incluidos_json JSON NULL COMMENT 'Ej: ["1° Básico",...,"8° Básico"] para cursos combinados',
    plan_estudio_d87 VARCHAR(120) NOT NULL DEFAULT 'Decreto 87 - Ciclo Laboral (Discapacidad Intelectual)',
    requiere_acta_d83 TINYINT (1) NOT NULL DEFAULT 0,
    anio_escolar YEAR NOT NULL DEFAULT 2026,
    capacidad_maxima INT DEFAULT 15,
    sala_ubicacion VARCHAR(80),
    activo TINYINT (1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_acad_asignacion_equipos (
    id_asignacion INT AUTO_INCREMENT PRIMARY KEY,
    id_taller INT NOT NULL,
    id_usuario INT NOT NULL,
    rol_en_taller ENUM(
        'DOCENTE_TITULAR',
        'MONITOR_VOCACIONAL',
        'CO_DOCENTE_PIE'
    ) NOT NULL,
    anio_escolar YEAR NOT NULL,
    UNIQUE KEY uk_apx_equipo_taller (
        id_taller,
        id_usuario,
        anio_escolar
    ),
    CONSTRAINT fk_apx_eq_taller FOREIGN KEY (id_taller) REFERENCES apx_acad_unidades_laborales (id_taller) ON DELETE CASCADE,
    CONSTRAINT fk_apx_eq_usuario FOREIGN KEY (id_usuario) REFERENCES apx_sec_cuentas_acceso (id_usuario) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_rrhh_bloques_horarios (
    id_horario INT AUTO_INCREMENT PRIMARY KEY,
    id_taller INT NOT NULL,
    id_usuario INT NOT NULL,
    dia_semana TINYINT NOT NULL COMMENT '1=Lunes, 2=Martes, 3=Miércoles, 4=Jueves, 5=Viernes',
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    duracion_minutos INT DEFAULT 90,
    bloque_nombre VARCHAR(100) DEFAULT 'Bloque Taller Práctico',
    CONSTRAINT fk_apx_bloque_taller FOREIGN KEY (id_taller) REFERENCES apx_acad_unidades_laborales (id_taller) ON DELETE CASCADE,
    CONSTRAINT fk_apx_bloque_usuario FOREIGN KEY (id_usuario) REFERENCES apx_sec_cuentas_acceso (id_usuario) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_sys_alertas_utp (
    id_notificacion INT AUTO_INCREMENT PRIMARY KEY,
    id_emisor INT NOT NULL,
    id_destinatario INT NULL COMMENT 'NULL = Comunicado para todo el equipo docente',
    tipo ENUM(
        'COMUNICADO_UTP',
        'ALERTA_INASISTENCIA',
        'ALERTA_SOS',
        'RECORDATORIO_FIRMA'
    ) DEFAULT 'COMUNICADO_UTP',
    titulo VARCHAR(150) NOT NULL,
    mensaje TEXT NOT NULL,
    leido TINYINT (1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_apx_alerta_emisor FOREIGN KEY (id_emisor) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =============================================================================
-- 3. MÓDULO ADMINISTRATIVO Y CONTROL ESTUDIANTIL
-- =============================================================================

CREATE TABLE IF NOT EXISTS apx_fam_tutores_legales (
    id_apoderado INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NULL UNIQUE COMMENT 'Vínculo con cuenta de acceso al Portal Apoderados',
    rut VARCHAR(15) NOT NULL UNIQUE,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    parentesco VARCHAR(50) NOT NULL COMMENT 'Madre, Padre, Tutor Legal, Cuidador',
    telefono_principal VARCHAR(30) NOT NULL,
    telefono_emergencia VARCHAR(30) NULL,
    email VARCHAR(150) NULL,
    direccion VARCHAR(255) NULL,
    comuna VARCHAR(100) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_apx_tutor_usuario FOREIGN KEY (id_usuario) REFERENCES apx_sec_cuentas_acceso (id_usuario) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_acad_expedientes_alumnos (
    id_estudiante INT AUTO_INCREMENT PRIMARY KEY,
    rut VARCHAR(15) NOT NULL UNIQUE,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    nombre_social VARCHAR(100) NULL,
    fecha_nacimiento DATE NOT NULL,
    genero VARCHAR(30) NULL,
    direccion VARCHAR(255) NULL,
    comuna VARCHAR(100) NULL,
    registro_nacional_discapacidad TINYINT (1) DEFAULT 0 COMMENT 'Posee credencial RND / COMPIN',
    porcentaje_discapacidad INT NULL,
    beneficio_junaeb TINYINT (1) DEFAULT 1,
    id_apoderado_titular INT NOT NULL,
    estado_matricula ENUM(
        'REGULAR',
        'RETIRADO',
        'EGRESADO_PRACTICA',
        'SUSPENDIDO'
    ) DEFAULT 'REGULAR',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_apx_alumno_tutor FOREIGN KEY (id_apoderado_titular) REFERENCES apx_fam_tutores_legales (id_apoderado)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_acad_inscripciones_anuales (
    id_matricula INT AUTO_INCREMENT PRIMARY KEY,
    numero_matricula VARCHAR(30) NOT NULL UNIQUE,
    id_estudiante INT NOT NULL,
    id_taller INT NOT NULL,
    anio_escolar YEAR NOT NULL,
    nivel_educativo_individual VARCHAR(60) NULL COMMENT 'Nivel individual conservado en cursos combinados (1° a 8° Básico) o Nivel Laboral 1-3',
    plan_decreto87 VARCHAR(100) NOT NULL DEFAULT 'Decreto 87 - Discapacidad Intelectual',
    aplica_adecuacion_d83 TINYINT (1) NOT NULL DEFAULT 1,
    situacion_promocion ENUM(
        'EN_CURSO',
        'PROMOVIDO',
        'APROBADO',
        'EGRESADO',
        'REPROBADO_EXCEPCIONAL',
        'RETIRADO'
    ) NOT NULL DEFAULT 'EN_CURSO',
    grupo_funcionalidad ENUM('GRUPO_A', 'GRUPO_B') NOT NULL COMMENT 'GRUPO_A: Más funcional / GRUPO_B: Mayor apoyo',
    jornada ENUM('MANANA', 'TARDE', 'COMPLETA') DEFAULT 'COMPLETA',
    fecha_incorporacion DATE NOT NULL,
    observaciones_ingreso TEXT NULL,
    UNIQUE KEY uk_apx_inscripcion_anual (id_estudiante, anio_escolar),
    CONSTRAINT fk_apx_insc_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
    CONSTRAINT fk_apx_insc_taller FOREIGN KEY (id_taller) REFERENCES apx_acad_unidades_laborales (id_taller)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =============================================================================
-- 4. MÓDULO CLÍNICO, PIE Y CONVIVENCIA ESCOLAR (PAEC) - ENCRIPTADO LEY 19.628
-- =============================================================================

CREATE TABLE IF NOT EXISTS apx_med_dossier_clinico_enc (
    id_ficha INT AUTO_INCREMENT PRIMARY KEY,
    id_estudiante INT NOT NULL UNIQUE,
    diagnostico_principal_enc TEXT NOT NULL COMMENT 'Cifrado AES-256-GCM (Decreto 170: DI Leve/Moderada, TEA, Multidéficit, etc.)',
    anamnesis_enc TEXT NULL COMMENT 'Cifrado AES-256-GCM (Historia evolutiva, gestacional y familiar)',
    datos_medicos_json JSON NOT NULL COMMENT 'Estructura JSON con medicamentos, dosis, horarios, alergias, crisis epilépticas',
    sistema_salud ENUM(
        'FONASA',
        'ISAPRE',
        'PRAIS',
        'OTRO'
    ) DEFAULT 'FONASA',
    centro_salud_derivacion VARCHAR(150) NULL,
    autoriza_administracion_medicamento TINYINT (1) DEFAULT 0,
    actualizado_por INT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_apx_dossier_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
    CONSTRAINT fk_apx_dossier_autor FOREIGN KEY (actualizado_por) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_conv_protocolos_paec_enc (
    id_paec INT AUTO_INCREMENT PRIMARY KEY,
    id_estudiante INT NOT NULL UNIQUE,
    id_profesional_sos INT NOT NULL COMMENT 'Profesional designado que recibe alerta inmediata del Botón SOS en Aula',
    id_profesional_suplente INT NULL,
    gatillantes_dec_enc TEXT NOT NULL COMMENT 'Cifrado AES-256: Factores o estímulos que desencadenan desregulación',
    senales_previas_enc TEXT NOT NULL COMMENT 'Cifrado AES-256: Indicadores conductuales iniciales antes de crisis severa',
    estrategias_contencion_enc TEXT NOT NULL COMMENT 'Cifrado AES-256: Protocolo de intervención etapa 1, 2 y 3 (Decreto 83 / Orientaciones DEC MINEDUC)',
    acuerdos_familia TEXT NOT NULL COMMENT 'Visible en Portal Apoderados: Acuerdos y compromisos de co-responsabilidad con el hogar',
    vigente TINYINT (1) DEFAULT 1,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_apx_paec_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
    CONSTRAINT fk_apx_paec_prof_sos FOREIGN KEY (id_profesional_sos) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_pie_planes_apoyo_ind (
    id_pai INT AUTO_INCREMENT PRIMARY KEY,
    id_estudiante INT NOT NULL,
    anio_escolar YEAR NOT NULL,
    fortalezas_intereses TEXT NOT NULL,
    barreras_aprendizaje TEXT NOT NULL,
    estrategias_dua_json JSON NOT NULL COMMENT 'JSON con estrategias DUA (Múltiples formas de Implicación, Representación, Acción y Expresión)',
    apoyos_especialistas_json JSON NOT NULL COMMENT 'JSON con objetivos e intervenciones de Psicología, Fonoaudiología, T.O. y Ed. Diferencial',
    objetivos_transicion_vida_adulta TEXT NULL COMMENT 'Habilidades sociolaborales y autonomía comunitaria',
    id_coordinador_pie INT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_apx_pai_anual (id_estudiante, anio_escolar),
    CONSTRAINT fk_apx_pai_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
    CONSTRAINT fk_apx_pai_coord FOREIGN KEY (id_coordinador_pie) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_pie_adecuaciones_paci (
    id_paci INT AUTO_INCREMENT PRIMARY KEY,
    id_estudiante INT NOT NULL,
    anio_escolar YEAR NOT NULL,
    tipo_adecuacion ENUM(
        'ACCESO',
        'OBJETIVOS_APRENDIZAJE',
        'TIEMPO_EVALUACION',
        'INTEGRAL'
    ) DEFAULT 'INTEGRAL',
    criterios_adecuacion_json JSON NOT NULL COMMENT 'Adecuaciones de acceso (comunicación aumentativa, mobiliario) y adecuaciones a OA laborales',
    estrategias_evaluacion_diferenciada TEXT NOT NULL,
    aprobado_utp TINYINT (1) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_apx_paci_anual (id_estudiante, anio_escolar),
    CONSTRAINT fk_apx_paci_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =============================================================================
-- 5. MÓDULO PEDAGÓGICO (LIBRO DE CLASES DIGITAL - DECRETO 83)
-- =============================================================================

CREATE TABLE IF NOT EXISTS apx_ped_semestres_config (
    id_semestre INT AUTO_INCREMENT PRIMARY KEY,
    anio_escolar YEAR NOT NULL,
    numero_semestre TINYINT NOT NULL COMMENT '1 o 2',
    nombre VARCHAR(100) NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_termino DATE NOT NULL,
    activo TINYINT (1) DEFAULT 1,
    actualizado_por INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_apx_semestre_anio (anio_escolar, numero_semestre),
    CONSTRAINT fk_apx_semestre_usuario FOREIGN KEY (actualizado_por) REFERENCES apx_sec_cuentas_acceso (id_usuario) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_ped_bloques_estudiantes (
    id_bloque_estudiante INT AUTO_INCREMENT PRIMARY KEY,
    id_horario INT NOT NULL,
    id_estudiante INT NOT NULL,
    activo TINYINT (1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_apx_bloque_alumno (id_horario, id_estudiante),
    CONSTRAINT fk_apx_be_bloque FOREIGN KEY (id_horario) REFERENCES apx_rrhh_bloques_horarios (id_horario) ON DELETE CASCADE,
    CONSTRAINT fk_apx_be_estudiante FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_ped_leccionario_pid (
    id_clase INT AUTO_INCREMENT PRIMARY KEY,
    id_taller INT NOT NULL,
    id_docente INT NOT NULL,
    semestre TINYINT NOT NULL DEFAULT 1,
    numero_semana INT NOT NULL DEFAULT 1,
    fecha_clase DATE NOT NULL,
    unidad_tematica VARCHAR(150) NOT NULL,
    objetivo_aprendizaje VARCHAR(255) NOT NULL,
    actividad_grupo_a TEXT NOT NULL COMMENT 'Actividad diversificada Grupo A (Mayor funcionalidad / autonomía laboral)',
    actividad_grupo_b TEXT NOT NULL COMMENT 'Actividad diversificada Grupo B (Mayor apoyo / modelado paso a paso)',
    recursos_dua VARCHAR(255) NULL,
    firmado TINYINT (1) DEFAULT 0 COMMENT 'Validación con Firma Electrónica Simple (PIN/Token)',
    hash_firma_electronica VARCHAR(128) NULL COMMENT 'Sello SHA-256 de la clase firmada',
    fecha_firma TIMESTAMP NULL,
    estado_aprobacion ENUM(
        'BORRADOR',
        'ENVIADO_REVISION',
        'APROBADO',
        'OBSERVADO'
    ) NOT NULL DEFAULT 'BORRADOR',
    observaciones_utp TEXT NULL,
    aprobado_por INT NULL,
    fecha_aprobacion TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_apx_pid_taller FOREIGN KEY (id_taller) REFERENCES apx_acad_unidades_laborales (id_taller),
    CONSTRAINT fk_apx_pid_docente FOREIGN KEY (id_docente) REFERENCES apx_sec_cuentas_acceso (id_usuario),
    CONSTRAINT fk_apx_pid_aprobador FOREIGN KEY (aprobado_por) REFERENCES apx_sec_cuentas_acceso (id_usuario) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_ped_asistencia_alumnos (
    id_asistencia INT AUTO_INCREMENT PRIMARY KEY,
    id_estudiante INT NOT NULL,
    id_taller INT NOT NULL,
    id_clase INT NULL,
    id_horario INT NOT NULL DEFAULT 1,
    fecha DATE NOT NULL,
    estado ENUM(
        'PRESENTE',
        'AUSENTE',
        'ATRASO',
        'RETIRADO_ANTICIPADO',
        'JUSTIFICADO_MEDICO'
    ) NOT NULL,
    observacion VARCHAR(255) NULL,
    registrado_por INT NOT NULL,
    firmado_digitalmente TINYINT (1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    KEY idx_apx_asist_alumno (id_estudiante),
    UNIQUE KEY uk_apx_asist_alumno_bloque_dia (
        id_estudiante,
        fecha,
        id_horario
    ),
    CONSTRAINT fk_apx_asist_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
    CONSTRAINT fk_apx_asist_taller FOREIGN KEY (id_taller) REFERENCES apx_acad_unidades_laborales (id_taller),
    CONSTRAINT fk_apx_asist_autor FOREIGN KEY (registrado_por) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_ped_evaluaciones_decreto83 (
    id_evaluacion INT AUTO_INCREMENT PRIMARY KEY,
    id_estudiante INT NOT NULL,
    id_taller INT NOT NULL,
    id_clase INT NULL,
    semestre TINYINT NOT NULL COMMENT '1 o 2',
    anio_escolar YEAR NOT NULL,
    indicador_competencia VARCHAR(255) NOT NULL COMMENT 'Ej: Utiliza herramientas de corte respetando normas de higiene y seguridad',
    dimension ENUM(
        'TECNICA_VOCACIONAL',
        'AUTONOMIA_PERSONAL',
        'HABILIDADES_SOCIOLABORALES',
        'VOCACION_SOCIAL',
        'COGNITIVO_FUNCIONAL',
        'CUANTITATIVA_CURRICULAR'
    ) DEFAULT 'TECNICA_VOCACIONAL',
    tipo_evaluacion ENUM(
        'CUANTITATIVA',
        'CUALITATIVA',
        'VOCACION_SOCIAL',
        'COGNITIVO_FUNCIONAL'
    ) NOT NULL DEFAULT 'CUALITATIVA',
    nota DECIMAL(3, 1) NULL COMMENT 'Escala chilena 1.0 a 7.0 cuando aplica',
    ponderacion_pct DECIMAL(5, 2) NULL,
    nivel_logro ENUM(
        'LOGRADO',
        'EN_DESARROLLO',
        'EN_INICIO',
        'NO_OBSERVADO'
    ) NOT NULL COMMENT 'Escala cualitativa Decreto 83 / Decreto 87',
    comentario_pedagogico TEXT NULL,
    id_evaluador INT NOT NULL,
    fecha_evaluacion DATE NOT NULL,
    es_borrador TINYINT (1) DEFAULT 0,
    hash_firma VARCHAR(128) NULL,
    fecha_firma TIMESTAMP NULL,
    CONSTRAINT fk_apx_eval_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
    CONSTRAINT fk_apx_eval_taller FOREIGN KEY (id_taller) REFERENCES apx_acad_unidades_laborales (id_taller),
    CONSTRAINT fk_apx_eval_autor FOREIGN KEY (id_evaluador) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =============================================================================
-- 5B. CALIFICACIONES NUMÉRICAS, ACTAS DECRETO 83, CERTIFICADOS Y DECRETO 170
-- =============================================================================

CREATE TABLE IF NOT EXISTS apx_ped_calificaciones_notas (
    id_calificacion INT AUTO_INCREMENT PRIMARY KEY,
    id_estudiante INT NOT NULL,
    id_taller INT NOT NULL,
    nivel_educativo_individual VARCHAR(60) NULL,
    anio_escolar YEAR NOT NULL DEFAULT 2026,
    semestre TINYINT NOT NULL DEFAULT 1,
    asignatura_area VARCHAR(120) NOT NULL,
    tipo_evaluacion ENUM(
        'CUANTITATIVA',
        'CUALITATIVA_FUNCIONAL',
        'VOCACION_SOCIAL',
        'COGNITIVO_FUNCIONAL'
    ) NOT NULL DEFAULT 'CUANTITATIVA',
    titulo_evaluacion VARCHAR(180) NOT NULL,
    nota DECIMAL(3, 1) NULL COMMENT 'Escala chilena 1.0 a 7.0',
    ponderacion_pct DECIMAL(5, 2) NOT NULL DEFAULT 100.00,
    nivel_logro ENUM(
        'LOGRADO',
        'EN_DESARROLLO',
        'EN_INICIO',
        'NO_OBSERVADO'
    ) NULL,
    aplica_adecuacion_d83 TINYINT (1) NOT NULL DEFAULT 1,
    observacion TEXT NULL,
    id_evaluador INT NOT NULL,
    fecha_evaluacion DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    KEY idx_apx_calif_est (
        id_estudiante,
        anio_escolar,
        semestre
    ),
    CONSTRAINT fk_apx_calif_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
    CONSTRAINT fk_apx_calif_taller FOREIGN KEY (id_taller) REFERENCES apx_acad_unidades_laborales (id_taller),
    CONSTRAINT fk_apx_calif_eval FOREIGN KEY (id_evaluador) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_ped_actas_decreto83 (
    id_acta INT AUTO_INCREMENT PRIMARY KEY,
    codigo_acta VARCHAR(40) NOT NULL UNIQUE,
    id_taller INT NOT NULL,
    anio_escolar YEAR NOT NULL DEFAULT 2026,
    semestre TINYINT NOT NULL DEFAULT 2 COMMENT '1, 2 o 0 = Anual',
    tipo_acta ENUM(
        'ACTA_GENERADA',
        'ACTA_SUBIDA'
    ) NOT NULL DEFAULT 'ACTA_GENERADA',
    aplica_decreto83 TINYINT (1) NOT NULL DEFAULT 1,
    aplica_decreto87 TINYINT (1) NOT NULL DEFAULT 1,
    tipo_adecuacion_global ENUM(
        'ACCESO',
        'OBJETIVOS_APRENDIZAJE',
        'INTEGRAL',
        'ADECUACION_INTELECTUAL_PACI'
    ) NOT NULL DEFAULT 'ADECUACION_INTELECTUAL_PACI',
    respaldo_pie_numero VARCHAR(100) NULL,
    archivo_respaldo_nombre VARCHAR(255) NULL,
    archivo_respaldo_meta_json JSON NULL,
    glosa_normativa_d83 TEXT NOT NULL,
    detalle_estudiantes_json JSON NOT NULL,
    estado ENUM(
        'BORRADOR',
        'VALIDADA_UTP',
        'FIRMADA_OFICIAL'
    ) NOT NULL DEFAULT 'BORRADOR',
    id_creador INT NOT NULL,
    firmado_por INT NULL,
    hash_firma VARCHAR(128) NULL,
    fecha_emision DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_apx_acta_taller FOREIGN KEY (id_taller) REFERENCES apx_acad_unidades_laborales (id_taller),
    CONSTRAINT fk_apx_acta_creador FOREIGN KEY (id_creador) REFERENCES apx_sec_cuentas_acceso (id_usuario),
    CONSTRAINT fk_apx_acta_firmante FOREIGN KEY (firmado_por) REFERENCES apx_sec_cuentas_acceso (id_usuario) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_ped_certificados_emitidos (
    id_certificado INT AUTO_INCREMENT PRIMARY KEY,
    folio_certificado VARCHAR(45) NOT NULL UNIQUE,
    id_estudiante INT NOT NULL,
    id_taller INT NOT NULL,
    id_acta INT NULL,
    tipo_certificado ENUM(
        'PROMOCION_BASICA',
        'APROBACION_NIVEL',
        'CERTIFICADO_ESTUDIOS_ANUAL',
        'EGRESO_LABORAL',
        'ALUMNO_REGULAR_PIE'
    ) NOT NULL,
    anio_escolar YEAR NOT NULL DEFAULT 2026,
    nivel_certificado VARCHAR(80) NOT NULL,
    promedio_final DECIMAL(3, 1) NULL,
    asistencia_pct DECIMAL(5, 2) NULL,
    situacion_final VARCHAR(100) NOT NULL,
    glosa_decreto83_pie TEXT NOT NULL,
    datos_normativos_json JSON NOT NULL,
    emitido_por INT NOT NULL,
    fecha_emision DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_apx_cert_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
    CONSTRAINT fk_apx_cert_taller FOREIGN KEY (id_taller) REFERENCES apx_acad_unidades_laborales (id_taller),
    CONSTRAINT fk_apx_cert_acta FOREIGN KEY (id_acta) REFERENCES apx_ped_actas_decreto83 (id_acta) ON DELETE SET NULL,
    CONSTRAINT fk_apx_cert_emisor FOREIGN KEY (emitido_por) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_pie_documentos_decreto170 (
    id_doc_d170 INT AUTO_INCREMENT PRIMARY KEY,
    id_estudiante INT NOT NULL,
    anio_escolar YEAR NOT NULL DEFAULT 2026,
    codigo_documento VARCHAR(60) NOT NULL,
    nombre_documento VARCHAR(180) NOT NULL,
    es_obligatorio TINYINT (1) NOT NULL DEFAULT 1,
    es_clave TINYINT (1) NOT NULL DEFAULT 1,
    estado_carga ENUM(
        'PENDIENTE',
        'CARGADO_VIGENTE',
        'POR_VENCER',
        'VENCIDO',
        'OBSERVADO'
    ) NOT NULL DEFAULT 'PENDIENTE',
    fecha_emision DATE NULL,
    fecha_vencimiento DATE NULL,
    profesional_emisor VARCHAR(150) NULL,
    registro_mineduc_prof VARCHAR(60) NULL,
    archivo_nombre VARCHAR(255) NULL,
    observaciones TEXT NULL,
    actualizado_por INT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_apx_d170_est_cod_anio (
        id_estudiante,
        codigo_documento,
        anio_escolar
    ),
    CONSTRAINT fk_apx_d170_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
    CONSTRAINT fk_apx_d170_usuario FOREIGN KEY (actualizado_por) REFERENCES apx_sec_cuentas_acceso (id_usuario) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =============================================================================
-- 6. CONVIVENCIA ESCOLAR: BITÁCORA DE INCIDENCIAS Y BOTÓN SOS EN AULA
-- =============================================================================

CREATE TABLE IF NOT EXISTS apx_conv_bitacora_sos_enc (
    id_incidencia INT AUTO_INCREMENT PRIMARY KEY,
    id_estudiante INT NOT NULL,
    id_taller INT NULL,
    id_reportante INT NOT NULL,
    id_profesional_interviniente INT NULL,
    tipo_incidencia ENUM(
        'DESREGULACION_LEVE',
        'DESREGULACION_MODERADA',
        'DESREGULACION_SEVERA_SOS',
        'CONVIVENCIA_POSITIVA',
        'ACCIDENTE_ESCOLAR'
    ) NOT NULL,
    etapa_dec ENUM(
        'ETAPA_1_PREVENCION',
        'ETAPA_2_MODERADA',
        'ETAPA_3_SEVERA'
    ) DEFAULT 'ETAPA_2_MODERADA',
    descripcion_suceso_enc TEXT NOT NULL COMMENT 'Cifrado AES-256 (Ley 19.628)',
    acciones_aplicadas_paec TEXT NOT NULL,
    notificado_apoderado TINYINT (1) DEFAULT 0,
    estado_alerta ENUM(
        'ACTIVA_EN_AULA',
        'EN_CONTENCION',
        'RESUELTA'
    ) DEFAULT 'RESUELTA',
    fecha_hora_suceso TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_hora_cierre TIMESTAMP NULL,
    CONSTRAINT fk_apx_sos_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
    CONSTRAINT fk_apx_sos_reportante FOREIGN KEY (id_reportante) REFERENCES apx_sec_cuentas_acceso (id_usuario),
    CONSTRAINT fk_apx_sos_interviniente FOREIGN KEY (id_profesional_interviniente) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_conv_informes_post_sos_enc (
    id_informe BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_incidencia INT NOT NULL,
    id_autor INT NOT NULL,
    que_sucedio_enc LONGTEXT NOT NULL,
    factores_desencadenantes_enc LONGTEXT NOT NULL,
    abordaje_por_etapas_enc LONGTEXT NOT NULL COMMENT 'JSON cifrado con las etapas del abordaje',
    medidas_adoptadas_enc LONGTEXT NOT NULL,
    acuerdos_familia_enc LONGTEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_apx_informe_sos_incidencia (id_incidencia),
    CONSTRAINT fk_apx_informe_sos_incidencia FOREIGN KEY (id_incidencia) REFERENCES apx_conv_bitacora_sos_enc (id_incidencia) ON DELETE CASCADE,
    CONSTRAINT fk_apx_informe_sos_autor FOREIGN KEY (id_autor) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_conv_informe_sos_profesionales (
    id_informe BIGINT NOT NULL,
    id_usuario INT NOT NULL,
    funcion VARCHAR(120) NOT NULL,
    detalle_intervencion_enc TEXT NULL,
    PRIMARY KEY (id_informe, id_usuario),
    CONSTRAINT fk_apx_informe_prof_informe FOREIGN KEY (id_informe) REFERENCES apx_conv_informes_post_sos_enc (id_informe) ON DELETE CASCADE,
    CONSTRAINT fk_apx_informe_prof_usuario FOREIGN KEY (id_usuario) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =============================================================================
-- 7. TABLAS DE CONFIGURACIÓN DINÁMICA, SESIONES REVOCADAS Y DOCUMENTOS
-- =============================================================================

CREATE TABLE IF NOT EXISTS apx_sec_sesiones_revocadas (
    id_revocacion INT AUTO_INCREMENT PRIMARY KEY,
    jti VARCHAR(64) NOT NULL UNIQUE,
    id_usuario INT NOT NULL,
    expira_en TIMESTAMP NOT NULL,
    revocado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    KEY idx_apx_rev_exp (expira_en),
    CONSTRAINT fk_apx_rev_usuario FOREIGN KEY (id_usuario) REFERENCES apx_sec_cuentas_acceso (id_usuario) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_cfg_catalogos (
    id_catalogo INT AUTO_INCREMENT PRIMARY KEY,
    categoria VARCHAR(60) NOT NULL,
    codigo VARCHAR(80) NOT NULL,
    etiqueta VARCHAR(180) NOT NULL,
    descripcion TEXT NULL,
    orden INT NOT NULL DEFAULT 0,
    meta_json JSON NULL,
    activo TINYINT (1) NOT NULL DEFAULT 1,
    UNIQUE KEY uk_apx_cat_cod (categoria, codigo),
    KEY idx_apx_cat_orden (categoria, orden)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_cfg_requisitos_expediente (
    id_requisito INT AUTO_INCREMENT PRIMARY KEY,
    codigo_documento VARCHAR(60) NOT NULL UNIQUE,
    nombre_documento VARCHAR(180) NOT NULL,
    es_obligatorio TINYINT (1) NOT NULL DEFAULT 1,
    es_clave TINYINT (1) NOT NULL DEFAULT 1,
    periodicidad VARCHAR(80) NOT NULL,
    orden INT NOT NULL DEFAULT 0,
    activo TINYINT (1) NOT NULL DEFAULT 1
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS apx_doc_institucionales (
    id_documento VARCHAR(64) PRIMARY KEY,
    id_estudiante INT NOT NULL,
    tipo_plantilla VARCHAR(60) NOT NULL,
    titulo VARCHAR(180) NOT NULL,
    estado ENUM('borrador', 'finalizado') NOT NULL DEFAULT 'borrador',
    fecha_documento DATE NOT NULL,
    contenido_json JSON NOT NULL,
    observaciones TEXT NULL,
    responsable_nombre VARCHAR(150) NULL,
    id_creador INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_apx_doc_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
    CONSTRAINT fk_apx_doc_creador FOREIGN KEY (id_creador) REFERENCES apx_sec_cuentas_acceso (id_usuario)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =============================================================================
-- DATOS SEMILLA INICIALES (CON HASHES BCRYPT COST 12 Y ESQUEMA DE TABLAS NUEVO)
-- =============================================================================

INSERT INTO
    apx_sec_rbac_perfiles (
        id_rol,
        codigo,
        nombre,
        descripcion,
        permisos_json
    )
VALUES (
        1,
        'ADMIN',
        'Administrador Institucional',
        'Gestión integral de cuentas de usuario, permisos de acceso, respaldos y registro de actividad del sistema',
        '{"seguridad": "rw", "rrhh": "rw", "estudiantes": "rw", "pedagogico": "rw", "clinico": "r", "paec": "r", "auditoria": "rw", "ui": {"defaultTab": "tab-dashboard", "allowedTabs": ["tab-dashboard", "tab-sostenedor", "tab-estudiantes", "tab-cursos", "tab-buscar-rut", "tab-documentos", "tab-libro", "tab-apoderados", "tab-auditoria", "tab-configuracion"], "canManageStudents": true, "canManageCourses": true, "canEditDocuments": true, "canAccessClinical": false, "canWriteClinical": false, "canWritePid": false, "canWriteEval": false, "canMarkAttendance": true, "canTriggerSos": true, "canWriteConvivencia": false, "canManageUsers": true, "canUseStaffClock": true, "hasPin": true, "canManageActas": true}}'
    ),
    (
        2,
        'DIRECTOR_UTP',
        'Directora / Jefa UTP',
        'Supervisión técnico-pedagógica, visación de planes de apoyo, alertas de asistencia y supervisión clínica',
        '{"seguridad": "r", "rrhh": "rw", "estudiantes": "rw", "pedagogico": "rw", "clinico": "rw", "paec": "rw", "auditoria": "r", "ui": {"defaultTab": "tab-dashboard", "allowedTabs": ["tab-sostenedor", "tab-dashboard", "tab-estudiantes", "tab-cursos", "tab-buscar-rut", "tab-documentos", "tab-libro", "tab-clinico", "tab-paec", "tab-apoderados", "tab-auditoria", "tab-configuracion"], "canManageStudents": true, "canManageCourses": true, "canEditDocuments": true, "canAccessClinical": true, "canWriteClinical": true, "canWritePid": true, "canWriteEval": true, "canMarkAttendance": true, "canTriggerSos": true, "canWriteConvivencia": true, "canManageUsers": true, "canUseStaffClock": true, "hasPin": true, "canManageActas": true}}'
    ),
    (
        3,
        'DOCENTE',
        'Docente Titular Educación Diferencial',
        'Gestión de Libro de Clases Digital, planificación por grupos, calificaciones, evaluaciones formativas y asistencia diaria',
        '{"rrhh": "rw", "estudiantes": "rw", "pedagogico": "rw", "clinico": "r", "paec": "rw", "ui": {"defaultTab": "tab-dashboard", "allowedTabs": ["tab-dashboard", "tab-estudiantes", "tab-cursos", "tab-buscar-rut", "tab-documentos", "tab-libro", "tab-clinico", "tab-paec", "tab-apoderados", "tab-configuracion"], "canManageStudents": true, "canManageCourses": false, "canEditDocuments": true, "canAccessClinical": true, "canWriteClinical": false, "canWritePid": true, "canWriteEval": true, "canMarkAttendance": true, "canTriggerSos": true, "canWriteConvivencia": true, "canManageUsers": false, "canUseStaffClock": true, "hasPin": true, "canManageActas": true}}'
    ),
    (
        4,
        'MONITOR',
        'Monitor Vocacional de Taller Laboral',
        'Co-enseñanza práctica de oficio, toma de asistencia, registro de actividades y activación de protocolo de apoyo',
        '{"rrhh": "rw", "estudiantes": "r", "pedagogico": "rw", "clinico": "none", "paec": "r", "ui": {"defaultTab": "tab-dashboard", "allowedTabs": ["tab-dashboard", "tab-estudiantes", "tab-cursos", "tab-buscar-rut", "tab-libro", "tab-paec", "tab-apoderados", "tab-configuracion"], "canManageStudents": false, "canManageCourses": false, "canEditDocuments": false, "canAccessClinical": false, "canWriteClinical": false, "canWritePid": true, "canWriteEval": true, "canMarkAttendance": true, "canTriggerSos": true, "canWriteConvivencia": false, "canManageUsers": false, "canUseStaffClock": true, "hasPin": true, "canManageActas": false}}'
    ),
    (
        5,
        'ESPECIALISTA_PIE',
        'Especialista PIE (Equipo Multidisciplinario)',
        'Gestión de Expediente Clínico, Anamnesis, Plan de Apoyo Individual, Plan de Adecuación Curricular y Convivencia',
        '{"rrhh": "rw", "estudiantes": "rw", "pedagogico": "r", "clinico": "rw", "paec": "rw", "auditoria": "r", "ui": {"defaultTab": "tab-clinico", "allowedTabs": ["tab-dashboard", "tab-estudiantes", "tab-cursos", "tab-buscar-rut", "tab-documentos", "tab-libro", "tab-clinico", "tab-paec", "tab-apoderados", "tab-configuracion"], "canManageStudents": true, "canManageCourses": false, "canEditDocuments": true, "canAccessClinical": true, "canWriteClinical": true, "canWritePid": true, "canWriteEval": true, "canMarkAttendance": true, "canTriggerSos": true, "canWriteConvivencia": true, "canManageUsers": false, "canUseStaffClock": true, "hasPin": true, "canManageActas": true}}'
    ),
    (
        6,
        'APODERADO',
        'Apoderado / Familia',
        'Portal familiar de consulta: asistencia, avances de aprendizaje, acuerdos familiares y certificados',
        '{"portal_apoderado": "r", "ui": {"defaultTab": "tab-apoderados", "allowedTabs": ["tab-apoderados", "tab-configuracion"], "canManageStudents": false, "canManageCourses": false, "canEditDocuments": false, "canAccessClinical": false, "canWriteClinical": false, "canWritePid": false, "canWriteEval": false, "canMarkAttendance": false, "canTriggerSos": false, "canWriteConvivencia": false, "canManageUsers": false, "canUseStaffClock": false, "hasPin": false, "canManageActas": false}}'
    ),
    (
        7,
        'SOSTENEDOR',
        'Sostenedor / Representante Legal',
        'Supervisión ejecutiva de matrícula, asistencia institucional, dotación del personal e infraestructura',
        '{"sostenedor": "rw", "seguridad": "r", "rrhh": "r", "estudiantes": "r", "pedagogico": "r", "clinico": "none", "paec": "r", "auditoria": "r", "ui": {"defaultTab": "tab-sostenedor", "allowedTabs": ["tab-sostenedor", "tab-dashboard", "tab-estudiantes", "tab-cursos", "tab-documentos", "tab-apoderados", "tab-auditoria", "tab-configuracion"], "canManageStudents": false, "canManageCourses": true, "canEditDocuments": false, "canAccessClinical": false, "canWriteClinical": false, "canWritePid": false, "canWriteEval": false, "canMarkAttendance": false, "canTriggerSos": false, "canWriteConvivencia": false, "canManageUsers": false, "canUseStaffClock": false, "hasPin": false, "canManageActas": false}}'
    ),
    (
        8,
        'CONVIVENCIA',
        'Encargado/a de Convivencia Escolar',
        'Gestión de planes de acompañamiento emocional, atención de alertas de aula, bitácora de convivencia y mediación escolar',
        '{"rrhh": "rw", "estudiantes": "r", "pedagogico": "r", "clinico": "none", "paec": "rw", "convivencia": "rw", "ui": {"defaultTab": "tab-paec", "allowedTabs": ["tab-dashboard", "tab-estudiantes", "tab-cursos", "tab-buscar-rut", "tab-documentos", "tab-paec", "tab-apoderados", "tab-configuracion"], "canManageStudents": false, "canManageCourses": false, "canEditDocuments": true, "canAccessClinical": false, "canWriteClinical": false, "canWritePid": false, "canWriteEval": false, "canMarkAttendance": false, "canTriggerSos": true, "canWriteConvivencia": true, "canManageUsers": false, "canUseStaffClock": true, "hasPin": false, "canManageActas": false}}'
    );

-- Hashes Bcrypt Cost 12 generados criptográficamente (sin contraseñas ni PINs en texto plano)
INSERT INTO
    apx_sec_cuentas_acceso (
        id_usuario,
        id_rol,
        rut,
        nombres,
        apellidos,
        email,
        telefono,
        password_hash,
        pin_firma_hash,
        especialidad,
        horas_contrato
    )
VALUES (
        1,
        1,
        '15.432.198-K',
        'Roberto Andrés',
        'Soto Valdés',
        'admin@apandi.cl',
        '+56 9 8111 2233',
        '$2y$12$cLrJlhPwVUG1PYmVQmma1egZiaAPKT5uGuIjcmQ4Za057tmUBAiz2',
        '$2y$12$/gdl1gniqeHdgU8b5ERoNOB7ukLHOqbem0TfqLAmCgG7WZ4yWrLUO',
        'Ingeniero en Informática / Encargado SIGE',
        44
    ),
    (
        2,
        2,
        '13.876.543-2',
        'Marcela Paz',
        'Rojas Contreras',
        'utp@apandi.cl',
        '+56 9 8222 3344',
        '$2y$12$cLrJlhPwVUG1PYmVQmma1egZiaAPKT5uGuIjcmQ4Za057tmUBAiz2',
        '$2y$12$/gdl1gniqeHdgU8b5ERoNOB7ukLHOqbem0TfqLAmCgG7WZ4yWrLUO',
        'Directora / Jefa Unidad Técnico-Pedagógica',
        44
    ),
    (
        3,
        3,
        '17.654.321-8',
        'Carolina Andrea',
        'Muñoz Tapia',
        'cmunoz@apandi.cl',
        '+56 9 8333 4455',
        '$2y$12$cLrJlhPwVUG1PYmVQmma1egZiaAPKT5uGuIjcmQ4Za057tmUBAiz2',
        '$2y$12$/gdl1gniqeHdgU8b5ERoNOB7ukLHOqbem0TfqLAmCgG7WZ4yWrLUO',
        'Educadora Diferencial Mención DI y Retos Múltiples',
        40
    ),
    (
        4,
        4,
        '16.543.210-9',
        'Jorge Eduardo',
        'Fuentes Bravo',
        'jfuentes@apandi.cl',
        '+56 9 8444 5566',
        '$2y$12$cLrJlhPwVUG1PYmVQmma1egZiaAPKT5uGuIjcmQ4Za057tmUBAiz2',
        '$2y$12$/gdl1gniqeHdgU8b5ERoNOB7ukLHOqbem0TfqLAmCgG7WZ4yWrLUO',
        'Maestro Sastre Industrial / Monitor Vocacional',
        38
    ),
    (
        5,
        5,
        '18.234.567-1',
        'Camila Ignacia',
        'Vargas Herrera',
        'cvargas.pie@apandi.cl',
        '+56 9 8555 6677',
        '$2y$12$cLrJlhPwVUG1PYmVQmma1egZiaAPKT5uGuIjcmQ4Za057tmUBAiz2',
        '$2y$12$/gdl1gniqeHdgU8b5ERoNOB7ukLHOqbem0TfqLAmCgG7WZ4yWrLUO',
        'Psicóloga Educacional / Coordinadora PIE y PAEC',
        44
    ),
    (
        6,
        6,
        '12.345.678-5',
        'Patricia Elena',
        'Gómez Díaz',
        'pgomez.familia@gmail.com',
        '+56 9 8666 7788',
        '$2y$12$cLrJlhPwVUG1PYmVQmma1egZiaAPKT5uGuIjcmQ4Za057tmUBAiz2',
        NULL,
        'Apoderada Titular',
        0
    ),
    (
        7,
        5,
        '19.112.233-4',
        'Sebastián Tomás',
        'Morales Pino',
        'smorales.to@apandi.cl',
        '+56 9 8777 8899',
        '$2y$12$cLrJlhPwVUG1PYmVQmma1egZiaAPKT5uGuIjcmQ4Za057tmUBAiz2',
        '$2y$12$/gdl1gniqeHdgU8b5ERoNOB7ukLHOqbem0TfqLAmCgG7WZ4yWrLUO',
        'Terapeuta Ocupacional Especialista en Integración Sensorial',
        36
    ),
    (
        8,
        7,
        '10.234.567-8',
        'Hernán Patricio',
        'Valdivia Montes',
        'sostenedor@apandi.cl',
        '+56 9 8000 1122',
        '$2y$12$cLrJlhPwVUG1PYmVQmma1egZiaAPKT5uGuIjcmQ4Za057tmUBAiz2',
        '$2y$12$/gdl1gniqeHdgU8b5ERoNOB7ukLHOqbem0TfqLAmCgG7WZ4yWrLUO',
        'Sostenedor / Representante Legal Institucional',
        44
    ),
    (
        9,
        8,
        '16.890.123-4',
        'Javiera Paz',
        'Morales Araya',
        'convivencia@apandi.cl',
        '+56 9 8999 0011',
        '$2y$12$cLrJlhPwVUG1PYmVQmma1egZiaAPKT5uGuIjcmQ4Za057tmUBAiz2',
        '$2y$12$/gdl1gniqeHdgU8b5ERoNOB7ukLHOqbem0TfqLAmCgG7WZ4yWrLUO',
        'Trabajadora Social / Encargada de Convivencia Escolar',
        44
    );

INSERT INTO
    apx_acad_unidades_laborales (
        id_taller,
        codigo_mineduc,
        nombre,
        tipo_curso,
        nivel_decreto,
        modalidad_decreto,
        niveles_incluidos_json,
        plan_estudio_d87,
        requiere_acta_d83,
        anio_escolar,
        capacidad_maxima,
        sala_ubicacion
    )
VALUES (
        1,
        'TL-CORTE-01',
        'Taller Laboral de Corte y Confección Textil',
        'TALLER_LABORAL',
        'Nivel Laboral 2 (Decreto 87)',
        'Decreto 87 / Decreto 83 (Educación Especial DI)',
        '["Nivel Laboral 2"]',
        'Decreto 87 - Ciclo Laboral (Discapacidad Intelectual)',
        0,
        2026,
        12,
        'Pabellón Técnico - Sala T1 (Lota)'
    ),
    (
        2,
        'TL-GASTRO-02',
        'Taller Laboral de Gastronomía, Panadería y Repostería',
        'TALLER_LABORAL',
        'Nivel Laboral 1 y 2 (Decreto 87)',
        'Decreto 87 / Decreto 83 (Educación Especial DI)',
        '["Nivel Laboral 1", "Nivel Laboral 2"]',
        'Decreto 87 - Ciclo Laboral (Discapacidad Intelectual)',
        0,
        2026,
        14,
        'Cocina Pedagógica Industrial - Sala G1 (Lota)'
    ),
    (
        3,
        'TL-HORTI-03',
        'Taller Laboral de Horticultura, Vivero y Paisajismo',
        'TALLER_LABORAL',
        'Nivel Laboral 3 Dual (Decreto 87)',
        'Decreto 87 / Decreto 83 (Educación Especial DI)',
        '["Nivel Laboral 3 Dual"]',
        'Decreto 87 - Ciclo Laboral Dual (Discapacidad Intelectual)',
        0,
        2026,
        15,
        'Invernadero Institucional - Sector Norte (Lota)'
    ),
    (
        4,
        'CB-D87-1A8',
        'Curso Combinado Educación Básica Especial (1° a 8° Básico)',
        'BASICO_COMBINADO',
        'Básico Combinado 1° a 8° (Decreto 87 / Decreto 83)',
        'Decreto 87 + Adecuación Curricular Decreto 83 (PIE / PACI)',
        '["1° Básico", "2° Básico", "3° Básico", "4° Básico", "5° Básico", "6° Básico", "7° Básico", "8° Básico"]',
        'Decreto 87 - Ciclo Básico Especial con Adecuación Decreto 83',
        1,
        2026,
        15,
        'Pabellón Básico Especial - Sala B1 (Lota)'
    );

INSERT INTO
    apx_acad_asignacion_equipos (
        id_taller,
        id_usuario,
        rol_en_taller,
        anio_escolar
    )
VALUES (1, 3, 'DOCENTE_TITULAR', 2026),
    (
        1,
        4,
        'MONITOR_VOCACIONAL',
        2026
    ),
    (1, 5, 'CO_DOCENTE_PIE', 2026),
    (2, 3, 'DOCENTE_TITULAR', 2026),
    (3, 7, 'CO_DOCENTE_PIE', 2026);

INSERT INTO
    apx_rrhh_bloques_horarios (
        id_taller,
        id_usuario,
        dia_semana,
        hora_inicio,
        hora_fin,
        bloque_nombre
    )
VALUES (
        1,
        3,
        1,
        '08:30:00',
        '11:30:00',
        'Módulo Práctico: Patronaje, Trazado y Costura Recta (Grupo A/B)'
    ),
    (
        1,
        3,
        1,
        '12:00:00',
        '13:30:00',
        'Habilidades Sociolaborales y Prevención de Riesgos (EPP)'
    ),
    (
        1,
        3,
        2,
        '08:30:00',
        '11:30:00',
        'Confección Asistida con Apoyos DUA y Control de Calidad'
    ),
    (
        1,
        3,
        3,
        '08:30:00',
        '13:00:00',
        'Producción Textil Colaborativa y Co-Docencia Terapia Ocupacional'
    ),
    (
        1,
        3,
        4,
        '08:30:00',
        '11:30:00',
        'Autonomía Funcional, Manejo de Dinero y Cálculo Aplicado a Taller'
    ),
    (
        1,
        3,
        5,
        '08:30:00',
        '12:30:00',
        'Evaluación Formativa de Logros PID y Articulación Equipo PIE'
    );

INSERT INTO
    apx_rrhh_marcajes_biometricos (
        id_usuario,
        fecha,
        hora_entrada,
        hora_salida,
        latitud_entrada,
        longitud_entrada,
        metodo_marcaje,
        estado,
        observacion
    )
VALUES (
        3,
        CURDATE (),
        '08:04:12',
        NULL,
        -37.0942000,
        -73.1575000,
        'GEOLOCALIZADO',
        'PRESENTE',
        'Ingreso puntual verificado por GPS en recinto Centro de Capacitación Laboral'
    ),
    (
        4,
        CURDATE (),
        '08:10:45',
        NULL,
        -37.0942400,
        -73.1575300,
        'GEOLOCALIZADO',
        'PRESENTE',
        'Preparación de máquinas e insumos textiles Sala T1 (Lota)'
    ),
    (
        5,
        CURDATE (),
        '08:00:05',
        NULL,
        -37.0941800,
        -73.1574800,
        'BIOMETRICO',
        'PRESENTE',
        'Guardia activa como Profesional SOS PAEC en APANDI Lota'
    );

INSERT INTO
    apx_fam_tutores_legales (
        id_apoderado,
        id_usuario,
        rut,
        nombres,
        apellidos,
        parentesco,
        telefono_principal,
        telefono_emergencia,
        email,
        direccion,
        comuna
    )
VALUES (
        1,
        6,
        '12.345.678-5',
        'Patricia Elena',
        'Gómez Díaz',
        'Madre',
        '+56 9 8666 7788',
        '+56 9 9112 2334',
        'pgomez.familia@gmail.com',
        'Av. Cousiño 450, Lota Alto',
        'Lota'
    ),
    (
        2,
        NULL,
        '11.987.654-3',
        'Héctor Manuel',
        'Silva Morales',
        'Padre',
        '+56 9 7766 5544',
        '+56 9 6655 4433',
        'hsilva@correo.cl',
        'Pasaje El Roble 128',
        'Coronel'
    ),
    (
        3,
        NULL,
        '14.223.344-K',
        'Carmen Gloria',
        'Riquelme Soto',
        'Madre',
        '+56 9 5544 3322',
        '+56 9 4433 2211',
        'criquelme@familia.cl',
        'Av. Pedro Aguirre Cerda 890',
        'Lota'
    ),
    (
        4,
        NULL,
        '10.887.766-1',
        'Rosa Ester',
        'Paredes Lagos',
        'Abuela / Tutora Legal',
        '+56 9 3322 1100',
        '+56 9 2211 0099',
        'rparedes@familia.cl',
        'Población Bannen Pje. 4 #512',
        'Lota'
    );

INSERT INTO
    apx_acad_expedientes_alumnos (
        id_estudiante,
        rut,
        nombres,
        apellidos,
        fecha_nacimiento,
        genero,
        direccion,
        comuna,
        registro_nacional_discapacidad,
        porcentaje_discapacidad,
        beneficio_junaeb,
        id_apoderado_titular,
        estado_matricula
    )
VALUES (
        1,
        '22.345.678-2',
        'Matías Ignacio',
        'Vera Gómez',
        '2007-05-14',
        'Masculino',
        'Av. Cousiño 450, Lota Alto',
        'Lota',
        1,
        65,
        1,
        1,
        'REGULAR'
    ),
    (
        2,
        '23.456.789-6',
        'Valentina Paz',
        'Silva Espinoza',
        '2008-09-22',
        'Femenino',
        'Pasaje El Roble 128',
        'Coronel',
        1,
        45,
        1,
        2,
        'REGULAR'
    ),
    (
        3,
        '21.987.321-0',
        'Benjamín Alonso',
        'Castro Riquelme',
        '2006-11-03',
        'Masculino',
        'Av. Pedro Aguirre Cerda 890',
        'Lota',
        1,
        55,
        1,
        3,
        'REGULAR'
    ),
    (
        4,
        '22.765.432-5',
        'Florencia Belén',
        'Herrera Paredes',
        '2007-02-19',
        'Femenino',
        'Población Bannen Pje. 4 #512',
        'Lota',
        1,
        70,
        1,
        4,
        'REGULAR'
    ),
    (
        5,
        '20.543.987-1',
        'Diego Alejandro',
        'Mendoza Gómez',
        '2005-08-11',
        'Masculino',
        'Av. Cousiño 450, Lota Alto',
        'Lota',
        1,
        40,
        1,
        1,
        'EGRESADO_PRACTICA'
    ),
    (
        6,
        '24.567.890-8',
        'Sofía Antonia',
        'Paredes Muñoz',
        '2016-04-12',
        'Femenino',
        'Calle Carlos Cousiño 312',
        'Lota',
        1,
        60,
        1,
        4,
        'REGULAR'
    ),
    (
        7,
        '23.912.456-9',
        'Joaquín Esteban',
        'Riffo Salazar',
        '2013-07-25',
        'Masculino',
        'Sector Polvorín 145',
        'Lota',
        1,
        50,
        1,
        3,
        'REGULAR'
    ),
    (
        8,
        '22.845.123-1',
        'Emilia Fernanda',
        'Carrasco Vega',
        '2011-09-18',
        'Femenino',
        'Pabellón 84 Casa 12',
        'Lota',
        1,
        45,
        1,
        2,
        'REGULAR'
    );

INSERT INTO
    apx_acad_inscripciones_anuales (
        numero_matricula,
        id_estudiante,
        id_taller,
        anio_escolar,
        nivel_educativo_individual,
        plan_decreto87,
        aplica_adecuacion_d83,
        situacion_promocion,
        grupo_funcionalidad,
        jornada,
        fecha_incorporacion,
        observaciones_ingreso
    )
VALUES (
        'MAT-2026-001',
        1,
        1,
        2026,
        'Nivel Laboral 2',
        'Decreto 87 - Ciclo Laboral (DI)',
        1,
        'EN_CURSO',
        'GRUPO_B',
        'COMPLETA',
        '2026-03-02',
        'Estudiante con TEA Nivel 2 y DI Moderada. Requiere apoyos visuales anticipatorios ARASAAC y regulación auditiva (Grupo B: Mayor apoyo).'
    ),
    (
        'MAT-2026-002',
        2,
        1,
        2026,
        'Nivel Laboral 2',
        'Decreto 87 - Ciclo Laboral (DI)',
        1,
        'EN_CURSO',
        'GRUPO_A',
        'COMPLETA',
        '2026-03-02',
        'Estudiante con DI Leve. Excelente destreza motriz fina en máquina recta y overlock (Grupo A: Mayor funcionalidad).'
    ),
    (
        'MAT-2026-003',
        3,
        1,
        2026,
        'Nivel Laboral 2',
        'Decreto 87 - Ciclo Laboral (DI)',
        1,
        'EN_CURSO',
        'GRUPO_A',
        'COMPLETA',
        '2026-03-02',
        'Estudiante con DI Leve. Proyección a práctica laboral dual en confección industrial el segundo semestre (Grupo A: Mayor funcionalidad).'
    ),
    (
        'MAT-2026-004',
        4,
        2,
        2026,
        'Nivel Laboral 1',
        'Decreto 87 - Ciclo Laboral (DI)',
        1,
        'EN_CURSO',
        'GRUPO_B',
        'COMPLETA',
        '2026-03-04',
        'Estudiante con Síndrome de Down y DI Moderada. Alta motivación en repostería asistida con moldes dosificadores (Grupo B: Mayor apoyo).'
    ),
    (
        'MAT-2026-005',
        5,
        3,
        2026,
        'Nivel Laboral 3 Dual',
        'Decreto 87 - Ciclo Laboral Dual (DI)',
        1,
        'EGRESADO',
        'GRUPO_A',
        'COMPLETA',
        '2026-03-02',
        'Estudiante en fase de colocación laboral supervisada en vivero municipal de Lota (Grupo A: Mayor funcionalidad).'
    ),
    (
        'MAT-2026-006',
        6,
        4,
        2026,
        '3° Básico',
        'Decreto 87 - Ciclo Básico Especial (DI)',
        1,
        'EN_CURSO',
        'GRUPO_B',
        'COMPLETA',
        '2026-03-03',
        'Estudiante integrada en Curso Combinado 1° a 8° Básico cursando nivel individual 3° Básico con adecuación curricular Decreto 83 / PIE.'
    ),
    (
        'MAT-2026-007',
        7,
        4,
        2026,
        '6° Básico',
        'Decreto 87 - Ciclo Básico Especial (DI)',
        1,
        'PROMOVIDO',
        'GRUPO_A',
        'COMPLETA',
        '2026-03-03',
        'Estudiante integrado en Curso Combinado 1° a 8° Básico cursando nivel individual 6° Básico con PACI y adecuación Decreto 83.'
    ),
    (
        'MAT-2026-008',
        8,
        4,
        2026,
        '8° Básico',
        'Decreto 87 - Ciclo Básico Especial (DI)',
        1,
        'EN_CURSO',
        'GRUPO_A',
        'COMPLETA',
        '2026-03-03',
        'Estudiante integrada en Curso Combinado 1° a 8° Básico cursando nivel individual 8° Básico en transición hacia Ciclo Laboral.'
    );

INSERT INTO
    apx_sys_alertas_utp (
        id_emisor,
        id_destinatario,
        tipo,
        titulo,
        mensaje
    )
VALUES (
        2,
        NULL,
        'ALERTA_INASISTENCIA',
        'Alerta Automática de Inasistencia Reiterada: Benjamín Castro Riquelme',
        'El estudiante Benjamín Castro Riquelme (Taller de Corte y Confección - Grupo A) acumula 3 inasistencias consecutivas sin justificación médica. Se activó protocolo de retención escolar con Convivencia y Trabajo Social.'
    ),
    (
        2,
        NULL,
        'COMUNICADO_UTP',
        'Visación de Planificaciones PID y Revisión PACI 2° Semestre',
        'Estimado equipo docente y PIE: Se recuerda validar y firmar con PIN electrónico las clases registradas en el Libro Digital según Circular de la Superintendencia de Educación.'
    ),
    (
        5,
        3,
        'RECORDATORIO_FIRMA',
        'Actualización de Protocolo PAEC para Matías Vera Gómez',
        'El equipo PIE actualizó las estrategias de contención sensorial etapa 1 y 2 en la ficha PAEC de Matías. Disponible en modo lectura para Docente Titular.'
    );

INSERT INTO
    apx_ped_semestres_config (
        id_semestre,
        anio_escolar,
        numero_semestre,
        nombre,
        fecha_inicio,
        fecha_termino,
        activo,
        actualizado_por
    )
VALUES (
        1,
        2026,
        1,
        'Primer Semestre 2026',
        '2026-03-02',
        '2026-07-10',
        0,
        2
    ),
    (
        2,
        2026,
        2,
        'Segundo Semestre 2026',
        '2026-07-27',
        '2026-12-18',
        1,
        2
    );

INSERT INTO
    apx_ped_bloques_estudiantes (
        id_horario,
        id_estudiante,
        activo
    )
VALUES (1, 1, 1),
    (1, 2, 1),
    (1, 3, 1),
    (2, 1, 1),
    (2, 2, 1),
    (2, 3, 1),
    (3, 1, 1),
    (3, 2, 1),
    (3, 3, 1),
    (4, 1, 1),
    (4, 2, 1),
    (5, 1, 1),
    (5, 3, 1),
    (6, 2, 1),
    (6, 3, 1);

INSERT INTO
    apx_ped_leccionario_pid (
        id_clase,
        id_taller,
        id_docente,
        semestre,
        numero_semana,
        fecha_clase,
        unidad_tematica,
        objetivo_aprendizaje,
        actividad_grupo_a,
        actividad_grupo_b,
        recursos_dua,
        firmado,
        hash_firma_electronica,
        fecha_firma,
        estado_aprobacion,
        observaciones_utp,
        aprobado_por,
        fecha_aprobacion
    )
VALUES (
        1,
        1,
        3,
        2,
        14,
        CURDATE (),
        'Unidad 3: Confección de Pecheras de Trabajo y Seguridad en Taller',
        'OA Laboral 04: Ejecutar procesos de trazado, corte y unión textil aplicando normas de prevención de riesgos e higiene.',
        'GRUPO A (Mayor Funcionalidad): Trazan molde de pechera sobre tela gabardina, cortan con tijera sastre y realizan costura recta de bastilla en máquina industrial.',
        'GRUPO B (Mayor Apoyo): Seleccionan piezas pre-marcadas con plantillas rígidas de alto contraste, fijan con clips de seguridad (sin alfileres punzantes) y clasifican insumos.',
        'Moldes acrílicos con textura táctil, pictogramas de secuencia de 4 pasos ARASAAC, tijeras ergonómicas asistidas con retorno y protectores auditivos.',
        1,
        'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        NOW(),
        'APROBADO',
        'Excelente diversificación DUA con apoyos táctiles y modelado paso a paso para Grupo B. Cobertura curricular aprobada.',
        2,
        NOW()
    ),
    (
        2,
        1,
        3,
        2,
        14,
        DATE_SUB (CURDATE (), INTERVAL 2 DAY),
        'Unidad 3: Preparación de Estaciones de Costura y Reconocimiento de EPP',
        'OA Laboral 02: Identificar y utilizar elementos de protección personal y herramientas manuales según estándares del oficio.',
        'GRUPO A (Mayor Funcionalidad): Enhebran máquina recta de forma autónoma, regulan tensión básica y confeccionan muestra de costura en retazo.',
        'GRUPO B (Mayor Apoyo): Emparejan tarjetas pictográficas con cada herramienta del taller, colocan su delantal de seguridad y realizan hilván en bastidor adaptado.',
        'Tablero visual de seguridad, guía de enhebrado por colores y temporizador visual Time Timer.',
        1,
        '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
        DATE_SUB (NOW(), INTERVAL 2 DAY),
        'APROBADO',
        'Visado conforme por UTP.',
        2,
        DATE_SUB (NOW(), INTERVAL 2 DAY)
    );

INSERT INTO
    apx_ped_asistencia_alumnos (
        id_estudiante,
        id_taller,
        id_clase,
        id_horario,
        fecha,
        estado,
        observacion,
        registrado_por,
        firmado_digitalmente
    )
VALUES (
        1,
        1,
        1,
        1,
        CURDATE (),
        'PRESENTE',
        'Ingresa tranquilo con sus audífonos reductores de ruido.',
        3,
        1
    ),
    (
        2,
        1,
        1,
        1,
        CURDATE (),
        'PRESENTE',
        'Excelente disposición al trabajo en máquina recta industrial.',
        3,
        1
    ),
    (
        3,
        1,
        1,
        1,
        CURDATE (),
        'AUSENTE',
        '3ra inasistencia consecutiva. Se notificó automáticamente a UTP.',
        3,
        1
    ),
    (
        4,
        2,
        1,
        1,
        CURDATE (),
        'PRESENTE',
        'Participa activamente en taller de panadería.',
        3,
        1
    ),
    (
        5,
        3,
        1,
        1,
        CURDATE (),
        'PRESENTE',
        'Asistencia en práctica laboral dual.',
        3,
        1
    );

INSERT INTO
    apx_ped_evaluaciones_decreto83 (
        id_estudiante,
        id_taller,
        id_clase,
        semestre,
        anio_escolar,
        indicador_competencia,
        dimension,
        tipo_evaluacion,
        nota,
        ponderacion_pct,
        nivel_logro,
        comentario_pedagogico,
        id_evaluador,
        fecha_evaluacion
    )
VALUES (
        1,
        1,
        1,
        2,
        2026,
        'Utiliza elementos de protección personal (EPP) y respeta normas de seguridad en el taller',
        'AUTONOMIA_PERSONAL',
        'CUALITATIVA',
        NULL,
        NULL,
        'LOGRADO',
        'Utiliza su delantal de mezclilla y protectores auditivos de forma autónoma al iniciar la jornada.',
        3,
        CURDATE ()
    ),
    (
        1,
        1,
        1,
        2,
        2026,
        'Ejecuta secuencia de fijación de moldes textiles con apoyos visuales (Grupo B)',
        'TECNICA_VOCACIONAL',
        'CUALITATIVA',
        NULL,
        NULL,
        'EN_DESARROLLO',
        'Logra fijar 3 de los 4 bordes utilizando clips ergonómicos con mediación verbal mínima.',
        3,
        CURDATE ()
    ),
    (
        1,
        1,
        1,
        2,
        2026,
        'Solicita ayuda o pausa activa utilizando apoyos comunicativos cuando siente sobrecarga',
        'HABILIDADES_SOCIOLABORALES',
        'CUALITATIVA',
        NULL,
        NULL,
        'LOGRADO',
        'Entrega tarjeta pictográfica de pausa activa antes de presentar frustración.',
        5,
        CURDATE ()
    ),
    (
        2,
        1,
        1,
        2,
        2026,
        'Opera máquina de coser recta manteniendo línea de costura y control de pedal (Grupo A)',
        'TECNICA_VOCACIONAL',
        'CUANTITATIVA',
        6.4,
        40.00,
        'LOGRADO',
        'Costura prolija y cumplimiento de estándares de control de calidad.',
        3,
        CURDATE ()
    ),
    (
        2,
        1,
        1,
        2,
        2026,
        'Demuestra disposición solidaria y respeto en dinámicas comunitarias de taller',
        'VOCACION_SOCIAL',
        'VOCACION_SOCIAL',
        6.6,
        30.00,
        'LOGRADO',
        'Excelente liderazgo positivo, empatía y apoyo colaborativo hacia compañeros del Grupo B.',
        3,
        CURDATE ()
    ),
    (
        3,
        1,
        1,
        2,
        2026,
        'Realiza trazado y corte de patrones textiles con tijera sastre (Grupo A)',
        'TECNICA_VOCACIONAL',
        'CUALITATIVA',
        NULL,
        NULL,
        'EN_DESARROLLO',
        'Buen manejo técnico, requiere reforzar continuidad de asistencia.',
        4,
        CURDATE ()
    ),
    (
        4,
        2,
        1,
        2,
        2026,
        'Dosifica ingredientes de repostería utilizando tazas medidoras adaptadas por color (Grupo B)',
        'TECNICA_VOCACIONAL',
        'CUALITATIVA',
        NULL,
        NULL,
        'LOGRADO',
        'Sigue la receta pictográfica de principio a fin con entusiasmo.',
        3,
        CURDATE ()
    ),
    (
        6,
        4,
        NULL,
        2,
        2026,
        'Resuelve situaciones cotidianas de cálculo funcional con material concreto (3° Básico)',
        'COGNITIVO_FUNCIONAL',
        'COGNITIVO_FUNCIONAL',
        5.8,
        35.00,
        'EN_DESARROLLO',
        'Comprende conteo hasta 100 y asociación número-cantidad con apoyos visuales DUA.',
        3,
        CURDATE ()
    ),
    (
        7,
        4,
        NULL,
        2,
        2026,
        'Participa en proyectos de servicio comunitario escolar y convivencia solidaria (6° Básico)',
        'VOCACION_SOCIAL',
        'VOCACION_SOCIAL',
        6.5,
        30.00,
        'LOGRADO',
        'Alta iniciativa en organización solidaria de curso combinado y mediación entre pares.',
        5,
        CURDATE ()
    ),
    (
        8,
        4,
        NULL,
        2,
        2026,
        'Planifica secuencias de comprensión lectora funcional y resolución de problemas diarios (8° Básico)',
        'COGNITIVO_FUNCIONAL',
        'COGNITIVO_FUNCIONAL',
        6.2,
        40.00,
        'LOGRADO',
        'Aplica estrategias cognitivas funcionales para instrucciones de autonomía comunitaria.',
        3,
        CURDATE ()
    );

INSERT INTO
    apx_ped_calificaciones_notas (
        id_estudiante,
        id_taller,
        nivel_educativo_individual,
        anio_escolar,
        semestre,
        asignatura_area,
        tipo_evaluacion,
        titulo_evaluacion,
        nota,
        ponderacion_pct,
        nivel_logro,
        aplica_adecuacion_d83,
        observacion,
        id_evaluador,
        fecha_evaluacion
    )
VALUES (
        2,
        1,
        'Nivel Laboral 2',
        2026,
        2,
        'Taller Corte y Confección',
        'CUANTITATIVA',
        'Control Práctico Costura Recta y Seguridad EPP',
        6.4,
        40.00,
        'LOGRADO',
        1,
        'Desempeño autónomo con rúbrica adaptada.',
        3,
        CURDATE ()
    ),
    (
        2,
        1,
        'Nivel Laboral 2',
        2026,
        2,
        'Vocación Social',
        'VOCACION_SOCIAL',
        'Participación Comunitaria y Apoyo entre Pares',
        6.7,
        30.00,
        'LOGRADO',
        1,
        'Colaboración permanente con Grupo B.',
        3,
        CURDATE ()
    ),
    (
        2,
        1,
        'Nivel Laboral 2',
        2026,
        2,
        'Cognitivo Funcional',
        'COGNITIVO_FUNCIONAL',
        'Cálculo Funcional de Metraje e Insumos',
        6.0,
        30.00,
        'LOGRADO',
        1,
        'Usa cinta métrica codificada por color (PACI Acceso).',
        3,
        CURDATE ()
    ),
    (
        6,
        4,
        '3° Básico',
        2026,
        2,
        'Lenguaje y Comunicación Funcional',
        'CUANTITATIVA',
        'Lectura Pictográfica y Comprensión Inicial (3° Básico)',
        5.6,
        35.00,
        'EN_DESARROLLO',
        1,
        'Evaluación diferenciada con pictogramas ARASAAC (Decreto 83).',
        3,
        CURDATE ()
    ),
    (
        6,
        4,
        '3° Básico',
        2026,
        2,
        'Cognitivo Funcional',
        'COGNITIVO_FUNCIONAL',
        'Atención, Memoria Operativa y Clasificación Funcional',
        5.8,
        35.00,
        'EN_DESARROLLO',
        1,
        'Requiere anticipación y modelado paso a paso.',
        5,
        CURDATE ()
    ),
    (
        6,
        4,
        '3° Básico',
        2026,
        2,
        'Vocación Social',
        'VOCACION_SOCIAL',
        'Convivencia, Turnos y Cuidado del Entorno Escolar',
        6.3,
        30.00,
        'LOGRADO',
        1,
        'Excelente vínculo afectivo con su grupo curso.',
        3,
        CURDATE ()
    ),
    (
        7,
        4,
        '6° Básico',
        2026,
        2,
        'Matemática Funcional',
        'CUANTITATIVA',
        'Resolución de Problemas con Manejo de Dinero (6° Básico)',
        6.3,
        40.00,
        'LOGRADO',
        1,
        'Adecuación curricular PACI Decreto 83.',
        3,
        CURDATE ()
    ),
    (
        7,
        4,
        '6° Básico',
        2026,
        2,
        'Vocación Social',
        'VOCACION_SOCIAL',
        'Proyecto Comunitario y Responsabilidad Ciudadana',
        6.7,
        30.00,
        'LOGRADO',
        1,
        'Participación destacada en huerto solidario de Lota.',
        5,
        CURDATE ()
    ),
    (
        7,
        4,
        '6° Básico',
        2026,
        2,
        'Cognitivo Funcional',
        'COGNITIVO_FUNCIONAL',
        'Planificación Autónoma de Rutinas y Comprensión',
        6.1,
        30.00,
        'LOGRADO',
        1,
        'Resolución autónoma de secuencias complejas.',
        3,
        CURDATE ()
    ),
    (
        8,
        4,
        '8° Básico',
        2026,
        2,
        'Lenguaje y Comunicación',
        'CUANTITATIVA',
        'Comprensión de Textos Instructivos y Trámites (8° Básico)',
        6.5,
        40.00,
        'LOGRADO',
        1,
        'Adecuación curricular significativa Decreto 83 / PIE.',
        3,
        CURDATE ()
    ),
    (
        8,
        4,
        '8° Básico',
        2026,
        2,
        'Cognitivo Funcional',
        'COGNITIVO_FUNCIONAL',
        'Razonamiento Práctico y Autonomía Comunitaria',
        6.2,
        30.00,
        'LOGRADO',
        1,
        'Excelente transferencia a vida cotidiana.',
        5,
        CURDATE ()
    ),
    (
        8,
        4,
        '8° Básico',
        2026,
        2,
        'Vocación Social',
        'VOCACION_SOCIAL',
        'Liderazgo Inclusivo y Participación Sociolaboral',
        6.8,
        30.00,
        'LOGRADO',
        1,
        'Tutora par en actividades del curso combinado.',
        3,
        CURDATE ()
    );

INSERT INTO
    apx_pie_planes_apoyo_ind (
        id_estudiante,
        anio_escolar,
        fortalezas_intereses,
        barreras_aprendizaje,
        estrategias_dua_json,
        apoyos_especialistas_json,
        objetivos_transicion_vida_adulta,
        id_coordinador_pie
    )
VALUES (
        1,
        2026,
        'Excelente percepción visual para clasificar telas por textura y color. Alto interés por el orden de herramientas y secuencias estructuradas paso a paso.',
        'Barreras sensoriales auditivas en entornos ruidosos (motores industriales) y necesidad de mediación en tareas motrices bimanuales complejas.',
        '{"implicacion": "Tablero de economía de fichas vocacional, anticipación de cambios de rutina con reloj visual Time Timer y elección de rol dentro de la línea textil.", "representacion": "Secuencias pictográficas ARASAAC plastificadas de alto contraste en cada estación del taller y modelado práctico en vivo.", "accion_expresion": "Uso de plantillas de corte con topes físicos de seguridad, tijeras ergonómicas con resorte de retorno y evaluación mediante demostración práctica."}',
        '{"psicologia": "Autorregulación emocional, identificación de termómetro de emociones y prevención de DEC (1 sesión semanal individual + co-docencia).", "terapia_ocupacional": "Dieta sensorial propioceptiva, adaptación de herramientas de taller y praxis fina bimanual.", "fonoaudiologia": "Comunicación funcional en contextos laborales: solicitar insumos, pedir pausa activa y reportar término de tarea."}',
        'Desarrollar hábitos laborales de puntualidad, uso autónomo de EPP, autorregulación sensorial y desempeño en taller protegido.',
        5
    ),
    (
        2,
        2026,
        'Gran destreza motriz fina en costura industrial, alta responsabilidad, empatía con sus pares y motivación por aprender patronaje digital.',
        'Necesidad de apoyo en cálculo matemático complejo (fracciones de metro y presupuestos de insumos).',
        '{"implicacion": "Asignación de rol de monitora par ayudante de calidad y proyectos reales de confección institucional.", "representacion": "Cintas métricas codificadas por color y tablas de conversión visual de medidas.", "accion_expresion": "Bitácora de producción con autoevaluación visual y portafolio de prendas confeccionadas."}',
        '{"psicologia": "Fortalecimiento de autoestima laboral y preparación para entrevistas de práctica dual.", "terapia_ocupacional": "Ergonomía postural en jornadas de costura industrial.", "fonoaudiologia": "Habilidades pragmáticas y atención a clientes/proveedores."}',
        'Preparación para inserción laboral dual en empresa textil externa durante el próximo ciclo anual.',
        5
    );

INSERT INTO
    apx_pie_adecuaciones_paci (
        id_estudiante,
        anio_escolar,
        tipo_adecuacion,
        criterios_adecuacion_json,
        estrategias_evaluacion_diferenciada,
        aprobado_utp
    )
VALUES (
        1,
        2026,
        'INTEGRAL',
        '{"acceso": "Ubicación del puesto de trabajo alejada del compresor industrial, uso permanente de protectores auditivos (SNR 28dB), iluminación natural y agenda visual diaria.", "objetivos_aprendizaje": "Graduación de complejidad curricular a Nivel Grupo B: ejecuta marcado con molde rígido, fijación con clips de seguridad y unión textil asistida."}',
        'Rúbrica cualitativa de observación directa en desempeño real de taller, parcelación de instrucciones en máximo 3 pasos y tiempos flexibles sin presión (Decreto 83).',
        1
    ),
    (
        2,
        2026,
        'ACCESO',
        '{"acceso": "Apoyo de calculadora visual y plantillas de medidas pre-graduadas para el cálculo de metraje de telas.", "objetivos_aprendizaje": "Mantiene la totalidad de los Objetivos de Aprendizaje del Grupo A con enriquecimiento en control de calidad."}',
        'Evaluación auténtica basada en producto terminado y lista de cotejo de seguridad industrial (Decreto 83).',
        1
    ),
    (
        7,
        2026,
        'INTEGRAL',
        '{"acceso": "Apoyo visual de recta numérica, material concreto monetario y lectura guiada en bloques de 30 minutos.", "objetivos_aprendizaje": "Priorización de OA de 6° Básico en Matemática Funcional, Lenguaje Comunitario, Vocación Social y Cognitivo Funcional."}',
        'Evaluación diferenciada cuantitativa (escala 1.0 a 7.0) y cualitativa funcional según PACI Decreto 83.',
        1
    ),
    (
        8,
        2026,
        'OBJETIVOS_APRENDIZAJE',
        '{"acceso": "Lectura fácil, organizadores gráficos y tiempo extendido de ejecución.", "objetivos_aprendizaje": "Adecuación de objetivos de 8° Básico articulados con habilidades sociolaborales del Decreto 87."}',
        'Escala numérica 1.0 a 7.0 con rúbrica de adecuación curricular individual (Decreto 83 / PIE).',
        1
    );

INSERT INTO
    apx_ped_actas_decreto83 (
        codigo_acta,
        id_taller,
        anio_escolar,
        semestre,
        tipo_acta,
        aplica_decreto83,
        aplica_decreto87,
        tipo_adecuacion_global,
        respaldo_pie_numero,
        glosa_normativa_d83,
        detalle_estudiantes_json,
        estado,
        id_creador,
        firmado_por,
        hash_firma,
        fecha_emision
    )
VALUES (
        'ACTA-D83-2026-001',
        4,
        2026,
        2,
        'ACTA_GENERADA',
        1,
        1,
        'ADECUACION_INTELECTUAL_PACI',
        'RES-PIE-LOTA-2026-014',
        'Acta oficial emitida bajo el marco del Decreto Exento N° 87/1990 (Educación Especial - Discapacidad Intelectual) y Decreto Exento N° 83/2015 (Criterios y Orientaciones de Adecuación Curricular), en base al Programa de Integración Escolar (PIE) y Planes de Adecuación Curricular Individual (PACI) del Centro de Capacitación Laboral.',
        '[{"id_estudiante":6,"rut":"24.567.890-8","nombre":"Sofía Antonia Paredes Muñoz","nivel_educativo_individual":"3° Básico","promedio_final":5.9,"asistencia_pct":95,"situacion_final":"EN CURSO (PACI EN REVISIÓN)","adecuacion_d83":"Adecuación Curricular por Acta / PIE"},{"id_estudiante":7,"rut":"23.912.456-9","nombre":"Joaquín Esteban Riffo Salazar","nivel_educativo_individual":"6° Básico","promedio_final":6.4,"asistencia_pct":97,"situacion_final":"PROMOVIDO A 7° BÁSICO","adecuacion_d83":"PACI Integral Decreto 83 Aprobado"},{"id_estudiante":8,"rut":"22.845.123-1","nombre":"Emilia Fernanda Carrasco Vega","nivel_educativo_individual":"8° Básico","promedio_final":6.5,"asistencia_pct":98,"situacion_final":"APROBADO 8° BÁSICO / EGRESO BÁSICO","adecuacion_d83":"PACI Objetivos Decreto 83 Aprobado"}]',
        'FIRMADA_OFICIAL',
        2,
        2,
        'a1d83b87e170f2026c01a94b72e9f8831234abcd5678ef901234567890abcdef',
        CURDATE ()
    );

INSERT INTO
    apx_ped_certificados_emitidos (
        folio_certificado,
        id_estudiante,
        id_taller,
        id_acta,
        tipo_certificado,
        anio_escolar,
        nivel_certificado,
        promedio_final,
        asistencia_pct,
        situacion_final,
        glosa_decreto83_pie,
        datos_normativos_json,
        emitido_por,
        fecha_emision
    )
VALUES (
        'CERT-APANDI-2026-0001',
        7,
        4,
        1,
        'PROMOCION_BASICA',
        2026,
        '6° Básico',
        6.4,
        97.00,
        'PROMOVIDO A 7° BÁSICO',
        'CERTIFICACIÓN NORMATIVA: Se deja constancia explícita que el presente estado de aprobación/promoción se otorga tomando Adecuación Curricular por Acta conforme al Decreto Exento N° 83/2015 (MINEDUC) en base al Programa de Integración Escolar (PIE) y su respectivo Plan de Adecuación Curricular Individual (PACI), en el marco de Educación Especial para Discapacidad Intelectual del Decreto Exento N° 87/1990 y Decreto N° 170/2009, conservando su nivel educativo individual (6° Básico) dentro del Curso Combinado de 1° a 8° Básico del Centro de Capacitación Laboral.',
        '{"establecimiento":"Centro de Capacitación Laboral","comuna":"Lota","region":"Biobío","codigo_acta":"ACTA-D83-2026-001","respaldo_pie":"RES-PIE-LOTA-2026-014","evaluaciones_incluidas":["CUANTITATIVA","VOCACION_SOCIAL","COGNITIVO_FUNCIONAL"]}',
        2,
        CURDATE ()
    );

INSERT INTO
    apx_pie_documentos_decreto170 (
        id_estudiante,
        anio_escolar,
        codigo_documento,
        nombre_documento,
        es_obligatorio,
        es_clave,
        estado_carga,
        fecha_emision,
        fecha_vencimiento,
        profesional_emisor,
        registro_mineduc_prof,
        archivo_nombre,
        observaciones,
        actualizado_por
    )
VALUES (
        6,
        2026,
        'AUTORIZACION_FAMILIA',
        'Autorización de Evaluación Diagnóstica por Apoderado/Familia',
        1,
        1,
        'CARGADO_VIGENTE',
        '2026-03-04',
        '2027-03-04',
        'Camila Vargas Herrera',
        'REG-PIE-4410',
        'aut_familia_sofia_2026.pdf',
        'Firmado presencialmente en APANDI Lota.',
        5
    ),
    (
        6,
        2026,
        'ANAMNESIS',
        'Anamnesis Completa (Entrevista Familiar y Antecedentes del Desarrollo)',
        1,
        1,
        'CARGADO_VIGENTE',
        '2026-03-06',
        '2027-03-06',
        'Camila Vargas Herrera',
        'REG-PIE-4410',
        'anamnesis_sofia_2026.pdf',
        'Entrevista con tutora legal.',
        5
    ),
    (
        6,
        2026,
        'CERTIFICADO_MEDICO_PEDIATRA_NEURO',
        'Certificado Médico de Salud / Neurólogo o Pediatra (Descarte / Diagnóstico)',
        1,
        1,
        'VENCIDO',
        '2024-03-10',
        '2026-03-10',
        'Dr. Luis Fuentealba (Hospital de Lota)',
        'RCM-19882',
        'cert_medico_sofia_2024.pdf',
        'Requiere renovación bienal urgente en Hospital de Lota.',
        5
    ),
    (
        6,
        2026,
        'EVALUACION_PSICOLOGICA_CI',
        'Evaluación Psicológica (Funcionamiento Intelectual + Conducta Adaptativa)',
        1,
        1,
        'PENDIENTE',
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        'Pendiente aplicación WISC-V y escala adaptativa.',
        5
    ),
    (
        6,
        2026,
        'EVALUACION_PSICOPEDAGOGICA',
        'Evaluación Psicopedagógica / Educadora Diferencial (Valoración Pedagógica)',
        1,
        1,
        'CARGADO_VIGENTE',
        '2026-03-15',
        '2027-03-15',
        'Carolina Muñoz Tapia',
        'REG-ED-3302',
        'iep_sofia_2026.pdf',
        'Evaluación de nivel 3° Básico completada.',
        5
    ),
    (
        6,
        2026,
        'FORMULARIO_UNICO_INGRESO_REEVAL',
        'Formulario Único de Síntesis de Evaluación de Ingreso / Reevaluación (FU MINEDUC)',
        1,
        1,
        'PENDIENTE',
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        'Se completa al adjuntar certificado médico vigente y CI.',
        5
    ),
    (
        6,
        2026,
        'INFORME_FAMILIA_D170',
        'Informe para la Familia / Devolución de Resultados Decreto 170',
        1,
        0,
        'PENDIENTE',
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        'Programado para cierre de proceso diagnóstico.',
        5
    ),
    (
        6,
        2026,
        'PACI_DECRETO83',
        'Plan de Adecuación Curricular Individual (PACI - Decreto 83)',
        1,
        1,
        'PENDIENTE',
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        'Falta aprobación UTP para acta de 3° Básico.',
        5
    ),
    (
        6,
        2026,
        'PAI_PLAN_APOYO',
        'Plan de Apoyo Individual (PAI)',
        1,
        0,
        'CARGADO_VIGENTE',
        '2026-03-25',
        '2027-03-25',
        'Camila Vargas Herrera',
        'REG-PIE-4410',
        'pai_sofia_2026.pdf',
        'Activo en curso combinado.',
        5
    ),
    (
        6,
        2026,
        'CERTIFICADO_NACIMIENTO_RND',
        'Certificado de Nacimiento y Credencial RND / COMPIN',
        1,
        0,
        'CARGADO_VIGENTE',
        '2026-03-03',
        NULL,
        'Registro Civil / COMPIN Biobío',
        'RND-60PCT',
        'rnd_sofia_2026.pdf',
        'Credencial RND 60% vigente.',
        5
    ),
    (
        7,
        2026,
        'AUTORIZACION_FAMILIA',
        'Autorización de Evaluación Diagnóstica por Apoderado/Familia',
        1,
        1,
        'CARGADO_VIGENTE',
        '2026-03-03',
        '2027-03-03',
        'Camila Vargas Herrera',
        'REG-PIE-4410',
        'aut_familia_joaquin_2026.pdf',
        'Firmado por apoderada.',
        5
    ),
    (
        7,
        2026,
        'ANAMNESIS',
        'Anamnesis Completa (Entrevista Familiar y Antecedentes del Desarrollo)',
        1,
        1,
        'CARGADO_VIGENTE',
        '2026-03-05',
        '2027-03-05',
        'Camila Vargas Herrera',
        'REG-PIE-4410',
        'anamnesis_joaquin_2026.pdf',
        'Completa y actualizada.',
        5
    ),
    (
        7,
        2026,
        'CERTIFICADO_MEDICO_PEDIATRA_NEURO',
        'Certificado Médico de Salud / Neurólogo o Pediatra (Descarte / Diagnóstico)',
        1,
        1,
        'CARGADO_VIGENTE',
        '2025-11-20',
        '2027-11-20',
        'Dra. Paulina Sáez (CESFAM Lota)',
        'RCM-24110',
        'cert_medico_joaquin.pdf',
        'Control neurológico vigente.',
        5
    ),
    (
        7,
        2026,
        'EVALUACION_PSICOLOGICA_CI',
        'Evaluación Psicológica (Funcionamiento Intelectual + Conducta Adaptativa)',
        1,
        1,
        'CARGADO_VIGENTE',
        '2025-12-01',
        '2027-12-01',
        'Camila Vargas Herrera',
        'REG-PIE-4410',
        'eval_wisc_joaquin.pdf',
        'WISC-V + ICAP vigente.',
        5
    ),
    (
        7,
        2026,
        'EVALUACION_PSICOPEDAGOGICA',
        'Evaluación Psicopedagógica / Educadora Diferencial (Valoración Pedagógica)',
        1,
        1,
        'CARGADO_VIGENTE',
        '2026-03-18',
        '2027-03-18',
        'Carolina Muñoz Tapia',
        'REG-ED-3302',
        'iep_joaquin_2026.pdf',
        'Nivel 6° Básico validado.',
        5
    ),
    (
        7,
        2026,
        'FORMULARIO_UNICO_INGRESO_REEVAL',
        'Formulario Único de Síntesis de Evaluación de Ingreso / Reevaluación (FU MINEDUC)',
        1,
        1,
        'CARGADO_VIGENTE',
        '2026-03-22',
        '2027-03-22',
        'Camila Vargas Herrera',
        'REG-PIE-4410',
        'fu_reeval_joaquin_2026.pdf',
        'Registrado en plataforma PIE MINEDUC.',
        5
    ),
    (
        7,
        2026,
        'INFORME_FAMILIA_D170',
        'Informe para la Familia / Devolución de Resultados Decreto 170',
        1,
        0,
        'CARGADO_VIGENTE',
        '2026-04-02',
        '2027-04-02',
        'Camila Vargas Herrera',
        'REG-PIE-4410',
        'if_d170_joaquin_2026.pdf',
        'Entregado con firma de recepción.',
        5
    ),
    (
        7,
        2026,
        'PACI_DECRETO83',
        'Plan de Adecuación Curricular Individual (PACI)',
        1,
        1,
        'CARGADO_VIGENTE',
        '2026-03-28',
        '2027-03-28',
        'Marcela Rojas Contreras (UTP)',
        'REG-UTP-1102',
        'paci_joaquin_2026.pdf',
        'Visado UTP para promoción 6° Básico.',
        2
    ),
    (
        7,
        2026,
        'PAI_PLAN_APOYO',
        'Plan de Apoyo Individual (PAI)',
        1,
        0,
        'CARGADO_VIGENTE',
        '2026-03-28',
        '2027-03-28',
        'Camila Vargas Herrera',
        'REG-PIE-4410',
        'pai_joaquin_2026.pdf',
        'En ejecución.',
        5
    ),
    (
        7,
        2026,
        'CERTIFICADO_NACIMIENTO_RND',
        'Certificado de Nacimiento y Credencial de Discapacidad',
        1,
        0,
        'CARGADO_VIGENTE',
        '2026-03-03',
        NULL,
        'Registro Civil / COMPIN Biobío',
        'RND-50PCT',
        'rnd_joaquin_2026.pdf',
        'Credencial RND 50% vigente.',
        5
    );

INSERT IGNORE INTO apx_cfg_requisitos_expediente (
    codigo_documento,
    nombre_documento,
    es_obligatorio,
    es_clave,
    periodicidad,
    orden,
    activo
)
VALUES (
        'AUTORIZACION_FAMILIA',
        'Autorización de Evaluación Diagnóstica por Apoderado o Familia',
        1,
        1,
        'Anual / Ingreso',
        1,
        1
    ),
    (
        'ANAMNESIS',
        'Anamnesis Completa (Entrevista Familiar y Antecedentes del Desarrollo)',
        1,
        1,
        'Ingreso / Actualización',
        2,
        1
    ),
    (
        'CERTIFICADO_MEDICO_PEDIATRA_NEURO',
        'Certificado Médico de Salud / Neurólogo o Pediatra',
        1,
        1,
        'Bienal',
        3,
        1
    ),
    (
        'EVALUACION_PSICOLOGICA_CI',
        'Evaluación Psicológica (Funcionamiento Intelectual y Conducta Adaptativa)',
        1,
        1,
        'Bienal',
        4,
        1
    ),
    (
        'EVALUACION_PSICOPEDAGOGICA',
        'Evaluación Psicopedagógica / Educadora Diferencial',
        1,
        1,
        'Anual',
        5,
        1
    ),
    (
        'FORMULARIO_UNICO_INGRESO_REEVAL',
        'Formulario Único de Síntesis de Evaluación de Ingreso o Reevaluación',
        1,
        1,
        'Anual',
        6,
        1
    ),
    (
        'INFORME_FAMILIA_D170',
        'Informe para la Familia / Devolución de Resultados',
        1,
        0,
        'Semestral / Anual',
        7,
        1
    ),
    (
        'PACI_DECRETO83',
        'Plan de Adecuación Curricular Individual (PACI)',
        1,
        1,
        'Anual',
        8,
        1
    ),
    (
        'PAI_PLAN_APOYO',
        'Plan de Apoyo Individual (PAI)',
        1,
        0,
        'Anual',
        9,
        1
    ),
    (
        'CERTIFICADO_NACIMIENTO_RND',
        'Certificado de Nacimiento y Credencial de Discapacidad',
        1,
        0,
        'Permanente / Vigencia COMPIN',
        10,
        1
    );

INSERT IGNORE INTO apx_cfg_catalogos (
    categoria,
    codigo,
    etiqueta,
    descripcion,
    orden,
    meta_json,
    activo
)
VALUES (
        'NIVEL_BASICO',
        '1° Básico',
        '1° Básico',
        'Primer año de educación básica especial',
        1,
        NULL,
        1
    ),
    (
        'NIVEL_BASICO',
        '2° Básico',
        '2° Básico',
        'Segundo año de educación básica especial',
        2,
        NULL,
        1
    ),
    (
        'NIVEL_BASICO',
        '3° Básico',
        '3° Básico',
        'Tercer año de educación básica especial',
        3,
        NULL,
        1
    ),
    (
        'NIVEL_BASICO',
        '4° Básico',
        '4° Básico',
        'Cuarto año de educación básica especial',
        4,
        NULL,
        1
    ),
    (
        'NIVEL_BASICO',
        '5° Básico',
        '5° Básico',
        'Quinto año de educación básica especial',
        5,
        NULL,
        1
    ),
    (
        'NIVEL_BASICO',
        '6° Básico',
        '6° Básico',
        'Sexto año de educación básica especial',
        6,
        NULL,
        1
    ),
    (
        'NIVEL_BASICO',
        '7° Básico',
        '7° Básico',
        'Séptimo año de educación básica especial',
        7,
        NULL,
        1
    ),
    (
        'NIVEL_BASICO',
        '8° Básico',
        '8° Básico',
        'Octavo año de educación básica especial',
        8,
        NULL,
        1
    ),
    (
        'NIVEL_LABORAL',
        'Nivel Laboral 1',
        'Nivel Laboral 1',
        'Formación laboral inicial',
        1,
        NULL,
        1
    ),
    (
        'NIVEL_LABORAL',
        'Nivel Laboral 2',
        'Nivel Laboral 2',
        'Formación laboral intermedia',
        2,
        NULL,
        1
    ),
    (
        'NIVEL_LABORAL',
        'Nivel Laboral 3 Dual',
        'Nivel Laboral 3 Dual',
        'Formación laboral dual y práctica',
        3,
        NULL,
        1
    ),
    (
        'TIPO_CURSO',
        'BASICO_COMBINADO',
        'Curso Combinado (1° a 8° Básico)',
        'Modalidad multinivel con nivel individual por estudiante',
        1,
        '{"es_basico": true}',
        1
    ),
    (
        'TIPO_CURSO',
        'TALLER_LABORAL',
        'Taller Laboral',
        'Ciclo de capacitación laboral por oficio',
        2,
        '{"es_basico": false}',
        1
    ),
    (
        'TIPO_CURSO',
        'BASICO_INDIVIDUAL',
        'Curso Básico Individual',
        'Nivel básico específico',
        3,
        '{"es_basico": true}',
        1
    ),
    (
        'TIPO_EVALUACION',
        'CUANTITATIVA',
        'Cuantitativa (Notas 1.0 a 7.0)',
        'Evaluación con calificación numérica y ponderación',
        1,
        '{"requiere_nota": true}',
        1
    ),
    (
        'TIPO_EVALUACION',
        'VOCACION_SOCIAL',
        'Vocación Social',
        'Participación comunitaria, colaboración solidaria y convivencia',
        2,
        '{"requiere_nota": false}',
        1
    ),
    (
        'TIPO_EVALUACION',
        'COGNITIVO_FUNCIONAL',
        'Cognitivo Funcional',
        'Razonamiento práctico, memoria operativa y autonomía diaria',
        3,
        '{"requiere_nota": false}',
        1
    ),
    (
        'TIPO_EVALUACION',
        'CUALITATIVA_FUNCIONAL',
        'Cualitativa / Funcional',
        'Evaluación descriptiva por nivel de logro y apoyos',
        4,
        '{"requiere_nota": false}',
        1
    ),
    (
        'DIMENSION_FORMATIVA',
        'TECNICA_VOCACIONAL',
        'Competencia Técnica Vocacional',
        'Dominio práctico del oficio o área formativa',
        1,
        NULL,
        1
    ),
    (
        'DIMENSION_FORMATIVA',
        'AUTONOMIA_PERSONAL',
        'Autonomía Personal y Seguridad',
        'Autocuidado, orden y uso de elementos de seguridad',
        2,
        NULL,
        1
    ),
    (
        'DIMENSION_FORMATIVA',
        'HABILIDADES_SOCIOLABORALES',
        'Habilidades Sociolaborales y Trabajo en Equipo',
        'Comunicación funcional y trabajo colaborativo',
        3,
        NULL,
        1
    ),
    (
        'DIMENSION_FORMATIVA',
        'VOCACION_SOCIAL',
        'Vocación Social y Participación Comunitaria',
        'Compromiso comunitario y vínculo solidario',
        4,
        NULL,
        1
    ),
    (
        'DIMENSION_FORMATIVA',
        'COGNITIVO_FUNCIONAL',
        'Desarrollo Cognitivo Funcional',
        'Resolución de situaciones prácticas y planificación',
        5,
        NULL,
        1
    ),
    (
        'DIMENSION_FORMATIVA',
        'CUANTITATIVA_CURRICULAR',
        'Evaluación Cuantitativa Curricular',
        'Desempeño cuantitativo por objetivos de aprendizaje',
        6,
        NULL,
        1
    ),
    (
        'NIVEL_LOGRO',
        'LOGRADO',
        'Logrado — Desempeño Autónomo',
        'L',
        1,
        NULL,
        1
    ),
    (
        'NIVEL_LOGRO',
        'EN_DESARROLLO',
        'En Desarrollo — Con Apoyo Ocasional',
        'ED',
        2,
        NULL,
        1
    ),
    (
        'NIVEL_LOGRO',
        'EN_INICIO',
        'En Inicio — Requiere Mediación Permanente',
        'EI',
        3,
        NULL,
        1
    ),
    (
        'NIVEL_LOGRO',
        'NO_OBSERVADO',
        'No Observado',
        'NO',
        4,
        NULL,
        1
    ),
    (
        'GRUPO_FUNCIONAL',
        'GRUPO_A',
        'Grupo A — Mayor Autonomía',
        'Estudiantes con mayor autonomía funcional',
        1,
        NULL,
        1
    ),
    (
        'GRUPO_FUNCIONAL',
        'GRUPO_B',
        'Grupo B — Mayor Apoyo y Mediación',
        'Estudiantes que requieren mediación continua',
        2,
        NULL,
        1
    ),
    (
        'ESTADO_MATRICULA',
        'activo',
        'Activo',
        'Matrícula regular vigente',
        1,
        NULL,
        1
    ),
    (
        'ESTADO_MATRICULA',
        'retirado',
        'Retirado',
        'Matrícula retirada',
        2,
        NULL,
        1
    ),
    (
        'ESTADO_MATRICULA',
        'egresado',
        'Egresado / Práctica',
        'Egresado o en práctica laboral',
        3,
        NULL,
        1
    ),
    (
        'GENERO',
        'Masculino',
        'Masculino',
        NULL,
        1,
        NULL,
        1
    ),
    (
        'GENERO',
        'Femenino',
        'Femenino',
        NULL,
        2,
        NULL,
        1
    ),
    (
        'GENERO',
        'No binario',
        'No binario',
        NULL,
        3,
        NULL,
        1
    ),
    (
        'GENERO',
        'Prefiere no indicar',
        'Prefiere no indicar',
        NULL,
        4,
        NULL,
        1
    ),
    (
        'TIPO_CERTIFICADO',
        'PROMOCION_BASICA',
        'Certificado de Promoción (Básica)',
        'Promoción de nivel en enseñanza básica especial',
        1,
        NULL,
        1
    ),
    (
        'TIPO_CERTIFICADO',
        'APROBACION_NIVEL',
        'Certificado de Aprobación de Nivel',
        'Aprobación del nivel formativo cursado',
        2,
        NULL,
        1
    ),
    (
        'TIPO_CERTIFICADO',
        'CERTIFICADO_ESTUDIOS_ANUAL',
        'Certificado Anual de Estudios',
        'Detalle anual de calificaciones y situación final',
        3,
        NULL,
        1
    ),
    (
        'TIPO_CERTIFICADO',
        'EGRESO_LABORAL',
        'Certificado de Egreso Taller Laboral',
        'Certificación de egreso del ciclo laboral',
        4,
        NULL,
        1
    ),
    (
        'TIPO_CERTIFICADO',
        'ALUMNO_REGULAR_PIE',
        'Certificado de Alumno Regular',
        'Acreditación de matrícula vigente y apoyos',
        5,
        NULL,
        1
    ),
    (
        'TIPO_ADECUACION',
        'ADECUACION_INTELECTUAL_PACI',
        'Adecuación Intelectual / Plan Individual',
        'Adecuación curricular integral vinculada a PACI',
        1,
        NULL,
        1
    ),
    (
        'TIPO_ADECUACION',
        'INTEGRAL',
        'Integral (Acceso y Objetivos de Aprendizaje)',
        'Adecuación combinada de acceso y objetivos',
        2,
        NULL,
        1
    ),
    (
        'TIPO_ADECUACION',
        'OBJETIVOS_APRENDIZAJE',
        'Priorización y Graduación de Objetivos',
        'Ajuste y secuenciación de objetivos curriculares',
        3,
        NULL,
        1
    ),
    (
        'TIPO_ADECUACION',
        'ACCESO',
        'Adecuación de Acceso',
        'Adaptación de tiempos, espacios y presentación',
        4,
        NULL,
        1
    ),
    (
        'TIPO_ADECUACION',
        'TIEMPO_EVALUACION',
        'Adecuación de Tiempos y Evaluación',
        'Evaluación diferenciada y flexibilización de tiempos',
        5,
        NULL,
        1
    ),
    (
        'ESTADO_DOCUMENTO_EXP',
        'CARGADO_VIGENTE',
        'Cargado y Vigente',
        NULL,
        1,
        NULL,
        1
    ),
    (
        'ESTADO_DOCUMENTO_EXP',
        'POR_VENCER',
        'Próximo a Vencer',
        NULL,
        2,
        NULL,
        1
    ),
    (
        'ESTADO_DOCUMENTO_EXP',
        'VENCIDO',
        'Vencido',
        NULL,
        3,
        NULL,
        1
    ),
    (
        'ESTADO_DOCUMENTO_EXP',
        'OBSERVADO',
        'Con Observaciones',
        NULL,
        4,
        NULL,
        1
    ),
    (
        'ESTADO_DOCUMENTO_EXP',
        'PENDIENTE',
        'Pendiente',
        NULL,
        5,
        NULL,
        1
    ),
    (
        'TIPO_INTERVENCION_CONV',
        'CONTENCION_PREVENTIVA',
        'Contención Preventiva Etapa 1-2',
        NULL,
        1,
        NULL,
        1
    ),
    (
        'TIPO_INTERVENCION_CONV',
        'MEDIACION_CONVIVENCIA',
        'Mediación Formativa y Convivencia',
        NULL,
        2,
        NULL,
        1
    ),
    (
        'TIPO_INTERVENCION_CONV',
        'ENTREVISTA_FAMILIA_PAEC',
        'Entrevista con Familia / Apoderado',
        NULL,
        3,
        NULL,
        1
    ),
    (
        'TIPO_INTERVENCION_CONV',
        'DERIVACION_RED',
        'Derivación a Red de Apoyo',
        NULL,
        4,
        NULL,
        1
    ),
    (
        'ESTADO_INTERVENCION_CONV',
        'CONTENIDA_RESUELTA',
        'Contenida / Resuelta',
        NULL,
        1,
        NULL,
        1
    ),
    (
        'ESTADO_INTERVENCION_CONV',
        'SEGUIMIENTO_ACTIVO',
        'En Seguimiento Activo',
        NULL,
        2,
        NULL,
        1
    ),
    (
        'ESTADO_INTERVENCION_CONV',
        'DERIVADA_PIE',
        'Derivada a Equipo Multiprofesional',
        NULL,
        3,
        NULL,
        1
    ),
    (
        'PLANTILLA_DOCUMENTO',
        'pai',
        'Plan de Apoyo Individual',
        'Fortalezas, objetivos prioritarios, apoyos y seguimiento.',
        1,
        '{"short":"PAI","color":"bg-teal-50 text-teal-700","sections":["Fortalezas y necesidades","Objetivos prioritarios","Apoyos en el aula","Estrategias prácticas","Apoyo de la familia","Evaluación","Seguimiento"]}',
        1
    ),
    (
        'PLANTILLA_DOCUMENTO',
        'paec',
        'Plan de Acompañamiento Emocional y Conductual',
        'Caracterización, factores desencadenantes, estrategias y acuerdos.',
        2,
        '{"short":"PAEC","color":"bg-violet-50 text-violet-700","sections":["Caracterización del estudiante","Particularidades y factores desencadenantes","Estrategias de regulación","Manejo del ambiente","Acuerdos con familia y responsables"]}',
        1
    ),
    (
        'PLANTILLA_DOCUMENTO',
        'paci',
        'Plan de Adecuación Curricular Individual',
        'Adecuaciones, objetivos, recursos, evaluación y seguimiento.',
        3,
        '{"short":"PACI","color":"bg-sky-50 text-sky-700","sections":["Adaptaciones curriculares","Objetivos de aprendizaje adecuados","Conocimientos, habilidades y actitudes","Recursos","Criterios de evaluación y promoción","Seguimiento del plan"]}',
        1
    ),
    (
        'PLANTILLA_DOCUMENTO',
        'psicopedagogico',
        'Informe de Evaluación Psicopedagógica',
        'Historia escolar, análisis cualitativo, síntesis y sugerencias.',
        4,
        '{"short":"IEP","color":"bg-amber-50 text-amber-700","sections":["Motivo de evaluación","Instrumentos aplicados","Historia escolar","Habilidades cognitivas y comunicativas","Habilidades socioemocionales","Habilidades motoras, autonomía y sensoriales","Síntesis y conclusión","Sugerencias"]}',
        1
    ),
    (
        'PLANTILLA_DOCUMENTO',
        'familia',
        'Informe para la Familia',
        'Síntesis clara de avances, apoyos y acuerdos familiares.',
        5,
        '{"short":"IF","color":"bg-rose-50 text-rose-700","sections":["Antecedentes generales","Progresos observados","Fortalezas","Necesidades de apoyo","Recomendaciones para el hogar","Acuerdos y compromisos"]}',
        1
    ),
    (
        'PLANTILLA_DOCUMENTO',
        'anamnesis',
        'Anamnesis',
        'Historia personal, familiar, de salud y trayectoria educativa.',
        6,
        '{"short":"AN","color":"bg-indigo-50 text-indigo-700","sections":["Motivo de consulta","Antecedentes familiares","Antecedentes prenatales y perinatales","Desarrollo evolutivo","Salud y tratamientos","Trayectoria escolar","Rutinas, autonomía e intereses"]}',
        1
    ),
    (
        'PLANTILLA_DOCUMENTO',
        'vocacional',
        'Planificación Vocacional',
        'Unidad, objetivos, competencias y planificación clase a clase.',
        7,
        '{"short":"PV","color":"bg-emerald-50 text-emerald-700","sections":["Contextualización del grupo","Unidad y objetivo conductor","Competencias, conocimientos y habilidades","Objetivos complementarios","Proyección de la unidad","Actividades clase a clase","Indicadores de logro y evaluación"]}',
        1
    ),
    (
        'ESPACIO_RECINTO',
        'esp-sensorial',
        'Sala de Regulación Sensorial',
        'Pabellón Central - Contención y Calma',
        1,
        '{"sala":"Sala de Regulación Sensorial","detalle":"Pabellón Central - Contención y Calma"}',
        1
    ),
    (
        'ESPACIO_RECINTO',
        'esp-patio',
        'Patio Central / Zona de Recreación',
        'Área Exterior Institucional',
        2,
        '{"sala":"Patio Central / Zona de Recreación","detalle":"Área Exterior Institucional"}',
        1
    ),
    (
        'ESPACIO_RECINTO',
        'esp-comedor',
        'Comedor Institucional',
        'Pabellón Sur - Alimentación Escolar',
        3,
        '{"sala":"Comedor Institucional","detalle":"Pabellón Sur - Alimentación Escolar"}',
        1
    ),
    (
        'MOTIVO_SOS',
        'SOS_MOT_1',
        'Sobrecarga sensorial auditiva por ruido de maquinaria o ambiente. Requiere traslado asistido a Sala Sensorial.',
        NULL,
        1,
        NULL,
        1
    ),
    (
        'MOTIVO_SOS',
        'SOS_MOT_2',
        'Frustración o bloqueo ante dificultad en actividad práctica de taller. Requiere mediación paso a paso.',
        NULL,
        2,
        NULL,
        1
    ),
    (
        'MOTIVO_SOS',
        'SOS_MOT_3',
        'Cambio imprevisto de rutina o transición de bloque sin anticipación visual.',
        NULL,
        3,
        NULL,
        1
    ),
    (
        'MOTIVO_SOS',
        'SOS_MOT_4',
        'Desregulación emocional en interacción grupal o conflicto con pares.',
        NULL,
        4,
        NULL,
        1
    ),
    (
        'MOTIVO_SOS',
        'SOS_MOT_5',
        'Malestar físico, fatiga o alteración de sueño reportada al ingreso.',
        NULL,
        5,
        NULL,
        1
    );

SET FOREIGN_KEY_CHECKS = 1;