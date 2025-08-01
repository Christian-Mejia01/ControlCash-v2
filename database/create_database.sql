-- 🏗️ CREAR NUESTRA CASITA DE DATOS (BASE DE DATOS)

-- Crear la base de datos
CREATE DATABASE IF NOT EXISTS controlcash_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Usar nuestra base de datos
USE controlcash_db;

-- 🏠 Tabla de usuarios (como el registro de habitantes de la casa)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 💰 Tabla de transacciones (como el libro de cuentas)
CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    type ENUM('income', 'expense') NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    description VARCHAR(255) NOT NULL,
    category VARCHAR(100) DEFAULT 'general',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 🎯 Tabla de metas (como la lista de deseos)
CREATE TABLE IF NOT EXISTS goals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    target_amount DECIMAL(10,2) NOT NULL,
    current_amount DECIMAL(10,2) DEFAULT 0.00,
    target_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 👤 Insertar usuario de prueba (como el primer habitante)
INSERT INTO users (nombre, email, password_hash) VALUES 
('Usuario Prueba', 'test@test.com', 'test123')
ON DUPLICATE KEY UPDATE nombre = nombre;

-- ✅ Mostrar mensaje de éxito
SELECT '🎉 Base de datos MySQL creada correctamente!' as mensaje;
