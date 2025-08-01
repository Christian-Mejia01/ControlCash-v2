// 🌉 Cliente para conectar con MySQL (a través de PHP)

console.log("🚀 Cargando cliente MySQL...")

// 🔧 Configuración de la API
const API_BASE_URL = 'http://localhost/controlcash/api' // Cambia esta URL según tu configuración

// 🧙‍♂️ Funciones para autenticación
window.authHelpers = {
  // 📝 Registrar usuario
  async signUp(email, password, nombre) {
    try {
      console.log("🚀 Registrando usuario:", email)

      const response = await fetch(`${API_BASE_URL}/auth.php?action=register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre: nombre,
          email: email,
          password: password
        })
      })

      const result = await response.json()
      console.log("📤 Resultado del registro:", result)

      return result
    } catch (error) {
      console.error("❌ Error en registro:", error)
      return {
        success: false,
        error: "Error de conexión. ¿Está funcionando el servidor?"
      }
    }
  },

  // 🚪 Iniciar sesión
  async signIn(email, password) {
    try {
      console.log("🚀 Iniciando sesión:", email)

      const response = await fetch(`${API_BASE_URL}/auth.php?action=login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      })

      const result = await response.json()
      console.log("📤 Resultado del login:", result)

      return result
    } catch (error) {
      console.error("❌ Error en login:", error)
      return {
        success: false,
        error: "Error de conexión. ¿Está funcionando el servidor?"
      }
    }
  },

  // 👋 Cerrar sesión
  async signOut() {
    return { success: true }
  },

  // 👤 Obtener usuario actual
  getCurrentUser() {
    try {
      const user = localStorage.getItem("controlcash_current_user")
      return user ? JSON.parse(user) : null
    } catch (error) {
      console.error("❌ Error obteniendo usuario:", error)
      return null
    }
  }
}

// 💰 Funciones para transacciones
window.transactionHelpers = {
  async addTransaction(userId, type, amount, description, category = "general") {
    try {
      console.log("💰 Agregando transacción:", { userId, type, amount, description })

      const response = await fetch(`${API_BASE_URL}/transactions.php?action=add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          type: type,
          amount: amount,
          description: description,
          category: category
        })
      })

      const result = await response.json()
      console.log("📤 Resultado:", result)

      return result
    } catch (error) {
      console.error("❌ Error agregando transacción:", error)
      return {
        success: false,
        error: "Error de conexión"
      }
    }
  },

  async getTransactions(userId, limit = 50) {
    try {
      console.log("📋 Obteniendo transacciones para:", userId)

      const response = await fetch(`${API_BASE_URL}/transactions.php?action=list&user_id=${userId}&limit=${limit}`)
      const result = await response.json()
      
      console.log("📤 Transacciones obtenidas:", result)
      return result
    } catch (error) {
      console.error("❌ Error obteniendo transacciones:", error)
      return {
        success: false,
        error: "Error de conexión"
      }
    }
  },

  async getStats(userId) {
    try {
      console.log("📊 Obteniendo estadísticas para:", userId)

      const response = await fetch(`${API_BASE_URL}/transactions.php?action=stats&user_id=${userId}`)
      const result = await response.json()
      
      console.log("📤 Estadísticas:", result)
      return result
    } catch (error) {
      console.error("❌ Error obteniendo estadísticas:", error)
      return {
        success: false,
        error: "Error de conexión"
      }
    }
  }
}

console.log("🎉 Cliente MySQL cargado correctamente!")
