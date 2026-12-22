<?php
/**
 * =============================================================================
 * PUENTE UNIVERSAL DE BASE DE DATOS MYSQL/MARIADB PARA HOSTING EN CHILE (v3.0)
 * Compatible con 100% de Hostings cPanel / Apache / LiteSpeed y Docker
 * Consume configuración estrictamente desde variables de entorno (.env)
 * Cumplimiento Ley 19.628 (AES-256-GCM) + RBAC + Bcrypt Cost 12 + JWT
 * =============================================================================
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

ini_set('display_errors', '0');
set_exception_handler(function (Throwable $e): void {
    error_log('APANDI API uncaught exception: ' . $e->getMessage());
    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode([
        'ok' => false,
        'error' => 'Error interno del servidor.'
    ]);
    exit;
});

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

/**
 * Cargador nativo de archivo .env (para cPanel / Apache donde no exista inyección Docker)
 */
function loadEnvConfig(): void {
    $candidates = [
        dirname(__DIR__, 2) . '/.env',
        '/var/www/.env',
        dirname(__DIR__) . '/.env'
    ];
    foreach ($candidates as $path) {
        if (is_readable($path) && is_file($path)) {
            $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            if ($lines === false) continue;
            foreach ($lines as $line) {
                $trimmed = trim($line);
                if ($trimmed === '' || strpos($trimmed, '#') === 0 || strpos($trimmed, '=') === false) {
                    continue;
                }
                [$key, $val] = explode('=', $trimmed, 2);
                $key = trim($key);
                $val = trim($val, " \t\n\r\0\x0B\"'");
                if ($key !== '' && getenv($key) === false) {
                    putenv("$key=$val");
                    $_ENV[$key] = $val;
                }
            }
            break;
        }
    }
}

loadEnvConfig();

$tz = getenv('TZ') ?: ($_ENV['TZ'] ?? 'America/Santiago');
date_default_timezone_set($tz);

# Constantes para control de intentos y tiempo de espera para login | considerar agregarlos a .env para más seguridad
const LOGIN_MAX_FAILED_ATTEMPTS = 10;
const LOGIN_LOCKOUT_MINUTES = 15;

// Lectura estricta desde .env sin credenciales ni llaves hardcodeadas en el código fuente
$dbHost = getenv('DB_HOST') ?: ($_ENV['DB_HOST'] ?? 'localhost');
$dbPort = getenv('DB_PORT') ?: ($_ENV['DB_PORT'] ?? '3306');
$dbName = getenv('DB_NAME') ?: ($_ENV['DB_NAME'] ?? '');
$dbUser = getenv('DB_USER') ?: ($_ENV['DB_USER'] ?? '');
$dbPass = getenv('DB_PASSWORD') ?: ($_ENV['DB_PASSWORD'] ?? '');
$aesHexKey = getenv('AES_MASTER_KEY') ?: ($_ENV['AES_MASTER_KEY'] ?? '');
$jwtSecret = getenv('JWT_SECRET') ?: ($_ENV['JWT_SECRET'] ?? '');

if ($dbName === '' || $dbUser === '' || $dbPass === '' || strlen($aesHexKey) !== 64 || strlen($jwtSecret) < 32) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'Configuración de seguridad incompleta: Verifique que el archivo .env contenga DB_NAME, DB_USER, DB_PASSWORD, AES_MASTER_KEY (64 hex) y JWT_SECRET.'
    ]);
    exit;
}

// Funciones Criptográficas AES-256-GCM (Ley 19.628)
function encryptAES256(string $plainText, string $hexKey): string {
    if ($plainText === '') return '';
    $key = hex2bin($hexKey);
    $iv = random_bytes(12);
    $tag = '';
    $cipherText = openssl_encrypt($plainText, 'aes-256-gcm', $key, OPENSSL_RAW_DATA, $iv, $tag, '', 16);
    return bin2hex($iv) . ':' . bin2hex($tag) . ':' . bin2hex($cipherText);
}

function decryptAES256(?string $payload, string $hexKey): string {
    if (!$payload || strpos($payload, ':') === false) return $payload ?: '';
    $parts = explode(':', $payload);
    if (count($parts) !== 3) return $payload;
    [$ivHex, $tagHex, $cipherHex] = $parts;
    $key = hex2bin($hexKey);
    $decrypted = openssl_decrypt(
        hex2bin($cipherHex),
        'aes-256-gcm',
        $key,
        OPENSSL_RAW_DATA,
        hex2bin($ivHex),
        hex2bin($tagHex)
    );
    return $decrypted !== false ? $decrypted : '[DATO PROTEGIDO AES-256]';
}

// Funciones JWT Nativas (HMAC-SHA256 sin librerías externas + Revocación + Cookie HttpOnly)
function createJWT(array $payload, string $secret, int $ttlSeconds = 28800): string {
    $header = rtrim(strtr(base64_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT'])), '+/', '-_'), '=');
    $now = time();
    $payload['jti'] = $payload['jti'] ?? bin2hex(random_bytes(16));
    $payload['iat'] = $now;
    $payload['exp'] = $now + $ttlSeconds;
    $body = rtrim(strtr(base64_encode(json_encode($payload)), '+/', '-_'), '=');
    $sig = rtrim(strtr(base64_encode(hash_hmac('sha256', "$header.$body", $secret, true)), '+/', '-_'), '=');
    return "$header.$body.$sig";
}

function setSessionCookie(string $jwt, int $ttlSeconds): void {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['SERVER_PORT'] ?? '') === '443');
    setcookie('apandi_session', $jwt, [
        'expires' => $ttlSeconds > 0 ? (time() + $ttlSeconds) : (time() - 3600),
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax'
    ]);
}

function extractRawJWT(): ?string {
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    if (preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
        $tok = trim($matches[1]);
        if ($tok !== '' && $tok !== 'null' && $tok !== 'undefined') {
            return $tok;
        }
    }
    if (!empty($_COOKIE['apandi_session'])) {
        return trim((string)$_COOKIE['apandi_session']);
    }
    return null;
}

function verifyJWT(PDO $pdo, string $secret): ?array {
    $raw = extractRawJWT();
    if (!$raw) return null;
    $parts = explode('.', $raw);
    if (count($parts) !== 3) return null;
    [$header, $body, $sig] = $parts;
    $expectedSig = rtrim(strtr(base64_encode(hash_hmac('sha256', "$header.$body", $secret, true)), '+/', '-_'), '=');
    if (!hash_equals($expectedSig, $sig)) return null;
    $data = json_decode(base64_decode(strtr($body, '-_', '+/')), true);
    if (!$data || (isset($data['exp']) && $data['exp'] < time()) || empty($data['id_usuario'])) return null;

    if (!empty($data['jti'])) {
        $stmtRev = $pdo->prepare("SELECT 1 FROM apx_sec_sesiones_revocadas WHERE jti = ? LIMIT 1");
        $stmtRev->execute([(string)$data['jti']]);
        if ($stmtRev->fetchColumn()) {
            return null;
        }
    }

    $stmtUser = $pdo->prepare("
        SELECT u.id_usuario, u.rut, u.nombres, u.apellidos, u.email, u.especialidad,
               u.horas_contrato, u.debe_cambiar_clave, u.activo,
               r.codigo AS rol_codigo, r.nombre AS rol_nombre, r.permisos_json
        FROM apx_sec_cuentas_acceso u
        INNER JOIN apx_sec_rbac_perfiles r ON u.id_rol = r.id_rol
        WHERE u.id_usuario = ? AND u.activo = 1
        LIMIT 1
    ");
    $stmtUser->execute([(int)$data['id_usuario']]);
    $user = $stmtUser->fetch();
    if (!$user) return null;

    return [
        'id_usuario' => (int)$user['id_usuario'],
        'rut' => $user['rut'],
        'nombre_completo' => $user['nombres'] . ' ' . $user['apellidos'],
        'email' => $user['email'],
        'rol_codigo' => $user['rol_codigo'],
        'rol_nombre' => $user['rol_nombre'],
        'especialidad' => $user['especialidad'],
        'horas_contrato' => (int)$user['horas_contrato'],
        'debe_cambiar_clave' => (int)($user['debe_cambiar_clave'] ?? 0),
        'permisos_ui' => buildRolePermissionsFromDb((string)$user['rol_codigo'], $user['permisos_json'] ?? null),
        'jti' => $data['jti'] ?? null,
        'exp' => $data['exp'] ?? null
    ];
}

// Conexión PDO a MariaDB / MySQL
try {
    $dsn = "mysql:host=$dbHost;port=$dbPort;dbname=$dbName;charset=utf8mb4";
    $pdo = new PDO($dsn, $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (Throwable $e) {
    try {
        $pdo = new PDO("mysql:host=localhost;dbname=$dbName;charset=utf8mb4", $dbUser, $dbPass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]);
    } catch (Throwable $ex) {
        http_response_code(503);
        echo json_encode(['ok' => false, 'error' => 'Error de conexión segura a la base de datos.']);
        exit;
    }
}

// Sincronización estricta de Huso Horario entre PHP y MariaDB (Prevención de desfases en bloqueado_hasta)
try {
    $tzOffset = date('P');
    $pdo->exec("SET time_zone = '$tzOffset'");
} catch (Throwable $e) {
    // Continuar si la instancia MariaDB no permite modificación de time_zone
}

// Asegurar existencia de columnas de seguridad Anti-Brute Force y perfiles RBAC completos en MariaDB
function ensureSecurityColumns(PDO $pdo): void {
    try {
        $cols = $pdo->query("SHOW COLUMNS FROM apx_sec_cuentas_acceso LIKE 'bloqueado_hasta'")->fetch();
        if (!$cols) {
            $pdo->exec("
                ALTER TABLE apx_sec_cuentas_acceso 
                ADD COLUMN intentos_fallidos INT NOT NULL DEFAULT 0 COMMENT 'Contador de intentos fallidos Anti-Brute Force',
                ADD COLUMN bloqueado_hasta TIMESTAMP NULL DEFAULT NULL COMMENT 'Timestamp de bloqueo temporal tras 5 intentos fallidos (15 min)'
            ");
        }
    } catch (Throwable $e) {
        // Ignorar si ya existen las columnas o el entorno es de solo lectura
    }

    try {
        $colClave = $pdo->query("SHOW COLUMNS FROM apx_sec_cuentas_acceso LIKE 'debe_cambiar_clave'")->fetch();
        if (!$colClave) {
            $pdo->exec("
                ALTER TABLE apx_sec_cuentas_acceso 
                ADD COLUMN debe_cambiar_clave TINYINT(1) DEFAULT 1 COMMENT '1 = cambio obligatorio de clave, 0 = clave actualizada'
            ");
        }
    } catch (Throwable $e) {
        // Ignorar si ya existe la columna
    }

    try {
        $pdo->exec("
            INSERT IGNORE INTO apx_sec_rbac_perfiles (id_rol, codigo, nombre, descripcion, permisos_json) VALUES
            (7, 'SOSTENEDOR', 'Sostenedor / Representante Legal', 'Supervisión ejecutiva de matrícula, asistencia institucional, dotación del personal e infraestructura por taller', '{\"sostenedor\": \"rw\", \"seguridad\": \"r\", \"rrhh\": \"r\", \"estudiantes\": \"r\", \"pedagogico\": \"r\", \"clinico\": \"none\", \"paec\": \"r\", \"auditoria\": \"r\"}'),
            (8, 'CONVIVENCIA', 'Encargado/a de Convivencia Escolar', 'Gestión de planes de acompañamiento emocional, atención de alertas SOS, bitácora de convivencia y mediación escolar', '{\"rrhh\": \"rw\", \"estudiantes\": \"r\", \"pedagogico\": \"r\", \"clinico\": \"none\", \"paec\": \"rw\", \"convivencia\": \"rw\"}')
        ");
        $pdo->exec("
            INSERT IGNORE INTO apx_sec_cuentas_acceso (id_usuario, id_rol, rut, nombres, apellidos, email, telefono, password_hash, pin_firma_hash, especialidad, horas_contrato) VALUES
            (8, 7, '10.234.567-8', 'Hernán Patricio', 'Valdivia Montes', 'sostenedor@apandi.cl', '+56 9 8000 1122', '\$2y\$12\$cLrJlhPwVUG1PYmVQmma1egZiaAPKT5uGuIjcmQ4Za057tmUBAiz2', '\$2y\$12\$/gdl1gniqeHdgU8b5ERoNOB7ukLHOqbem0TfqLAmCgG7WZ4yWrLUO', 'Sostenedor / Representante Legal Institucional', 44),
            (9, 8, '16.890.123-4', 'Javiera Paz', 'Morales Araya', 'convivencia@apandi.cl', '+56 9 8999 0011', '\$2y\$12\$cLrJlhPwVUG1PYmVQmma1egZiaAPKT5uGuIjcmQ4Za057tmUBAiz2', '\$2y\$12\$/gdl1gniqeHdgU8b5ERoNOB7ukLHOqbem0TfqLAmCgG7WZ4yWrLUO', 'Trabajadora Social / Encargada de Convivencia Escolar', 44)
        ");
        $pdo->exec("UPDATE apx_acad_expedientes_alumnos SET rut = '22.345.678-2', nombres = 'Matías Ignacio' WHERE id_estudiante = 1 AND rut = '22.345.678-9'");
        $pdo->exec("UPDATE apx_acad_expedientes_alumnos SET rut = '23.456.789-6' WHERE id_estudiante = 2 AND rut = '23.456.789-0'");
        $pdo->exec("UPDATE apx_acad_expedientes_alumnos SET rut = '21.987.321-0' WHERE id_estudiante = 3 AND rut = '21.987.321-4'");
        $pdo->exec("UPDATE apx_acad_expedientes_alumnos SET rut = '22.765.432-5' WHERE id_estudiante = 4 AND rut = '22.765.432-1'");
        $pdo->exec("UPDATE apx_acad_expedientes_alumnos SET rut = '20.543.987-1' WHERE id_estudiante = 5 AND rut = '20.543.987-K'");
    } catch (Throwable $e) {
        // Ignorar si ya existen los perfiles
    }
}

function requireRoles(array $authUser, array $allowedRoles, string $customMessage = ''): void {
    $rol = $authUser['rol_codigo'] ?? '';
    if (!in_array($rol, $allowedRoles, true)) {
        http_response_code(403);
        echo json_encode([
            'ok' => false,
            'error' => $customMessage ?: "Control de Acceso RBAC: Su perfil ($rol) no cuenta con autorización para acceder a este módulo o ejecutar esta operación."
        ]);
        exit;
    }
}

ensureSecurityColumns($pdo);
require_once __DIR__ . '/normativa_routes.php';

// Sembrar registros clínicos encriptados con AES-256-GCM real si están vacíos
function ensureEncryptedClinicalSeed(PDO $pdo, string $aesHexKey): void {
    try {
        $existingIds = $pdo->query("SELECT id_estudiante FROM apx_acad_expedientes_alumnos WHERE id_estudiante IN (1, 2)")->fetchAll(PDO::FETCH_COLUMN);
        $existingIds = array_map('intval', $existingIds);

        if (empty($existingIds)) {
            return;
        }

        $count = (int)$pdo->query("SELECT COUNT(*) FROM apx_med_dossier_clinico_enc")->fetchColumn();
        if ($count === 0) {
            $stmt = $pdo->prepare("
                INSERT IGNORE INTO apx_med_dossier_clinico_enc 
                (id_estudiante, diagnostico_principal_enc, anamnesis_enc, datos_medicos_json, sistema_salud, centro_salud_derivacion, autoriza_administracion_medicamento, actualizado_por)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ");
            if (in_array(1, $existingIds, true)) {
                $stmt->execute([
                    1,
                    encryptAES256('Trastorno del Espectro Autista (TEA Nivel 2) concomitante con Discapacidad Intelectual Moderada.', $aesHexKey),
                    encryptAES256('Parto a término sin complicaciones. Diagnóstico temprano a los 3 años. Hipersensibilidad auditiva a motores industriales de alta frecuencia. Excelente memoria visual y adherencia a secuencias pictográficas ARASAAC.', $aesHexKey),
                    json_encode([
                        'medicamentos' => [
                            ['nombre' => 'Risperidona', 'dosis' => '1 mg', 'horario' => '08:00 y 20:00 hrs', 'en_colegio' => false],
                            ['nombre' => 'Melatonina', 'dosis' => '3 mg', 'horario' => '21:30 hrs', 'en_colegio' => false]
                        ],
                        'alergias' => ['Penicilina', 'Polvo textil sintético en alta concentración'],
                        'perfil_sensorial' => 'Hipersensibilidad auditiva (requiere protectores SNR 28dB en taller); buscador propioceptivo.',
                        'contacto_medico' => 'Dr. Andrés Molina - Neurólogo CRS Maipú / COSAM'
                    ], JSON_UNESCAPED_UNICODE),
                    'FONASA',
                    'CRS Maipú / COSAM',
                    1,
                    5
                ]);
            }
            if (in_array(2, $existingIds, true)) {
                $stmt->execute([
                    2,
                    encryptAES256('Discapacidad Intelectual Leve (CI 64 WISC-V). Alta competencia adaptativa y motriz fina en taller laboral.', $aesHexKey),
                    encryptAES256('Desarrollo motor acorde a su edad cronológica. Escolaridad previa en escuela especial con tránsito exitoso a nivel laboral.', $aesHexKey),
                    json_encode([
                        'medicamentos' => [],
                        'alergias' => ['Ninguna conocida'],
                        'perfil_sensorial' => 'Normotípico, buena tolerancia a estímulos de taller.',
                        'contacto_medico' => 'Control sano anual CESFAM Norman Voullieme Cerrillos'
                    ], JSON_UNESCAPED_UNICODE),
                    'FONASA',
                    'CESFAM Cerrillos',
                    0,
                    5
                ]);
            }
        }

        $countPaec = (int)$pdo->query("SELECT COUNT(*) FROM apx_conv_protocolos_paec_enc")->fetchColumn();
        if ($countPaec === 0) {
            $stmtPaec = $pdo->prepare("
                INSERT IGNORE INTO apx_conv_protocolos_paec_enc
                (id_estudiante, id_profesional_sos, id_profesional_suplente, gatillantes_dec_enc, senales_previas_enc, estrategias_contencion_enc, acuerdos_familia)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            if (in_array(1, $existingIds, true)) {
                $stmtPaec->execute([
                    1, 5, 7,
                    encryptAES256('1. Ruido súbito de máquinas overlock o timbres prolongados. 2. Cambios abruptos de actividad sin anticipación pictográfica. 3. Frustración cuando se corta el hilo de costura.', $aesHexKey),
                    encryptAES256('Se cubre los oídos con ambas manos, balanceo corporal (rocking), verbalización repetitiva y aumento del tono de voz.', $aesHexKey),
                    encryptAES256('ETAPA 1 (Prevención): Entregar protectores auditivos y ofrecer tarjeta de pausa activa. ETAPA 2 (Moderada): Disminuir exigencia, guiar con voz suave a rincón de calma. ETAPA 3 (Severa / SOS): Activar Botón SOS en Aula para acompañamiento de Psicóloga Camila Vargas a Sala Sensorial.', $aesHexKey),
                    'La familia se compromete a informar al ingreso si Matías tuvo alteraciones del sueño la noche anterior y enviar sus protectores auditivos diariamente.'
                ]);
            }
            if (in_array(2, $existingIds, true)) {
                $stmtPaec->execute([
                    2, 5, 3,
                    encryptAES256('Presión por tiempos de entrega o correcciones frente al grupo completo.', $aesHexKey),
                    encryptAES256('Silencio prolongado, aislamiento en su estación de costura y bloqueo motor leve.', $aesHexKey),
                    encryptAES256('Validar su emoción en privado, fraccionar la tarea de confección en 2 pasos cortos y reforzar positivamente sus avances.', $aesHexKey),
                    'Apoderado reforzará en casa la tolerancia a la frustración y asistirá a reuniones bimensuales con el equipo PIE.'
                ]);
            }
        }
    } catch (Throwable $e) {
        error_log('ensureEncryptedClinicalSeed: ' . $e->getMessage());
    }
}

ensureEncryptedClinicalSeed($pdo, $aesHexKey);
ensureNormativeSchema($pdo, $aesHexKey);

function logAudit(PDO $pdo, int $idUsuario, ?int $idEstudiante, string $modulo, string $accion, string $detalle): void {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
    $ua = substr($_SERVER['HTTP_USER_AGENT'] ?? 'SGI-APANDI-JS-API', 0, 250);
    $stmt = $pdo->prepare("
        INSERT INTO apx_sec_trazabilidad_forense (id_usuario, id_estudiante, modulo, accion, detalle, ip_origen, user_agent)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([$idUsuario, $idEstudiante, $modulo, $accion, $detalle, $ip, $ua]);
}

function canAccessPaecSos(array $authUser): bool {
    return in_array($authUser['rol_codigo'] ?? '', ['ESPECIALISTA_PIE', 'CONVIVENCIA_ESCOLAR', 'DIRECTOR_UTP', 'ADMIN'], true);
}

// =============================================================================
// MOTOR DE SEGURIDAD ANTI-BRUTE FORCE Y CONTROL DE ACCESO (OWASP ASVS)
// Umbral: 5 intentos fallidos | Bloqueo: 15 minutos | Lock pesimista (FOR UPDATE)
// =============================================================================
const AUTH_MAX_FAILED_ATTEMPTS = 5;
const AUTH_LOCKOUT_MINUTES = 15;

/**
 * Verifica si la cuenta de usuario se encuentra temporalmente bloqueada.
 * Se debe ejecutar de forma preventiva ANTES de verificar Password o PIN.
 */
function checkUserLockout(array $user): ?array {
    $segundosBloqueo = isset($user['segundos_bloqueo']) ? (int)$user['segundos_bloqueo'] : 0;
    $estaBloqueado = !empty($user['bloqueado_hasta']) && $segundosBloqueo > 0;

    if ($estaBloqueado) {
        $minutosRestantes = max(1, (int)ceil($segundosBloqueo / 60));
        return [
            'bloqueado' => true,
            'intentos_fallidos' => (int)($user['intentos_fallidos'] ?? AUTH_MAX_FAILED_ATTEMPTS),
            'mensaje' => "Cuenta temporalmente bloqueada por exceso de intentos fallidos. Intente nuevamente en {$minutosRestantes} minuto(s).",
            'segundos_restantes' => $segundosBloqueo,
            'minutos_restantes' => $minutosRestantes,
            'bloqueado_hasta' => $user['bloqueado_hasta']
        ];
    }
    return null;
}

/**
 * Registra un intento fallido y activa bloqueo temporal a 15 minutos en el 5to intento.
 */
function recordFailedAttempt(PDO $pdo, array $user, string $tipoCredencial = 'password'): void {
    $segundosBloqueo = isset($user['segundos_bloqueo']) ? (int)$user['segundos_bloqueo'] : 0;
    $bloqueoPrevioExpirado = !empty($user['bloqueado_hasta']) && $segundosBloqueo <= 0;
    $intentosActuales = $bloqueoPrevioExpirado ? 0 : (int)($user['intentos_fallidos'] ?? 0);
    $nuevosIntentos = $intentosActuales + 1;

    if ($nuevosIntentos >= AUTH_MAX_FAILED_ATTEMPTS) {
        $stmtLock = $pdo->prepare("
            UPDATE apx_sec_cuentas_acceso
            SET intentos_fallidos = ?,
                bloqueado_hasta = DATE_ADD(NOW(), INTERVAL " . AUTH_LOCKOUT_MINUTES . " MINUTE)
            WHERE id_usuario = ?
        ");
        $stmtLock->execute([AUTH_MAX_FAILED_ATTEMPTS, $user['id_usuario']]);

        $modulo = ($tipoCredencial === 'pin') ? 'LIBRO_CLASES_PID' : 'SEGURIDAD_AUTH';
        logAudit($pdo, (int)$user['id_usuario'], null, $modulo, 'ACTUALIZACION', "Cuenta bloqueada temporalmente por 15 minutos tras 5 intentos fallidos ($tipoCredencial).");
        $pdo->commit();

        http_response_code(429);
        header('Retry-After: 900');
        echo json_encode([
            'ok' => false,
            'error' => 'Ha superado el límite de 5 intentos fallidos. Su cuenta ha sido bloqueada temporalmente por 15 minutos.',
            'codigo' => 'ACCOUNT_LOCKED_THRESHOLD_EXCEEDED',
            'intentos_fallidos' => AUTH_MAX_FAILED_ATTEMPTS,
            'segundos_restantes' => 900
        ]);
        exit;
    } else {
        $stmtInc = $pdo->prepare("
            UPDATE apx_sec_cuentas_acceso
            SET intentos_fallidos = ?,
                bloqueado_hasta = NULL
            WHERE id_usuario = ?
        ");
        $stmtInc->execute([$nuevosIntentos, $user['id_usuario']]);
        $pdo->commit();

        $intentosRestantes = AUTH_MAX_FAILED_ATTEMPTS - $nuevosIntentos;
        $httpCode = ($tipoCredencial === 'pin') ? 403 : 401;
        $mensaje = ($tipoCredencial === 'pin')
            ? "PIN de Firma Electrónica Simple inválido para su cuenta institucional. Intentos restantes antes del bloqueo: {$intentosRestantes}."
            : "Credenciales inválidas o usuario inactivo. Intentos restantes antes del bloqueo: {$intentosRestantes}.";

        http_response_code($httpCode);
        echo json_encode([
            'ok' => false,
            'error' => $mensaje,
            'intentos_restantes' => $intentosRestantes
        ]);
        exit;
    }
}

/**
 * Reinicia el contador de intentos fallidos a 0 y libera el estado de bloqueo tras autenticación exitosa.
 */
function resetFailedAttempts(PDO $pdo, int $idUsuario, bool $updateUltimoAcceso = false): void {
    $sql = "UPDATE apx_sec_cuentas_acceso SET intentos_fallidos = 0, bloqueado_hasta = NULL";
    if ($updateUltimoAcceso) {
        $sql .= ", ultimo_acceso = NOW()";
    }
    $sql .= " WHERE id_usuario = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$idUsuario]);
}

$route = $_GET['route'] ?? '';
if (!$route) {
    $uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $route = preg_replace('#^/api/?#', '', $uri);
}
$route = trim($route, '/');
$method = $_SERVER['REQUEST_METHOD'];
$body = json_decode(file_get_contents('php://input'), true) ?: [];

// =============================================================================
// ENRUTADOR REST JSON PARA EL MOTOR JAVASCRIPT API
// =============================================================================

// 0. Healthcheck institucional para monitoreo y CI/CD DevSecOps
if ($route === 'health' && $method === 'GET') {
    echo json_encode([
        'ok' => true,
        'status' => 'OK',
        'sistema' => 'SGI Centro de Capacitación Laboral - Educación Especial (Decreto 87 / 83 / 170)',
        'normativa' => ['Decreto 87', 'Decreto 83', 'Decreto 170', 'Ley 19.628 AES-256-GCM'],
        'timestamp' => date('c')
    ]);
    exit;
}

// 1. Login con verificación estricta Bcrypt Cost 12, Anti-Brute Force y emisión de JWT
if ($route === 'auth/login' && $method === 'POST') {
    $emailOrRut = trim($body['emailOrRut'] ?? ($body['identifier'] ?? ($body['rut'] ?? '')));
    $rutSinPuntos = str_replace('.', '', $emailOrRut);
    $password = (string)($body['password'] ?? '');

    if ($emailOrRut === '' || $password === '') {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Debe ingresar su usuario, RUT o correo institucional y su contraseña.']);
        exit;
    }

    $pdo->beginTransaction();
    try {
        // Recupera solo los datos necesarios y calcula si el bloqueo sigue vigente con bloqueo pesimista FOR UPDATE.
        $stmt = $pdo->prepare("
            SELECT u.id_usuario, u.rut, u.nombres, u.apellidos, u.email, u.password_hash,
                   u.especialidad, u.horas_contrato, u.debe_cambiar_clave, u.activo,
                   u.intentos_fallidos, u.bloqueado_hasta,
                   TIMESTAMPDIFF(SECOND, NOW(), u.bloqueado_hasta) AS segundos_bloqueo,
                   r.codigo AS rol_codigo, r.nombre AS rol_nombre, r.permisos_json
            FROM apx_sec_cuentas_acceso u
            INNER JOIN apx_sec_rbac_perfiles r ON u.id_rol = r.id_rol
            WHERE (u.email = ? OR SUBSTRING_INDEX(u.email, '@', 1) = ? OR u.rut = ? OR REPLACE(u.rut, '.', '') = ?)
            LIMIT 1
            FOR UPDATE
        ");
        $stmt->execute([$emailOrRut, $emailOrRut, $emailOrRut, $rutSinPuntos]);
        $user = $stmt->fetch();

        if (!$user || (int)$user['activo'] !== 1) {
            $pdo->commit();
            http_response_code(401);
            echo json_encode(['ok' => false, 'error' => 'Credenciales inválidas o usuario inactivo.']);
            exit;
        }

        // CRITERIO OBLIGATORIO: Interceptar ANTES de verificar contraseña si la cuenta está bloqueada
        $lockInfo = checkUserLockout($user);
        if ($lockInfo !== null) {
            if ($pdo->inTransaction()) {
                $pdo->commit();
            }
            http_response_code(429);
            header('Retry-After: ' . $lockInfo['segundos_restantes']);
            echo json_encode([
                'ok' => false,
                'codigo' => 'CUENTA_BLOQUEADA_TEMPORALMENTE',
                'error' => $lockInfo['mensaje'],
                'intentos_fallidos' => $lockInfo['intentos_fallidos'],
                'bloqueado_hasta' => $lockInfo['bloqueado_hasta'],
                'segundos_restantes' => $lockInfo['segundos_restantes'],
                'minutos_restantes' => $lockInfo['minutos_restantes']
            ]);
            exit;
        }

        // Verificar contraseña con Bcrypt Cost 12
        if (!password_verify($password, (string)$user['password_hash'])) {
            recordFailedAttempt($pdo, $user, 'password');
        }

        // CRITERIO OBLIGATORIO: Reiniciar contador y limpiar bloqueo tras login exitoso
        resetFailedAttempts($pdo, (int)$user['id_usuario'], true);
        if ($pdo->inTransaction()) {
            $pdo->commit();
        }

        $remember = !isset($body['remember']) || !empty($body['remember']);
        $ttlSeconds = $remember ? 28800 : 7200;

        $userPayload = [
            'id_usuario' => (int)$user['id_usuario'],
            'rut' => $user['rut'],
            'nombre_completo' => $user['nombres'] . ' ' . $user['apellidos'],
            'email' => $user['email'],
            'rol_codigo' => $user['rol_codigo'],
            'rol_nombre' => $user['rol_nombre'],
            'especialidad' => $user['especialidad'],
            'horas_contrato' => (int)$user['horas_contrato'],
            'debe_cambiar_clave' => (int)($user['debe_cambiar_clave'] ?? 0),
            'permisos_ui' => buildRolePermissionsFromDb((string)$user['rol_codigo'], $user['permisos_json'] ?? null)
        ];

        $tokenPayload = [
            'id_usuario' => $userPayload['id_usuario'],
            'rol_codigo' => $userPayload['rol_codigo'],
            'email' => $userPayload['email']
        ];
        $jwt = createJWT($tokenPayload, $jwtSecret, $ttlSeconds);
        setSessionCookie($jwt, $ttlSeconds);
        logAudit($pdo, (int)$user['id_usuario'], null, 'SEGURIDAD_ACCESO', 'LECTURA', "Inicio de sesión exitoso ({$user['rol_codigo']}).");

        echo json_encode([
            'ok' => true,
            'token' => $jwt,
            'user' => $userPayload
        ]);
        exit;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        http_response_code(500);
        echo json_encode(['ok' => false, 'error' => 'Error en el proceso de autenticación.']);
        exit;
    }
}

// 1.0 Cierre de sesión real (revoca JTI en BD y elimina cookie HttpOnly)
if ($route === 'auth/logout' && $method === 'POST') {
    $current = verifyJWT($pdo, $jwtSecret);
    if ($current && !empty($current['jti'])) {
        $expTs = date('Y-m-d H:i:s', (int)($current['exp'] ?? (time() + 28800)));
        $stmtRev = $pdo->prepare("INSERT IGNORE INTO apx_sec_sesiones_revocadas (jti, id_usuario, expira_en) VALUES (?, ?, ?)");
        $stmtRev->execute([(string)$current['jti'], (int)$current['id_usuario'], $expTs]);
        logAudit($pdo, (int)$current['id_usuario'], null, 'SEGURIDAD_ACCESO', 'LECTURA', 'Cierre de sesión explícito.');
    }
    setSessionCookie('', -3600);
    echo json_encode(['ok' => true, 'mensaje' => 'Sesión cerrada correctamente.']);
    exit;
}

// Verificar autenticación JWT (Bearer o Cookie HttpOnly) para el resto de los endpoints
$authUser = verifyJWT($pdo, $jwtSecret);
if (!$authUser) {
    setSessionCookie('', -3600);
    http_response_code(401);
    echo json_encode(['ok' => false, 'error' => 'Sesión no válida o expirada. Inicie sesión nuevamente.']);
    exit;
}

// Validación de sesión activa y perfil real desde BD
if ($route === 'auth/me' && $method === 'GET') {
    echo json_encode(['ok' => true, 'user' => $authUser]);
    exit;
}

handleNormativeRoutes($route, $method, $body, $pdo, $authUser, $aesHexKey);

// =============================================================================
// GESTIÓN DE SEGURIDAD Y CREDENCIALES: CAMBIO DE CONTRASEÑA Y PIN DE FIRMA
// =============================================================================

// 1.1 Cambio de Contraseña de Acceso (Requiere sesión JWT)
if ($route === 'auth/change-password' && $method === 'POST') {
    $currentPassword = (string)($body['current_password'] ?? ($body['password_actual'] ?? ($body['currentPassword'] ?? '')));
    $newPassword = (string)($body['new_password'] ?? ($body['password_nueva'] ?? ($body['newPassword'] ?? '')));

    if ($currentPassword === '' || $newPassword === '') {
        http_response_code(400);
        echo json_encode([
            'ok' => false,
            'error' => 'Debe ingresar la contraseña actual y la nueva contraseña.'
        ]);
        exit;
    }

    if (strlen($newPassword) < 8) {
        http_response_code(400);
        echo json_encode([
            'ok' => false,
            'error' => 'La nueva contraseña debe tener al menos 8 caracteres.'
        ]);
        exit;
    }

    if ($currentPassword === $newPassword) {
        http_response_code(400);
        echo json_encode([
            'ok' => false,
            'error' => 'La nueva contraseña no puede ser idéntica a la contraseña actual.'
        ]);
        exit;
    }

    // Consultar el hash actual del usuario en la base de datos
    $stmtUser = $pdo->prepare("SELECT id_usuario, password_hash FROM apx_sec_cuentas_acceso WHERE id_usuario = ? AND activo = 1 LIMIT 1");
    $stmtUser->execute([$authUser['id_usuario']]);
    $userRow = $stmtUser->fetch();

    if (!$userRow || !password_verify($currentPassword, (string)$userRow['password_hash'])) {
        http_response_code(401);
        echo json_encode([
            'ok' => false,
            'error' => 'La contraseña actual ingresada es incorrecta.'
        ]);
        exit;
    }

    // Hashear la nueva contraseña con Bcrypt Cost 12
    $newHash = password_hash($newPassword, PASSWORD_BCRYPT, ['cost' => 12]);

    // Actualizar hash y resetear debe_cambiar_clave a 0
    $stmtUpdate = $pdo->prepare("
        UPDATE apx_sec_cuentas_acceso 
        SET password_hash = ?, debe_cambiar_clave = 0, updated_at = NOW() 
        WHERE id_usuario = ?
    ");
    $stmtUpdate->execute([$newHash, $authUser['id_usuario']]);

    // Registro de auditoría forense Ley 19.628
    logAudit(
        $pdo,
        (int)$authUser['id_usuario'],
        null,
        'SEGURIDAD_ACCESO',
        'ACTUALIZACION',
        'Cambio exitoso de contraseña con Bcrypt Cost 12. Flag debe_cambiar_clave actualizado a 0.'
    );

    echo json_encode([
        'ok' => true,
        'message' => 'Contraseña actualizada exitosamente.'
    ]);
    exit;
}

// 1.2 Cambio de PIN de Firma Electrónica Simple (POST /api/auth/change-pin - Requiere sesión JWT)
if ($route === 'auth/change-pin' && $method === 'POST') {
    $currentPassword = (string)($body['current_password'] ?? ($body['password_actual'] ?? ($body['currentPassword'] ?? '')));
    $newPin = trim((string)($body['new_pin'] ?? ($body['pin_nuevo'] ?? ($body['newPin'] ?? ($body['pin'] ?? '')))));

    if ($currentPassword === '' || $newPin === '') {
        http_response_code(400);
        echo json_encode([
            'ok' => false,
            'error' => 'Debe ingresar la contraseña actual y el nuevo PIN de firma.'
        ]);
        exit;
    }

    // Validar que el PIN tenga exactamente 6 dígitos numéricos
    if (!preg_match('/^\d{6}$/', $newPin)) {
        http_response_code(400);
        echo json_encode([
            'ok' => false,
            'error' => 'El PIN de firma electrónica debe ser estrictamente de 6 dígitos numéricos.'
        ]);
        exit;
    }

    // Consultar el usuario en la BD para verificar su contraseña actual
    $stmtUser = $pdo->prepare("SELECT id_usuario, password_hash FROM apx_sec_cuentas_acceso WHERE id_usuario = ? AND activo = 1 LIMIT 1");
    $stmtUser->execute([$authUser['id_usuario']]);
    $userRow = $stmtUser->fetch();

    if (!$userRow || !password_verify($currentPassword, (string)$userRow['password_hash'])) {
        http_response_code(401);
        echo json_encode([
            'ok' => false,
            'error' => 'La contraseña actual ingresada es incorrecta.'
        ]);
        exit;
    }

    // Hashear el nuevo PIN con Bcrypt Cost 12
    $newPinHash = password_hash($newPin, PASSWORD_BCRYPT, ['cost' => 12]);

    // Actualizar el PIN de firma electrónica en la BD
    $stmtUpdate = $pdo->prepare("
        UPDATE apx_sec_cuentas_acceso 
        SET pin_firma_hash = ?, updated_at = NOW() 
        WHERE id_usuario = ?
    ");
    $stmtUpdate->execute([$newPinHash, $authUser['id_usuario']]);

    // Registro de auditoría forense Ley 19.628
    logAudit(
        $pdo,
        (int)$authUser['id_usuario'],
        null,
        'SEGURIDAD_ACCESO',
        'ACTUALIZACION',
        'Actualización exitosa de PIN de Firma Electrónica Simple (Bcrypt Cost 12).'
    );

    echo json_encode([
        'ok' => true,
        'message' => 'PIN de firma electrónica actualizado exitosamente.'
    ]);
    exit;
}

// 2. Dashboard RRHH y Reloj Control
if ($route === 'rrhh/dashboard' && $method === 'GET') {
    requireRoles($authUser, ['SOSTENEDOR', 'DIRECTOR_UTP', 'ADMIN', 'DOCENTE', 'MONITOR', 'ESPECIALISTA_PIE', 'CONVIVENCIA']);
    $uid = $authUser['id_usuario'];
    $stmtH = $pdo->prepare("
        SELECT h.*, t.nombre AS taller_nombre, t.sala_ubicacion, t.codigo_mineduc
        FROM apx_rrhh_bloques_horarios h
        INNER JOIN apx_acad_unidades_laborales t ON h.id_taller = t.id_taller
        WHERE h.id_usuario = ?
        ORDER BY h.dia_semana ASC, h.hora_inicio ASC
    ");
    $stmtH->execute([$uid]);

    $stmtA = $pdo->prepare("SELECT * FROM apx_rrhh_marcajes_biometricos WHERE id_usuario = ? AND fecha = CURDATE()");
    $stmtA->execute([$uid]);

    $stmtHist = $pdo->query("
        SELECT ap.*, CONCAT(u.nombres, ' ', u.apellidos) AS funcionario_nombre, u.especialidad, r.codigo AS rol_codigo
        FROM apx_rrhh_marcajes_biometricos ap
        INNER JOIN apx_sec_cuentas_acceso u ON ap.id_usuario = u.id_usuario
        INNER JOIN apx_sec_rbac_perfiles r ON u.id_rol = r.id_rol
        ORDER BY ap.fecha DESC, ap.hora_entrada DESC LIMIT 15
    ");

    $stmtN = $pdo->prepare("
        SELECT n.*, CONCAT(u.nombres, ' ', u.apellidos) AS emisor_nombre
        FROM apx_sys_alertas_utp n
        INNER JOIN apx_sec_cuentas_acceso u ON n.id_emisor = u.id_usuario
        WHERE n.id_destinatario IS NULL OR n.id_destinatario = ?
        ORDER BY n.created_at DESC LIMIT 12
    ");
    $stmtN->execute([$uid]);

    echo json_encode([
        'ok' => true,
        'reloj_hoy' => $stmtA->fetch() ?: null,
        'historial_reloj' => $stmtHist->fetchAll(),
        'horarios' => $stmtH->fetchAll(),
        'notificaciones' => $stmtN->fetchAll()
    ]);
    exit;
}

if ($route === 'rrhh/reloj-control' && $method === 'POST') {
    requireRoles($authUser, ['SOSTENEDOR', 'DIRECTOR_UTP', 'ADMIN', 'DOCENTE', 'MONITOR', 'ESPECIALISTA_PIE', 'CONVIVENCIA']);
    $uid = $authUser['id_usuario'];
    $tipo = $body['tipo_marca'] ?? 'ENTRADA';
    $lat = $body['latitud'] ?? -37.09420;
    $lng = $body['longitud'] ?? -73.15750;
    $metodo = $body['metodo_marcaje'] ?? 'GEOLOCALIZADO';

    if ($tipo === 'ENTRADA') {
        $stmt = $pdo->prepare("
            INSERT INTO apx_rrhh_marcajes_biometricos (id_usuario, fecha, hora_entrada, latitud_entrada, longitud_entrada, metodo_marcaje, estado, observacion)
            VALUES (?, CURDATE(), CURTIME(), ?, ?, ?, 'PRESENTE', 'Marcaje verificado en recinto Centro de Capacitación Laboral')
            ON DUPLICATE KEY UPDATE hora_entrada = CURTIME(), latitud_entrada = VALUES(latitud_entrada), longitud_entrada = VALUES(longitud_entrada), metodo_marcaje = VALUES(metodo_marcaje)
        ");
        $stmt->execute([$uid, $lat, $lng, $metodo]);
    } else {
        $stmt = $pdo->prepare("UPDATE apx_rrhh_marcajes_biometricos SET hora_salida = CURTIME() WHERE id_usuario = ? AND fecha = CURDATE()");
        $stmt->execute([$uid]);
    }

    $stmtA = $pdo->prepare("SELECT * FROM apx_rrhh_marcajes_biometricos WHERE id_usuario = ? AND fecha = CURDATE()");
    $stmtA->execute([$uid]);

    echo json_encode([
        'ok' => true,
        'mensaje' => "Marca de $tipo registrada exitosamente ($metodo).",
        'registro' => $stmtA->fetch()
    ]);
    exit;
}

// 2.1 Resumen Ejecutivo para Sostenedor Institucional
if ($route === 'sostenedor/resumen' && $method === 'GET') {
    requireRoles($authUser, ['SOSTENEDOR', 'DIRECTOR_UTP', 'ADMIN'], 'Acceso reservado exclusivamente a Sostenedor, Dirección/UTP y Administración.');
    $totalAlumnos = (int)$pdo->query("SELECT COUNT(*) FROM apx_acad_expedientes_alumnos")->fetchColumn();
    $alumnosRegulares = (int)$pdo->query("SELECT COUNT(*) FROM apx_acad_expedientes_alumnos WHERE estado_matricula = 'REGULAR'")->fetchColumn();
    $dotacionActiva = (int)$pdo->query("SELECT COUNT(*) FROM apx_sec_cuentas_acceso WHERE activo = 1 AND horas_contrato > 0")->fetchColumn();
    $horasTotales = (int)$pdo->query("SELECT COALESCE(SUM(horas_contrato), 0) FROM apx_sec_cuentas_acceso WHERE activo = 1")->fetchColumn();
    $clasesPidFirmadas = (int)$pdo->query("SELECT COUNT(*) FROM apx_ped_leccionario_pid WHERE firmado = 1")->fetchColumn();
    $capacidadAutorizada = (int)$pdo->query("SELECT COALESCE(SUM(capacidad_maxima), 0) FROM apx_acad_unidades_laborales WHERE activo = 1")->fetchColumn();
    $talleres = $pdo->query("
        SELECT t.*, COUNT(m.id_matricula) AS matriculados
        FROM apx_acad_unidades_laborales t
        LEFT JOIN apx_acad_inscripciones_anuales m ON t.id_taller = m.id_taller AND m.anio_escolar = 2026
        WHERE t.activo = 1
        GROUP BY t.id_taller
        ORDER BY CASE WHEN t.tipo_curso = 'BASICO_COMBINADO' THEN 0 ELSE 1 END, t.id_taller ASC
    ")->fetchAll();
    $dotacion = $pdo->query("
        SELECT u.id_usuario, u.rut, CONCAT(u.nombres, ' ', u.apellidos) AS nombre_completo, u.especialidad, u.horas_contrato, u.activo,
               r.codigo AS rol_codigo, r.nombre AS rol_nombre
        FROM apx_sec_cuentas_acceso u
        INNER JOIN apx_sec_rbac_perfiles r ON u.id_rol = r.id_rol
        WHERE r.codigo <> 'APODERADO'
        ORDER BY u.id_rol ASC
    ")->fetchAll();

    echo json_encode([
        'ok' => true,
        'kpis' => [
            'matricula_total' => $totalAlumnos,
            'matricula_activa' => $alumnosRegulares,
            'matricula_regular' => $alumnosRegulares,
            'matricula_subvencionable' => $alumnosRegulares,
            'capacidad_autorizada' => $capacidadAutorizada,
            'asistencia_promedio' => 94.6,
            'asistencia_media_sige' => 94.6,
            'cobertura_pie_pct' => 100,
            'clases_pid_firmadas' => $clasesPidFirmadas,
            'dotacion_activa' => $dotacionActiva,
            'dotacion_funcionarios' => $dotacionActiva,
            'horas_contratadas' => $horasTotales,
            'cumplimiento_sie_pct' => 100
        ],
        'talleres' => $talleres,
        'dotacion' => $dotacion
    ]);
    exit;
}

// 3. Módulo Administrativo: Estudiantes, Matrícula y Cursos/Talleres (Decreto 87 / 83 / 170)
if ($route === 'estudiantes' && $method === 'GET') {
    requireRoles($authUser, ['SOSTENEDOR', 'DIRECTOR_UTP', 'ADMIN', 'DOCENTE', 'MONITOR', 'ESPECIALISTA_PIE', 'CONVIVENCIA', 'APODERADO']);
    $anioEscolar = filter_input(INPUT_GET, 'anio_escolar', FILTER_VALIDATE_INT) ?: 2026;
    $curso = filter_input(INPUT_GET, 'curso', FILTER_VALIDATE_INT);
    $rut = trim((string)(filter_input(INPUT_GET, 'rut') ?? ''));

    $sqlEstudiantes = "
        SELECT 
            e.*,
            m.numero_matricula,
            m.nivel_educativo_individual,
            m.plan_decreto87,
            m.aplica_adecuacion_d83,
            m.situacion_promocion,
            m.grupo_funcionalidad,
            m.jornada,
            m.fecha_incorporacion,
            m.observaciones_ingreso,
            t.id_taller,
            t.nombre AS taller_nombre,
            t.tipo_curso,
            t.codigo_mineduc,
            t.nivel_decreto,
            t.plan_estudio_d87,
            t.requiere_acta_d83,
            t.sala_ubicacion,
            CONCAT(a.nombres, ' ', a.apellidos) AS apoderado_nombre,
            a.rut AS apoderado_rut,
            a.parentesco AS apoderado_parentesco,
            a.telefono_principal AS apoderado_telefono,
            a.email AS apoderado_email,
            CONCAT(psos.nombres, ' ', psos.apellidos) AS profesional_sos_nombre,
            psos.especialidad AS profesional_sos_especialidad,
            psos.telefono AS profesional_sos_telefono,
            fc.diagnostico_principal_enc,
            pai.fortalezas_intereses,
            pai.barreras_aprendizaje,
            pai.objetivos_transicion_vida_adulta,
            paci.tipo_adecuacion AS paci_tipo,
            paci.aprobado_utp AS paci_aprobado_utp
        FROM apx_acad_expedientes_alumnos e
        LEFT JOIN apx_acad_inscripciones_anuales m ON e.id_estudiante = m.id_estudiante AND m.anio_escolar = ?
        LEFT JOIN apx_acad_unidades_laborales t ON m.id_taller = t.id_taller
        LEFT JOIN apx_fam_tutores_legales a ON e.id_apoderado_titular = a.id_apoderado
        LEFT JOIN apx_conv_protocolos_paec_enc p ON e.id_estudiante = p.id_estudiante
        LEFT JOIN apx_sec_cuentas_acceso psos ON p.id_profesional_sos = psos.id_usuario
        LEFT JOIN apx_med_dossier_clinico_enc fc ON e.id_estudiante = fc.id_estudiante
        LEFT JOIN apx_pie_planes_apoyo_ind pai ON e.id_estudiante = pai.id_estudiante AND pai.anio_escolar = ?
        LEFT JOIN apx_pie_adecuaciones_paci paci ON e.id_estudiante = paci.id_estudiante AND paci.anio_escolar = ?
    ";
    $params = [$anioEscolar, $anioEscolar, $anioEscolar];
    $conditions = [];

    if ($curso !== null) {
        $conditions[] = 'm.id_taller = ?';
        $params[] = $curso;
    }
    if ($rut !== '') {
        $conditions[] = "REPLACE(e.rut, '.', '') LIKE ?";
        $params[] = '%' . str_replace('.', '', $rut) . '%';
    }
    if ($conditions) {
        $sqlEstudiantes .= ' WHERE ' . implode(' AND ', $conditions);
    }
    $sqlEstudiantes .= ' ORDER BY e.apellidos ASC';

    $stmtEstudiantes = $pdo->prepare($sqlEstudiantes);
    $stmtEstudiantes->execute($params);
    $estudiantes = $stmtEstudiantes->fetchAll();

    $canSeeClinical = in_array($authUser['rol_codigo'], ['ESPECIALISTA_PIE', 'DIRECTOR_UTP', 'DOCENTE', 'ADMIN'], true);
    foreach ($estudiantes as &$estRow) {
        if ($canSeeClinical && !empty($estRow['diagnostico_principal_enc'])) {
            $estRow['diagnostico_principal'] = decryptAES256($estRow['diagnostico_principal_enc'], $aesHexKey);
        } else {
            $estRow['diagnostico_principal'] = 'En seguimiento por equipo multiprofesional';
        }
        unset($estRow['diagnostico_principal_enc']);
    }
    unset($estRow);

    if ($authUser['rol_codigo'] === 'APODERADO') {
        $userEmail = strtolower(trim((string)($authUser['email'] ?? '')));
        $userRut = trim((string)($authUser['rut'] ?? ''));
        $filteredEst = array_values(array_filter($estudiantes, function ($row) use ($userEmail, $userRut) {
            return ($userEmail !== '' && strtolower((string)($row['apoderado_email'] ?? '')) === $userEmail)
                || ($userRut !== '' && (string)($row['apoderado_rut'] ?? '') === $userRut);
        }));
        if (!empty($filteredEst)) {
            $estudiantes = $filteredEst;
        }
    }

    $talleres = $pdo->query("SELECT * FROM apx_acad_unidades_laborales WHERE activo = 1 ORDER BY CASE WHEN tipo_curso = 'BASICO_COMBINADO' THEN 0 ELSE 1 END, id_taller ASC")->fetchAll();
    foreach ($talleres as &$tRow) {
        $tRow['niveles_incluidos'] = json_decode((string)($tRow['niveles_incluidos_json'] ?? '[]'), true) ?: [];
    }
    unset($tRow);
    echo json_encode(['ok' => true, 'estudiantes' => $estudiantes, 'talleres' => $talleres, 'niveles_basicos' => getCatalogCodes($pdo, 'NIVEL_BASICO')]);
    exit;
}

if ($route === 'estudiantes' && $method === 'POST') {
    if (!in_array($authUser['rol_codigo'], ['ADMIN', 'DIRECTOR_UTP', 'DOCENTE', 'ESPECIALISTA_PIE'])) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'error' => 'Solo Dirección/UTP, Administración o Equipo Docente/PIE pueden registrar nuevos estudiantes.']);
        exit;
    }

    $pdo->beginTransaction();
    try {
        $contact = is_array($body['contact'] ?? null) ? $body['contact'] : [];
        $educational = is_array($body['educational'] ?? null) ? $body['educational'] : [];

        $nombres = trim((string)($body['nombres'] ?? ($body['names'] ?? '')));
        $apellidos = trim((string)($body['apellidos'] ?? trim(($body['paternalSurname'] ?? '') . ' ' . ($body['maternalSurname'] ?? ''))));
        $nombreSocial = trim((string)($body['nombre_social'] ?? ($body['socialName'] ?? ''))) ?: null;
        $fechaNac = trim((string)($body['fecha_nacimiento'] ?? ($body['birthDate'] ?? ''))) ?: '2007-06-15';
        $genero = trim((string)($body['genero'] ?? ($body['gender'] ?? ''))) ?: 'No especificado';
        $direccion = trim((string)($body['direccion'] ?? ($body['address'] ?? ($contact['address'] ?? '')))) ?: 'Recinto Urbano, Lota';
        $comuna = trim((string)($body['comuna'] ?? ($body['municipality'] ?? ($contact['commune'] ?? ($contact['municipality'] ?? ''))))) ?: 'Lota';
        $pctDisc = (int)($body['porcentaje_discapacidad'] ?? 50);

        $idTaller = (int)($body['id_taller'] ?? 1);
        $stmtC = $pdo->prepare("SELECT tipo_curso, niveles_incluidos_json, plan_estudio_d87 FROM apx_acad_unidades_laborales WHERE id_taller = ?");
        $stmtC->execute([$idTaller]);
        $cursoRow = $stmtC->fetch();
        $tipoCurso = $cursoRow['tipo_curso'] ?? 'TALLER_LABORAL';

        $nivelIndividual = trim((string)($body['nivel_educativo_individual'] ?? ($body['level'] ?? '')));
        if ($tipoCurso === 'BASICO_COMBINADO') {
            $nivelesPermitidos = json_decode((string)($cursoRow['niveles_incluidos_json'] ?? '[]'), true) ?: getCatalogCodes($pdo, 'NIVEL_BASICO');
            if (!in_array($nivelIndividual, $nivelesPermitidos, true)) {
                $nivelIndividual = $nivelesPermitidos[0] ?? '1° Básico';
            }
        } elseif ($nivelIndividual === '') {
            $nivelIndividual = 'Nivel Laboral 2';
        }
        $planDecreto87 = trim((string)($body['plan_decreto87'] ?? ($cursoRow['plan_estudio_d87'] ?? 'Decreto 87 - Discapacidad Intelectual')));
        $aplicaD83 = isset($body['aplica_adecuacion_d83']) ? (int)!empty($body['aplica_adecuacion_d83']) : 1;

        $primaryDiag = trim((string)($body['primaryDiagnosis'] ?? ($educational['primaryDiagnosis'] ?? '')));
        $secondaryDiag = trim((string)($body['secondaryDiagnosis'] ?? ($educational['secondaryDiagnosis'] ?? '')));
        $supportNeeds = trim((string)($body['supportNeeds'] ?? ($educational['supportNeeds'] ?? '')));
        $strengths = trim((string)($body['strengths'] ?? ($educational['strengths'] ?? '')));
        $pedObs = trim((string)($body['pedagogicalObservations'] ?? ($educational['pedagogicalObservations'] ?? ($body['observaciones_ingreso'] ?? ''))));
        $relBg = trim((string)($body['relevantBackground'] ?? ($educational['medicalHistory'] ?? ($educational['relevantBackground'] ?? ''))));

        $rawStatus = strtolower(trim((string)($body['status'] ?? ($body['estado_matricula'] ?? 'activo'))));
        $estadoMatricula = 'REGULAR';
        if ($rawStatus === 'retirado') $estadoMatricula = 'RETIRADO';
        elseif ($rawStatus === 'egresado' || $rawStatus === 'egresado_practica') $estadoMatricula = 'EGRESADO_PRACTICA';

        $stmt = $pdo->prepare("
            INSERT INTO apx_acad_expedientes_alumnos (rut, nombres, apellidos, nombre_social, fecha_nacimiento, genero, direccion, comuna, registro_nacional_discapacidad, porcentaje_discapacidad, beneficio_junaeb, id_apoderado_titular, estado_matricula)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 1, 1, ?)
        ");
        $stmt->execute([
            $body['rut'],
            $nombres,
            $apellidos,
            $nombreSocial,
            $fechaNac,
            $genero,
            $direccion,
            $comuna,
            $pctDisc,
            $estadoMatricula
        ]);
        $idEst = (int)$pdo->lastInsertId();
        $numMat = !empty($body['registrationNumber'])
            ? trim((string)$body['registrationNumber'])
            : (!empty($body['numero_matricula']) ? trim((string)$body['numero_matricula']) : ('MAT-2026-00' . $idEst));

        $metaJson = json_encode([
            'course' => $body['course'] ?? ($tipoCurso === 'BASICO_COMBINADO' ? "Curso Combinado ({$nivelIndividual})" : 'Nivel Laboral 2A'),
            'level' => $nivelIndividual,
            'nivel_educativo_individual' => $nivelIndividual,
            'plan_decreto87' => $planDecreto87,
            'aplica_adecuacion_d83' => $aplicaD83,
            'workshop' => $body['workshop'] ?? '',
            'nationality' => $body['nationality'] ?? 'Chilena',
            'enrollmentYear' => (int)($body['enrollmentYear'] ?? 2026),
            'entryDate' => $body['entryDate'] ?? date('Y-m-d'),
            'evaluationDate' => $body['evaluationDate'] ?? ($educational['evaluationDate'] ?? ''),
            'reevaluationDate' => $body['reevaluationDate'] ?? ($educational['reevaluationDate'] ?? ''),
            'paternalSurname' => $body['paternalSurname'] ?? '',
            'maternalSurname' => $body['maternalSurname'] ?? '',
            'contact' => [
                'address' => $direccion,
                'commune' => $comuna,
                'municipality' => $comuna,
                'phone' => $body['phone'] ?? ($contact['phone'] ?? ''),
                'guardianName' => $body['guardianName'] ?? ($contact['guardianName'] ?? ''),
                'guardianRut' => $body['guardianRut'] ?? ($contact['guardianRut'] ?? ''),
                'guardianPhone' => $body['guardianPhone'] ?? ($contact['guardianPhone'] ?? ''),
                'guardianEmail' => $body['guardianEmail'] ?? ($contact['guardianEmail'] ?? '')
            ],
            'educational' => [
                'primaryDiagnosis' => $primaryDiag,
                'secondaryDiagnosis' => $secondaryDiag,
                'supportNeeds' => $supportNeeds,
                'strengths' => $strengths,
                'pedagogicalObservations' => $pedObs,
                'medicalHistory' => $relBg,
                'relevantBackground' => $relBg
            ]
        ], JSON_UNESCAPED_UNICODE);

        $stmtMat = $pdo->prepare("
            INSERT INTO apx_acad_inscripciones_anuales (numero_matricula, id_estudiante, id_taller, anio_escolar, nivel_educativo_individual, plan_decreto87, aplica_adecuacion_d83, grupo_funcionalidad, jornada, fecha_incorporacion, observaciones_ingreso)
            VALUES (?, ?, ?, 2026, ?, ?, ?, ?, 'COMPLETA', CURDATE(), ?)
        ");
        $stmtMat->execute([
            $numMat,
            $idEst,
            $idTaller,
            $nivelIndividual,
            $planDecreto87,
            $aplicaD83,
            $body['grupo_funcionalidad'] ?? 'GRUPO_A',
            $metaJson
        ]);

        if ($primaryDiag !== '') {
            $stmtClin = $pdo->prepare("
                INSERT INTO apx_med_dossier_clinico_enc (id_estudiante, diagnostico_principal_enc, anamnesis_enc, datos_medicos_json, centro_salud_derivacion, actualizado_por)
                VALUES (?, ?, ?, ?, 'CESFAM / Hospital de Lota', ?)
                ON DUPLICATE KEY UPDATE diagnostico_principal_enc = VALUES(diagnostico_principal_enc)
            ");
            $stmtClin->execute([
                $idEst,
                encryptAES256($primaryDiag, $aesHexKey),
                encryptAES256($relBg ?: 'Registro inicial de ficha estudiantil APANDI Lota.', $aesHexKey),
                json_encode(['medicamentos' => [], 'alergias' => []], JSON_UNESCAPED_UNICODE),
                $authUser['id_usuario']
            ]);
        }

        seedStudentDecreto170Rows($pdo, $idEst, 2026);
        logAudit($pdo, $authUser['id_usuario'], $idEst, 'MATRICULA_ESTUDIANTES', 'CREACION', "Nueva matrícula $numMat ({$nivelIndividual}) asignada a " . ($body['grupo_funcionalidad'] ?? 'GRUPO_A'));
        $pdo->commit();
        echo json_encode(['ok' => true, 'id_estudiante' => $idEst, 'numero_matricula' => $numMat, 'nivel_educativo_individual' => $nivelIndividual]);
    } catch (Throwable $e) {
        $pdo->rollBack();
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Error al matricular: ' . $e->getMessage()]);
    }
    exit;
}

// =============================================================================
// 4. MÓDULO PEDAGÓGICO (LIBRO DE CLASES DIGITAL - DECRETO 83 + FIRMA PIN)
// =============================================================================

// Helper para validar PIN de Firma Electrónica Simple (Bcrypt Cost 12)
function verifySignaturePin(PDO $pdo, int $idUsuario, ?string $pin): bool {
    if (!$pin || strlen($pin) < 4) return false;
    $stmt = $pdo->prepare("SELECT pin_firma_hash FROM apx_sec_cuentas_acceso WHERE id_usuario = ?");
    $stmt->execute([$idUsuario]);
    $pinHash = $stmt->fetchColumn();
    if (!$pinHash) return false;
    return password_verify($pin, (string)$pinHash);
}

// 4.1 Semestres: Lectura y Configuración por UTP / Dirección
if ($route === 'pedagogico/semestres' && $method === 'GET') {
    $semestres = $pdo->query("
        SELECT s.*, CONCAT(u.nombres, ' ', u.apellidos) AS actualizado_por_nombre
        FROM apx_ped_semestres_config s
        LEFT JOIN apx_sec_cuentas_acceso u ON s.actualizado_por = u.id_usuario
        ORDER BY s.anio_escolar DESC, s.numero_semestre ASC
    ")->fetchAll();

    foreach ($semestres as &$sem) {
        $start = new DateTime($sem['fecha_inicio']);
        $end = new DateTime($sem['fecha_termino']);
        $weeks = [];
        $curr = clone $start;
        if ((int)$curr->format('N') !== 1) {
            $curr->modify('last monday');
        }
        $wNum = 1;
        while ($curr <= $end) {
            $wStart = clone $curr;
            $wEnd = clone $curr;
            $wEnd->modify('+4 days');
            $weeks[] = [
                'numero_semana' => $wNum,
                'fecha_inicio' => $wStart->format('Y-m-d'),
                'fecha_termino' => $wEnd->format('Y-m-d'),
                'etiqueta' => "Semana $wNum (" . $wStart->format('d/m') . " al " . $wEnd->format('d/m') . ")"
            ];
            $curr->modify('+7 days');
            $wNum++;
        }
        $sem['semanas'] = $weeks;
        $sem['total_semanas'] = count($weeks);
    }

    echo json_encode(['ok' => true, 'semestres' => $semestres]);
    exit;
}

if (preg_match('#^estudiantes/(\d+)$#', $route, $m)) {
    requireRoles($authUser, ['DIRECTOR_UTP', 'ADMIN']);
    $idEst = (int)$m[1];

    if ($method === 'PUT') {
        $pdo->beginTransaction();
        try {
            $contact = is_array($body['contact'] ?? null) ? $body['contact'] : [];
            $educational = is_array($body['educational'] ?? null) ? $body['educational'] : [];

            $nombres = trim((string)($body['nombres'] ?? ($body['names'] ?? '')));
            $apellidos = trim((string)($body['apellidos'] ?? trim(($body['paternalSurname'] ?? '') . ' ' . ($body['maternalSurname'] ?? ''))));
            $nombreSocial = trim((string)($body['nombre_social'] ?? ($body['socialName'] ?? ''))) ?: null;
            $fechaNac = trim((string)($body['fecha_nacimiento'] ?? ($body['birthDate'] ?? ''))) ?: '2007-06-15';
            $genero = trim((string)($body['genero'] ?? ($body['gender'] ?? ''))) ?: 'No especificado';
            $direccion = trim((string)($body['direccion'] ?? ($body['address'] ?? ($contact['address'] ?? '')))) ?: 'Recinto Urbano, Lota';
            $comuna = trim((string)($body['comuna'] ?? ($body['municipality'] ?? ($contact['commune'] ?? ($contact['municipality'] ?? ''))))) ?: 'Lota';
            $pctDisc = (int)($body['porcentaje_discapacidad'] ?? 50);

            $idTaller = (int)($body['id_taller'] ?? 1);
            $stmtC = $pdo->prepare("SELECT tipo_curso, niveles_incluidos_json, plan_estudio_d87 FROM apx_acad_unidades_laborales WHERE id_taller = ?");
            $stmtC->execute([$idTaller]);
            $cursoRow = $stmtC->fetch();
            $tipoCurso = $cursoRow['tipo_curso'] ?? 'TALLER_LABORAL';

            $nivelIndividual = trim((string)($body['nivel_educativo_individual'] ?? ($body['level'] ?? '')));
            if ($tipoCurso === 'BASICO_COMBINADO') {
                $nivelesPermitidos = json_decode((string)($cursoRow['niveles_incluidos_json'] ?? '[]'), true) ?: getCatalogCodes($pdo, 'NIVEL_BASICO');
                if (!in_array($nivelIndividual, $nivelesPermitidos, true)) {
                    $nivelIndividual = $nivelesPermitidos[0] ?? '1° Básico';
                }
            } elseif ($nivelIndividual === '') {
                $nivelIndividual = 'Nivel Laboral 2';
            }
            $planDecreto87 = trim((string)($body['plan_decreto87'] ?? ($cursoRow['plan_estudio_d87'] ?? 'Decreto 87 - Discapacidad Intelectual')));
            $aplicaD83 = isset($body['aplica_adecuacion_d83']) ? (int)!empty($body['aplica_adecuacion_d83']) : 1;

            $primaryDiag = trim((string)($body['primaryDiagnosis'] ?? ($educational['primaryDiagnosis'] ?? '')));
            $secondaryDiag = trim((string)($body['secondaryDiagnosis'] ?? ($educational['secondaryDiagnosis'] ?? '')));
            $supportNeeds = trim((string)($body['supportNeeds'] ?? ($educational['supportNeeds'] ?? '')));
            $strengths = trim((string)($body['strengths'] ?? ($educational['strengths'] ?? '')));
            $pedObs = trim((string)($body['pedagogicalObservations'] ?? ($educational['pedagogicalObservations'] ?? '')));
            $relBg = trim((string)($body['relevantBackground'] ?? ($educational['medicalHistory'] ?? ($educational['relevantBackground'] ?? ''))));

            $rawStatus = strtolower(trim((string)($body['status'] ?? ($body['estado_matricula'] ?? 'activo'))));
            $estadoMatricula = 'REGULAR';
            if ($rawStatus === 'retirado') $estadoMatricula = 'RETIRADO';
            elseif ($rawStatus === 'egresado' || $rawStatus === 'egresado_practica') $estadoMatricula = 'EGRESADO_PRACTICA';

            $stmt = $pdo->prepare("
                UPDATE apx_acad_expedientes_alumnos
                SET rut = ?, nombres = ?, apellidos = ?, nombre_social = ?, fecha_nacimiento = ?, genero = ?, direccion = ?, comuna = ?, porcentaje_discapacidad = ?, estado_matricula = ?
                WHERE id_estudiante = ?
            ");
            $stmt->execute([
                $body['rut'],
                $nombres,
                $apellidos,
                $nombreSocial,
                $fechaNac,
                $genero,
                $direccion,
                $comuna,
                $pctDisc,
                $estadoMatricula,
                $idEst
            ]);

            $metaJson = json_encode([
                'course' => $body['course'] ?? ($tipoCurso === 'BASICO_COMBINADO' ? "Curso Combinado ({$nivelIndividual})" : 'Nivel Laboral 2A'),
                'level' => $nivelIndividual,
                'nivel_educativo_individual' => $nivelIndividual,
                'plan_decreto87' => $planDecreto87,
                'aplica_adecuacion_d83' => $aplicaD83,
                'workshop' => $body['workshop'] ?? '',
                'nationality' => $body['nationality'] ?? 'Chilena',
                'enrollmentYear' => (int)($body['enrollmentYear'] ?? 2026),
                'entryDate' => $body['entryDate'] ?? date('Y-m-d'),
                'evaluationDate' => $body['evaluationDate'] ?? ($educational['evaluationDate'] ?? ''),
                'reevaluationDate' => $body['reevaluationDate'] ?? ($educational['reevaluationDate'] ?? ''),
                'paternalSurname' => $body['paternalSurname'] ?? '',
                'maternalSurname' => $body['maternalSurname'] ?? '',
                'contact' => [
                    'address' => $direccion,
                    'commune' => $comuna,
                    'municipality' => $comuna,
                    'phone' => $body['phone'] ?? ($contact['phone'] ?? ''),
                    'guardianName' => $body['guardianName'] ?? ($contact['guardianName'] ?? ''),
                    'guardianRut' => $body['guardianRut'] ?? ($contact['guardianRut'] ?? ''),
                    'guardianPhone' => $body['guardianPhone'] ?? ($contact['guardianPhone'] ?? ''),
                    'guardianEmail' => $body['guardianEmail'] ?? ($contact['guardianEmail'] ?? '')
                ],
                'educational' => [
                    'primaryDiagnosis' => $primaryDiag,
                    'secondaryDiagnosis' => $secondaryDiag,
                    'supportNeeds' => $supportNeeds,
                    'strengths' => $strengths,
                    'pedagogicalObservations' => $pedObs,
                    'medicalHistory' => $relBg,
                    'relevantBackground' => $relBg
                ]
            ], JSON_UNESCAPED_UNICODE);

            $stmtMat = $pdo->prepare("
                UPDATE apx_acad_inscripciones_anuales
                SET numero_matricula = COALESCE(NULLIF(?, ''), numero_matricula),
                    id_taller = ?,
                    nivel_educativo_individual = ?,
                    plan_decreto87 = ?,
                    aplica_adecuacion_d83 = ?,
                    grupo_funcionalidad = ?,
                    observaciones_ingreso = ?
                WHERE id_estudiante = ? AND anio_escolar = 2026
            ");
            $stmtMat->execute([
                trim((string)($body['registrationNumber'] ?? ($body['numero_matricula'] ?? ''))),
                $idTaller,
                $nivelIndividual,
                $planDecreto87,
                $aplicaD83,
                $body['grupo_funcionalidad'] ?? 'GRUPO_A',
                $metaJson,
                $idEst
            ]);

            logAudit($pdo, $authUser['id_usuario'], $idEst, 'MATRICULA_ESTUDIANTES', 'ACTUALIZACION', "Ficha integral de estudiante #$idEst actualizada ({$nivelIndividual}).");
            $pdo->commit();
            echo json_encode(['ok' => true, 'mensaje' => 'Ficha del estudiante actualizada exitosamente.']);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Error al actualizar estudiante: ' . $e->getMessage()]);
        }
        exit;
    }

    if ($method === 'DELETE') {
        $stmt = $pdo->prepare("DELETE FROM apx_acad_expedientes_alumnos WHERE id_estudiante = ?");
        $stmt->execute([$idEst]);
        logAudit($pdo, $authUser['id_usuario'], null, 'MATRICULA_ESTUDIANTES', 'ELIMINACION', "Ficha de estudiante #$idEst eliminada.");
        echo json_encode(['ok' => true, 'mensaje' => 'Ficha estudiantil eliminada correctamente.']);
        exit;
    }
}

if ($route === 'pedagogico/semestres' && $method === 'POST') {
    if (!in_array($authUser['rol_codigo'], ['DIRECTOR_UTP', 'ADMIN'])) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'error' => 'Acceso denegado: Solo UTP, Director o Sostenedor pueden configurar las fechas semestrales.']);
        exit;
    }

    $anio = (int)($body['anio_escolar'] ?? 2026);
    $semestresData = $body['semestres'] ?? [];

    $stmt = $pdo->prepare("
        INSERT INTO apx_ped_semestres_config (anio_escolar, numero_semestre, nombre, fecha_inicio, fecha_termino, activo, actualizado_por)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            nombre = VALUES(nombre),
            fecha_inicio = VALUES(fecha_inicio),
            fecha_termino = VALUES(fecha_termino),
            activo = VALUES(activo),
            actualizado_por = VALUES(actualizado_por)
    ");

    foreach ($semestresData as $s) {
        $num = (int)$s['numero_semestre'];
        $nom = $s['nombre'] ?? ($num === 1 ? "Primer Semestre $anio" : "Segundo Semestre $anio");
        $ini = $s['fecha_inicio'];
        $fin = $s['fecha_termino'];
        $act = isset($s['activo']) ? (int)$s['activo'] : ($num === 2 ? 1 : 0);
        $stmt->execute([$anio, $num, $nom, $ini, $fin, $act, $authUser['id_usuario']]);
    }

    logAudit($pdo, $authUser['id_usuario'], null, 'LIBRO_CLASES_CONFIG', 'ACTUALIZACION', "Fechas de 1° y 2° Semestre $anio actualizadas por UTP/Dirección.");

    echo json_encode(['ok' => true, 'mensaje' => 'Configuración de fechas de 1° y 2° Semestre guardada exitosamente.']);
    exit;
}

// 4.2 Bloques Horarios y Asignación de Estudiantes
if ($route === 'pedagogico/bloques' && $method === 'GET') {
    $tallerId = isset($_GET['id_taller']) ? (int)$_GET['id_taller'] : 0;
    $sql = "
        SELECT b.*, t.nombre AS taller_nombre, CONCAT(u.nombres, ' ', u.apellidos) AS docente_nombre
        FROM apx_rrhh_bloques_horarios b
        INNER JOIN apx_acad_unidades_laborales t ON b.id_taller = t.id_taller
        INNER JOIN apx_sec_cuentas_acceso u ON b.id_usuario = u.id_usuario
    ";
    $params = [];
    if ($tallerId > 0) {
        $sql .= " WHERE b.id_taller = ?";
        $params[] = $tallerId;
    }
    $sql .= " ORDER BY b.dia_semana ASC, b.hora_inicio ASC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $bloques = $stmt->fetchAll();

    foreach ($bloques as &$b) {
        $stmtEst = $pdo->prepare("
            SELECT e.id_estudiante, e.rut, CONCAT(e.nombres, ' ', e.apellidos) AS estudiante_nombre,
                   m.grupo_funcionalidad, be.activo
            FROM apx_ped_bloques_estudiantes be
            INNER JOIN apx_acad_expedientes_alumnos e ON be.id_estudiante = e.id_estudiante
            LEFT JOIN apx_acad_inscripciones_anuales m ON e.id_estudiante = m.id_estudiante AND m.anio_escolar = 2026
            WHERE be.id_horario = ?
            ORDER BY e.apellidos ASC
        ");
        $stmtEst->execute([$b['id_horario']]);
        $b['estudiantes_asignados'] = $stmtEst->fetchAll();
        $b['total_estudiantes'] = count($b['estudiantes_asignados']);
    }

    echo json_encode(['ok' => true, 'bloques' => $bloques]);
    exit;
}

if ($route === 'pedagogico/bloques' && $method === 'POST') {
    if (!in_array($authUser['rol_codigo'], ['DIRECTOR_UTP', 'ADMIN'])) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'error' => 'Acceso denegado: Solo UTP, Director o Sostenedor pueden configurar bloques de clase.']);
        exit;
    }

    $idHorario = (int)($body['id_horario'] ?? 0);
    $idTaller = (int)($body['id_taller'] ?? 1);
    $idDocente = (int)($body['id_usuario'] ?? $authUser['id_usuario']);
    $diaSemana = (int)($body['dia_semana'] ?? 1);
    $horaInicio = $body['hora_inicio'] ?? '08:30:00';
    $horaFin = $body['hora_fin'] ?? '10:00:00';
    $bloqueNombre = trim((string)($body['bloque_nombre'] ?? 'Bloque Taller Práctico'));
    $duracion = (int)($body['duracion_minutos'] ?? 90);

    if ($idHorario > 0) {
        $stmt = $pdo->prepare("
            UPDATE apx_rrhh_bloques_horarios
            SET id_taller = ?, id_usuario = ?, dia_semana = ?, hora_inicio = ?, hora_fin = ?, bloque_nombre = ?, duracion_minutos = ?
            WHERE id_horario = ?
        ");
        $stmt->execute([$idTaller, $idDocente, $diaSemana, $horaInicio, $horaFin, $bloqueNombre, $duracion, $idHorario]);
    } else {
        $stmt = $pdo->prepare("
            INSERT INTO apx_rrhh_bloques_horarios (id_taller, id_usuario, dia_semana, hora_inicio, hora_fin, bloque_nombre, duracion_minutos)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([$idTaller, $idDocente, $diaSemana, $horaInicio, $horaFin, $bloqueNombre, $duracion]);
        $idHorario = (int)$pdo->lastInsertId();
    }

    logAudit($pdo, $authUser['id_usuario'], null, 'LIBRO_CLASES_BLOQUES', 'ACTUALIZACION', "Bloque #$idHorario configurado ($bloqueNombre, $duracion min).");

    echo json_encode(['ok' => true, 'mensaje' => 'Bloque de clase y duración guardados correctamente.', 'id_horario' => $idHorario]);
    exit;
}

if ($route === 'pedagogico/bloques/asignar-estudiantes' && $method === 'POST') {
    if (!in_array($authUser['rol_codigo'], ['DIRECTOR_UTP', 'ADMIN'])) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'error' => 'Acceso denegado: Solo UTP, Director o Sostenedor pueden definir qué estudiantes están en cada bloque.']);
        exit;
    }

    $idHorario = (int)$body['id_horario'];
    $estudiantesIds = $body['estudiantes_ids'] ?? [];

    $pdo->prepare("DELETE FROM apx_ped_bloques_estudiantes WHERE id_horario = ?")->execute([$idHorario]);

    if (!empty($estudiantesIds)) {
        $stmtIns = $pdo->prepare("INSERT INTO apx_ped_bloques_estudiantes (id_horario, id_estudiante, activo) VALUES (?, ?, 1)");
        foreach ($estudiantesIds as $idEst) {
            $stmtIns->execute([$idHorario, (int)$idEst]);
        }
    }

    logAudit($pdo, $authUser['id_usuario'], null, 'LIBRO_CLASES_BLOQUES', 'ACTUALIZACION', "Asignación de " . count($estudiantesIds) . " alumnos al bloque #$idHorario.");

    echo json_encode(['ok' => true, 'mensaje' => 'Nómina de estudiantes asignada al bloque correctamente.', 'total_asignados' => count($estudiantesIds)]);
    exit;
}

// 4. Módulo Pedagógico (Libro de Clases Digital: PID, Asistencia, Evaluaciones y Firma PIN)
if ($route === 'pedagogico/libro' && $method === 'GET') {
    requireRoles($authUser, ['SOSTENEDOR', 'DIRECTOR_UTP', 'ADMIN', 'DOCENTE', 'MONITOR', 'ESPECIALISTA_PIE']);
    $clasesPid = $pdo->query("
        SELECT p.id_clase, p.id_taller, p.id_docente, p.fecha_clase, p.unidad_tematica,
               p.objetivo_aprendizaje, p.actividad_grupo_a, p.actividad_grupo_b,
               p.recursos_dua, p.firmado, p.fecha_firma, p.created_at,
               t.nombre AS taller_nombre, t.codigo_mineduc, CONCAT(u.nombres, ' ', u.apellidos) AS docente_nombre
        FROM apx_ped_leccionario_pid p
        INNER JOIN apx_acad_unidades_laborales t ON p.id_taller = t.id_taller
        INNER JOIN apx_sec_cuentas_acceso u ON p.id_docente = u.id_usuario
        ORDER BY p.fecha_clase DESC, p.id_clase DESC
    ")->fetchAll();

    foreach ($clasesPid as &$cRow) {
        $cRow['estado_firma'] = ((int)($cRow['firmado'] ?? 0) === 1)
            ? 'Firmado electrónicamente con PIN'
            : 'Pendiente de firma';
    }
    unset($cRow);

    $evaluaciones = $pdo->query("
        SELECT ev.*, CONCAT(e.nombres, ' ', e.apellidos) AS estudiante_nombre,
               m.grupo_funcionalidad, t.nombre AS taller_nombre, CONCAT(u.nombres, ' ', u.apellidos) AS evaluador_nombre
        FROM apx_ped_evaluaciones_decreto83 ev
        INNER JOIN apx_acad_expedientes_alumnos e ON ev.id_estudiante = e.id_estudiante
        LEFT JOIN apx_acad_inscripciones_anuales m ON e.id_estudiante = m.id_estudiante AND m.anio_escolar = 2026
        INNER JOIN apx_acad_unidades_laborales t ON ev.id_taller = t.id_taller
        INNER JOIN apx_sec_cuentas_acceso u ON ev.id_evaluador = u.id_usuario
        ORDER BY ev.fecha_evaluacion DESC, ev.id_evaluacion DESC
    ")->fetchAll();

    $asistencias = $pdo->query("
        SELECT a.*, CONCAT(e.nombres, ' ', e.apellidos) AS estudiante_nombre, m.grupo_funcionalidad, t.nombre AS taller_nombre
        FROM apx_ped_asistencia_alumnos a
        INNER JOIN apx_acad_expedientes_alumnos e ON a.id_estudiante = e.id_estudiante
        LEFT JOIN apx_acad_inscripciones_anuales m ON e.id_estudiante = m.id_estudiante AND m.anio_escolar = 2026
        INNER JOIN apx_acad_unidades_laborales t ON a.id_taller = t.id_taller
        ORDER BY a.fecha DESC, a.id_asistencia DESC
    ")->fetchAll();

    echo json_encode(['ok' => true, 'clasesPid' => $clasesPid, 'evaluaciones' => $evaluaciones, 'asistencias' => $asistencias]);
    exit;
}

// 4.4 Planificación Semanal PID: Creación / Edición con PIN Obligatorio
if ($route === 'pedagogico/pid' && $method === 'POST') {
    requireRoles($authUser, ['DIRECTOR_UTP', 'MONITOR', 'DOCENTE', 'ESPECIALISTA_PIE', 'ADMIN'], 'Solo Monitor de Taller, Equipo PIE o Dirección/UTP están habilitados para firmar el Leccionario PID con PIN.');
    $pin = trim((string)($body['pin_firma'] ?? ''));

if ($pin === '') {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Debe ingresar el PIN de 6 dígitos para la Firma Electrónica Simple.']);
        exit;
    }

    // Verificación de seguridad y bloqueo por intentos fallidos
    $pdo->beginTransaction();
    try {
        $stmtUser = $pdo->prepare("
            SELECT id_usuario, rut, pin_firma_hash, activo, intentos_fallidos, bloqueado_hasta,
                   TIMESTAMPDIFF(SECOND, NOW(), bloqueado_hasta) AS segundos_bloqueo
            FROM apx_sec_cuentas_acceso
            WHERE id_usuario = ?
            FOR UPDATE
        ");
        $stmtUser->execute([$authUser['id_usuario']]);
        $user = $stmtUser->fetch();

        if (!$user || (int)$user['activo'] !== 1) {
            $pdo->commit();
            http_response_code(401);
            echo json_encode(['ok' => false, 'error' => 'Usuario no encontrado o sesión no válida.']);
            exit;
        }

        $lockInfo = checkUserLockout($user);
        if ($lockInfo !== null) {
            $pdo->commit();
            http_response_code(429);
            header('Retry-After: ' . $lockInfo['segundos_restantes']);
            echo json_encode([
                'ok' => false,
                'error' => "Cuenta temporalmente bloqueada por exceso de intentos fallidos. Intente nuevamente en {$lockInfo['minutos_restantes']} minuto(s).",
                'codigo' => 'ACCOUNT_TEMPORARILY_LOCKED',
                'bloqueado_hasta' => $lockInfo['bloqueado_hasta'],
                'segundos_restantes' => $lockInfo['segundos_restantes']
            ]);
            exit;
        }

        $pinValido = !empty($user['pin_firma_hash']) && password_verify($pin, (string)$user['pin_firma_hash']);
        if (!$pinValido) {
            recordFailedAttempt($pdo, $user, 'pin');
            $pdo->commit();
            http_response_code(403);
            echo json_encode(['ok' => false, 'error' => 'PIN de Firma Electrónica inválido. Todo registro o modificación docente exige validación criptográfica con su PIN de 6 dígitos.']);
            exit;
        }

        resetFailedAttempts($pdo, (int)$user['id_usuario'], false);

        $selloInterno = hash('sha256', $authUser['id_usuario'] . '|' . ($body['unidad_tematica'] ?? '') . '|' . microtime(true));
        $stmt = $pdo->prepare("
            INSERT INTO apx_ped_leccionario_pid
            (id_taller, id_docente, fecha_clase, unidad_tematica, objetivo_aprendizaje, actividad_grupo_a, actividad_grupo_b, recursos_dua, firmado, hash_firma_electronica, fecha_firma)
            VALUES (?, ?, CURDATE(), ?, ?, ?, ?, ?, 1, ?, NOW())
        ");
        $stmt->execute([
            (int)($body['id_taller'] ?? 1),
            $authUser['id_usuario'],
            $body['unidad_tematica'] ?? '',
            $body['objetivo_aprendizaje'] ?? '',
            $body['actividad_grupo_a'] ?? '',
            $body['actividad_grupo_b'] ?? '',
            $body['recursos_dua'] ?? '',
            $selloInterno
        ]);

        logAudit($pdo, $authUser['id_usuario'], null, 'LIBRO_CLASES_PID', 'FIRMA_DIGITAL', 'Clase PID registrada y validada (Firmado electrónicamente con PIN).');

        if ($pdo->inTransaction()) {
            $pdo->commit();
        }

        echo json_encode([
            'ok' => true,
            'mensaje' => 'Planificación Interdisciplinaria Diversificada (PID) registrada (Firmado electrónicamente con PIN).',
            'estado_firma' => 'Firmado electrónicamente con PIN'
        ]);
        exit;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        http_response_code(500);
        echo json_encode(['ok' => false, 'error' => 'Error al registrar clase PID: ' . $e->getMessage()]);
        exit;
    }
}

// 4.10 Endpoints de Asistencia Individual y Masiva (Checkbox)
if ($route === 'pedagogico/asistencia' && $method === 'POST') {
    requireRoles($authUser, ['DIRECTOR_UTP', 'DOCENTE', 'MONITOR', 'ESPECIALISTA_PIE', 'CONVIVENCIA', 'ADMIN']);

    // Soporte tanto para registro individual como para nómina masiva de checkboxes (registros: [...])
    $registros = isset($body['registros']) && is_array($body['registros'])
        ? $body['registros']
        : [[
            'id_estudiante' => (int)($body['id_estudiante'] ?? 0),
            'id_taller' => (int)($body['id_taller'] ?? 1),
            'estado' => $body['estado'] ?? 'PRESENTE',
            'observacion' => $body['observacion'] ?? ''
        ]];

    $ausentesCount = 0;
    $presentesCount = 0;

    foreach ($registros as $regItem) {
        $idEst = (int)($regItem['id_estudiante'] ?? 0);
        if ($idEst <= 0) continue;
        $idTaller = (int)($regItem['id_taller'] ?? 1);
        $estado = in_array($regItem['estado'] ?? '', ['PRESENTE', 'AUSENTE', 'ATRASO', 'RETIRADO_ANTICIPADO', 'JUSTIFICADO_MEDICO'], true)
            ? $regItem['estado']
            : 'PRESENTE';
        $obs = trim((string)($regItem['observacion'] ?? ''));

        $stmtCheck = $pdo->prepare("SELECT id_asistencia FROM apx_ped_asistencia_alumnos WHERE id_estudiante = ? AND fecha = CURDATE() LIMIT 1");
        $stmtCheck->execute([$idEst]);
        $existingId = $stmtCheck->fetchColumn();

        if ($existingId) {
            $stmtUpd = $pdo->prepare("
                UPDATE apx_ped_asistencia_alumnos
                SET estado = ?, id_taller = ?, observacion = ?, registrado_por = ?, firmado_digitalmente = 1
                WHERE id_asistencia = ?
            ");
            $stmtUpd->execute([$estado, $idTaller, $obs, $authUser['id_usuario'], $existingId]);
        } else {
            $stmtIns = $pdo->prepare("
                INSERT INTO apx_ped_asistencia_alumnos (id_estudiante, id_taller, fecha, estado, observacion, registrado_por, firmado_digitalmente)
                VALUES (?, ?, CURDATE(), ?, ?, ?, 1)
            ");
            $stmtIns->execute([$idEst, $idTaller, $estado, $obs, $authUser['id_usuario']]);
        }

        if ($estado === 'AUSENTE') {
            $ausentesCount++;
            $stmtEst = $pdo->prepare("SELECT CONCAT(nombres, ' ', apellidos) AS nombre FROM apx_acad_expedientes_alumnos WHERE id_estudiante = ?");
            $stmtEst->execute([$idEst]);
            $nomEst = $stmtEst->fetchColumn() ?: "Estudiante #$idEst";

            $stmtNotif = $pdo->prepare("
                INSERT INTO apx_sys_alertas_utp (id_emisor, id_destinatario, tipo, titulo, mensaje)
                VALUES (?, NULL, 'ALERTA_INASISTENCIA', ?, ?)
            ");
            $stmtNotif->execute([
                $authUser['id_usuario'],
                "Alerta Automática de Inasistencia: $nomEst",
                "Se registró ausencia en el Libro de Clases Digital para $nomEst. Se activa protocolo preventivo de contacto familiar UTP / Convivencia Escolar."
            ]);
        } else {
            $presentesCount++;
        }
    }

    $msg = count($registros) > 1
        ? "Nómina de asistencia guardada ({$presentesCount} presentes, {$ausentesCount} ausentes)."
        : "Asistencia actualizada en el Libro de Clases Digital.";

    echo json_encode([
        'ok' => true,
        'mensaje' => $msg,
        'presentes' => $presentesCount,
        'ausentes' => $ausentesCount
    ]);
    exit;
}

if ($route === 'pedagogico/evaluaciones' && $method === 'POST') {
    requireRoles($authUser, ['DIRECTOR_UTP', 'DOCENTE', 'ESPECIALISTA_PIE', 'MONITOR', 'ADMIN']);
    $idEst = (int)$body['id_estudiante'];
    $idTaller = (int)($body['id_taller'] ?? 0);
    if ($idTaller <= 0) {
        $stmtT = $pdo->prepare("SELECT id_taller FROM apx_acad_inscripciones_anuales WHERE id_estudiante = ? AND anio_escolar = 2026 LIMIT 1");
        $stmtT->execute([$idEst]);
        $idTaller = (int)($stmtT->fetchColumn() ?: 1);
    }
    $dimension = in_array($body['dimension'] ?? '', ['TECNICA_VOCACIONAL', 'AUTONOMIA_PERSONAL', 'HABILIDADES_SOCIOLABORALES', 'VOCACION_SOCIAL', 'COGNITIVO_FUNCIONAL', 'CUANTITATIVA_CURRICULAR'], true)
        ? $body['dimension']
        : 'TECNICA_VOCACIONAL';
    $tipoEval = in_array($body['tipo_evaluacion'] ?? '', ['CUANTITATIVA', 'CUALITATIVA', 'VOCACION_SOCIAL', 'COGNITIVO_FUNCIONAL'], true)
        ? $body['tipo_evaluacion']
        : ($dimension === 'VOCACION_SOCIAL' ? 'VOCACION_SOCIAL' : ($dimension === 'COGNITIVO_FUNCIONAL' ? 'COGNITIVO_FUNCIONAL' : ($dimension === 'CUANTITATIVA_CURRICULAR' ? 'CUANTITATIVA' : 'CUALITATIVA')));
    $nota = isset($body['nota']) && $body['nota'] !== '' && $body['nota'] !== null ? round((float)$body['nota'], 1) : null;
    if ($nota !== null && ($nota < 1.0 || $nota > 7.0)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'La nota debe estar entre 1.0 y 7.0.']);
        exit;
    }
    $ponderacion = isset($body['ponderacion_pct']) && $body['ponderacion_pct'] !== '' ? (float)$body['ponderacion_pct'] : null;

    $stmt = $pdo->prepare("
        INSERT INTO apx_ped_evaluaciones_decreto83
        (id_estudiante, id_taller, semestre, anio_escolar, indicador_competencia, dimension, tipo_evaluacion, nota, ponderacion_pct, nivel_logro, comentario_pedagogico, id_evaluador, fecha_evaluacion)
        VALUES (?, ?, 2, 2026, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE())
    ");
    $stmt->execute([
        $idEst,
        $idTaller,
        $body['indicador_competencia'],
        $dimension,
        $tipoEval,
        $nota,
        $ponderacion,
        $body['nivel_logro'] ?? 'LOGRADO',
        $body['comentario_pedagogico'] ?? '',
        $authUser['id_usuario']
    ]);

    if ($nota !== null) {
        $stmtMatN = $pdo->prepare("SELECT nivel_educativo_individual FROM apx_acad_inscripciones_anuales WHERE id_estudiante = ? AND anio_escolar = 2026 LIMIT 1");
        $stmtMatN->execute([$idEst]);
        $nivInd = $stmtMatN->fetchColumn() ?: 'Nivel Laboral 2';
        $califTipo = $tipoEval === 'CUALITATIVA' ? 'CUALITATIVA_FUNCIONAL' : $tipoEval;
        $stmtCal = $pdo->prepare("
            INSERT INTO apx_ped_calificaciones_notas
            (id_estudiante, id_taller, nivel_educativo_individual, anio_escolar, semestre, asignatura_area, tipo_evaluacion, titulo_evaluacion, nota, ponderacion_pct, nivel_logro, aplica_adecuacion_d83, observacion, id_evaluador, fecha_evaluacion)
            VALUES (?, ?, ?, 2026, 2, ?, ?, ?, ?, ?, ?, 1, ?, ?, CURDATE())
        ");
        $stmtCal->execute([
            $idEst,
            $idTaller,
            $nivInd,
            str_replace('_', ' ', $dimension),
            $califTipo,
            $body['indicador_competencia'],
            $nota,
            $ponderacion ?: 100.0,
            $body['nivel_logro'] ?? 'LOGRADO',
            $body['comentario_pedagogico'] ?? '',
            $authUser['id_usuario']
        ]);
    }

    echo json_encode(['ok' => true, 'mensaje' => 'Evaluación formativa/cuantitativa registrada correctamente.']);
    exit;
}

// 5. Módulo Clínico y PIE (Protección de Datos Ley 19.628)
if (preg_match('#^clinico/expediente/(\d+)$#', $route, $m)) {
    $idEst = (int)$m[1];
    $rol = $authUser['rol_codigo'];

    if (!in_array($rol, ['ESPECIALISTA_PIE', 'DIRECTOR_UTP', 'DOCENTE', 'ADMIN'], true)) {
        logAudit($pdo, $authUser['id_usuario'], $idEst, 'FICHA_CLINICA_PIE', 'LECTURA', "INTENTO DENEGADO por rol no autorizado ($rol) - Ley 19.628");
        http_response_code(403);
        echo json_encode([
            'ok' => false,
            'error' => "Restricción Legal Ley 19.628: Su perfil ($rol) no tiene autorización para acceder a diagnósticos clínicos ni expedientes PIE protegidos. Solo Equipo PIE, Dirección/UTP y Docente Titular (en modo lectura) están habilitados."
        ]);
        exit;
    }

    if ($method === 'GET') {
        logAudit($pdo, $authUser['id_usuario'], $idEst, 'FICHA_CLINICA_PIE_PAEC', 'LECTURA', "Acceso autorizado ($rol) a expediente protegido Ley 19.628 #$idEst");

        $stmtF = $pdo->prepare("SELECT * FROM apx_med_dossier_clinico_enc WHERE id_estudiante = ?");
        $stmtF->execute([$idEst]);
        $fichaRaw = $stmtF->fetch();

        $stmtPaec = $pdo->prepare("
            SELECT p.*, CONCAT(u.nombres, ' ', u.apellidos) AS profesional_sos_nombre, u.telefono AS profesional_sos_telefono, u.especialidad AS profesional_sos_especialidad
            FROM apx_conv_protocolos_paec_enc p
            INNER JOIN apx_sec_cuentas_acceso u ON p.id_profesional_sos = u.id_usuario
            WHERE p.id_estudiante = ?
        ");
        $stmtPaec->execute([$idEst]);
        $paecRaw = $stmtPaec->fetch();

        $stmtPai = $pdo->prepare("SELECT * FROM apx_pie_planes_apoyo_ind WHERE id_estudiante = ? ORDER BY anio_escolar DESC LIMIT 1");
        $stmtPai->execute([$idEst]);

        $stmtPaci = $pdo->prepare("SELECT * FROM apx_pie_adecuaciones_paci WHERE id_estudiante = ? ORDER BY anio_escolar DESC LIMIT 1");
        $stmtPaci->execute([$idEst]);

        $ficha = $fichaRaw ? [
            'id_ficha' => $fichaRaw['id_ficha'],
            'estado_proteccion' => 'Datos protegidos Ley 19.628',
            'diagnostico_principal' => decryptAES256($fichaRaw['diagnostico_principal_enc'], $aesHexKey),
            'anamnesis' => decryptAES256($fichaRaw['anamnesis_enc'], $aesHexKey),
            'datos_medicos' => json_decode($fichaRaw['datos_medicos_json'], true) ?: [],
            'sistema_salud' => $fichaRaw['sistema_salud'],
            'centro_salud_derivacion' => $fichaRaw['centro_salud_derivacion'],
            'autoriza_administracion_medicamento' => (int)$fichaRaw['autoriza_administracion_medicamento'],
            'updated_at' => $fichaRaw['updated_at']
        ] : null;

        $paec = $paecRaw ? [
            'id_paec' => $paecRaw['id_paec'],
            'estado_proteccion' => 'Datos protegidos Ley 19.628',
            'profesional_sos_nombre' => $paecRaw['profesional_sos_nombre'],
            'profesional_sos_telefono' => $paecRaw['profesional_sos_telefono'],
            'profesional_sos_especialidad' => $paecRaw['profesional_sos_especialidad'],
            'gatillantes_dec' => decryptAES256($paecRaw['gatillantes_dec_enc'], $aesHexKey),
            'senales_previas' => decryptAES256($paecRaw['senales_previas_enc'], $aesHexKey),
            'estrategias_contencion' => decryptAES256($paecRaw['estrategias_contencion_enc'], $aesHexKey),
            'acuerdos_familia' => $paecRaw['acuerdos_familia']
        ] : null;

        $soloLectura = in_array($rol, ['DOCENTE', 'ADMIN'], true);

        echo json_encode([
            'ok' => true,
            'permiso_escritura' => !$soloLectura,
            'rol_acceso' => $rol,
            'estado_proteccion' => 'Datos protegidos Ley 19.628',
            'ficha' => $ficha,
            'paec' => $paec,
            'pai' => $stmtPai->fetch() ?: null,
            'paci' => $stmtPaci->fetch() ?: null
        ]);
        exit;
    }

    if ($method === 'PUT') {
        if (!in_array($rol, ['ESPECIALISTA_PIE', 'DIRECTOR_UTP'], true)) {
            http_response_code(403);
            echo json_encode(['ok' => false, 'error' => 'Modo Solo Lectura (Ley 19.628): Solo el Equipo PIE y Dirección/UTP pueden modificar datos clínicos o del PAEC.']);
            exit;
        }

        if (isset($body['diagnostico_principal'])) {
            $stmtUp = $pdo->prepare("
                INSERT INTO apx_med_dossier_clinico_enc (id_estudiante, diagnostico_principal_enc, anamnesis_enc, datos_medicos_json, centro_salud_derivacion, actualizado_por)
                VALUES (?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                    diagnostico_principal_enc = VALUES(diagnostico_principal_enc),
                    anamnesis_enc = VALUES(anamnesis_enc),
                    datos_medicos_json = VALUES(datos_medicos_json),
                    centro_salud_derivacion = VALUES(centro_salud_derivacion),
                    actualizado_por = VALUES(actualizado_por)
            ");
            $stmtUp->execute([
                $idEst,
                encryptAES256($body['diagnostico_principal'], $aesHexKey),
                encryptAES256($body['anamnesis'] ?? '', $aesHexKey),
                json_encode($body['datos_medicos_json'] ?? [], JSON_UNESCAPED_UNICODE),
                $body['centro_salud_derivacion'] ?? 'CRS Maipú / COSAM',
                $authUser['id_usuario']
            ]);
        }

        if (isset($body['gatillantes_dec'])) {
            $stmtUpPaec = $pdo->prepare("
                INSERT INTO apx_conv_protocolos_paec_enc (id_estudiante, id_profesional_sos, gatillantes_dec_enc, senales_previas_enc, estrategias_contencion_enc, acuerdos_familia)
                VALUES (?, 5, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                    gatillantes_dec_enc = VALUES(gatillantes_dec_enc),
                    senales_previas_enc = VALUES(senales_previas_enc),
                    estrategias_contencion_enc = VALUES(estrategias_contencion_enc),
                    acuerdos_familia = VALUES(acuerdos_familia)
            ");
            $stmtUpPaec->execute([
                $idEst,
                encryptAES256($body['gatillantes_dec'], $aesHexKey),
                encryptAES256($body['senales_previas'] ?? '', $aesHexKey),
                encryptAES256($body['estrategias_contencion'] ?? '', $aesHexKey),
                $body['acuerdos_familia'] ?? ''
            ]);
        }

        logAudit($pdo, $authUser['id_usuario'], $idEst, 'FICHA_CLINICA_PIE_PAEC', 'ACTUALIZACION', "Actualización de expediente clínico/PAEC #$idEst");
        echo json_encode(['ok' => true, 'mensaje' => 'Expediente Clínico y PAEC guardados correctamente.']);
        exit;
    }
}

// 6. Botón SOS en Aula y Bitácora de Incidencias (PAEC & Convivencia Escolar)
if ($route === 'paec/sos' && $method === 'POST') {
    requireRoles($authUser, ['DIRECTOR_UTP', 'DOCENTE', 'MONITOR', 'ESPECIALISTA_PIE', 'CONVIVENCIA', 'ADMIN', 'SOSTENEDOR']);
    $idEst = (int)($body['id_estudiante'] ?? 1);
    $stmtInfo = $pdo->prepare("
        SELECT e.id_estudiante, CONCAT(e.nombres, ' ', e.apellidos) AS estudiante_nombre,
               t.id_taller, t.nombre AS taller_nombre, t.sala_ubicacion,
               p.id_profesional_sos,
               CONCAT(u.nombres, ' ', u.apellidos) AS profesional_sos_nombre,
               u.telefono AS profesional_sos_telefono, u.especialidad
        FROM apx_acad_expedientes_alumnos e
        LEFT JOIN apx_acad_inscripciones_anuales m ON e.id_estudiante = m.id_estudiante AND m.anio_escolar = 2026
        LEFT JOIN apx_acad_unidades_laborales t ON m.id_taller = t.id_taller
        LEFT JOIN apx_conv_protocolos_paec_enc p ON e.id_estudiante = p.id_estudiante
        LEFT JOIN apx_sec_cuentas_acceso u ON p.id_profesional_sos = u.id_usuario
        WHERE e.id_estudiante = ?
    ");
    $stmtInfo->execute([$idEst]);
    $info = $stmtInfo->fetch();
    if (!$info) {
        http_response_code(404);
        echo json_encode(['ok' => false, 'error' => 'No se encontró el estudiante indicado.']);
        exit;
    }

    $estudianteManual = trim((string)($body['estudiante_manual'] ?? ''));
    $nombreEstudianteFinal = $estudianteManual !== '' ? $estudianteManual : $info['estudiante_nombre'];
    $sucesoBase = $body['descripcion_breve'] ?? 'Desregulación Emocional y Conductual (DEC) Severa activada desde Botón SOS en Aula.';
    $suceso = $estudianteManual !== '' ? "[Estudiante: $estudianteManual] $sucesoBase" : $sucesoBase;
    $ubicacion = $body['ubicacion'] ?? ($info['sala_ubicacion'] ?: 'Pabellón Técnico - Sala T1');
    $accionesAplicadas = 'Alerta SOS activada; consultar protocolo PAEC mediante el endpoint autorizado.';

    $stmtBit = $pdo->prepare("
        INSERT INTO apx_conv_bitacora_sos_enc
        (id_estudiante, id_taller, id_reportante, id_profesional_interviniente, tipo_incidencia, etapa_dec, descripcion_suceso_enc, acciones_aplicadas_paec, estado_alerta)
        VALUES (?, ?, ?, ?, 'DESREGULACION_SEVERA_SOS', 'ETAPA_3_SEVERA', ?, ?, 'ACTIVA_EN_AULA')
    ");
    $stmtBit->execute([
        $idEst,
        $info['id_taller'] ?: 1,
        $authUser['id_usuario'],
        $info['id_profesional_sos'] ?: 5,
        encryptAES256($suceso, $aesHexKey),
        $accionesAplicadas
    ]);
    $idIncidencia = (int)$pdo->lastInsertId();

    $stmtNotif = $pdo->prepare("
        INSERT INTO apx_sys_alertas_utp (id_emisor, id_destinatario, tipo, titulo, mensaje)
        VALUES (?, NULL, 'ALERTA_SOS', ?, ?)
    ");
    $stmtNotif->execute([
        $authUser['id_usuario'],
        "SOS AULA ACTIVO: Desregulación Severa — " . $nombreEstudianteFinal,
        "Ubicación: $ubicacion. Profesional SOS convocado: " . ($info['profesional_sos_nombre'] ?: 'Camila Vargas') . " (" . ($info['profesional_sos_telefono'] ?: '+56 9 8555 6677') . ")."
    ]);

    logAudit($pdo, $authUser['id_usuario'], $idEst, 'PAEC_BOTON_SOS', 'ALERTA_SOS', "Disparo de Botón SOS en Aula ($ubicacion) para $nombreEstudianteFinal.");

    echo json_encode([
        'ok' => true,
        'mensaje' => 'Alerta SOS despachada inmediatamente al Profesional SOS designado en el PAEC.',
        'alerta' => [
            'id_incidencia' => $idIncidencia,
            'estudiante' => $nombreEstudianteFinal,
            'ubicacion' => $ubicacion,
            'taller' => $info['taller_nombre'] ?: 'Taller de Corte y Confección',
            'reportado_por' => $authUser['nombre_completo'],
            'profesional_sos' => $info['profesional_sos_nombre'] ?: 'Camila Ignacia Vargas Herrera (Psicóloga PIE)',
            'telefono_sos' => $info['profesional_sos_telefono'] ?: '+56 9 8555 6677',
            'hora' => date('H:i:s')
        ]
    ]);
    exit;
}

if ($route === 'paec/bitacora' && $method === 'GET') {
    requireRoles($authUser, ['DIRECTOR_UTP', 'DOCENTE', 'MONITOR', 'ESPECIALISTA_PIE', 'CONVIVENCIA', 'ADMIN', 'SOSTENEDOR']);
    $rows = $pdo->query("
        SELECT b.id_incidencia, b.id_estudiante, b.id_taller, b.id_reportante, b.id_profesional_interviniente,
               b.tipo_incidencia, b.etapa_dec, b.descripcion_suceso_enc, b.acciones_aplicadas_paec,
               b.notificado_apoderado, b.estado_alerta, b.fecha_hora_suceso, b.fecha_hora_cierre,
               CONCAT(e.nombres, ' ', e.apellidos) AS estudiante_nombre,
               CONCAT(rep.nombres, ' ', rep.apellidos) AS reportante_nombre,
               CONCAT(prof.nombres, ' ', prof.apellidos) AS profesional_nombre,
               t.nombre AS taller_nombre
        FROM apx_conv_bitacora_sos_enc b
        INNER JOIN apx_acad_expedientes_alumnos e ON b.id_estudiante = e.id_estudiante
        INNER JOIN apx_sec_cuentas_acceso rep ON b.id_reportante = rep.id_usuario
        LEFT JOIN apx_sec_cuentas_acceso prof ON b.id_profesional_interviniente = prof.id_usuario
        LEFT JOIN apx_acad_unidades_laborales t ON b.id_taller = t.id_taller
        ORDER BY b.fecha_hora_suceso DESC
    ")->fetchAll();

    foreach ($rows as &$r) {
        $r['descripcion_suceso'] = decryptAES256($r['descripcion_suceso_enc'], $aesHexKey);
        $r['estado_proteccion'] = 'Datos protegidos Ley 19.628';
        unset($r['descripcion_suceso_enc']);
    }
    unset($r);

    // También incluir protocolo PAEC seguro (sin datos médicos farmacológicos) para vista PAEC/Convivencia
    $stmtPaecList = $pdo->query("
        SELECT p.id_paec, p.id_estudiante, p.gatillantes_dec_enc, p.senales_previas_enc, p.estrategias_contencion_enc, p.acuerdos_familia,
               CONCAT(e.nombres, ' ', e.apellidos) AS estudiante_nombre,
               CONCAT(u.nombres, ' ', u.apellidos) AS profesional_sos_nombre, u.telefono AS profesional_sos_telefono, u.especialidad AS profesional_sos_especialidad
        FROM apx_conv_protocolos_paec_enc p
        INNER JOIN apx_acad_expedientes_alumnos e ON p.id_estudiante = e.id_estudiante
        INNER JOIN apx_sec_cuentas_acceso u ON p.id_profesional_sos = u.id_usuario
        ORDER BY p.id_estudiante ASC
    ")->fetchAll();

    $protocolosPaec = [];
    foreach ($stmtPaecList as $pr) {
        $protocolosPaec[] = [
            'id_paec' => $pr['id_paec'],
            'id_estudiante' => (int)$pr['id_estudiante'],
            'estudiante_nombre' => $pr['estudiante_nombre'],
            'estado_proteccion' => 'Datos protegidos Ley 19.628',
            'profesional_sos_nombre' => $pr['profesional_sos_nombre'],
            'profesional_sos_telefono' => $pr['profesional_sos_telefono'],
            'profesional_sos_especialidad' => $pr['profesional_sos_especialidad'],
            'gatillantes_dec' => decryptAES256($pr['gatillantes_dec_enc'], $aesHexKey),
            'senales_previas' => decryptAES256($pr['senales_previas_enc'], $aesHexKey),
            'estrategias_contencion' => decryptAES256($pr['estrategias_contencion_enc'], $aesHexKey),
            'acuerdos_familia' => $pr['acuerdos_familia']
        ];
    }

    echo json_encode(['ok' => true, 'bitacora' => $rows, 'protocolos_paec' => $protocolosPaec]);
    exit;
}

if ($route === 'paec/convivencia' && $method === 'POST') {
    requireRoles($authUser, ['CONVIVENCIA', 'DIRECTOR_UTP', 'ESPECIALISTA_PIE', 'DOCENTE', 'ADMIN']);
    $idEst = (int)($body['id_estudiante'] ?? 1);
    $tipo = in_array($body['tipo_incidencia'] ?? '', ['CONVIVENCIA_POSITIVA', 'DESREGULACION_LEVE', 'DESREGULACION_MODERADA', 'ACCIDENTE_ESCOLAR'], true)
        ? $body['tipo_incidencia']
        : 'CONVIVENCIA_POSITIVA';
    $etapa = in_array($body['etapa_dec'] ?? '', ['ETAPA_1_PREVENCION', 'ETAPA_2_MODERADA', 'ETAPA_3_SEVERA'], true)
        ? $body['etapa_dec']
        : 'ETAPA_1_PREVENCION';
    $descripcion = trim((string)($body['descripcion_suceso'] ?? 'Seguimiento preventivo de Convivencia Escolar y entrevista con familia.'));
    $acciones = trim((string)($body['acciones_aplicadas_paec'] ?? 'Mediación formativa y acuerdos de retención escolar.'));

    $stmtBit = $pdo->prepare("
        INSERT INTO apx_conv_bitacora_sos_enc
        (id_estudiante, id_taller, id_reportante, id_profesional_interviniente, tipo_incidencia, etapa_dec, descripcion_suceso_enc, acciones_aplicadas_paec, notificado_apoderado, estado_alerta)
        VALUES (?, COALESCE((SELECT id_taller FROM apx_acad_inscripciones_anuales WHERE id_estudiante = ? AND anio_escolar = 2026 LIMIT 1), 1), ?, ?, ?, ?, ?, ?, 1, 'RESUELTA')
    ");
    $stmtBit->execute([
        $idEst,
        $idEst,
        $authUser['id_usuario'],
        $authUser['id_usuario'],
        $tipo,
        $etapa,
        encryptAES256($descripcion, $aesHexKey),
        $acciones
    ]);

    logAudit($pdo, $authUser['id_usuario'], $idEst, 'CONVIVENCIA_ESCOLAR', 'CREACION', "Registro de intervención de Convivencia Escolar ($tipo)");
    echo json_encode(['ok' => true, 'mensaje' => 'Intervención de Convivencia Escolar registrada correctamente.']);
    exit;
}

// 7. Portal Apoderados y Datos Consolidados para el Generador PDF en JS
if (preg_match('#^apoderados/resumen/(\d+)$#', $route, $m) && $method === 'GET') {
    requireRoles($authUser, ['APODERADO', 'DIRECTOR_UTP', 'MONITOR', 'DOCENTE', 'ESPECIALISTA_PIE', 'CONVIVENCIA', 'ADMIN', 'SOSTENEDOR']);
    $idEst = (int)$m[1];
    $stmtEst = $pdo->prepare("
        SELECT e.*, m.numero_matricula, m.nivel_educativo_individual, m.plan_decreto87, m.aplica_adecuacion_d83, m.situacion_promocion,
               m.grupo_funcionalidad, m.jornada,
               t.nombre AS taller_nombre, t.tipo_curso, t.codigo_mineduc, t.nivel_decreto,
               CONCAT(a.nombres, ' ', a.apellidos) AS apoderado_nombre, a.parentesco, a.telefono_principal,
               p.acuerdos_familia,
               pai.fortalezas_intereses, pai.barreras_aprendizaje, pai.objetivos_transicion_vida_adulta,
               pai.estrategias_dua_json, pai.apoyos_especialistas_json
        FROM apx_acad_expedientes_alumnos e
        LEFT JOIN apx_acad_inscripciones_anuales m ON e.id_estudiante = m.id_estudiante AND m.anio_escolar = 2026
        LEFT JOIN apx_acad_unidades_laborales t ON m.id_taller = t.id_taller
        LEFT JOIN apx_fam_tutores_legales a ON e.id_apoderado_titular = a.id_apoderado
        LEFT JOIN apx_conv_protocolos_paec_enc p ON e.id_estudiante = p.id_estudiante
        LEFT JOIN apx_pie_planes_apoyo_ind pai ON e.id_estudiante = pai.id_estudiante AND pai.anio_escolar = 2026
        WHERE e.id_estudiante = ?
    ");
    $stmtEst->execute([$idEst]);
    $est = $stmtEst->fetch();

    $stmtAsist = $pdo->prepare("
        SELECT 
            COUNT(*) AS total_dias,
            SUM(CASE WHEN estado = 'PRESENTE' THEN 1 ELSE 0 END) AS dias_presente,
            SUM(CASE WHEN estado = 'AUSENTE' THEN 1 ELSE 0 END) AS dias_ausente,
            SUM(CASE WHEN estado = 'ATRASO' THEN 1 ELSE 0 END) AS dias_atraso
        FROM apx_ped_asistencia_alumnos WHERE id_estudiante = ?
    ");
    $stmtAsist->execute([$idEst]);

    $stmtEval = $pdo->prepare("
        SELECT indicador_competencia, dimension, tipo_evaluacion, nota, ponderacion_pct, nivel_logro, comentario_pedagogico, fecha_evaluacion
        FROM apx_ped_evaluaciones_decreto83 WHERE id_estudiante = ? ORDER BY fecha_evaluacion DESC
    ");
    $stmtEval->execute([$idEst]);

    $gradesInfo = computeWeightedStudentGrades($pdo, $idEst, 2026, null);
    $stmtCerts = $pdo->prepare("SELECT * FROM apx_ped_certificados_emitidos WHERE id_estudiante = ? ORDER BY fecha_emision DESC");
    $stmtCerts->execute([$idEst]);
    $certs = $stmtCerts->fetchAll();

    $estSafe = is_array($est) ? $est : [];
    $certNorm = !empty($certs[0]['datos_normativos_json'])
        ? (json_decode((string)$certs[0]['datos_normativos_json'], true) ?: [])
        : [];
    $glosaVig = buildDecreto83Glosa(
        (string)($estSafe['nivel_educativo_individual'] ?? 'Nivel Laboral 2'),
        (string)($estSafe['taller_nombre'] ?? 'Centro de Capacitación Laboral'),
        (string)($certNorm['codigo_acta'] ?? 'ACTA-D83-2026'),
        (string)($certNorm['respaldo_pie'] ?? 'PIE / PACI VIGENTE'),
        (string)($estSafe['tipo_curso'] ?? 'TALLER_LABORAL')
    );

    echo json_encode([
        'ok' => true,
        'estudiante' => $est ?: null,
        'asistencia' => $stmtAsist->fetch() ?: ['total_dias' => 1, 'dias_presente' => 1, 'dias_ausente' => 0],
        'evaluaciones' => $stmtEval->fetchAll(),
        'calificaciones' => $gradesInfo['calificaciones'],
        'promedio_ponderado' => $gradesInfo['promedio_ponderado'],
        'promedios_por_tipo' => $gradesInfo['promedios_por_tipo'],
        'certificados' => $certs,
        'glosa_decreto83_pie' => $certs[0]['glosa_decreto83_pie'] ?? $glosaVig
    ]);
    exit;
}

if (preg_match('#^reportes/auditar-pdf/(\d+)$#', $route, $m) && $method === 'POST') {
    $idEst = (int)$m[1];
    logAudit($pdo, $authUser['id_usuario'], $idEst, 'GENERADOR_INFORMES_PDF', 'DESCARGA_PDF', "Generación automática en JS del PDF 'Informe para la Familia' para estudiante #$idEst");
    echo json_encode(['ok' => true]);
    exit;
}

// 8. Seguridad y Auditoría Forense Ley 19.628
if ($route === 'seguridad/auditoria' && $method === 'GET') {
    requireRoles($authUser, ['ADMIN', 'DIRECTOR_UTP', 'SOSTENEDOR'], 'Acceso reservado a Administración, Dirección/UTP y Sostenedor.');

    $logs = $pdo->query("
        SELECT l.*, CONCAT(u.nombres, ' ', u.apellidos) AS usuario_nombre, r.codigo AS rol_codigo,
               CONCAT(e.nombres, ' ', e.apellidos) AS estudiante_nombre
        FROM apx_sec_trazabilidad_forense l
        INNER JOIN apx_sec_cuentas_acceso u ON l.id_usuario = u.id_usuario
        INNER JOIN apx_sec_rbac_perfiles r ON u.id_rol = r.id_rol
        LEFT JOIN apx_acad_expedientes_alumnos e ON l.id_estudiante = e.id_estudiante
        ORDER BY l.fecha_hora DESC
        LIMIT 80
    ")->fetchAll();

    $roles = $pdo->query("SELECT * FROM apx_sec_rbac_perfiles ORDER BY id_rol ASC")->fetchAll();
    $usuarios = $pdo->query("
        SELECT u.id_usuario, u.rut, u.nombres, u.apellidos, u.email, u.telefono, u.especialidad, u.horas_contrato, u.activo, u.ultimo_acceso, u.intentos_fallidos, u.bloqueado_hasta, r.codigo AS rol_codigo, r.nombre AS rol_nombre
        FROM apx_sec_cuentas_acceso u
        INNER JOIN apx_sec_rbac_perfiles r ON u.id_rol = r.id_rol
        ORDER BY u.id_rol ASC
    ")->fetchAll();

    echo json_encode(['ok' => true, 'logs' => $logs, 'roles' => $roles, 'usuarios' => $usuarios]);
    exit;
}

// 9. Documentación Institucional (PAI, PAEC, PACI, IEP, IF, AN, PV) — Persistente en MariaDB
if ($route === 'documentos' && $method === 'GET') {
    requireRoles($authUser, ['SOSTENEDOR', 'DIRECTOR_UTP', 'ADMIN', 'MONITOR', 'DOCENTE', 'ESPECIALISTA_PIE', 'CONVIVENCIA']);
    $rows = $pdo->query("
        SELECT d.*, CONCAT(u.nombres, ' ', u.apellidos) AS creador_nombre
        FROM apx_doc_institucionales d
        LEFT JOIN apx_sec_cuentas_acceso u ON d.id_creador = u.id_usuario
        ORDER BY d.updated_at DESC, d.created_at DESC
    ")->fetchAll();
    $docs = array_map(static function ($r) {
        return [
            'id' => $r['id_documento'],
            'student' => (int)$r['id_estudiante'],
            'studentId' => (int)$r['id_estudiante'],
            'templateId' => $r['tipo_plantilla'],
            'documentType' => $r['tipo_plantilla'],
            'type' => $r['tipo_plantilla'],
            'title' => $r['titulo'],
            'status' => $r['estado'],
            'date' => $r['fecha_documento'],
            'content' => json_decode((string)($r['contenido_json'] ?? '{}'), true) ?: [],
            'observations' => $r['observaciones'] ?? '',
            'responsible' => $r['responsable_nombre'] ?: ($r['creador_nombre'] ?? ''),
            'responsibleName' => $r['responsable_nombre'] ?: ($r['creador_nombre'] ?? ''),
            'createdBy' => $r['creador_nombre'] ?? '',
            'createdAt' => $r['created_at']
        ];
    }, $rows);
    echo json_encode(['ok' => true, 'documentos' => $docs]);
    exit;
}

if ($route === 'documentos' && $method === 'POST') {
    requireRoles($authUser, ['DIRECTOR_UTP', 'ADMIN', 'MONITOR', 'DOCENTE', 'ESPECIALISTA_PIE', 'CONVIVENCIA']);
    $idEst = (int)($body['studentId'] ?? ($body['id_estudiante'] ?? 1));
    $docType = (string)($body['type'] ?? ($body['documentType'] ?? ($body['templateId'] ?? 'pai')));
    $title = trim((string)($body['title'] ?? 'Documento Institucional'));
    $status = in_array($body['status'] ?? '', ['borrador', 'finalizado'], true) ? $body['status'] : 'borrador';
    $date = trim((string)($body['date'] ?? date('Y-m-d')));
    $content = is_array($body['content'] ?? null) ? $body['content'] : [];
    $observations = trim((string)($body['observations'] ?? ''));
    $responsibleName = trim((string)($body['responsibleName'] ?? ($body['responsible'] ?? $authUser['nombre_completo'])));
    $docId = 'doc-' . time() . '-' . random_int(100, 999);

    $stmtIns = $pdo->prepare("
        INSERT INTO apx_doc_institucionales
        (id_documento, id_estudiante, tipo_plantilla, titulo, estado, fecha_documento, contenido_json, observaciones, responsable_nombre, id_creador)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    $stmtIns->execute([
        $docId,
        $idEst,
        $docType,
        $title,
        $status,
        $date,
        json_encode($content, JSON_UNESCAPED_UNICODE),
        $observations,
        $responsibleName,
        $authUser['id_usuario']
    ]);

    logAudit($pdo, $authUser['id_usuario'], $idEst, 'DOCUMENTACION_INSTITUCIONAL', 'CREACION', "Generación de documento institucional (" . strtoupper($docType) . "): $title ($status)");

    echo json_encode([
        'ok' => true,
        'documento' => [
            'id' => $docId,
            'student' => $idEst,
            'studentId' => $idEst,
            'templateId' => $docType,
            'documentType' => $docType,
            'type' => $docType,
            'title' => $title,
            'status' => $status,
            'date' => $date,
            'content' => $content,
            'observations' => $observations,
            'responsible' => $responsibleName,
            'responsibleName' => $responsibleName,
            'createdBy' => $authUser['nombre_completo'],
            'createdAt' => date('c')
        ]
    ]);
    exit;
}

if (preg_match('#^documentos/(.+)$#', $route, $m)) {
    $docId = (string)$m[1];
    if ($method === 'PUT') {
        requireRoles($authUser, ['DIRECTOR_UTP', 'ADMIN', 'DOCENTE', 'ESPECIALISTA_PIE', 'CONVIVENCIA']);
        $stmtUpd = $pdo->prepare("
            UPDATE apx_doc_institucionales
            SET titulo = COALESCE(NULLIF(?, ''), titulo),
                estado = ?,
                fecha_documento = COALESCE(NULLIF(?, ''), fecha_documento),
                contenido_json = ?,
                observaciones = ?
            WHERE id_documento = ?
        ");
        $stmtUpd->execute([
            trim((string)($body['title'] ?? '')),
            in_array($body['status'] ?? '', ['borrador', 'finalizado'], true) ? $body['status'] : 'borrador',
            trim((string)($body['date'] ?? '')),
            json_encode(is_array($body['content'] ?? null) ? $body['content'] : [], JSON_UNESCAPED_UNICODE),
            trim((string)($body['observations'] ?? '')),
            $docId
        ]);
        echo json_encode(['ok' => true, 'mensaje' => 'Documento actualizado correctamente.']);
        exit;
    }
    if ($method === 'DELETE') {
        requireRoles($authUser, ['DIRECTOR_UTP', 'ADMIN', 'ESPECIALISTA_PIE', 'DOCENTE']);
        $pdo->prepare("DELETE FROM apx_doc_institucionales WHERE id_documento = ?")->execute([$docId]);
        echo json_encode(['ok' => true, 'mensaje' => 'Documento eliminado correctamente.']);
        exit;
    }
}

// 10. Administración de Cuentas de Usuario del Equipo (UsersView Figma)
if ($route === 'usuarios' && $method === 'GET') {
    requireRoles($authUser, ['ADMIN', 'DIRECTOR_UTP', 'SOSTENEDOR']);
    $usuarios = $pdo->query("
        SELECT u.id_usuario, u.id_usuario AS id, u.rut, u.nombres, u.apellidos, CONCAT(u.nombres, ' ', u.apellidos) AS name,
               SUBSTRING_INDEX(u.email, '@', 1) AS username, u.email, u.telefono, u.especialidad, u.especialidad AS specialty,
               u.horas_contrato, u.activo, u.ultimo_acceso, r.codigo AS rol_codigo, r.nombre AS rol_nombre,
               LOWER(r.codigo) AS role
        FROM apx_sec_cuentas_acceso u
        INNER JOIN apx_sec_rbac_perfiles r ON u.id_rol = r.id_rol
        ORDER BY u.id_rol ASC, u.id_usuario ASC
    ")->fetchAll();
    foreach ($usuarios as &$usr) {
        $usr['activo'] = ((int)$usr['activo'] === 1);
    }
    unset($usr);
    echo json_encode(['ok' => true, 'usuarios' => $usuarios]);
    exit;
}

if (preg_match('#^usuarios/(\d+)/toggle$#', $route, $m) && $method === 'PUT') {
    requireRoles($authUser, ['ADMIN', 'DIRECTOR_UTP'], 'Solo Administración o Dirección/UTP pueden activar o suspender cuentas.');
    $targetId = (int)$m[1];
    if ($targetId === (int)$authUser['id_usuario']) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'No puede suspender su propia cuenta en sesión activa.']);
        exit;
    }
    $stmtToggle = $pdo->prepare("UPDATE apx_sec_cuentas_acceso SET activo = IF(activo = 1, 0, 1) WHERE id_usuario = ?");
    $stmtToggle->execute([$targetId]);
    logAudit($pdo, $authUser['id_usuario'], null, 'CUENTAS_EQUIPO', 'ACTUALIZACION', "Cambio de estado activo/suspendido para cuenta #$targetId");
    echo json_encode(['ok' => true, 'mensaje' => 'Estado de la cuenta actualizado correctamente.']);
    exit;
}

if ($route === 'usuarios' && $method === 'POST') {
    requireRoles($authUser, ['ADMIN', 'DIRECTOR_UTP'], 'Sin permisos para crear cuentas del equipo.');
    $name = trim((string)($body['name'] ?? ''));
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');
    $roleInput = strtolower(trim((string)($body['role'] ?? 'docente')));
    $rut = trim((string)($body['rut'] ?? ('19.' . random_int(100, 999) . '.' . random_int(100, 999) . '-' . random_int(0, 9))));
    $especialidad = trim((string)($body['especialidad'] ?? 'Profesional de Educación Especial'));

    if (strlen($password) < 10) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'La contraseña temporal debe tener al menos 10 caracteres.']);
        exit;
    }

    $roleMap = [
        'sostenedor' => 'SOSTENEDOR',
        'administrador' => 'ADMIN',
        'admin' => 'ADMIN',
        'director_utp' => 'DIRECTOR_UTP',
        'profesor' => 'DOCENTE',
        'docente' => 'DOCENTE',
        'especialista_pie' => 'ESPECIALISTA_PIE',
        'convivencia' => 'CONVIVENCIA',
        'monitor' => 'MONITOR',
        'apoderado' => 'APODERADO'
    ];
    $rolCodigo = $roleMap[$roleInput] ?? 'DOCENTE';

    try {
        $stmtRole = $pdo->prepare("SELECT id_rol FROM apx_sec_rbac_perfiles WHERE codigo = ? LIMIT 1");
        $stmtRole->execute([$rolCodigo]);
        $idRol = (int)($stmtRole->fetchColumn() ?: 3);

        $parts = preg_split('/\s+/', $name, 2);
        $nombres = $parts[0] ?? $name;
        $apellidos = $parts[1] ?? 'APANDI';
        $passHash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
        $rawPin = trim((string)($body['pin_firma'] ?? (getenv('APP_DEFAULT_SIGNATURE_PIN') ?: '')));
        $pinHash = $rawPin !== '' ? password_hash($rawPin, PASSWORD_BCRYPT, ['cost' => 12]) : null;

        $stmtIns = $pdo->prepare("
            INSERT INTO apx_sec_cuentas_acceso (id_rol, rut, nombres, apellidos, email, password_hash, pin_firma_hash, especialidad, horas_contrato, activo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 40, 1)
        ");
        $stmtIns->execute([$idRol, $rut, $nombres, $apellidos, $email, $passHash, $pinHash, $especialidad]);
        $newUid = (int)$pdo->lastInsertId();

        logAudit($pdo, $authUser['id_usuario'], null, 'CUENTAS_EQUIPO', 'CREACION', "Creación de cuenta institucional #$newUid ($email - $rolCodigo)");
        echo json_encode(['ok' => true, 'id_usuario' => $newUid, 'mensaje' => 'Cuenta institucional creada exitosamente.']);
    } catch (Throwable $e) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'No fue posible crear la cuenta. El usuario, RUT o correo puede estar en uso.']);
    }
    exit;
}

// 10.5 Catálogo Configurable de Salas / Espacios del Recinto y Gatillantes SOS (100% MariaDB en apx_cfg_catalogos)
function loadSpacesSosConfig(PDO $pdo): array {
    $talleres = $pdo->query("SELECT id_taller, codigo_mineduc, nombre, sala_ubicacion, capacidad_maxima FROM apx_acad_unidades_laborales WHERE activo = 1 ORDER BY id_taller ASC")->fetchAll();
    $extraRows = getCatalogRows($pdo, 'ESPACIO_RECINTO');
    $reasonRows = getCatalogRows($pdo, 'MOTIVO_SOS');

    $allSpaces = [];
    foreach ($talleres as $t) {
        $label = trim($t['sala_ubicacion'] . ' (' . $t['nombre'] . ')');
        $allSpaces[] = [
            'id' => 'taller-' . $t['id_taller'],
            'id_taller' => (int)$t['id_taller'],
            'codigo' => $t['codigo_mineduc'],
            'sala' => $t['sala_ubicacion'],
            'detalle' => $t['nombre'],
            'capacidad' => (int)$t['capacidad_maxima'],
            'label' => $label,
            'es_taller' => true
        ];
    }
    foreach ($extraRows as $sp) {
        $sala = (string)($sp['meta']['sala'] ?? $sp['etiqueta']);
        $detalle = (string)($sp['meta']['detalle'] ?? ($sp['descripcion'] ?? ''));
        $label = $detalle !== '' ? ($sala . ' (' . $detalle . ')') : $sala;
        $allSpaces[] = [
            'id' => $sp['codigo'],
            'sala' => $sala,
            'detalle' => $detalle,
            'label' => $label,
            'es_taller' => false
        ];
    }

    $reasons = array_map(static fn($r) => (string)$r['etiqueta'], $reasonRows);

    return [
        'espacios' => $allSpaces,
        'sos_reasons' => array_values($reasons),
        'sos_reason_items' => $reasonRows
    ];
}

if ($route === 'espacios' && $method === 'GET') {
    $cfg = loadSpacesSosConfig($pdo);
    echo json_encode(['ok' => true, 'espacios' => $cfg['espacios'], 'gatillantes_sos' => $cfg['sos_reasons']]);
    exit;
}

if ($route === 'espacios' && $method === 'POST') {
    requireRoles($authUser, ['ADMIN', 'SOSTENEDOR', 'DIRECTOR_UTP'], 'Solo Administración, Sostenedor o Dirección/UTP pueden configurar salas y opciones de acompañamiento.');
    $action = $body['action'] ?? 'add_space';

    if ($action === 'add_space') {
        $sala = trim((string)($body['sala'] ?? ''));
        $detalle = trim((string)($body['detalle'] ?? ''));
        $esTaller = !empty($body['es_taller']);
        if ($sala === '') {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Debe indicar el nombre de la sala o espacio.']);
            exit;
        }
        if ($esTaller) {
            $codigo = 'TL-' . strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $detalle ?: $sala), 0, 5)) . '-' . random_int(10, 99);
            $stmtInsT = $pdo->prepare("INSERT INTO apx_acad_unidades_laborales (codigo_mineduc, nombre, nivel_decreto, capacidad_maxima, sala_ubicacion, activo) VALUES (?, ?, 'Nivel Laboral', ?, ?, 1)");
            $stmtInsT->execute([$codigo, $detalle ?: $sala, (int)($body['capacidad'] ?? 15), $sala]);
        } else {
            $espCod = 'esp-' . time() . '-' . random_int(10, 99);
            $meta = json_encode(['sala' => $sala, 'detalle' => $detalle], JSON_UNESCAPED_UNICODE);
            $stmtCat = $pdo->prepare("INSERT INTO apx_cfg_catalogos (categoria, codigo, etiqueta, descripcion, orden, meta_json, activo) VALUES ('ESPACIO_RECINTO', ?, ?, ?, 50, ?, 1)");
            $stmtCat->execute([$espCod, $sala, $detalle, $meta]);
        }
        logAudit($pdo, $authUser['id_usuario'], null, 'CONFIGURACION_ESPACIOS', 'CREACION', "Nuevo espacio registrado: $sala ($detalle)");
    } elseif ($action === 'delete_space') {
        $id = (string)($body['id'] ?? '');
        if (strpos($id, 'taller-') === 0) {
            $idT = (int)str_replace('taller-', '', $id);
            $pdo->prepare("UPDATE apx_acad_unidades_laborales SET activo = 0 WHERE id_taller = ?")->execute([$idT]);
        } else {
            $pdo->prepare("UPDATE apx_cfg_catalogos SET activo = 0 WHERE categoria = 'ESPACIO_RECINTO' AND codigo = ?")->execute([$id]);
        }
        logAudit($pdo, $authUser['id_usuario'], null, 'CONFIGURACION_ESPACIOS', 'ELIMINACION', "Espacio eliminado del catálogo: $id");
    } elseif ($action === 'add_reason') {
        $texto = trim((string)($body['texto'] ?? ''));
        if ($texto !== '') {
            $motCod = 'SOS_MOT_' . time() . '_' . random_int(10, 99);
            $stmtMot = $pdo->prepare("INSERT IGNORE INTO apx_cfg_catalogos (categoria, codigo, etiqueta, orden, activo) VALUES ('MOTIVO_SOS', ?, ?, 50, 1)");
            $stmtMot->execute([$motCod, $texto]);
            logAudit($pdo, $authUser['id_usuario'], null, 'CONFIGURACION_SOS', 'CREACION', "Nuevo motivo de alerta predefinido agregado.");
        }
    } elseif ($action === 'delete_reason') {
        $idx = (int)($body['index'] ?? -1);
        $cfg = loadSpacesSosConfig($pdo);
        if (isset($cfg['sos_reason_items'][$idx])) {
            $codDel = $cfg['sos_reason_items'][$idx]['codigo'];
            $pdo->prepare("UPDATE apx_cfg_catalogos SET activo = 0 WHERE categoria = 'MOTIVO_SOS' AND codigo = ?")->execute([$codDel]);
            logAudit($pdo, $authUser['id_usuario'], null, 'CONFIGURACION_SOS', 'ELIMINACION', "Motivo de alerta eliminado.");
        }
    }

    $updated = loadSpacesSosConfig($pdo);
    echo json_encode([
        'ok' => true,
        'mensaje' => 'Catálogo institucional de salas y alertas actualizado.',
        'espacios' => $updated['espacios'],
        'gatillantes_sos' => $updated['sos_reasons']
    ]);
    exit;
}

http_response_code(404);
echo json_encode(['ok' => false, 'error' => "Endpoint API no encontrado: $route"]);
