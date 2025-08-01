-- 🔧 Configuración adicional para autenticación

-- Habilitar la extensión de UUID si no está habilitada
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 🔄 Recrear las políticas de seguridad de manera más permisiva para testing
DROP POLICY IF EXISTS "Users can only see their own data" ON users;
DROP POLICY IF EXISTS "Users can only see their own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can only see their own goals" ON goals;

-- 📝 Política más permisiva para usuarios (permite insertar y leer)
CREATE POLICY "Enable all operations for authenticated users" ON users
  FOR ALL 
  TO authenticated 
  USING (true)
  WITH CHECK (true);

-- 💰 Política para transacciones
CREATE POLICY "Users can manage their own transactions" ON transactions
  FOR ALL 
  TO authenticated 
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 🎯 Política para metas
CREATE POLICY "Users can manage their own goals" ON goals
  FOR ALL 
  TO authenticated 
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 🔓 Permitir que usuarios anónimos puedan leer la tabla users (solo para registro)
CREATE POLICY "Allow anonymous users to insert" ON users
  FOR INSERT 
  TO anon 
  WITH CHECK (true);

-- 📊 Crear una vista para estadísticas de usuario
CREATE OR REPLACE VIEW user_stats AS
SELECT 
  user_id,
  SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
  SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expenses,
  SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) as balance,
  COUNT(*) as transaction_count
FROM transactions
GROUP BY user_id;

-- 🛡️ Política para la vista de estadísticas
CREATE POLICY "Users can see their own stats" ON user_stats
  FOR SELECT 
  TO authenticated 
  USING (auth.uid() = user_id);
