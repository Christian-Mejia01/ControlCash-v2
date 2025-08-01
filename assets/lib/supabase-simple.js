// 🌉 Versión SÚPER SIMPLE de Supabase (solo base de datos)
import { createClient } from "@supabase/supabase-js"

// 🔑 TUS CREDENCIALES DE SUPABASE (CÁMBIALAS)
const supabaseUrl = "TU_URL_DE_SUPABASE" // https://tu-proyecto.supabase.co
const supabaseKey = "TU_CLAVE_PUBLICA" // tu anon key

// 🏗️ Cliente simple
export const supabase = createClient(supabaseUrl, supabaseKey)

// 🧙‍♂️ Funciones SÚPER SIMPLES (sin Supabase Auth)
export const authHelpers = {
  // 📝 Registrar usuario (DIRECTO A LA BASE DE DATOS)
  async signUp(email, password, nombre) {
    try {
      console.log("🚀 Registrando usuario:", email)

      // Verificar si el usuario ya existe
      const { data: existingUser, error: checkError } = await supabase
        .from("users")
        .select("email")
        .eq("email", email)
        .single()

      if (existingUser) {
        return {
          success: false,
          error: "Este correo ya está registrado",
        }
      }

      // Crear nuevo usuario
      const { data, error } = await supabase
        .from("users")
        .insert([
          {
            nombre: nombre,
            email: email,
            password_hash: password, // En producción esto debería estar encriptado
          },
        ])
        .select()
        .single()

      if (error) {
        console.error("❌ Error insertando usuario:", error)
        throw error
      }

      console.log("✅ Usuario creado:", data)
      return {
        success: true,
        user: data,
        message: "¡Usuario registrado exitosamente!",
      }
    } catch (error) {
      console.error("❌ Error en registro:", error)
      return {
        success: false,
        error: error.message || "Error al registrar usuario",
      }
    }
  },

  // 🚪 Iniciar sesión (DIRECTO A LA BASE DE DATOS)
  async signIn(email, password) {
    try {
      console.log("🚀 Iniciando sesión:", email)

      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("email", email)
        .eq("password_hash", password) // En producción esto debería estar encriptado
        .single()

      if (error || !data) {
        console.error("❌ Error en login:", error)
        return {
          success: false,
          error: "Correo o contraseña incorrectos",
        }
      }

      console.log("✅ Login exitoso:", data)
      return {
        success: true,
        user: data,
      }
    } catch (error) {
      console.error("❌ Error completo en login:", error)
      return {
        success: false,
        error: "Correo o contraseña incorrectos",
      }
    }
  },

  // 👋 Cerrar sesión (SIMPLE)
  async signOut() {
    return { success: true }
  },

  // 👤 Obtener usuario actual (desde localStorage)
  getCurrentUser() {
    try {
      const user = localStorage.getItem("controlcash_current_user")
      return user ? JSON.parse(user) : null
    } catch (error) {
      console.error("❌ Error obteniendo usuario:", error)
      return null
    }
  },
}

// 💰 Funciones para transacciones (SIMPLES)
export const transactionHelpers = {
  async addTransaction(userId, type, amount, description, category = "general") {
    try {
      console.log("💰 Agregando transacción:", { userId, type, amount, description })

      const { data, error } = await supabase
        .from("transactions")
        .insert([
          {
            user_id: userId,
            type: type,
            amount: Number.parseFloat(amount),
            description: description,
            category: category,
          },
        ])
        .select()
        .single()

      if (error) {
        console.error("❌ Error agregando transacción:", error)
        throw error
      }

      console.log("✅ Transacción agregada:", data)
      return { success: true, transaction: data }
    } catch (error) {
      console.error("❌ Error completo:", error)
      return { success: false, error: error.message }
    }
  },

  async getTransactions(userId, limit = 50) {
    try {
      console.log("📋 Obteniendo transacciones para:", userId)

      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(limit)

      if (error) {
        console.error("❌ Error obteniendo transacciones:", error)
        throw error
      }

      console.log("✅ Transacciones obtenidas:", data.length)
      return { success: true, transactions: data || [] }
    } catch (error) {
      console.error("❌ Error completo:", error)
      return { success: false, error: error.message }
    }
  },

  async getStats(userId) {
    try {
      console.log("📊 Calculando estadísticas para:", userId)

      const { data, error } = await supabase.from("transactions").select("type, amount").eq("user_id", userId)

      if (error) {
        console.error("❌ Error obteniendo datos:", error)
        throw error
      }

      const stats = (data || []).reduce(
        (acc, transaction) => {
          const amount = Number.parseFloat(transaction.amount) || 0
          if (transaction.type === "income") {
            acc.totalIncome += amount
          } else {
            acc.totalExpenses += amount
          }
          return acc
        },
        { totalIncome: 0, totalExpenses: 0 },
      )

      stats.balance = stats.totalIncome - stats.totalExpenses

      console.log("✅ Estadísticas:", stats)
      return { success: true, stats }
    } catch (error) {
      console.error("❌ Error completo:", error)
      return { success: false, error: error.message }
    }
  },
}
