-- 🔧 Configuración corregida para autenticación

-- Habilitar la extensión de UUID si no está habilitada
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 🗑️ Limpiar políticas existentes
DROP POLICY IF EXISTS "Users can only see their own data" ON users;
DROP POLICY IF EXISTS "Users can only see their own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can only see their own goals" ON goals;
DROP POLICY IF EXISTS "Enable all operations for authenticated users" ON users;
DROP POLICY IF EXISTS "Users can manage their own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can manage their own goals" ON goals;
DROP POLICY IF EXISTS "Allow anonymous users to insert" ON users;

-- 🗑️ Eliminar la vista si existe (para evitar conflictos)
DROP VIEW IF EXISTS user_stats;

-- 📝 Políticas CORRECTAS para usuarios
CREATE POLICY "Users can insert their own data" ON users
  FOR INSERT 
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can read their own data" ON users
  FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own data" ON users
  FOR UPDATE 
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 💰 Políticas para transacciones
CREATE POLICY "Users can insert their own transactions" ON transactions
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read their own transactions" ON transactions
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own transactions" ON transactions
  FOR UPDATE 
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own transactions" ON transactions
  FOR DELETE 
  USING (auth.uid() = user_id);

-- 🎯 Políticas para metas
CREATE POLICY "Users can insert their own goals" ON goals
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read their own goals" ON goals
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own goals" ON goals
  FOR UPDATE 
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own goals" ON goals
  FOR DELETE 
  USING (auth.uid() = user_id);

-- 📊 Crear función para obtener estadísticas (en lugar de vista)
CREATE OR REPLACE FUNCTION get_user_stats(user_uuid UUID)
RETURNS TABLE (
  total_income DECIMAL(10,2),
  total_expenses DECIMAL(10,2),
  balance DECIMAL(10,2),
  transaction_count BIGINT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
    COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expenses,
    COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END), 0) as balance,
    COUNT(*) as transaction_count
  FROM transactions
  WHERE user_id = user_uuid;
END;
$$;

-- 🔧 Crear función para verificar si un usuario existe
CREATE OR REPLACE FUNCTION user_exists(user_email TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS(SELECT 1 FROM users WHERE email = user_email);
END;
$$;

-- ✅ Mensaje de confirmación
DO $$
BEGIN
  RAISE NOTICE '🎉 Configuración de autenticación completada exitosamente!';
END $$;
