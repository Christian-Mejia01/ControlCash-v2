<?php
// 🌉 Configuración para conectar con nuestra casita de datos

// 🔧 Configuración de la base de datos (CÁMBIALA SEGÚN TU INSTALACIÓN)
define('DB_HOST', 'localhost');        // Dirección de tu casa (siempre localhost)
define('DB_NAME', 'controlcash_db');   // Nombre de tu casita de datos
define('DB_USER', 'root');             // Usuario (generalmente 'root')
define('DB_PASS', '');                 // Contraseña (la que pusiste al instalar MySQL)

// 🏗️ Crear conexión mágica
function getConnection() {
    try {
        $pdo = new PDO(
            "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
        
        return $pdo;
    } catch (PDOException $e) {
        // Si algo sale mal, mostrar error amigable
        die("❌ No se pudo conectar a la base de datos: " . $e->getMessage());
    }
}

// 🛡️ Función para responder en JSON (como hablar en el idioma de JavaScript)
function jsonResponse($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

// 🔒 Función simple para "encriptar" contraseñas (como poner un candado)
function hashPassword($password) {
    return password_hash($password, PASSWORD_DEFAULT);
}

// 🔓 Función para verificar contraseñas
function verifyPassword($password, $hash) {
    return password_verify($password, $hash);
}

echo "🎉 Configuración de MySQL cargada correctamente!";
?>
