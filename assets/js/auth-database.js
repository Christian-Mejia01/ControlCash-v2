// 🎮 Importar nuestras herramientas mágicas
import { authHelpers } from "../lib/supabase.js"

// 🎯 Cuando la página se carga
document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.getElementById("registerForm")
  const loginForm = document.getElementById("loginForm")

  // 📝 Manejar registro con mejor feedback
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault()

      const submitBtn = registerForm.querySelector('button[type="submit"]')
      const originalText = submitBtn.textContent

      // 🔄 Mostrar que estamos trabajando
      submitBtn.textContent = "Creando cuenta..."
      submitBtn.disabled = true

      try {
        const nombre = document.getElementById("nombre").value.trim()
        const email = document.getElementById("email").value.trim()
        const password = document.getElementById("password").value

        // ✅ Validaciones básicas
        if (!nombre || !email || !password) {
          throw new Error("Todos los campos son obligatorios")
        }

        if (password.length < 6) {
          throw new Error("La contraseña debe tener al menos 6 caracteres")
        }

        console.log("🚀 Iniciando registro para:", email)

        // 🚀 Intentar registrar
        const result = await authHelpers.signUp(email, password, nombre)

        if (result.success) {
          alert("¡Cuenta creada exitosamente! 🎉\n\n" + (result.message || "Ya puedes iniciar sesión."))

          // Limpiar formulario
          registerForm.reset()

          // Redirigir al login después de un momento
          setTimeout(() => {
            window.location.href = "login.html"
          }, 2000)
        } else {
          // Mostrar error específico
          let errorMessage = "Error al crear la cuenta"

          if (result.error.includes("already registered")) {
            errorMessage = "Este correo ya está registrado. ¿Quieres iniciar sesión?"
          } else if (result.error.includes("invalid email")) {
            errorMessage = "El formato del correo electrónico no es válido"
          } else if (result.error.includes("weak password")) {
            errorMessage = "La contraseña es muy débil. Debe tener al menos 6 caracteres"
          } else {
            errorMessage = result.error
          }

          alert("❌ " + errorMessage)
        }
      } catch (error) {
        console.error("❌ Error en registro:", error)
        alert("❌ " + error.message)
      } finally {
        // 🔄 Restaurar botón
        submitBtn.textContent = originalText
        submitBtn.disabled = false
      }
    })
  }

  // 🚪 Manejar login con mejor feedback
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault()

      const submitBtn = loginForm.querySelector('button[type="submit"]')
      const originalText = submitBtn.textContent

      // 🔄 Mostrar que estamos trabajando
      submitBtn.textContent = "Iniciando sesión..."
      submitBtn.disabled = true

      try {
        const email = document.getElementById("loginEmail").value.trim()
        const password = document.getElementById("loginPassword").value

        // ✅ Validaciones básicas
        if (!email || !password) {
          throw new Error("Email y contraseña son obligatorios")
        }

        console.log("🚀 Iniciando login para:", email)

        // 🚀 Intentar login
        const result = await authHelpers.signIn(email, password)

        if (result.success) {
          console.log("✅ Login exitoso, guardando usuario:", result.user)

          // 💾 Guardar información del usuario
          localStorage.setItem("controlcash_current_user", JSON.stringify(result.user))
          localStorage.setItem("controlcash_auth_user", JSON.stringify(result.authUser))

          alert("¡Bienvenido! 🎉")

          // Redirigir al dashboard
          window.location.href = "dashboard.html"
        } else {
          // Mostrar error específico
          let errorMessage = "Error al iniciar sesión"

          if (result.error.includes("Invalid login credentials")) {
            errorMessage = "Correo o contraseña incorrectos"
          } else if (result.error.includes("Email not confirmed")) {
            errorMessage = "Debes confirmar tu email antes de iniciar sesión"
          } else {
            errorMessage = result.error
          }

          alert("❌ " + errorMessage)
        }
      } catch (error) {
        console.error("❌ Error en login:", error)
        alert("❌ " + error.message)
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

// 🛡️ Verificar autenticación
async function checkAuth() {
  try {
    const currentUser = await authHelpers.getCurrentUser()
    const currentPath = window.location.pathname

    if (!currentUser && currentPath.includes("dashboard.html")) {
      console.log("⚠️ Usuario no autenticado, redirigiendo al login")
      window.location.href = "login.html"
    }
  } catch (error) {
    console.error("❌ Error verificando auth:", error)
  }
}

// 🏃‍♂️ Ejecutar verificación
checkAuth()

// 🌍 Hacer funciones disponibles globalmente
window.goBack = goBack
