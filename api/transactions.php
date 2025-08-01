<?php
// 💰 API para manejar transacciones (ingresos y gastos)

require_once 'config.php';

// 🛡️ Manejar solicitudes OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    jsonResponse(['message' => 'OK']);
}

$input = json_decode(file_get_contents('php://input'), true);
$action = $_GET['action'] ?? '';

try {
    $pdo = getConnection();
    
    switch ($action) {
        case 'add':
            // ➕ AGREGAR NUEVA TRANSACCIÓN
            $userId = $input['user_id'] ?? 0;
            $type = $input['type'] ?? '';
            $amount = $input['amount'] ?? 0;
            $description = $input['description'] ?? '';
            $category = $input['category'] ?? 'general';
            
            // ✅ Validaciones
            if (!$userId || !$type || !$amount || !$description) {
                jsonResponse(['success' => false, 'error' => 'Datos incompletos'], 400);
            }
            
            if (!in_array($type, ['income', 'expense'])) {
                jsonResponse(['success' => false, 'error' => 'Tipo de transacción no válido'], 400);
            }
            
            if ($amount <= 0) {
                jsonResponse(['success' => false, 'error' => 'La cantidad debe ser mayor a 0'], 400);
            }
            
            // 🏗️ Insertar transacción
            $stmt = $pdo->prepare("INSERT INTO transactions (user_id, type, amount, description, category) VALUES (?, ?, ?, ?, ?)");
            $stmt->execute([$userId, $type, $amount, $description, $category]);
            
            // 📤 Obtener la transacción creada
            $transactionId = $pdo->lastInsertId();
            $stmt = $pdo->prepare("SELECT * FROM transactions WHERE id = ?");
            $stmt->execute([$transactionId]);
            $transaction = $stmt->fetch();
            
            jsonResponse([
                'success' => true,
                'transaction' => $transaction
            ]);
            break;
            
        case 'list':
            // 📋 OBTENER LISTA DE TRANSACCIONES
            $userId = $_GET['user_id'] ?? 0;
            $limit = $_GET['limit'] ?? 50;
            
            if (!$userId) {
                jsonResponse(['success' => false, 'error' => 'ID de usuario requerido'], 400);
            }
            
            $stmt = $pdo->prepare("SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?");
            $stmt->execute([$userId, (int)$limit]);
            $transactions = $stmt->fetchAll();
            
            jsonResponse([
                'success' => true,
                'transactions' => $transactions
            ]);
            break;
            
        case 'stats':
            // 📊 OBTENER ESTADÍSTICAS
            $userId = $_GET['user_id'] ?? 0;
            
            if (!$userId) {
                jsonResponse(['success' => false, 'error' => 'ID de usuario requerido'], 400);
            }
            
            $stmt = $pdo->prepare("
                SELECT 
                    SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
                    SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expenses,
                    COUNT(*) as transaction_count
                FROM transactions 
                WHERE user_id = ?
            ");
            $stmt->execute([$userId]);
            $stats = $stmt->fetch();
            
            $stats['balance'] = $stats['total_income'] - $stats['total_expenses'];
            
            jsonResponse([
                'success' => true,
                'stats' => $stats
            ]);
            break;
            
        default:
            jsonResponse(['success' => false, 'error' => 'Acción no válida'], 400);
    }
    
} catch (Exception $e) {
    jsonResponse(['success' => false, 'error' => 'Error del servidor: ' . $e->getMessage()], 500);
}
?>
