<?php
// 🚪 API para autenticación (registro y login)

require_once 'config.php';

// 🛡️ Manejar solicitudes OPTIONS (para CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    jsonResponse(['message' => 'OK']);
}

// 📝 Obtener datos enviados desde JavaScript
$input = json_decode(file_get_contents('php://input'), true);
$action = $_GET['action'] ?? '';

try {
    $pdo = getConnection();
    
    switch ($action) {
        case 'register':
            // 📝 REGISTRAR NUEVO USUARIO
            $nombre = $input['nombre'] ?? '';
            $email = $input['email'] ?? '';
            $password = $input['password'] ?? '';
            
            // ✅ Validaciones básicas
            if (empty($nombre) || empty($email) || empty($password)) {
                jsonResponse(['success' => false, 'error' => 'Todos los campos son obligatorios'], 400);
            }
            
            if (strlen($password) < 3) {
                jsonResponse(['success' => false, 'error' => 'La contraseña debe tener al menos 3 caracteres'], 400);
            }
            
            // 🔍 Verificar si el usuario ya existe
            $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
            $stmt->execute([$email]);
            
            if ($stmt->fetch()) {
                jsonResponse(['success' => false, 'error' => 'Este correo ya está registrado'], 400);
            }
            
            // 🏗️ Crear nuevo usuario
            $passwordHash = hashPassword($password);
            $stmt = $pdo->prepare("INSERT INTO users (nombre, email, password_hash) VALUES (?, ?, ?)");
            $stmt->execute([$nombre, $email, $passwordHash]);
            
            // 📤 Obtener el usuario creado
            $userId = $pdo->lastInsertId();
            $stmt = $pdo->prepare("SELECT id, nombre, email, created_at FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $user = $stmt->fetch();
            
            jsonResponse([
                'success' => true,
                'user' => $user,
                'message' => '¡Usuario registrado exitosamente!'
            ]);
            break;
            
        case 'login':
            // 🚪 INICIAR SESIÓN
            $email = $input['email'] ?? '';
            $password = $input['password'] ?? '';
            
            // ✅ Validaciones básicas
            if (empty($email) || empty($password)) {
                jsonResponse(['success' => false, 'error' => 'Email y contraseña son obligatorios'], 400);
            }
            
            // 🔍 Buscar usuario
            $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
            $stmt->execute([$email]);
            $user = $stmt->fetch();
            
            if (!$user || !verifyPassword($password, $user['password_hash'])) {
                jsonResponse(['success' => false, 'error' => 'Correo o contraseña incorrectos'], 401);
            }
            
            // 🎉 Login exitoso - no enviar la contraseña
            unset($user['password_hash']);
            
            jsonResponse([
                'success' => true,
                'user' => $user
            ]);
            break;
            
        default:
            jsonResponse(['success' => false, 'error' => 'Acción no válida'], 400);
    }
    
} catch (Exception $e) {
    jsonResponse(['success' => false, 'error' => 'Error del servidor: ' . $e->getMessage()], 500);
}
?>
