// 🌉 Este es como un "puente mágico" que conecta nuestra app con el almacén
import { createClient } from "@supabase/supabase-js"

// 🔑 IMPORTANTE: Cambia estos valores por los tuyos de Supabase
const supabaseUrl = "TU_URL_DE_SUPABASE" // Ejemplo: "https://abcdefghijk.supabase.co"
const supabaseKey = "TU_CLAVE_PUBLICA" // Tu anon public key

// 🏗️ Crear nuestro "robot ayudante" con configuración mejorada
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
})

// 🧙‍♂️ Funciones mágicas para manejar usuarios (VERSIÓN SIMPLIFICADA)
export const authHelpers = {
  // 📝 Registrar un nuevo usuario (VERSIÓN SIMPLIFICADA)
  async signUp(email, password, nombre) {
    try {
      console.log("🚀 Iniciando registro para:", email)

      // Paso 1: Crear cuenta en Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nombre: nombre,
          },
        },
      })

      if (authError) {
        console.error("❌ Error en auth.signUp:", authError)
        throw authError
      }

      console.log("✅ Usuario creado en auth:", authData.user?.id)

      // Paso 2: Si el usuario se creó, guardarlo en nuestra tabla
      if (authData.user && !authData.user.identities?.length === 0) {
        try {
          const { data: userData, error: userError } = await supabase
            .from("users")
            .insert([
              {
                id: authData.user.id,
                nombre,
                email,
                password_hash: "handled_by_supabase_auth",
              },
            ])
            .select()

          if (userError) {
            console.error("⚠️ Error guardando en tabla users:", userError)
            // No lanzamos error porque el usuario ya se creó en auth
          } else {
            console.log("✅ Usuario guardado en tabla users:", userData)
          }
        } catch (tableError) {
          console.error("⚠️ Error con tabla users:", tableError)
          // Continuamos porque lo importante es que se creó en auth
        }
      }

      return {
        success: true,
        user: authData.user,
        message: "¡Usuario registrado exitosamente! Ya puedes iniciar sesión.",
      }
    } catch (error) {
      console.error("❌ Error completo en registro:", error)

      // Mensajes de error más amigables
      let friendlyMessage = "Error al crear la cuenta"

      if (error.message?.includes("User already registered")) {
        friendlyMessage = "Este correo ya está registrado. ¿Quieres iniciar sesión?"
      } else if (error.message?.includes("Invalid email")) {
        friendlyMessage = "El formato del correo no es válido"
      } else if (error.message?.includes("Password should be at least")) {
        friendlyMessage = "La contraseña debe tener al menos 6 caracteres"
      } else if (error.message?.includes("weak password")) {
        friendlyMessage = "La contraseña es muy débil"
      } else {
        friendlyMessage = error.message || "Error desconocido"
      }

      return {
        success: false,
        error: friendlyMessage,
      }
    }
  },

  // 🚪 Iniciar sesión (VERSIÓN SIMPLIFICADA)
  async signIn(email, password) {
    try {
      console.log("🚀 Iniciando login para:", email)

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        console.error("❌ Error en signInWithPassword:", error)
        throw error
      }

      console.log("✅ Login exitoso para:", data.user?.email)

      // Intentar obtener datos adicionales del usuario
      let userData = {
        id: data.user.id,
        email: data.user.email,
        nombre: data.user.user_metadata?.nombre || data.user.email.split("@")[0],
      }

      // Intentar obtener más datos de la tabla users
      try {
        const { data: userInfo, error: userError } = await supabase
          .from("users")
          .select("*")
          .eq("id", data.user.id)
          .single()

        if (!userError && userInfo) {
          userData = { ...userData, ...userInfo }
          console.log("✅ Datos adicionales obtenidos de tabla users")
        }
      } catch (userError) {
        console.log("⚠️ No se pudieron obtener datos adicionales, usando datos básicos")
      }

      return {
        success: true,
        user: userData,
        authUser: data.user,
      }
    } catch (error) {
      console.error("❌ Error completo en login:", error)

      // Mensajes de error más amigables
      let friendlyMessage = "Error al iniciar sesión"

      if (error.message?.includes("Invalid login credentials")) {
        friendlyMessage = "Correo o contraseña incorrectos"
      } else if (error.message?.includes("Email not confirmed")) {
        friendlyMessage = "Debes confirmar tu email antes de iniciar sesión"
      } else if (error.message?.includes("Too many requests")) {
        friendlyMessage = "Demasiados intentos. Espera un momento e intenta de nuevo"
      } else {
        friendlyMessage = error.message || "Error desconocido"
      }

      return {
        success: false,
        error: friendlyMessage,
      }
    }
  },

  // 👋 Cerrar sesión
  async signOut() {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      return { success: true }
    } catch (error) {
      console.error("❌ Error cerrando sesión:", error)
      return { success: false, error: error.message }
    }
  },

  // 👤 Obtener usuario actual
  async getCurrentUser() {
    try {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser()
      if (error) throw error
      return user
    } catch (error) {
      console.error("❌ Error obteniendo usuario actual:", error)
      return null
    }
  },

  // 🔄 Verificar sesión
  async getSession() {
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession()
      if (error) throw error
      return session
    } catch (error) {
      console.error("❌ Error obteniendo sesión:", error)
      return null
    }
  },
}

// 💰 Funciones para transacciones (MEJORADAS)
export const transactionHelpers = {
  async addTransaction(userId, type, amount, description, category = null) {
    try {
      console.log("💰 Agregando transacción:", { userId, type, amount, description })

      const { data, error } = await supabase
        .from("transactions")
        .insert([
          {
            user_id: userId,
            type,
            amount: Number.parseFloat(amount),
            description,
            category,
          },
        ])
        .select()

      if (error) {
        console.error("❌ Error agregando transacción:", error)
        throw error
      }

      console.log("✅ Transacción agregada:", data[0])
      return { success: true, transaction: data[0] }
    } catch (error) {
      console.error("❌ Error completo agregando transacción:", error)
      return { success: false, error: error.message }
    }
  },

  async getTransactions(userId, limit = 50) {
    try {
      console.log("📋 Obteniendo transacciones para usuario:", userId)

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
      return { success: true, transactions: data }
    } catch (error) {
      console.error("❌ Error completo obteniendo transacciones:", error)
      return { success: false, error: error.message }
    }
  },

  async getStats(userId) {
    try {
      console.log("📊 Calculando estadísticas para usuario:", userId)

      const { data, error } = await supabase.from("transactions").select("type, amount").eq("user_id", userId)

      if (error) {
        console.error("❌ Error obteniendo datos para estadísticas:", error)
        throw error
      }

      const stats = data.reduce(
        (acc, transaction) => {
          const amount = Number.parseFloat(transaction.amount)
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

      console.log("✅ Estadísticas calculadas:", stats)
      return { success: true, stats }
    } catch (error) {
      console.error("❌ Error completo calculando estadísticas:", error)
      return { success: false, error: error.message }
    }
  },
}
