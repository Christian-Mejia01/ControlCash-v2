// 🎮 Sistema de autenticación SÚPER SIMPLE
import { authHelpers } from "../lib/supabase-simple.js"

console.log("🚀 Cargando sistema de autenticación simple...")

// 🎯 Cuando la página se carga
document.addEventListener("DOMContentLoaded", () => {
  console.log("📄 Página cargada, configurando formularios...")

  const registerForm = document.getElementById("registerForm")
  const loginForm = document.getElementById("loginForm")

  // 📝 REGISTRO SÚPER SIMPLE
  if (registerForm) {
    console.log("📝 Configurando formulario de registro...")

    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault()
      console.log("📝 Formulario de registro enviado")

      const submitBtn = registerForm.querySelector('button[type="submit"]')
      const originalText = submitBtn.textContent

      try {
        // 🔄 Mostrar loading
        submitBtn.textContent = "Creando cuenta..."
        submitBtn.disabled = true

        // 📋 Obtener datos del formulario
        const nombre = document.getElementById("nombre").value.trim()
        const email = document.getElementById("email").value.trim()
        const password = document.getElementById("password").value

        console.log("📋 Datos del formulario:", { nombre, email, password: "***" })

        // ✅ Validaciones básicas
        if (!nombre || !email || !password) {
          throw new Error("Todos los campos son obligatorios")
        }

        if (password.length < 3) {
          throw new Error("La contraseña debe tener al menos 3 caracteres")
        }

        // 🚀 Intentar registrar
        console.log("🚀 Llamando a authHelpers.signUp...")
        const result = await authHelpers.signUp(email, password, nombre)
        console.log("📤 Resultado del registro:", result)

        if (result.success) {
          alert("¡Cuenta creada exitosamente! 🎉")
          registerForm.reset()
          setTimeout(() => {
            window.location.href = "login.html"
          }, 1000)
        } else {
          alert("❌ Error: " + result.error)
        }
      } catch (error) {
        console.error("❌ Error en registro:", error)
        alert("❌ Error: " + error.message)
      } finally {
        // 🔄 Restaurar botón
        submitBtn.textContent = originalText
        submitBtn.disabled = false
      }
    })
  }

  // 🚪 LOGIN SÚPER SIMPLE
  if (loginForm) {
    console.log("🚪 Configurando formulario de login...")

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault()
      console.log("🚪 Formulario de login enviado")

      const submitBtn = loginForm.querySelector('button[type="submit"]')
      const originalText = submitBtn.textContent

      try {
        // 🔄 Mostrar loading
        submitBtn.textContent = "Iniciando sesión..."
        submitBtn.disabled = true

        // 📋 Obtener datos del formulario
        const email = document.getElementById("loginEmail").value.trim()
        const password = document.getElementById("loginPassword").value

        console.log("📋 Datos del login:", { email, password: "***" })

        // ✅ Validaciones básicas
        if (!email || !password) {
          throw new Error("Email y contraseña son obligatorios")
        }

        // 🚀 Intentar login
        console.log("🚀 Llamando a authHelpers.signIn...")
        const result = await authHelpers.signIn(email, password)
        console.log("📤 Resultado del login:", result)

        if (result.success) {
          console.log("✅ Login exitoso, guardando usuario...")

          // 💾 Guardar usuario en localStorage
          localStorage.setItem("controlcash_current_user", JSON.stringify(result.user))

          alert("¡Bienvenido! 🎉")

          // 🏠 Ir al dashboard
          setTimeout(() => {
            window.location.href = "dashboard.html"
          }, 1000)
        } else {
          alert("❌ Error: " + result.error)
        }
      } catch (error) {
        console.error("❌ Error en login:", error)
        alert("❌ Error: " + error.message)
      } finally {
        // 🔄 Restaurar botón
        submitBtn.textContent = originalText
        submitBtn.disabled = false
      }
    })
  }
})

// 🔙 Función para regresar
function goBack() {
  window.history.back()
}

// 🛡️ Verificar autenticación SIMPLE
function checkAuth() {
  const currentUser = authHelpers.getCurrentUser()
  const currentPath = window.location.pathname

  console.log("🛡️ Verificando auth:", { currentUser: !!currentUser, currentPath })

  if (!currentUser && currentPath.includes("dashboard.html")) {
    console.log("⚠️ Usuario no autenticado, redirigiendo...")
    window.location.href = "login.html"
  }
}

// 🏃‍♂️ Ejecutar verificación
checkAuth()

// 🌍 Hacer funciones disponibles globalmente
window.goBack = goBack
