<?php
/**
 * =============================================================================
 * MÓDULO NORMATIVO CENTRO DE CAPACITACIÓN LABORAL (Decretos 87, 83 y 170 - MINEDUC Chile)
 * - Cursos Combinados 1° a 8° Básico + Talleres Laborales Decreto 87
 * - Calificaciones numéricas (1.0 - 7.0), ponderaciones y dimensiones
 *   Vocación Social y Cognitivo Funcional
 * - Actas de Evaluación/Promoción con lógica Decreto 83 / PACI / PIE
 * - Certificados oficiales con glosa explícita Decreto 83 / PIE
 * - Expediente documental obligatorio Decreto 170 con vigencias y alertas
 * =============================================================================
 */

declare(strict_types=1);

function getDefaultUiPermissionsMap(): array {
    return [
        'ADMIN' => [
            'defaultTab' => 'tab-dashboard',
            'allowedTabs' => ['tab-dashboard', 'tab-sostenedor', 'tab-estudiantes', 'tab-cursos', 'tab-buscar-rut', 'tab-documentos', 'tab-libro', 'tab-apoderados', 'tab-auditoria', 'tab-configuracion'],
            'canManageStudents' => true, 'canManageCourses' => true, 'canEditDocuments' => true,
            'canAccessClinical' => false, 'canWriteClinical' => false, 'canWritePid' => false,
            'canWriteEval' => false, 'canMarkAttendance' => true, 'canTriggerSos' => true,
            'canWriteConvivencia' => false, 'canManageUsers' => true, 'canUseStaffClock' => true,
            'hasPin' => true, 'canManageActas' => true
        ],
        'DIRECTOR_UTP' => [
            'defaultTab' => 'tab-dashboard',
            'allowedTabs' => ['tab-sostenedor', 'tab-dashboard', 'tab-estudiantes', 'tab-cursos', 'tab-buscar-rut', 'tab-documentos', 'tab-libro', 'tab-clinico', 'tab-paec', 'tab-apoderados', 'tab-auditoria', 'tab-configuracion'],
            'canManageStudents' => true, 'canManageCourses' => true, 'canEditDocuments' => true,
            'canAccessClinical' => true, 'canWriteClinical' => true, 'canWritePid' => true,
            'canWriteEval' => true, 'canMarkAttendance' => true, 'canTriggerSos' => true,
            'canWriteConvivencia' => true, 'canManageUsers' => true, 'canUseStaffClock' => true,
            'hasPin' => true, 'canManageActas' => true
        ],
        'DOCENTE' => [
            'defaultTab' => 'tab-dashboard',
            'allowedTabs' => ['tab-dashboard', 'tab-estudiantes', 'tab-cursos', 'tab-buscar-rut', 'tab-documentos', 'tab-libro', 'tab-clinico', 'tab-paec', 'tab-apoderados', 'tab-configuracion'],
            'canManageStudents' => true, 'canManageCourses' => false, 'canEditDocuments' => true,
            'canAccessClinical' => true, 'canWriteClinical' => false, 'canWritePid' => true,
            'canWriteEval' => true, 'canMarkAttendance' => true, 'canTriggerSos' => true,
            'canWriteConvivencia' => true, 'canManageUsers' => false, 'canUseStaffClock' => true,
            'hasPin' => true, 'canManageActas' => true
        ],
        'MONITOR' => [
            'defaultTab' => 'tab-dashboard',
            'allowedTabs' => ['tab-dashboard', 'tab-estudiantes', 'tab-cursos', 'tab-buscar-rut', 'tab-libro', 'tab-paec', 'tab-apoderados', 'tab-configuracion'],
            'canManageStudents' => false, 'canManageCourses' => false, 'canEditDocuments' => false,
            'canAccessClinical' => false, 'canWriteClinical' => false, 'canWritePid' => true,
            'canWriteEval' => true, 'canMarkAttendance' => true, 'canTriggerSos' => true,
            'canWriteConvivencia' => false, 'canManageUsers' => false, 'canUseStaffClock' => true,
            'hasPin' => true, 'canManageActas' => false
        ],
        'ESPECIALISTA_PIE' => [
            'defaultTab' => 'tab-clinico',
            'allowedTabs' => ['tab-dashboard', 'tab-estudiantes', 'tab-cursos', 'tab-buscar-rut', 'tab-documentos', 'tab-libro', 'tab-clinico', 'tab-paec', 'tab-apoderados', 'tab-configuracion'],
            'canManageStudents' => true, 'canManageCourses' => false, 'canEditDocuments' => true,
            'canAccessClinical' => true, 'canWriteClinical' => true, 'canWritePid' => true,
            'canWriteEval' => true, 'canMarkAttendance' => true, 'canTriggerSos' => true,
            'canWriteConvivencia' => true, 'canManageUsers' => false, 'canUseStaffClock' => true,
            'hasPin' => true, 'canManageActas' => true
        ],
        'CONVIVENCIA' => [
            'defaultTab' => 'tab-paec',
            'allowedTabs' => ['tab-dashboard', 'tab-estudiantes', 'tab-cursos', 'tab-buscar-rut', 'tab-documentos', 'tab-paec', 'tab-apoderados', 'tab-configuracion'],
            'canManageStudents' => false, 'canManageCourses' => false, 'canEditDocuments' => true,
            'canAccessClinical' => false, 'canWriteClinical' => false, 'canWritePid' => false,
            'canWriteEval' => false, 'canMarkAttendance' => false, 'canTriggerSos' => true,
            'canWriteConvivencia' => true, 'canManageUsers' => false, 'canUseStaffClock' => true,
            'hasPin' => false, 'canManageActas' => false
        ],
        'SOSTENEDOR' => [
            'defaultTab' => 'tab-sostenedor',
            'allowedTabs' => ['tab-sostenedor', 'tab-dashboard', 'tab-estudiantes', 'tab-cursos', 'tab-documentos', 'tab-apoderados', 'tab-auditoria', 'tab-configuracion'],
            'canManageStudents' => false, 'canManageCourses' => true, 'canEditDocuments' => false,
            'canAccessClinical' => false, 'canWriteClinical' => false, 'canWritePid' => false,
            'canWriteEval' => false, 'canMarkAttendance' => false, 'canTriggerSos' => false,
            'canWriteConvivencia' => false, 'canManageUsers' => false, 'canUseStaffClock' => false,
            'hasPin' => false, 'canManageActas' => false
        ],
        'APODERADO' => [
            'defaultTab' => 'tab-apoderados',
            'allowedTabs' => ['tab-apoderados', 'tab-configuracion'],
            'canManageStudents' => false, 'canManageCourses' => false, 'canEditDocuments' => false,
            'canAccessClinical' => false, 'canWriteClinical' => false, 'canWritePid' => false,
            'canWriteEval' => false, 'canMarkAttendance' => false, 'canTriggerSos' => false,
            'canWriteConvivencia' => false, 'canManageUsers' => false, 'canUseStaffClock' => false,
            'hasPin' => false, 'canManageActas' => false
        ]
    ];
}

function buildRolePermissionsFromDb(string $rolCodigo, ?string $permisosJson): array {
    $parsed = $permisosJson ? (json_decode($permisosJson, true) ?: []) : [];
    if (isset($parsed['ui']) && is_array($parsed['ui']) && !empty($parsed['ui']['allowedTabs'])) {
        return $parsed['ui'];
    }
    $defaults = getDefaultUiPermissionsMap();
    return $defaults[$rolCodigo] ?? $defaults['MONITOR'];
}

function getCatalogRows(PDO $pdo, string $categoria): array {
    $stmt = $pdo->prepare("
        SELECT codigo, etiqueta, descripcion, orden, meta_json
        FROM apx_cfg_catalogos
        WHERE categoria = ? AND activo = 1
        ORDER BY orden ASC, id_catalogo ASC
    ");
    $stmt->execute([$categoria]);
    $rows = $stmt->fetchAll();
    foreach ($rows as &$r) {
        $r['meta'] = !empty($r['meta_json']) ? (json_decode((string)$r['meta_json'], true) ?: null) : null;
        unset($r['meta_json']);
    }
    unset($r);
    return $rows;
}

function getCatalogCodes(PDO $pdo, string $categoria): array {
    return array_map(static fn($r) => (string)$r['codigo'], getCatalogRows($pdo, $categoria));
}

function getAllCatalogsGrouped(PDO $pdo): array {
    $rows = $pdo->query("
        SELECT categoria, codigo, etiqueta, descripcion, orden, meta_json
        FROM apx_cfg_catalogos
        WHERE activo = 1
        ORDER BY categoria ASC, orden ASC, id_catalogo ASC
    ")->fetchAll();
    $grouped = [];
    foreach ($rows as $r) {
        $cat = (string)$r['categoria'];
        if (!isset($grouped[$cat])) {
            $grouped[$cat] = [];
        }
        $grouped[$cat][] = [
            'codigo' => $r['codigo'],
            'etiqueta' => $r['etiqueta'],
            'descripcion' => $r['descripcion'],
            'orden' => (int)$r['orden'],
            'meta' => !empty($r['meta_json']) ? (json_decode((string)$r['meta_json'], true) ?: null) : null
        ];
    }
    return $grouped;
}

function getExpedienteRequirements(PDO $pdo): array {
    return $pdo->query("
        SELECT codigo_documento, nombre_documento, es_obligatorio, es_clave, periodicidad, orden
        FROM apx_cfg_requisitos_expediente
        WHERE activo = 1
        ORDER BY orden ASC, id_requisito ASC
    ")->fetchAll();
}

function ensureColumnExists(PDO $pdo, string $table, string $column, string $definitionSql): void {
    try {
        $exists = $pdo->query("SHOW COLUMNS FROM `$table` LIKE '$column'")->fetch();
        if (!$exists) {
            $pdo->exec("ALTER TABLE `$table` ADD COLUMN $definitionSql");
        }
    } catch (Throwable $e) {
        // Ignorar si ya existe o sin permisos de DDL
    }
}

/**
 * Crea tablas nuevas apx_* y columnas normativas de forma idempotente en BD existentes.
 */
function ensureNormativeSchema(PDO $pdo, string $aesHexKey): void {
    ensureColumnExists($pdo, 'apx_acad_unidades_laborales', 'tipo_curso', "tipo_curso ENUM('TALLER_LABORAL','BASICO_COMBINADO','BASICO_INDIVIDUAL') NOT NULL DEFAULT 'TALLER_LABORAL' AFTER nombre");
    ensureColumnExists($pdo, 'apx_acad_unidades_laborales', 'modalidad_decreto', "modalidad_decreto VARCHAR(100) NOT NULL DEFAULT 'Decreto 87 / Decreto 83 (Educación Especial DI)' AFTER nivel_decreto");
    ensureColumnExists($pdo, 'apx_acad_unidades_laborales', 'niveles_incluidos_json', "niveles_incluidos_json JSON NULL AFTER modalidad_decreto");
    ensureColumnExists($pdo, 'apx_acad_unidades_laborales', 'plan_estudio_d87', "plan_estudio_d87 VARCHAR(120) NOT NULL DEFAULT 'Decreto 87 - Ciclo Laboral (Discapacidad Intelectual)' AFTER niveles_incluidos_json");
    ensureColumnExists($pdo, 'apx_acad_unidades_laborales', 'requiere_acta_d83', "requiere_acta_d83 TINYINT(1) NOT NULL DEFAULT 0 AFTER plan_estudio_d87");
    ensureColumnExists($pdo, 'apx_acad_unidades_laborales', 'anio_escolar', "anio_escolar YEAR NOT NULL DEFAULT 2026 AFTER requiere_acta_d83");

    ensureColumnExists($pdo, 'apx_acad_inscripciones_anuales', 'nivel_educativo_individual', "nivel_educativo_individual VARCHAR(60) NULL AFTER anio_escolar");
    ensureColumnExists($pdo, 'apx_acad_inscripciones_anuales', 'plan_decreto87', "plan_decreto87 VARCHAR(100) NOT NULL DEFAULT 'Decreto 87 - Discapacidad Intelectual' AFTER nivel_educativo_individual");
    ensureColumnExists($pdo, 'apx_acad_inscripciones_anuales', 'aplica_adecuacion_d83', "aplica_adecuacion_d83 TINYINT(1) NOT NULL DEFAULT 1 AFTER plan_decreto87");
    ensureColumnExists($pdo, 'apx_acad_inscripciones_anuales', 'situacion_promocion', "situacion_promocion ENUM('EN_CURSO','PROMOVIDO','APROBADO','EGRESADO','REPROBADO_EXCEPCIONAL','RETIRADO') NOT NULL DEFAULT 'EN_CURSO' AFTER aplica_adecuacion_d83");

    try {
        $pdo->exec("
            ALTER TABLE apx_ped_evaluaciones_decreto83
            MODIFY COLUMN dimension ENUM(
                'TECNICA_VOCACIONAL',
                'AUTONOMIA_PERSONAL',
                'HABILIDADES_SOCIOLABORALES',
                'VOCACION_SOCIAL',
                'COGNITIVO_FUNCIONAL',
                'CUANTITATIVA_CURRICULAR'
            ) DEFAULT 'TECNICA_VOCACIONAL'
        ");
    } catch (Throwable $e) {
        // Ignorar si ya está actualizado
    }
    ensureColumnExists($pdo, 'apx_ped_evaluaciones_decreto83', 'tipo_evaluacion', "tipo_evaluacion ENUM('CUANTITATIVA','CUALITATIVA','VOCACION_SOCIAL','COGNITIVO_FUNCIONAL') NOT NULL DEFAULT 'CUALITATIVA' AFTER dimension");
    ensureColumnExists($pdo, 'apx_ped_evaluaciones_decreto83', 'nota', "nota DECIMAL(3,1) NULL AFTER tipo_evaluacion");
    ensureColumnExists($pdo, 'apx_ped_evaluaciones_decreto83', 'ponderacion_pct', "ponderacion_pct DECIMAL(5,2) NULL AFTER nota");

    try {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS apx_ped_calificaciones_notas (
                id_calificacion INT AUTO_INCREMENT PRIMARY KEY,
                id_estudiante INT NOT NULL,
                id_taller INT NOT NULL,
                nivel_educativo_individual VARCHAR(60) NULL,
                anio_escolar YEAR NOT NULL DEFAULT 2026,
                semestre TINYINT NOT NULL DEFAULT 1,
                asignatura_area VARCHAR(120) NOT NULL,
                tipo_evaluacion ENUM('CUANTITATIVA','CUALITATIVA_FUNCIONAL','VOCACION_SOCIAL','COGNITIVO_FUNCIONAL') NOT NULL DEFAULT 'CUANTITATIVA',
                titulo_evaluacion VARCHAR(180) NOT NULL,
                nota DECIMAL(3,1) NULL,
                ponderacion_pct DECIMAL(5,2) NOT NULL DEFAULT 100.00,
                nivel_logro ENUM('LOGRADO','EN_DESARROLLO','EN_INICIO','NO_OBSERVADO') NULL,
                aplica_adecuacion_d83 TINYINT(1) NOT NULL DEFAULT 1,
                observacion TEXT NULL,
                id_evaluador INT NOT NULL,
                fecha_evaluacion DATE NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                KEY idx_apx_calif_est (id_estudiante, anio_escolar, semestre),
                CONSTRAINT fk_apx_calif_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
                CONSTRAINT fk_apx_calif_taller FOREIGN KEY (id_taller) REFERENCES apx_acad_unidades_laborales (id_taller),
                CONSTRAINT fk_apx_calif_eval FOREIGN KEY (id_evaluador) REFERENCES apx_sec_cuentas_acceso (id_usuario)
            ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS apx_ped_actas_decreto83 (
                id_acta INT AUTO_INCREMENT PRIMARY KEY,
                codigo_acta VARCHAR(40) NOT NULL UNIQUE,
                id_taller INT NOT NULL,
                anio_escolar YEAR NOT NULL DEFAULT 2026,
                semestre TINYINT NOT NULL DEFAULT 2,
                tipo_acta ENUM('ACTA_GENERADA','ACTA_SUBIDA') NOT NULL DEFAULT 'ACTA_GENERADA',
                aplica_decreto83 TINYINT(1) NOT NULL DEFAULT 1,
                aplica_decreto87 TINYINT(1) NOT NULL DEFAULT 1,
                tipo_adecuacion_global ENUM('ACCESO','OBJETIVOS_APRENDIZAJE','INTEGRAL','ADECUACION_INTELECTUAL_PACI') NOT NULL DEFAULT 'ADECUACION_INTELECTUAL_PACI',
                respaldo_pie_numero VARCHAR(100) NULL,
                archivo_respaldo_nombre VARCHAR(255) NULL,
                archivo_respaldo_meta_json JSON NULL,
                glosa_normativa_d83 TEXT NOT NULL,
                detalle_estudiantes_json JSON NOT NULL,
                estado ENUM('BORRADOR','VALIDADA_UTP','FIRMADA_OFICIAL') NOT NULL DEFAULT 'BORRADOR',
                id_creador INT NOT NULL,
                firmado_por INT NULL,
                hash_firma VARCHAR(128) NULL,
                fecha_emision DATE NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT fk_apx_acta_taller FOREIGN KEY (id_taller) REFERENCES apx_acad_unidades_laborales (id_taller),
                CONSTRAINT fk_apx_acta_creador FOREIGN KEY (id_creador) REFERENCES apx_sec_cuentas_acceso (id_usuario),
                CONSTRAINT fk_apx_acta_firmante FOREIGN KEY (firmado_por) REFERENCES apx_sec_cuentas_acceso (id_usuario) ON DELETE SET NULL
            ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS apx_ped_certificados_emitidos (
                id_certificado INT AUTO_INCREMENT PRIMARY KEY,
                folio_certificado VARCHAR(45) NOT NULL UNIQUE,
                id_estudiante INT NOT NULL,
                id_taller INT NOT NULL,
                id_acta INT NULL,
                tipo_certificado ENUM('PROMOCION_BASICA','APROBACION_NIVEL','CERTIFICADO_ESTUDIOS_ANUAL','EGRESO_LABORAL','ALUMNO_REGULAR_PIE') NOT NULL,
                anio_escolar YEAR NOT NULL DEFAULT 2026,
                nivel_certificado VARCHAR(80) NOT NULL,
                promedio_final DECIMAL(3,1) NULL,
                asistencia_pct DECIMAL(5,2) NULL,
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
            ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS apx_pie_documentos_decreto170 (
                id_doc_d170 INT AUTO_INCREMENT PRIMARY KEY,
                id_estudiante INT NOT NULL,
                anio_escolar YEAR NOT NULL DEFAULT 2026,
                codigo_documento VARCHAR(60) NOT NULL,
                nombre_documento VARCHAR(180) NOT NULL,
                es_obligatorio TINYINT(1) NOT NULL DEFAULT 1,
                es_clave TINYINT(1) NOT NULL DEFAULT 1,
                estado_carga ENUM('PENDIENTE','CARGADO_VIGENTE','POR_VENCER','VENCIDO','OBSERVADO') NOT NULL DEFAULT 'PENDIENTE',
                fecha_emision DATE NULL,
                fecha_vencimiento DATE NULL,
                profesional_emisor VARCHAR(150) NULL,
                registro_mineduc_prof VARCHAR(60) NULL,
                archivo_nombre VARCHAR(255) NULL,
                observaciones TEXT NULL,
                actualizado_por INT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY uk_apx_d170_est_cod_anio (id_estudiante, codigo_documento, anio_escolar),
                CONSTRAINT fk_apx_d170_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
                CONSTRAINT fk_apx_d170_usuario FOREIGN KEY (actualizado_por) REFERENCES apx_sec_cuentas_acceso (id_usuario) ON DELETE SET NULL
            ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS apx_sec_sesiones_revocadas (
                id_revocacion INT AUTO_INCREMENT PRIMARY KEY,
                jti VARCHAR(64) NOT NULL UNIQUE,
                id_usuario INT NOT NULL,
                expira_en TIMESTAMP NOT NULL,
                revocado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                KEY idx_apx_rev_exp (expira_en),
                CONSTRAINT fk_apx_rev_usuario FOREIGN KEY (id_usuario) REFERENCES apx_sec_cuentas_acceso (id_usuario) ON DELETE CASCADE
            ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS apx_cfg_catalogos (
                id_catalogo INT AUTO_INCREMENT PRIMARY KEY,
                categoria VARCHAR(60) NOT NULL,
                codigo VARCHAR(80) NOT NULL,
                etiqueta VARCHAR(180) NOT NULL,
                descripcion TEXT NULL,
                orden INT NOT NULL DEFAULT 0,
                meta_json JSON NULL,
                activo TINYINT(1) NOT NULL DEFAULT 1,
                UNIQUE KEY uk_apx_cat_cod (categoria, codigo),
                KEY idx_apx_cat_orden (categoria, orden)
            ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS apx_cfg_requisitos_expediente (
                id_requisito INT AUTO_INCREMENT PRIMARY KEY,
                codigo_documento VARCHAR(60) NOT NULL UNIQUE,
                nombre_documento VARCHAR(180) NOT NULL,
                es_obligatorio TINYINT(1) NOT NULL DEFAULT 1,
                es_clave TINYINT(1) NOT NULL DEFAULT 1,
                periodicidad VARCHAR(80) NOT NULL,
                orden INT NOT NULL DEFAULT 0,
                activo TINYINT(1) NOT NULL DEFAULT 1
            ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS apx_doc_institucionales (
                id_documento VARCHAR(64) PRIMARY KEY,
                id_estudiante INT NOT NULL,
                tipo_plantilla VARCHAR(60) NOT NULL,
                titulo VARCHAR(180) NOT NULL,
                estado ENUM('borrador','finalizado') NOT NULL DEFAULT 'borrador',
                fecha_documento DATE NOT NULL,
                contenido_json JSON NOT NULL,
                observaciones TEXT NULL,
                responsable_nombre VARCHAR(150) NULL,
                id_creador INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                CONSTRAINT fk_apx_doc_alumno FOREIGN KEY (id_estudiante) REFERENCES apx_acad_expedientes_alumnos (id_estudiante) ON DELETE CASCADE,
                CONSTRAINT fk_apx_doc_creador FOREIGN KEY (id_creador) REFERENCES apx_sec_cuentas_acceso (id_usuario)
            ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
        ");
    } catch (Throwable $e) {
        // Ignorar si tablas ya existen
    }

    // Sembrar requisitos documentales y catálogos en MariaDB si están vacíos
    try {
        $reqCount = (int)$pdo->query("SELECT COUNT(*) FROM apx_cfg_requisitos_expediente")->fetchColumn();
        if ($reqCount === 0) {
            $pdo->exec("
                INSERT IGNORE INTO apx_cfg_requisitos_expediente (codigo_documento, nombre_documento, es_obligatorio, es_clave, periodicidad, orden, activo) VALUES
                ('AUTORIZACION_FAMILIA', 'Autorización de Evaluación Diagnóstica por Apoderado o Familia', 1, 1, 'Anual / Ingreso', 1, 1),
                ('ANAMNESIS', 'Anamnesis Completa (Entrevista Familiar y Antecedentes del Desarrollo)', 1, 1, 'Ingreso / Actualización', 2, 1),
                ('CERTIFICADO_MEDICO_PEDIATRA_NEURO', 'Certificado Médico de Salud / Neurólogo o Pediatra', 1, 1, 'Bienal', 3, 1),
                ('EVALUACION_PSICOLOGICA_CI', 'Evaluación Psicológica (Funcionamiento Intelectual y Conducta Adaptativa)', 1, 1, 'Bienal', 4, 1),
                ('EVALUACION_PSICOPEDAGOGICA', 'Evaluación Psicopedagógica / Educadora Diferencial', 1, 1, 'Anual', 5, 1),
                ('FORMULARIO_UNICO_INGRESO_REEVAL', 'Formulario Único de Síntesis de Evaluación de Ingreso o Reevaluación', 1, 1, 'Anual', 6, 1),
                ('INFORME_FAMILIA_D170', 'Informe para la Familia / Devolución de Resultados', 1, 0, 'Semestral / Anual', 7, 1),
                ('PACI_DECRETO83', 'Plan de Adecuación Curricular Individual (PACI)', 1, 1, 'Anual', 8, 1),
                ('PAI_PLAN_APOYO', 'Plan de Apoyo Individual (PAI)', 1, 0, 'Anual', 9, 1),
                ('CERTIFICADO_NACIMIENTO_RND', 'Certificado de Nacimiento y Credencial de Discapacidad', 1, 0, 'Permanente / Vigencia COMPIN', 10, 1)
            ");
        }

        $catCount = (int)$pdo->query("SELECT COUNT(*) FROM apx_cfg_catalogos")->fetchColumn();
        if ($catCount < 45) {
            $pdo->exec("
                INSERT IGNORE INTO apx_cfg_catalogos (categoria, codigo, etiqueta, descripcion, orden, meta_json, activo) VALUES
                ('NIVEL_BASICO', '1° Básico', '1° Básico', 'Primer año de educación básica especial', 1, NULL, 1),
                ('NIVEL_BASICO', '2° Básico', '2° Básico', 'Segundo año de educación básica especial', 2, NULL, 1),
                ('NIVEL_BASICO', '3° Básico', '3° Básico', 'Tercer año de educación básica especial', 3, NULL, 1),
                ('NIVEL_BASICO', '4° Básico', '4° Básico', 'Cuarto año de educación básica especial', 4, NULL, 1),
                ('NIVEL_BASICO', '5° Básico', '5° Básico', 'Quinto año de educación básica especial', 5, NULL, 1),
                ('NIVEL_BASICO', '6° Básico', '6° Básico', 'Sexto año de educación básica especial', 6, NULL, 1),
                ('NIVEL_BASICO', '7° Básico', '7° Básico', 'Séptimo año de educación básica especial', 7, NULL, 1),
                ('NIVEL_BASICO', '8° Básico', '8° Básico', 'Octavo año de educación básica especial', 8, NULL, 1),
                ('NIVEL_LABORAL', 'Nivel Laboral 1', 'Nivel Laboral 1', 'Formación laboral inicial', 1, NULL, 1),
                ('NIVEL_LABORAL', 'Nivel Laboral 2', 'Nivel Laboral 2', 'Formación laboral intermedia', 2, NULL, 1),
                ('NIVEL_LABORAL', 'Nivel Laboral 3 Dual', 'Nivel Laboral 3 Dual', 'Formación laboral dual y práctica', 3, NULL, 1),
                ('TIPO_CURSO', 'BASICO_COMBINADO', 'Curso Combinado (1° a 8° Básico)', 'Modalidad multinivel con nivel individual por estudiante', 1, '{\"es_basico\":true}', 1),
                ('TIPO_CURSO', 'TALLER_LABORAL', 'Taller Laboral', 'Ciclo de capacitación laboral por oficio', 2, '{\"es_basico\":false}', 1),
                ('TIPO_CURSO', 'BASICO_INDIVIDUAL', 'Curso Básico Individual', 'Nivel básico específico', 3, '{\"es_basico\":true}', 1),
                ('TIPO_EVALUACION', 'CUANTITATIVA', 'Cuantitativa (Notas 1.0 a 7.0)', 'Evaluación con calificación numérica y ponderación', 1, '{\"requiere_nota\":true}', 1),
                ('TIPO_EVALUACION', 'VOCACION_SOCIAL', 'Vocación Social', 'Participación comunitaria, colaboración solidaria y convivencia', 2, '{\"requiere_nota\":false}', 1),
                ('TIPO_EVALUACION', 'COGNITIVO_FUNCIONAL', 'Cognitivo Funcional', 'Razonamiento práctico, memoria operativa y autonomía diaria', 3, '{\"requiere_nota\":false}', 1),
                ('TIPO_EVALUACION', 'CUALITATIVA_FUNCIONAL', 'Cualitativa / Funcional', 'Evaluación descriptiva por nivel de logro y apoyos', 4, '{\"requiere_nota\":false}', 1),
                ('DIMENSION_FORMATIVA', 'TECNICA_VOCACIONAL', 'Competencia Técnica Vocacional', 'Dominio práctico del oficio o área formativa', 1, NULL, 1),
                ('DIMENSION_FORMATIVA', 'AUTONOMIA_PERSONAL', 'Autonomía Personal y Seguridad', 'Autocuidado, orden y uso de elementos de seguridad', 2, NULL, 1),
                ('DIMENSION_FORMATIVA', 'HABILIDADES_SOCIOLABORALES', 'Habilidades Sociolaborales y Trabajo en Equipo', 'Comunicación funcional y trabajo colaborativo', 3, NULL, 1),
                ('DIMENSION_FORMATIVA', 'VOCACION_SOCIAL', 'Vocación Social y Participación Comunitaria', 'Compromiso comunitario y vínculo solidario', 4, NULL, 1),
                ('DIMENSION_FORMATIVA', 'COGNITIVO_FUNCIONAL', 'Desarrollo Cognitivo Funcional', 'Resolución de situaciones prácticas y planificación', 5, NULL, 1),
                ('DIMENSION_FORMATIVA', 'CUANTITATIVA_CURRICULAR', 'Evaluación Cuantitativa Curricular', 'Desempeño cuantitativo por objetivos de aprendizaje', 6, NULL, 1),
                ('NIVEL_LOGRO', 'LOGRADO', 'Logrado — Desempeño Autónomo', 'L', 1, NULL, 1),
                ('NIVEL_LOGRO', 'EN_DESARROLLO', 'En Desarrollo — Con Apoyo Ocasional', 'ED', 2, NULL, 1),
                ('NIVEL_LOGRO', 'EN_INICIO', 'En Inicio — Requiere Mediación Permanente', 'EI', 3, NULL, 1),
                ('NIVEL_LOGRO', 'NO_OBSERVADO', 'No Observado', 'NO', 4, NULL, 1),
                ('GRUPO_FUNCIONAL', 'GRUPO_A', 'Grupo A — Mayor Autonomía', 'Estudiantes con mayor autonomía funcional', 1, NULL, 1),
                ('GRUPO_FUNCIONAL', 'GRUPO_B', 'Grupo B — Mayor Apoyo y Mediación', 'Estudiantes que requieren mediación continua', 2, NULL, 1),
                ('ESTADO_MATRICULA', 'activo', 'Activo', 'Matrícula regular vigente', 1, NULL, 1),
                ('ESTADO_MATRICULA', 'retirado', 'Retirado', 'Matrícula retirada', 2, NULL, 1),
                ('ESTADO_MATRICULA', 'egresado', 'Egresado / Práctica', 'Egresado o en práctica laboral', 3, NULL, 1),
                ('GENERO', 'Masculino', 'Masculino', NULL, 1, NULL, 1),
                ('GENERO', 'Femenino', 'Femenino', NULL, 2, NULL, 1),
                ('GENERO', 'No binario', 'No binario', NULL, 3, NULL, 1),
                ('GENERO', 'Prefiere no indicar', 'Prefiere no indicar', NULL, 4, NULL, 1),
                ('TIPO_CERTIFICADO', 'PROMOCION_BASICA', 'Certificado de Promoción (Básica)', 'Promoción de nivel en enseñanza básica especial', 1, NULL, 1),
                ('TIPO_CERTIFICADO', 'APROBACION_NIVEL', 'Certificado de Aprobación de Nivel', 'Aprobación del nivel formativo cursado', 2, NULL, 1),
                ('TIPO_CERTIFICADO', 'CERTIFICADO_ESTUDIOS_ANUAL', 'Certificado Anual de Estudios', 'Detalle anual de calificaciones y situación final', 3, NULL, 1),
                ('TIPO_CERTIFICADO', 'EGRESO_LABORAL', 'Certificado de Egreso Taller Laboral', 'Certificación de egreso del ciclo laboral', 4, NULL, 1),
                ('TIPO_CERTIFICADO', 'ALUMNO_REGULAR_PIE', 'Certificado de Alumno Regular', 'Acreditación de matrícula vigente y apoyos', 5, NULL, 1),
                ('TIPO_ADECUACION', 'ADECUACION_INTELECTUAL_PACI', 'Adecuación Intelectual / Plan Individual', 'Adecuación curricular integral vinculada a PACI', 1, NULL, 1),
                ('TIPO_ADECUACION', 'INTEGRAL', 'Integral (Acceso y Objetivos de Aprendizaje)', 'Adecuación combinada de acceso y objetivos', 2, NULL, 1),
                ('TIPO_ADECUACION', 'OBJETIVOS_APRENDIZAJE', 'Priorización y Graduación de Objetivos', 'Ajuste y secuenciación de objetivos curriculares', 3, NULL, 1),
                ('TIPO_ADECUACION', 'ACCESO', 'Adecuación de Acceso', 'Adaptación de tiempos, espacios y presentación', 4, NULL, 1),
                ('TIPO_ADECUACION', 'TIEMPO_EVALUACION', 'Adecuación de Tiempos y Evaluación', 'Evaluación diferenciada y flexibilización de tiempos', 5, NULL, 1),
                ('ESTADO_DOCUMENTO_EXP', 'CARGADO_VIGENTE', 'Cargado y Vigente', NULL, 1, NULL, 1),
                ('ESTADO_DOCUMENTO_EXP', 'POR_VENCER', 'Próximo a Vencer', NULL, 2, NULL, 1),
                ('ESTADO_DOCUMENTO_EXP', 'VENCIDO', 'Vencido', NULL, 3, NULL, 1),
                ('ESTADO_DOCUMENTO_EXP', 'OBSERVADO', 'Con Observaciones', NULL, 4, NULL, 1),
                ('ESTADO_DOCUMENTO_EXP', 'PENDIENTE', 'Pendiente', NULL, 5, NULL, 1),
                ('TIPO_INTERVENCION_CONV', 'CONTENCION_PREVENTIVA', 'Contención Preventiva Etapa 1-2', NULL, 1, NULL, 1),
                ('TIPO_INTERVENCION_CONV', 'MEDIACION_CONVIVENCIA', 'Mediación Formativa y Convivencia', NULL, 2, NULL, 1),
                ('TIPO_INTERVENCION_CONV', 'ENTREVISTA_FAMILIA_PAEC', 'Entrevista con Familia / Apoderado', NULL, 3, NULL, 1),
                ('TIPO_INTERVENCION_CONV', 'DERIVACION_RED', 'Derivación a Red de Apoyo', NULL, 4, NULL, 1),
                ('ESTADO_INTERVENCION_CONV', 'CONTENIDA_RESUELTA', 'Contenida / Resuelta', NULL, 1, NULL, 1),
                ('ESTADO_INTERVENCION_CONV', 'SEGUIMIENTO_ACTIVO', 'En Seguimiento Activo', NULL, 2, NULL, 1),
                ('ESTADO_INTERVENCION_CONV', 'DERIVADA_PIE', 'Derivada a Equipo Multiprofesional', NULL, 3, NULL, 1),
                ('PLANTILLA_DOCUMENTO', 'pai', 'Plan de Apoyo Individual', 'Fortalezas, objetivos prioritarios, apoyos y seguimiento.', 1, '{\"short\":\"PAI\",\"color\":\"bg-teal-50 text-teal-700\",\"sections\":[\"Fortalezas y necesidades\",\"Objetivos prioritarios\",\"Apoyos en el aula\",\"Estrategias prácticas\",\"Apoyo de la familia\",\"Evaluación\",\"Seguimiento\"]}', 1),
                ('PLANTILLA_DOCUMENTO', 'paec', 'Plan de Acompañamiento Emocional y Conductual', 'Caracterización, factores desencadenantes, estrategias y acuerdos.', 2, '{\"short\":\"PAEC\",\"color\":\"bg-violet-50 text-violet-700\",\"sections\":[\"Caracterización del estudiante\",\"Particularidades y factores desencadenantes\",\"Estrategias de regulación\",\"Manejo del ambiente\",\"Acuerdos con familia y responsables\"]}', 1),
                ('PLANTILLA_DOCUMENTO', 'paci', 'Plan de Adecuación Curricular Individual', 'Adecuaciones, objetivos, recursos, evaluación y seguimiento.', 3, '{\"short\":\"PACI\",\"color\":\"bg-sky-50 text-sky-700\",\"sections\":[\"Adaptaciones curriculares\",\"Objetivos de aprendizaje adecuados\",\"Conocimientos, habilidades y actitudes\",\"Recursos\",\"Criterios de evaluación y promoción\",\"Seguimiento del plan\"]}', 1),
                ('PLANTILLA_DOCUMENTO', 'psicopedagogico', 'Informe de Evaluación Psicopedagógica', 'Historia escolar, análisis cualitativo, síntesis y sugerencias.', 4, '{\"short\":\"IEP\",\"color\":\"bg-amber-50 text-amber-700\",\"sections\":[\"Motivo de evaluación\",\"Instrumentos aplicados\",\"Historia escolar\",\"Habilidades cognitivas y comunicativas\",\"Habilidades socioemocionales\",\"Habilidades motoras, autonomía y sensoriales\",\"Síntesis y conclusión\",\"Sugerencias\"]}', 1),
                ('PLANTILLA_DOCUMENTO', 'familia', 'Informe para la Familia', 'Síntesis clara de avances, apoyos y acuerdos familiares.', 5, '{\"short\":\"IF\",\"color\":\"bg-rose-50 text-rose-700\",\"sections\":[\"Antecedentes generales\",\"Progresos observados\",\"Fortalezas\",\"Necesidades de apoyo\",\"Recomendaciones para el hogar\",\"Acuerdos y compromisos\"]}', 1),
                ('PLANTILLA_DOCUMENTO', 'anamnesis', 'Anamnesis', 'Historia personal, familiar, de salud y trayectoria educativa.', 6, '{\"short\":\"AN\",\"color\":\"bg-indigo-50 text-indigo-700\",\"sections\":[\"Motivo de consulta\",\"Antecedentes familiares\",\"Antecedentes prenatales y perinatales\",\"Desarrollo evolutivo\",\"Salud y tratamientos\",\"Trayectoria escolar\",\"Rutinas, autonomía e intereses\"]}', 1),
                ('PLANTILLA_DOCUMENTO', 'vocacional', 'Planificación Vocacional', 'Unidad, objetivos, competencias y planificación clase a clase.', 7, '{\"short\":\"PV\",\"color\":\"bg-emerald-50 text-emerald-700\",\"sections\":[\"Contextualización del grupo\",\"Unidad y objetivo conductor\",\"Competencias, conocimientos y habilidades\",\"Objetivos complementarios\",\"Proyección de la unidad\",\"Actividades clase a clase\",\"Indicadores de logro y evaluación\"]}', 1),
                ('ESPACIO_RECINTO', 'esp-sensorial', 'Sala de Regulación Sensorial', 'Pabellón Central - Contención y Calma', 1, '{\"sala\":\"Sala de Regulación Sensorial\",\"detalle\":\"Pabellón Central - Contención y Calma\"}', 1),
                ('ESPACIO_RECINTO', 'esp-patio', 'Patio Central / Zona de Recreación', 'Área Exterior Institucional', 2, '{\"sala\":\"Patio Central / Zona de Recreación\",\"detalle\":\"Área Exterior Institucional\"}', 1),
                ('ESPACIO_RECINTO', 'esp-comedor', 'Comedor Institucional', 'Pabellón Sur - Alimentación Escolar', 3, '{\"sala\":\"Comedor Institucional\",\"detalle\":\"Pabellón Sur - Alimentación Escolar\"}', 1),
                ('MOTIVO_SOS', 'SOS_MOT_1', 'Sobrecarga sensorial auditiva por ruido de maquinaria o ambiente. Requiere traslado asistido a Sala Sensorial.', NULL, 1, NULL, 1),
                ('MOTIVO_SOS', 'SOS_MOT_2', 'Frustración o bloqueo ante dificultad en actividad práctica de taller. Requiere mediación paso a paso.', NULL, 2, NULL, 1),
                ('MOTIVO_SOS', 'SOS_MOT_3', 'Cambio imprevisto de rutina o transición de bloque sin anticipación visual.', NULL, 3, NULL, 1),
                ('MOTIVO_SOS', 'SOS_MOT_4', 'Desregulación emocional en interacción grupal o conflicto con pares.', NULL, 4, NULL, 1),
                ('MOTIVO_SOS', 'SOS_MOT_5', 'Malestar físico, fatiga o alteración de sueño reportada al ingreso.', NULL, 5, NULL, 1)
            ");
        }

        // Asegurar que cada perfil RBAC contenga sus permisos UI en MariaDB
        $uiDefaults = getDefaultUiPermissionsMap();
        $stmtProfiles = $pdo->query("SELECT id_rol, codigo, permisos_json FROM apx_sec_rbac_perfiles")->fetchAll();
        $stmtUpdProf = $pdo->prepare("UPDATE apx_sec_rbac_perfiles SET permisos_json = ? WHERE id_rol = ?");
        foreach ($stmtProfiles as $prof) {
            $permArr = json_decode((string)$prof['permisos_json'], true) ?: [];
            if (!isset($permArr['ui']) && isset($uiDefaults[$prof['codigo']])) {
                $permArr['ui'] = $uiDefaults[$prof['codigo']];
                $stmtUpdProf->execute([json_encode($permArr, JSON_UNESCAPED_UNICODE), $prof['id_rol']]);
            }
        }
    } catch (Throwable $e) {
        // Continuar
    }

    // Sembrar curso combinado 1° a 8° básico y alumnos 6-8 si no existen aún (compatibilidad con BD existentes)
    try {
        $basicLevels = getCatalogCodes($pdo, 'NIVEL_BASICO');
        $hasCombined = (int)$pdo->query("SELECT COUNT(*) FROM apx_acad_unidades_laborales WHERE tipo_curso = 'BASICO_COMBINADO'")->fetchColumn();
        if ($hasCombined === 0) {
            $stmtC = $pdo->prepare("
                INSERT IGNORE INTO apx_acad_unidades_laborales
                (id_taller, codigo_mineduc, nombre, tipo_curso, nivel_decreto, modalidad_decreto, niveles_incluidos_json, plan_estudio_d87, requiere_acta_d83, anio_escolar, capacidad_maxima, sala_ubicacion, activo)
                VALUES (4, 'CB-D87-1A8', 'Curso Combinado Educación Básica Especial (1° a 8° Básico)', 'BASICO_COMBINADO', 'Básico Combinado 1° a 8°', 'Educación Básica Especial con Plan Individual', ?, 'Ciclo Básico Especial con Adecuación Curricular', 1, 2026, 15, 'Pabellón Básico Especial - Sala B1 (Lota)', 1)
            ");
            $stmtC->execute([json_encode($basicLevels, JSON_UNESCAPED_UNICODE)]);
        }

        // Asegurar niveles individuales en inscripciones base 1..5
        $pdo->exec("UPDATE apx_acad_inscripciones_anuales SET nivel_educativo_individual = 'Nivel Laboral 2' WHERE id_estudiante IN (1,2,3) AND (nivel_educativo_individual IS NULL OR nivel_educativo_individual = '')");
        $pdo->exec("UPDATE apx_acad_inscripciones_anuales SET nivel_educativo_individual = 'Nivel Laboral 1' WHERE id_estudiante = 4 AND (nivel_educativo_individual IS NULL OR nivel_educativo_individual = '')");
        $pdo->exec("UPDATE apx_acad_inscripciones_anuales SET nivel_educativo_individual = 'Nivel Laboral 3 Dual' WHERE id_estudiante = 5 AND (nivel_educativo_individual IS NULL OR nivel_educativo_individual = '')");
    } catch (Throwable $e) {
        // Continuar
    }
}

function buildDecreto83Glosa(string $nivelIndividual, string $cursoNombre, string $codigoActa = 'EN TRÁMITE', string $respaldoPie = 'PIE / PACI VIGENTE', string $tipoCurso = 'BASICO_COMBINADO'): string {
    $modalidadDesc = ($tipoCurso === 'BASICO_COMBINADO')
        ? "conservando su nivel educativo individual ({$nivelIndividual}) dentro del curso combinado {$cursoNombre}"
        : "en el nivel {$nivelIndividual} ({$cursoNombre})";

    return "CERTIFICACIÓN NORMATIVA MINEDUC (CENTRO DE CAPACITACIÓN LABORAL): Se deja constancia explícita de que el presente estado académico de aprobación y/o promoción se otorga aplicando Adecuación Curricular por Acta ({$codigoActa}) conforme al Decreto Exento N° 83/2015, en base al Programa de Integración Escolar (PIE) y su respectivo Plan de Adecuación Curricular Individual (PACI — Respaldo: {$respaldoPie}), bajo el marco normativo de Educación Especial para Discapacidad Intelectual del Decreto Exento N° 87/1990 y Decreto N° 170/2009, {$modalidadDesc}.";
}

function seedStudentDecreto170Rows(PDO $pdo, int $idEstudiante, int $anioEscolar = 2026): void {
    $catalog = getExpedienteRequirements($pdo);
    $stmt = $pdo->prepare("
        INSERT IGNORE INTO apx_pie_documentos_decreto170
        (id_estudiante, anio_escolar, codigo_documento, nombre_documento, es_obligatorio, es_clave, estado_carga)
        VALUES (?, ?, ?, ?, ?, ?, 'PENDIENTE')
    ");
    foreach ($catalog as $doc) {
        $stmt->execute([
            $idEstudiante,
            $anioEscolar,
            $doc['codigo_documento'],
            $doc['nombre_documento'],
            (int)$doc['es_obligatorio'],
            (int)$doc['es_clave']
        ]);
    }
}

function computeD170Compliance(array $rows): array {
    $hoy = date('Y-m-d');
    $en30Dias = date('Y-m-d', strtotime('+30 days'));
    $total = count($rows);
    $vigentes = 0;
    $porVencer = 0;
    $vencidos = 0;
    $pendientes = 0;
    $claveFaltantes = [];
    $claveVencidos = [];
    $proximosVencer = [];

    foreach ($rows as &$r) {
        $estado = $r['estado_carga'] ?? 'PENDIENTE';
        $vence = !empty($r['fecha_vencimiento']) ? substr((string)$r['fecha_vencimiento'], 0, 10) : null;

        if ($estado !== 'PENDIENTE' && $vence !== null) {
            if ($vence < $hoy) {
                $estado = 'VENCIDO';
            } elseif ($vence <= $en30Dias) {
                $estado = 'POR_VENCER';
            }
        }
        $r['estado_efectivo'] = $estado;

        $esClave = ((int)($r['es_clave'] ?? 0)) === 1;
        if ($estado === 'CARGADO_VIGENTE') {
            $vigentes++;
        } elseif ($estado === 'POR_VENCER') {
            $vigentes++;
            $porVencer++;
            $proximosVencer[] = $r['nombre_documento'];
        } elseif ($estado === 'VENCIDO') {
            $vencidos++;
            if ($esClave) $claveVencidos[] = $r['nombre_documento'];
        } else {
            $pendientes++;
            if ($esClave) $claveFaltantes[] = $r['nombre_documento'];
        }
    }
    unset($r);

    $pct = $total > 0 ? (int)round(($vigentes / $total) * 100) : 0;
    $alertas = [];
    if (!empty($claveFaltantes)) {
        $alertas[] = [
            'nivel' => 'CRITICA',
            'mensaje' => 'Faltan ' . count($claveFaltantes) . ' documento(s) prioritario(s) del expediente: ' . implode(', ', array_slice($claveFaltantes, 0, 3))
        ];
    }
    if (!empty($claveVencidos) || $vencidos > 0) {
        $alertas[] = [
            'nivel' => 'VENCIDO',
            'mensaje' => "Existen {$vencidos} documento(s) con vigencia expirada que requieren reevaluación o actualización."
        ];
    }
    if ($porVencer > 0) {
        $alertas[] = [
            'nivel' => 'ADVERTENCIA',
            'mensaje' => "Hay {$porVencer} documento(s) próximos a vencer dentro de los siguientes 30 días."
        ];
    }

    return [
        'documentos' => $rows,
        'resumen' => [
            'total_obligatorios' => $total,
            'vigentes' => $vigentes,
            'por_vencer' => $porVencer,
            'vencidos' => $vencidos,
            'pendientes' => $pendientes,
            'porcentaje_completitud' => $pct,
            'clave_faltantes_count' => count($claveFaltantes),
            'estado_global' => (empty($claveFaltantes) && $vencidos === 0) ? 'COMPLETO_VIGENTE' : ((!empty($claveFaltantes) || !empty($claveVencidos)) ? 'ALERTA_CLAVE_D170' : 'INCOMPLETO')
        ],
        'alertas' => $alertas
    ];
}

function computeWeightedStudentGrades(PDO $pdo, int $idEstudiante, int $anio = 2026, ?int $semestre = null): array {
    $sql = "
        SELECT c.*, t.nombre AS curso_nombre, t.tipo_curso, CONCAT(u.nombres, ' ', u.apellidos) AS evaluador_nombre
        FROM apx_ped_calificaciones_notas c
        INNER JOIN apx_acad_unidades_laborales t ON c.id_taller = t.id_taller
        LEFT JOIN apx_sec_cuentas_acceso u ON c.id_evaluador = u.id_usuario
        WHERE c.id_estudiante = ? AND c.anio_escolar = ?
    ";
    $params = [$idEstudiante, $anio];
    if ($semestre !== null && $semestre > 0) {
        $sql .= " AND c.semestre = ?";
        $params[] = $semestre;
    }
    $sql .= " ORDER BY c.fecha_evaluacion DESC, c.id_calificacion DESC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    $sumPonderada = 0.0;
    $sumPesos = 0.0;
    $notasSimples = [];
    $byTipo = [];

    foreach ($rows as $r) {
        if ($r['nota'] !== null) {
            $nota = (float)$r['nota'];
            $peso = max(1.0, (float)($r['ponderacion_pct'] ?? 100.0));
            $sumPonderada += ($nota * $peso);
            $sumPesos += $peso;
            $notasSimples[] = $nota;

            $tipo = $r['tipo_evaluacion'];
            if (!isset($byTipo[$tipo])) {
                $byTipo[$tipo] = ['suma' => 0.0, 'pesos' => 0.0, 'count' => 0];
            }
            $byTipo[$tipo]['suma'] += ($nota * $peso);
            $byTipo[$tipo]['pesos'] += $peso;
            $byTipo[$tipo]['count']++;
        }
    }

    $promedioPonderado = $sumPesos > 0 ? round($sumPonderada / $sumPesos, 1) : null;
    $promedioSimple = count($notasSimples) > 0 ? round(array_sum($notasSimples) / count($notasSimples), 1) : null;
    $promediosPorTipo = [];
    foreach ($byTipo as $tipo => $agg) {
        $promediosPorTipo[$tipo] = $agg['pesos'] > 0 ? round($agg['suma'] / $agg['pesos'], 1) : null;
    }

    return [
        'calificaciones' => $rows,
        'promedio_ponderado' => $promedioPonderado,
        'promedio_simple' => $promedioSimple,
        'promedios_por_tipo' => $promediosPorTipo,
        'aprobado_escala_chilena' => $promedioPonderado !== null ? ($promedioPonderado >= 4.0) : null
    ];
}

/**
 * Enrutador de Endpoints Normativos (Decretos 87, 83 y 170).
 * Si la ruta corresponde, ejecuta y termina con exit; si no, retorna para seguir el router base.
 */
function handleNormativeRoutes(string $route, string $method, array $body, PDO $pdo, array $authUser, string $aesHexKey): void {
    // 0. CATÁLOGOS DINÁMICOS DEL SISTEMA (100% desde MariaDB)
    if ($route === 'catalogos/sistema' && $method === 'GET') {
        $grouped = getAllCatalogsGrouped($pdo);
        $reqs = getExpedienteRequirements($pdo);
        $roles = $pdo->query("SELECT id_rol, codigo, nombre, descripcion, permisos_json FROM apx_sec_rbac_perfiles ORDER BY id_rol ASC")->fetchAll();
        foreach ($roles as &$rRow) {
            $rRow['permisos_ui'] = buildRolePermissionsFromDb((string)$rRow['codigo'], $rRow['permisos_json'] ?? null);
            unset($rRow['permisos_json']);
        }
        unset($rRow);

        $cursos = $pdo->query("
            SELECT id_taller, codigo_mineduc, nombre, tipo_curso, nivel_decreto, modalidad_decreto, niveles_incluidos_json, plan_estudio_d87, requiere_acta_d83, anio_escolar, capacidad_maxima, sala_ubicacion
            FROM apx_acad_unidades_laborales
            WHERE activo = 1
            ORDER BY CASE WHEN tipo_curso = 'BASICO_COMBINADO' THEN 0 ELSE 1 END, id_taller ASC
        ")->fetchAll();
        foreach ($cursos as &$cRow) {
            $cRow['niveles_incluidos'] = json_decode((string)($cRow['niveles_incluidos_json'] ?? '[]'), true) ?: [];
        }
        unset($cRow);

        echo json_encode([
            'ok' => true,
            'catalogos' => $grouped,
            'requisitos_expediente' => $reqs,
            'roles' => $roles,
            'cursos' => $cursos
        ]);
        exit;
    }

    // 0B. PLAN DE ADECUACIÓN CURRICULAR INDIVIDUAL (PACI) POR ESTUDIANTE
    if (preg_match('#^clinico/paci/(\d+)$#', $route, $m) && ($method === 'POST' || $method === 'PUT')) {
        requireRoles($authUser, ['ESPECIALISTA_PIE', 'DIRECTOR_UTP'], 'Solo Equipo Multiprofesional o Dirección/UTP pueden registrar o modificar el Plan de Adecuación Curricular.');
        $idEst = (int)$m[1];
        $anio = (int)($body['anio_escolar'] ?? 2026);
        $tipoRaw = trim((string)($body['tipo_adecuacion'] ?? 'INTEGRAL'));
        $tipoValid = in_array($tipoRaw, ['ACCESO', 'OBJETIVOS_APRENDIZAJE', 'TIEMPO_EVALUACION', 'INTEGRAL'], true) ? $tipoRaw : 'INTEGRAL';
        $criterios = is_array($body['criterios_adecuacion'] ?? null)
            ? $body['criterios_adecuacion']
            : [
                'acceso' => trim((string)($body['adecuacion_acceso'] ?? '')),
                'objetivos_aprendizaje' => trim((string)($body['objetivos_priorizados'] ?? ''))
            ];
        $estrategias = trim((string)($body['estrategias_evaluacion_diferenciada'] ?? ''));
        $aprobado = !empty($body['aprobado_utp']) ? 1 : 0;

        $stmt = $pdo->prepare("
            INSERT INTO apx_pie_adecuaciones_paci (id_estudiante, anio_escolar, tipo_adecuacion, criterios_adecuacion_json, estrategias_evaluacion_diferenciada, aprobado_utp)
            VALUES (?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                tipo_adecuacion = VALUES(tipo_adecuacion),
                criterios_adecuacion_json = VALUES(criterios_adecuacion_json),
                estrategias_evaluacion_diferenciada = VALUES(estrategias_evaluacion_diferenciada),
                aprobado_utp = VALUES(aprobado_utp)
        ");
        $stmt->execute([
            $idEst,
            $anio,
            $tipoValid,
            json_encode($criterios, JSON_UNESCAPED_UNICODE),
            $estrategias,
            $aprobado
        ]);

        logAudit($pdo, (int)$authUser['id_usuario'], $idEst, 'PACI_ADECUACIONES', 'ACTUALIZACION', "Actualización Plan de Adecuación Curricular Individual ({$tipoValid})");
        echo json_encode(['ok' => true, 'mensaje' => 'Plan de Adecuación Curricular guardado correctamente.']);
        exit;
    }

    // 1. CURSOS Y TALLERES (Ciclo Laboral y Curso Combinado 1° a 8° Básico)
    if ($route === 'cursos' && $method === 'GET') {
        requireRoles($authUser, ['SOSTENEDOR', 'DIRECTOR_UTP', 'ADMIN', 'DOCENTE', 'MONITOR', 'ESPECIALISTA_PIE', 'CONVIVENCIA', 'APODERADO']);
        $cursos = $pdo->query("
            SELECT t.*, COUNT(m.id_matricula) AS matriculados
            FROM apx_acad_unidades_laborales t
            LEFT JOIN apx_acad_inscripciones_anuales m ON t.id_taller = m.id_taller AND m.anio_escolar = 2026
            WHERE t.activo = 1
            GROUP BY t.id_taller
            ORDER BY CASE WHEN t.tipo_curso = 'BASICO_COMBINADO' THEN 0 ELSE 1 END, t.id_taller ASC
        ")->fetchAll();

        foreach ($cursos as &$c) {
            $c['niveles_incluidos'] = json_decode((string)($c['niveles_incluidos_json'] ?? '[]'), true) ?: [];
            $c['matriculados'] = (int)$c['matriculados'];
            $c['capacidad_maxima'] = (int)$c['capacidad_maxima'];
            $c['requiere_acta_d83'] = (int)($c['requiere_acta_d83'] ?? 0);
        }
        unset($c);

        echo json_encode(['ok' => true, 'cursos' => $cursos, 'niveles_basicos' => getCatalogCodes($pdo, 'NIVEL_BASICO')]);
        exit;
    }

    if ($route === 'cursos' && $method === 'POST') {
        requireRoles($authUser, ['ADMIN', 'DIRECTOR_UTP', 'SOSTENEDOR'], 'Solo Dirección/UTP, Sostenedor o Administración pueden crear cursos o talleres.');
        $nombre = trim((string)($body['nombre'] ?? ''));
        $tipoCurso = in_array($body['tipo_curso'] ?? '', ['TALLER_LABORAL', 'BASICO_COMBINADO', 'BASICO_INDIVIDUAL'], true)
            ? $body['tipo_curso']
            : 'TALLER_LABORAL';
        if ($nombre === '') {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'El nombre del curso o taller es obligatorio.']);
            exit;
        }
        $niveles = is_array($body['niveles_incluidos'] ?? null) && !empty($body['niveles_incluidos'])
            ? array_values($body['niveles_incluidos'])
            : ($tipoCurso === 'BASICO_COMBINADO' ? getCatalogCodes($pdo, 'NIVEL_BASICO') : ['Nivel Laboral 1']);

        $codigo = trim((string)($body['codigo_mineduc'] ?? '')) ?: (($tipoCurso === 'BASICO_COMBINADO' ? 'CB-' : 'TL-') . strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $nombre), 0, 5)) . '-' . random_int(10, 99));
        $nivelDecreto = trim((string)($body['nivel_decreto'] ?? '')) ?: ($tipoCurso === 'BASICO_COMBINADO' ? 'Básico Combinado 1° a 8°' : 'Ciclo de Formación Laboral');
        $modalidad = trim((string)($body['modalidad_decreto'] ?? '')) ?: ($tipoCurso === 'BASICO_COMBINADO' ? 'Educación Básica Especial con Plan Individual' : 'Formación Laboral y Vocacional');
        $planD87 = trim((string)($body['plan_estudio_d87'] ?? '')) ?: ($tipoCurso === 'BASICO_COMBINADO' ? 'Plan Ciclo Básico Especial Multinivel' : 'Plan Ciclo Laboral de Oficio');
        $reqActaD83 = ($tipoCurso !== 'TALLER_LABORAL') ? 1 : (int)!empty($body['requiere_acta_d83']);
        $cap = max(1, min(45, (int)($body['capacidad_maxima'] ?? 15)));
        $sala = trim((string)($body['sala_ubicacion'] ?? 'Recinto Centro de Capacitación Laboral'));

        $stmt = $pdo->prepare("
            INSERT INTO apx_acad_unidades_laborales
            (codigo_mineduc, nombre, tipo_curso, nivel_decreto, modalidad_decreto, niveles_incluidos_json, plan_estudio_d87, requiere_acta_d83, anio_escolar, capacidad_maxima, sala_ubicacion, activo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 2026, ?, ?, 1)
        ");
        $stmt->execute([
            $codigo,
            $nombre,
            $tipoCurso,
            $nivelDecreto,
            $modalidad,
            json_encode($niveles, JSON_UNESCAPED_UNICODE),
            $planD87,
            $reqActaD83,
            $cap,
            $sala
        ]);
        $newId = (int)$pdo->lastInsertId();
        logAudit($pdo, (int)$authUser['id_usuario'], null, 'CURSOS_MODALIDADES', 'CREACION', "Creación de curso {$tipoCurso}: {$nombre} ({$codigo})");

        echo json_encode(['ok' => true, 'id_taller' => $newId, 'mensaje' => 'Curso o taller registrado correctamente.']);
        exit;
    }

    if (preg_match('#^cursos/(\d+)/nomina$#', $route, $m) && $method === 'GET') {
        requireRoles($authUser, ['SOSTENEDOR', 'DIRECTOR_UTP', 'ADMIN', 'DOCENTE', 'MONITOR', 'ESPECIALISTA_PIE', 'CONVIVENCIA']);
        $idCurso = (int)$m[1];
        $stmtC = $pdo->prepare("SELECT * FROM apx_acad_unidades_laborales WHERE id_taller = ? AND activo = 1");
        $stmtC->execute([$idCurso]);
        $curso = $stmtC->fetch();
        if (!$curso) {
            http_response_code(404);
            echo json_encode(['ok' => false, 'error' => 'Curso no encontrado.']);
            exit;
        }
        $curso['niveles_incluidos'] = json_decode((string)($curso['niveles_incluidos_json'] ?? '[]'), true) ?: [];

        $stmtEst = $pdo->prepare("
            SELECT e.id_estudiante, e.rut, e.nombres, e.apellidos, e.estado_matricula,
                   m.numero_matricula, m.nivel_educativo_individual, m.plan_decreto87, m.aplica_adecuacion_d83,
                   m.situacion_promocion, m.grupo_funcionalidad,
                   paci.id_paci, paci.tipo_adecuacion AS paci_tipo, paci.aprobado_utp AS paci_aprobado_utp
            FROM apx_acad_inscripciones_anuales m
            INNER JOIN apx_acad_expedientes_alumnos e ON m.id_estudiante = e.id_estudiante
            LEFT JOIN apx_pie_adecuaciones_paci paci ON e.id_estudiante = paci.id_estudiante AND paci.anio_escolar = 2026
            WHERE m.id_taller = ? AND m.anio_escolar = 2026
            ORDER BY m.nivel_educativo_individual ASC, e.apellidos ASC
        ");
        $stmtEst->execute([$idCurso]);
        $nomina = $stmtEst->fetchAll();

        foreach ($nomina as &$al) {
            $idEst = (int)$al['id_estudiante'];
            $grades = computeWeightedStudentGrades($pdo, $idEst, 2026, null);
            $al['promedio_ponderado'] = $grades['promedio_ponderado'];
            $al['promedios_por_tipo'] = $grades['promedios_por_tipo'];

            $stmtD = $pdo->prepare("SELECT * FROM apx_pie_documentos_decreto170 WHERE id_estudiante = ? AND anio_escolar = 2026");
            $stmtD->execute([$idEst]);
            $dRows = $stmtD->fetchAll();
            if (empty($dRows)) {
                seedStudentDecreto170Rows($pdo, $idEst, 2026);
                $stmtD->execute([$idEst]);
                $dRows = $stmtD->fetchAll();
            }
            $comp = computeD170Compliance($dRows);
            $al['decreto170_resumen'] = $comp['resumen'];
        }
        unset($al);

        echo json_encode(['ok' => true, 'curso' => $curso, 'nomina' => $nomina]);
        exit;
    }

    // 2. CALIFICACIONES NUMÉRICAS, PONDERACIONES Y PROMEDIOS
    if ($route === 'pedagogico/calificaciones' && $method === 'GET') {
        requireRoles($authUser, ['SOSTENEDOR', 'DIRECTOR_UTP', 'ADMIN', 'DOCENTE', 'MONITOR', 'ESPECIALISTA_PIE']);
        $idEst = isset($_GET['id_estudiante']) && (int)$_GET['id_estudiante'] > 0 ? (int)$_GET['id_estudiante'] : null;
        $idTaller = isset($_GET['id_taller']) && (int)$_GET['id_taller'] > 0 ? (int)$_GET['id_taller'] : null;
        $semestre = isset($_GET['semestre']) && (int)$_GET['semestre'] > 0 ? (int)$_GET['semestre'] : null;

        $sql = "
            SELECT c.*, CONCAT(e.nombres, ' ', e.apellidos) AS estudiante_nombre, e.rut AS estudiante_rut,
                   m.nivel_educativo_individual AS matricula_nivel, m.grupo_funcionalidad,
                   t.nombre AS curso_nombre, t.tipo_curso,
                   CONCAT(u.nombres, ' ', u.apellidos) AS evaluador_nombre
            FROM apx_ped_calificaciones_notas c
            INNER JOIN apx_acad_expedientes_alumnos e ON c.id_estudiante = e.id_estudiante
            LEFT JOIN apx_acad_inscripciones_anuales m ON e.id_estudiante = m.id_estudiante AND m.anio_escolar = c.anio_escolar
            INNER JOIN apx_acad_unidades_laborales t ON c.id_taller = t.id_taller
            LEFT JOIN apx_sec_cuentas_acceso u ON c.id_evaluador = u.id_usuario
            WHERE c.anio_escolar = 2026
        ";
        $params = [];
        if ($idEst !== null) {
            $sql .= " AND c.id_estudiante = ?";
            $params[] = $idEst;
        }
        if ($idTaller !== null) {
            $sql .= " AND c.id_taller = ?";
            $params[] = $idTaller;
        }
        if ($semestre !== null) {
            $sql .= " AND c.semestre = ?";
            $params[] = $semestre;
        }
        $sql .= " ORDER BY c.fecha_evaluacion DESC, c.id_calificacion DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $calificaciones = $stmt->fetchAll();

        // Resumen consolidado por estudiante
        $alumnosSql = "
            SELECT e.id_estudiante, CONCAT(e.nombres, ' ', e.apellidos) AS estudiante_nombre, e.rut,
                   m.id_taller, m.nivel_educativo_individual, m.grupo_funcionalidad, m.situacion_promocion,
                   t.nombre AS curso_nombre, t.tipo_curso
            FROM apx_acad_expedientes_alumnos e
            INNER JOIN apx_acad_inscripciones_anuales m ON e.id_estudiante = m.id_estudiante AND m.anio_escolar = 2026
            INNER JOIN apx_acad_unidades_laborales t ON m.id_taller = t.id_taller
        ";
        $aParams = [];
        if ($idTaller !== null) {
            $alumnosSql .= " WHERE m.id_taller = ?";
            $aParams[] = $idTaller;
        }
        $alumnosSql .= " ORDER BY t.id_taller ASC, m.nivel_educativo_individual ASC, e.apellidos ASC";
        $stmtA = $pdo->prepare($alumnosSql);
        $stmtA->execute($aParams);
        $resumenEstudiantes = [];
        foreach ($stmtA->fetchAll() as $stRow) {
            $agg = computeWeightedStudentGrades($pdo, (int)$stRow['id_estudiante'], 2026, $semestre);
            $resumenEstudiantes[] = array_merge($stRow, [
                'promedio_ponderado' => $agg['promedio_ponderado'],
                'promedio_simple' => $agg['promedio_simple'],
                'promedios_por_tipo' => $agg['promedios_por_tipo'],
                'total_notas' => count($agg['calificaciones']),
                'aprobado' => $agg['aprobado_escala_chilena']
            ]);
        }

        echo json_encode([
            'ok' => true,
            'calificaciones' => $calificaciones,
            'resumen_estudiantes' => $resumenEstudiantes
        ]);
        exit;
    }

    if ($route === 'pedagogico/calificaciones' && $method === 'POST') {
        requireRoles($authUser, ['DIRECTOR_UTP', 'DOCENTE', 'MONITOR', 'ESPECIALISTA_PIE', 'ADMIN'], 'Su perfil no está autorizado para registrar calificaciones.');
        $idEst = (int)($body['id_estudiante'] ?? 0);
        if ($idEst <= 0) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Debe seleccionar un estudiante válido.']);
            exit;
        }
        $stmtMat = $pdo->prepare("SELECT id_taller, nivel_educativo_individual FROM apx_acad_inscripciones_anuales WHERE id_estudiante = ? AND anio_escolar = 2026 LIMIT 1");
        $stmtMat->execute([$idEst]);
        $mat = $stmtMat->fetch();

        $idTaller = (int)($body['id_taller'] ?? ($mat['id_taller'] ?? 1));
        $nivelInd = trim((string)($body['nivel_educativo_individual'] ?? ($mat['nivel_educativo_individual'] ?? 'Nivel Laboral 2')));
        $semestre = in_array((int)($body['semestre'] ?? 2), [1, 2], true) ? (int)($body['semestre'] ?? 2) : 2;
        $area = trim((string)($body['asignatura_area'] ?? 'Evaluación Curricular'));
        $tipoEval = in_array($body['tipo_evaluacion'] ?? '', ['CUANTITATIVA', 'CUALITATIVA_FUNCIONAL', 'VOCACION_SOCIAL', 'COGNITIVO_FUNCIONAL'], true)
            ? $body['tipo_evaluacion']
            : 'CUANTITATIVA';
        $titulo = trim((string)($body['titulo_evaluacion'] ?? 'Evaluación de Proceso'));
        $nota = isset($body['nota']) && $body['nota'] !== '' && $body['nota'] !== null ? round((float)$body['nota'], 1) : null;
        if ($nota !== null && ($nota < 1.0 || $nota > 7.0)) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'La nota debe encontrarse en la escala chilena de 1.0 a 7.0.']);
            exit;
        }
        $ponderacion = (float)($body['ponderacion_pct'] ?? 100.0);
        if ($ponderacion <= 0 || $ponderacion > 100) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'La ponderación debe estar entre 1% y 100%.']);
            exit;
        }
        $nivelLogro = in_array($body['nivel_logro'] ?? '', ['LOGRADO', 'EN_DESARROLLO', 'EN_INICIO', 'NO_OBSERVADO'], true)
            ? $body['nivel_logro']
            : ($nota !== null ? ($nota >= 5.5 ? 'LOGRADO' : ($nota >= 4.0 ? 'EN_DESARROLLO' : 'EN_INICIO')) : 'LOGRADO');
        $aplicaD83 = isset($body['aplica_adecuacion_d83']) ? (int)!empty($body['aplica_adecuacion_d83']) : 1;
        $obs = trim((string)($body['observacion'] ?? ''));

        $stmt = $pdo->prepare("
            INSERT INTO apx_ped_calificaciones_notas
            (id_estudiante, id_taller, nivel_educativo_individual, anio_escolar, semestre, asignatura_area, tipo_evaluacion, titulo_evaluacion, nota, ponderacion_pct, nivel_logro, aplica_adecuacion_d83, observacion, id_evaluador, fecha_evaluacion)
            VALUES (?, ?, ?, 2026, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE())
        ");
        $stmt->execute([
            $idEst,
            $idTaller,
            $nivelInd,
            $semestre,
            $area,
            $tipoEval,
            $titulo,
            $nota,
            $ponderacion,
            $nivelLogro,
            $aplicaD83,
            $obs,
            $authUser['id_usuario']
        ]);
        $newId = (int)$pdo->lastInsertId();
        logAudit($pdo, (int)$authUser['id_usuario'], $idEst, 'CALIFICACIONES_NOTAS', 'CREACION', "Registro de calificación {$tipoEval} ({$area}): " . ($nota !== null ? "Nota {$nota}" : $nivelLogro));

        echo json_encode(['ok' => true, 'id_calificacion' => $newId, 'mensaje' => 'Calificación registrada y promedio actualizado correctamente.']);
        exit;
    }

    if (preg_match('#^pedagogico/calificaciones/(\d+)$#', $route, $m) && $method === 'DELETE') {
        requireRoles($authUser, ['DIRECTOR_UTP', 'ADMIN', 'DOCENTE', 'ESPECIALISTA_PIE']);
        $idCalif = (int)$m[1];
        $pdo->prepare("DELETE FROM apx_ped_calificaciones_notas WHERE id_calificacion = ?")->execute([$idCalif]);
        logAudit($pdo, (int)$authUser['id_usuario'], null, 'CALIFICACIONES_NOTAS', 'ELIMINACION', "Eliminación de calificación #{$idCalif}");
        echo json_encode(['ok' => true, 'mensaje' => 'Calificación eliminada correctamente.']);
        exit;
    }

    // 3. ACTAS Y DECRETO 83 (Adecuación Curricular / Intelectual)
    if ($route === 'pedagogico/actas' && $method === 'GET') {
        requireRoles($authUser, ['SOSTENEDOR', 'DIRECTOR_UTP', 'ADMIN', 'DOCENTE', 'MONITOR', 'ESPECIALISTA_PIE']);
        $rows = $pdo->query("
            SELECT a.*, t.nombre AS curso_nombre, t.tipo_curso, t.codigo_mineduc,
                   CONCAT(uc.nombres, ' ', uc.apellidos) AS creador_nombre,
                   CONCAT(uf.nombres, ' ', uf.apellidos) AS firmante_nombre
            FROM apx_ped_actas_decreto83 a
            INNER JOIN apx_acad_unidades_laborales t ON a.id_taller = t.id_taller
            LEFT JOIN apx_sec_cuentas_acceso uc ON a.id_creador = uc.id_usuario
            LEFT JOIN apx_sec_cuentas_acceso uf ON a.firmado_por = uf.id_usuario
            ORDER BY a.fecha_emision DESC, a.id_acta DESC
        ")->fetchAll();
        foreach ($rows as &$r) {
            $r['detalle_estudiantes'] = json_decode((string)($r['detalle_estudiantes_json'] ?? '[]'), true) ?: [];
            $r['archivo_respaldo_meta'] = json_decode((string)($r['archivo_respaldo_meta_json'] ?? 'null'), true);
            $r['aplica_decreto83'] = (int)$r['aplica_decreto83'];
            $r['aplica_decreto87'] = (int)$r['aplica_decreto87'];
        }
        unset($r);
        echo json_encode(['ok' => true, 'actas' => $rows]);
        exit;
    }

    if ($route === 'pedagogico/actas' && $method === 'POST') {
        requireRoles($authUser, ['DIRECTOR_UTP', 'DOCENTE', 'ESPECIALISTA_PIE', 'ADMIN'], 'Solo Dirección/UTP, Equipo PIE o Docente Titular pueden generar o subir actas.');
        $idTaller = (int)($body['id_taller'] ?? 4);
        $stmtC = $pdo->prepare("SELECT * FROM apx_acad_unidades_laborales WHERE id_taller = ?");
        $stmtC->execute([$idTaller]);
        $curso = $stmtC->fetch();
        if (!$curso) {
            http_response_code(404);
            echo json_encode(['ok' => false, 'error' => 'Curso no encontrado.']);
            exit;
        }

        $esBasico = in_array($curso['tipo_curso'] ?? 'TALLER_LABORAL', ['BASICO_COMBINADO', 'BASICO_INDIVIDUAL'], true);
        // En curso básico SIEMPRE se aplica lógica Decreto 83
        $aplicaD83 = $esBasico ? 1 : (isset($body['aplica_decreto83']) ? (int)!empty($body['aplica_decreto83']) : 1);
        $aplicaD87 = 1;
        $tipoActa = in_array($body['tipo_acta'] ?? '', ['ACTA_GENERADA', 'ACTA_SUBIDA'], true) ? $body['tipo_acta'] : 'ACTA_GENERADA';
        $semestre = (int)($body['semestre'] ?? 2);
        $tipoAdec = in_array($body['tipo_adecuacion_global'] ?? '', ['ACCESO', 'OBJETIVOS_APRENDIZAJE', 'INTEGRAL', 'ADECUACION_INTELECTUAL_PACI'], true)
            ? $body['tipo_adecuacion_global']
            : 'ADECUACION_INTELECTUAL_PACI';
        $respaldoPie = trim((string)($body['respaldo_pie_numero'] ?? 'RES-PIE-LOTA-2026'));
        $archivoNombre = trim((string)($body['archivo_respaldo_nombre'] ?? '')) ?: null;
        $archivoMeta = is_array($body['archivo_respaldo_meta'] ?? null) ? $body['archivo_respaldo_meta'] : null;

        if ($tipoActa === 'ACTA_SUBIDA' && !$archivoNombre) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Al subir un acta externa debe adjuntar o indicar el nombre del archivo de respaldo.']);
            exit;
        }

        $stmtEst = $pdo->prepare("
            SELECT e.id_estudiante, e.rut, CONCAT(e.nombres, ' ', e.apellidos) AS nombre,
                   m.nivel_educativo_individual, m.situacion_promocion, m.aplica_adecuacion_d83,
                   paci.id_paci, paci.tipo_adecuacion AS paci_tipo, paci.aprobado_utp
            FROM apx_acad_inscripciones_anuales m
            INNER JOIN apx_acad_expedientes_alumnos e ON m.id_estudiante = e.id_estudiante
            LEFT JOIN apx_pie_adecuaciones_paci paci ON e.id_estudiante = paci.id_estudiante AND paci.anio_escolar = 2026
            WHERE m.id_taller = ? AND m.anio_escolar = 2026
            ORDER BY m.nivel_educativo_individual ASC, e.apellidos ASC
        ");
        $stmtEst->execute([$idTaller]);
        $alumnos = $stmtEst->fetchAll();

        $detalle = [];
        $alertasPaci = [];
        foreach ($alumnos as $al) {
            $idE = (int)$al['id_estudiante'];
            $grades = computeWeightedStudentGrades($pdo, $idE, 2026, $semestre > 0 ? $semestre : null);
            $prom = $grades['promedio_ponderado'];
            $nivelInd = $al['nivel_educativo_individual'] ?: ($esBasico ? 'Nivel Básico' : 'Nivel Laboral');

            $tienePaciAprobado = !empty($al['id_paci']) && (int)($al['aprobado_utp'] ?? 0) === 1;
            if (!$tienePaciAprobado) {
                $alertasPaci[] = "{$al['nombre']} ({$nivelInd}) no registra PACI aprobado por UTP; se aplica adecuación intelectual Decreto 83 por acta bajo observación PIE.";
            }

            $situacion = $al['situacion_promocion'] ?: 'EN_CURSO';
            if ($situacion === 'EN_CURSO' && $prom !== null) {
                if ($esBasico && preg_match('/^([1-7])°\s*Básico/u', $nivelInd, $nm)) {
                    $situacion = $prom >= 4.0 ? ('PROMOVIDO A ' . ((int)$nm[1] + 1) . '° BÁSICO') : 'EN REEVALUACIÓN D.83';
                } else {
                    $situacion = $prom >= 4.0 ? 'APROBADO CON ADECUACIÓN D.83' : 'EN APOYO PEDAGÓGICO';
                }
            }

            $detalle[] = [
                'id_estudiante' => $idE,
                'rut' => $al['rut'],
                'nombre' => $al['nombre'],
                'nivel_educativo_individual' => $nivelInd,
                'promedio_final' => $prom,
                'vocacion_social' => $grades['promedios_por_tipo']['VOCACION_SOCIAL'] ?? null,
                'cognitivo_funcional' => $grades['promedios_por_tipo']['COGNITIVO_FUNCIONAL'] ?? null,
                'situacion_final' => $situacion,
                'adecuacion_d83' => $tienePaciAprobado
                    ? "PACI {$al['paci_tipo']} Aprobado (Decreto 83)"
                    : 'Adecuación Curricular por Acta / PIE (PACI en trámite)'
            ];
        }

        $codigoActa = 'ACTA-D83-2026-' . str_pad((string)random_int(10, 999), 3, '0', STR_PAD_LEFT);
        $glosa = trim((string)($body['glosa_normativa_d83'] ?? '')) ?: buildDecreto83Glosa('cada nivel individual', $curso['nombre'], $codigoActa, $respaldoPie, $curso['tipo_curso'] ?? 'BASICO_COMBINADO');

        $stmtIns = $pdo->prepare("
            INSERT INTO apx_ped_actas_decreto83
            (codigo_acta, id_taller, anio_escolar, semestre, tipo_acta, aplica_decreto83, aplica_decreto87, tipo_adecuacion_global, respaldo_pie_numero, archivo_respaldo_nombre, archivo_respaldo_meta_json, glosa_normativa_d83, detalle_estudiantes_json, estado, id_creador, fecha_emision)
            VALUES (?, ?, 2026, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'VALIDADA_UTP', ?, CURDATE())
        ");
        $stmtIns->execute([
            $codigoActa,
            $idTaller,
            $semestre,
            $tipoActa,
            $aplicaD83,
            $aplicaD87,
            $tipoAdec,
            $respaldoPie,
            $archivoNombre,
            $archivoMeta ? json_encode($archivoMeta, JSON_UNESCAPED_UNICODE) : null,
            $glosa,
            json_encode($detalle, JSON_UNESCAPED_UNICODE),
            $authUser['id_usuario']
        ]);
        $idActa = (int)$pdo->lastInsertId();
        logAudit($pdo, (int)$authUser['id_usuario'], null, 'ACTAS_DECRETO83', 'CREACION', "Acta {$codigoActa} ({$tipoActa}) emitida para {$curso['nombre']} con lógica Decreto 83 / PIE.");

        echo json_encode([
            'ok' => true,
            'id_acta' => $idActa,
            'codigo_acta' => $codigoActa,
            'alertas_paci' => $alertasPaci,
            'mensaje' => "Acta {$codigoActa} registrada aplicando adecuación curricular Decreto 83 / PIE."
        ]);
        exit;
    }

    if (preg_match('#^pedagogico/actas/(\d+)/validar$#', $route, $m) && $method === 'PUT') {
        requireRoles($authUser, ['DIRECTOR_UTP', 'ADMIN'], 'Solo Dirección/UTP puede firmar oficialmente el Acta Decreto 83.');
        $idActa = (int)$m[1];
        $pin = trim((string)($body['pin_firma'] ?? ''));
        if (!verifySignaturePin($pdo, (int)$authUser['id_usuario'], $pin)) {
            http_response_code(403);
            echo json_encode(['ok' => false, 'error' => 'PIN de Firma Electrónica Simple inválido para firmar el Acta Decreto 83.']);
            exit;
        }
        $hash = hash('sha256', "ACTA-{$idActa}-{$authUser['id_usuario']}-" . microtime(true));
        $pdo->prepare("UPDATE apx_ped_actas_decreto83 SET estado = 'FIRMADA_OFICIAL', firmado_por = ?, hash_firma = ? WHERE id_acta = ?")
            ->execute([$authUser['id_usuario'], $hash, $idActa]);
        logAudit($pdo, (int)$authUser['id_usuario'], null, 'ACTAS_DECRETO83', 'FIRMA_DIGITAL', "Firma electrónica oficial de Acta Decreto 83 #{$idActa}");
        echo json_encode(['ok' => true, 'mensaje' => 'Acta Decreto 83 firmada electrónicamente con PIN.', 'hash_firma' => $hash]);
        exit;
    }

    // 4. CERTIFICADOS OFICIALES (Con glosa explícita Decreto 83 / PIE)
    if ($route === 'pedagogico/certificados' && $method === 'GET') {
        requireRoles($authUser, ['SOSTENEDOR', 'DIRECTOR_UTP', 'ADMIN', 'DOCENTE', 'ESPECIALISTA_PIE', 'APODERADO']);
        $rows = $pdo->query("
            SELECT c.*, CONCAT(e.nombres, ' ', e.apellidos) AS estudiante_nombre, e.rut AS estudiante_rut,
                   t.nombre AS curso_nombre, t.tipo_curso, a.codigo_acta,
                   CONCAT(u.nombres, ' ', u.apellidos) AS emisor_nombre
            FROM apx_ped_certificados_emitidos c
            INNER JOIN apx_acad_expedientes_alumnos e ON c.id_estudiante = e.id_estudiante
            INNER JOIN apx_acad_unidades_laborales t ON c.id_taller = t.id_taller
            LEFT JOIN apx_ped_actas_decreto83 a ON c.id_acta = a.id_acta
            LEFT JOIN apx_sec_cuentas_acceso u ON c.emitido_por = u.id_usuario
            ORDER BY c.fecha_emision DESC, c.id_certificado DESC
        ")->fetchAll();
        foreach ($rows as &$r) {
            $r['datos_normativos'] = json_decode((string)($r['datos_normativos_json'] ?? '{}'), true) ?: [];
        }
        unset($r);
        echo json_encode(['ok' => true, 'certificados' => $rows]);
        exit;
    }

    if ($route === 'pedagogico/certificados' && $method === 'POST') {
        requireRoles($authUser, ['DIRECTOR_UTP', 'ADMIN', 'ESPECIALISTA_PIE', 'DOCENTE'], 'Su perfil no está autorizado para emitir certificados oficiales.');
        $idEst = (int)($body['id_estudiante'] ?? 0);
        if ($idEst <= 0) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Debe seleccionar un estudiante para emitir el certificado.']);
            exit;
        }
        $stmtEst = $pdo->prepare("
            SELECT e.*, m.id_taller, m.numero_matricula, m.nivel_educativo_individual, m.grupo_funcionalidad,
                   t.nombre AS curso_nombre, t.tipo_curso, t.plan_estudio_d87
            FROM apx_acad_expedientes_alumnos e
            INNER JOIN apx_acad_inscripciones_anuales m ON e.id_estudiante = m.id_estudiante AND m.anio_escolar = 2026
            INNER JOIN apx_acad_unidades_laborales t ON m.id_taller = t.id_taller
            WHERE e.id_estudiante = ?
            LIMIT 1
        ");
        $stmtEst->execute([$idEst]);
        $est = $stmtEst->fetch();
        if (!$est) {
            http_response_code(404);
            echo json_encode(['ok' => false, 'error' => 'Estudiante o matrícula no encontrada.']);
            exit;
        }

        $tipoCert = in_array($body['tipo_certificado'] ?? '', ['PROMOCION_BASICA', 'APROBACION_NIVEL', 'CERTIFICADO_ESTUDIOS_ANUAL', 'EGRESO_LABORAL', 'ALUMNO_REGULAR_PIE'], true)
            ? $body['tipo_certificado']
            : 'PROMOCION_BASICA';
        $idActa = !empty($body['id_acta']) ? (int)$body['id_acta'] : null;
        $codigoActa = 'ACTA-D83-2026';
        $respaldoPie = 'PIE / PACI VIGENTE';
        if ($idActa) {
            $stmtA = $pdo->prepare("SELECT codigo_acta, respaldo_pie_numero FROM apx_ped_actas_decreto83 WHERE id_acta = ?");
            $stmtA->execute([$idActa]);
            $actaRow = $stmtA->fetch();
            if ($actaRow) {
                $codigoActa = $actaRow['codigo_acta'];
                $respaldoPie = $actaRow['respaldo_pie_numero'] ?: $respaldoPie;
            }
        }

        $grades = computeWeightedStudentGrades($pdo, $idEst, 2026, null);
        $promedio = isset($body['promedio_final']) && $body['promedio_final'] !== '' ? (float)$body['promedio_final'] : ($grades['promedio_ponderado'] ?? 6.0);
        $asistenciaPct = isset($body['asistencia_pct']) && $body['asistencia_pct'] !== '' ? (float)$body['asistencia_pct'] : 95.0;
        $nivelCert = trim((string)($body['nivel_certificado'] ?? '')) ?: ($est['nivel_educativo_individual'] ?: 'Nivel Laboral 2');
        $situacion = trim((string)($body['situacion_final'] ?? '')) ?: 'APROBADO / PROMOVIDO CON ADECUACIÓN CURRICULAR DECRETO 83';

        // Garantizar explícitamente la glosa Decreto 83 / PIE
        $glosaDefault = buildDecreto83Glosa($nivelCert, $est['curso_nombre'], $codigoActa, $respaldoPie, $est['tipo_curso'] ?? 'BASICO_COMBINADO');
        $glosaCustom = trim((string)($body['glosa_decreto83_pie'] ?? ''));
        $glosaFinal = ($glosaCustom !== '' && stripos($glosaCustom, 'Decreto') !== false && stripos($glosaCustom, '83') !== false && stripos($glosaCustom, 'PIE') !== false)
            ? $glosaCustom
            : $glosaDefault;

        $folio = 'CERT-APANDI-2026-' . str_pad((string)random_int(2, 9999), 4, '0', STR_PAD_LEFT);
        $datosNorm = [
            'establecimiento' => 'Centro de Capacitación Laboral',
            'comuna' => 'Lota',
            'region' => 'Biobío',
            'numero_matricula' => $est['numero_matricula'],
            'rut' => $est['rut'],
            'tipo_curso' => $est['tipo_curso'],
            'plan_decreto87' => $est['plan_estudio_d87'],
            'codigo_acta' => $codigoActa,
            'respaldo_pie' => $respaldoPie,
            'promedios_por_tipo' => $grades['promedios_por_tipo']
        ];

        $stmtIns = $pdo->prepare("
            INSERT INTO apx_ped_certificados_emitidos
            (folio_certificado, id_estudiante, id_taller, id_acta, tipo_certificado, anio_escolar, nivel_certificado, promedio_final, asistencia_pct, situacion_final, glosa_decreto83_pie, datos_normativos_json, emitido_por, fecha_emision)
            VALUES (?, ?, ?, ?, ?, 2026, ?, ?, ?, ?, ?, ?, ?, CURDATE())
        ");
        $stmtIns->execute([
            $folio,
            $idEst,
            $est['id_taller'],
            $idActa,
            $tipoCert,
            $nivelCert,
            $promedio,
            $asistenciaPct,
            $situacion,
            $glosaFinal,
            json_encode($datosNorm, JSON_UNESCAPED_UNICODE),
            $authUser['id_usuario']
        ]);
        $idCert = (int)$pdo->lastInsertId();
        logAudit($pdo, (int)$authUser['id_usuario'], $idEst, 'CERTIFICADOS_OFICIALES', 'CREACION', "Emisión de certificado {$folio} ({$tipoCert} - {$nivelCert}) con glosa Decreto 83 / PIE.");

        echo json_encode([
            'ok' => true,
            'id_certificado' => $idCert,
            'folio_certificado' => $folio,
            'glosa_decreto83_pie' => $glosaFinal,
            'mensaje' => "Certificado {$folio} emitido con glosa normativa Decreto 83 / PIE."
        ]);
        exit;
    }

    // 5. DOCUMENTACIÓN OBLIGATORIA DECRETO 170 (Vigencias y Alertas)
    if ($route === 'pie/decreto170/resumen' && $method === 'GET') {
        requireRoles($authUser, ['ESPECIALISTA_PIE', 'DIRECTOR_UTP', 'DOCENTE', 'ADMIN', 'SOSTENEDOR']);
        $estudiantes = $pdo->query("
            SELECT e.id_estudiante, CONCAT(e.nombres, ' ', e.apellidos) AS nombre, e.rut,
                   m.nivel_educativo_individual, t.nombre AS curso_nombre
            FROM apx_acad_expedientes_alumnos e
            LEFT JOIN apx_acad_inscripciones_anuales m ON e.id_estudiante = m.id_estudiante AND m.anio_escolar = 2026
            LEFT JOIN apx_acad_unidades_laborales t ON m.id_taller = t.id_taller
            ORDER BY e.apellidos ASC
        ")->fetchAll();

        $resumen = [];
        $stmtD = $pdo->prepare("SELECT * FROM apx_pie_documentos_decreto170 WHERE id_estudiante = ? AND anio_escolar = 2026");
        foreach ($estudiantes as $est) {
            $idE = (int)$est['id_estudiante'];
            $stmtD->execute([$idE]);
            $rows = $stmtD->fetchAll();
            if (empty($rows)) {
                seedStudentDecreto170Rows($pdo, $idE, 2026);
                $stmtD->execute([$idE]);
                $rows = $stmtD->fetchAll();
            }
            $comp = computeD170Compliance($rows);
            $resumen[] = array_merge($est, [
                'resumen' => $comp['resumen'],
                'alertas' => $comp['alertas']
            ]);
        }

        echo json_encode(['ok' => true, 'catalogo' => getExpedienteRequirements($pdo), 'estudiantes_decreto170' => $resumen]);
        exit;
    }

    if (preg_match('#^pie/decreto170/(\d+)$#', $route, $m)) {
        $idEst = (int)$m[1];
        if ($method === 'GET') {
            requireRoles($authUser, ['ESPECIALISTA_PIE', 'DIRECTOR_UTP', 'DOCENTE', 'ADMIN']);
            $stmtD = $pdo->prepare("SELECT * FROM apx_pie_documentos_decreto170 WHERE id_estudiante = ? AND anio_escolar = 2026 ORDER BY es_clave DESC, id_doc_d170 ASC");
            $stmtD->execute([$idEst]);
            $rows = $stmtD->fetchAll();
            if (empty($rows)) {
                seedStudentDecreto170Rows($pdo, $idEst, 2026);
                $stmtD->execute([$idEst]);
                $rows = $stmtD->fetchAll();
            }
            $comp = computeD170Compliance($rows);
            echo json_encode([
                'ok' => true,
                'id_estudiante' => $idEst,
                'catalogo' => getExpedienteRequirements($pdo),
                'documentos' => $comp['documentos'],
                'resumen' => $comp['resumen'],
                'alertas' => $comp['alertas']
            ]);
            exit;
        }

        if ($method === 'PUT') {
            requireRoles($authUser, ['ESPECIALISTA_PIE', 'DIRECTOR_UTP', 'ADMIN'], 'Solo Equipo Multiprofesional, Dirección/UTP o Administración pueden actualizar la documentación del expediente.');
            $codigoDoc = trim((string)($body['codigo_documento'] ?? ''));
            if ($codigoDoc === '') {
                http_response_code(400);
                echo json_encode(['ok' => false, 'error' => 'Debe especificar el código del documento del expediente.']);
                exit;
            }
            seedStudentDecreto170Rows($pdo, $idEst, 2026);
            $estado = in_array($body['estado_carga'] ?? '', ['PENDIENTE', 'CARGADO_VIGENTE', 'POR_VENCER', 'VENCIDO', 'OBSERVADO'], true)
                ? $body['estado_carga']
                : 'CARGADO_VIGENTE';
            $fechaEmision = !empty($body['fecha_emision']) ? substr((string)$body['fecha_emision'], 0, 10) : date('Y-m-d');
            $fechaVenc = !empty($body['fecha_vencimiento']) ? substr((string)$body['fecha_vencimiento'], 0, 10) : null;
            if ($estado !== 'PENDIENTE' && $fechaVenc !== null) {
                if ($fechaVenc < date('Y-m-d')) $estado = 'VENCIDO';
                elseif ($fechaVenc <= date('Y-m-d', strtotime('+30 days'))) $estado = 'POR_VENCER';
            }

            $stmtUp = $pdo->prepare("
                UPDATE apx_pie_documentos_decreto170
                SET estado_carga = ?, fecha_emision = ?, fecha_vencimiento = ?, profesional_emisor = ?,
                    registro_mineduc_prof = ?, archivo_nombre = ?, observaciones = ?, actualizado_por = ?
                WHERE id_estudiante = ? AND codigo_documento = ? AND anio_escolar = 2026
            ");
            $stmtUp->execute([
                $estado,
                $estado === 'PENDIENTE' ? null : $fechaEmision,
                $fechaVenc,
                trim((string)($body['profesional_emisor'] ?? '')) ?: null,
                trim((string)($body['registro_mineduc_prof'] ?? '')) ?: null,
                trim((string)($body['archivo_nombre'] ?? '')) ?: null,
                trim((string)($body['observaciones'] ?? '')) ?: null,
                $authUser['id_usuario'],
                $idEst,
                $codigoDoc
            ]);

            logAudit($pdo, (int)$authUser['id_usuario'], $idEst, 'EXPEDIENTE_DOCUMENTAL', 'ACTUALIZACION', "Actualización de respaldo documental ({$codigoDoc}) a estado {$estado}.");

            $stmtD = $pdo->prepare("SELECT * FROM apx_pie_documentos_decreto170 WHERE id_estudiante = ? AND anio_escolar = 2026 ORDER BY es_clave DESC, id_doc_d170 ASC");
            $stmtD->execute([$idEst]);
            $comp = computeD170Compliance($stmtD->fetchAll());

            echo json_encode([
                'ok' => true,
                'mensaje' => 'Respaldo documental actualizado correctamente.',
                'documentos' => $comp['documentos'],
                'resumen' => $comp['resumen'],
                'alertas' => $comp['alertas']
            ]);
            exit;
        }
    }
}
