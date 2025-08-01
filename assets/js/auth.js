// Simulación de base de datos local
const users = JSON.parse(localStorage.getItem("controlcash_users")) || []
let currentUser = JSON.parse(localStorage.getItem("controlcash_current_user")) || null

// Registro de usuario
document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.getElementById("registerForm")
  const loginForm = document.getElementById("loginForm")

  if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault()

      const nombre = document.getElementById("nombre").value
      const email = document.getElementById("email").value
      const password = document.getElementById("password").value

      // Validar si el usuario ya existe
      if (users.find((user) => user.email === email)) {
        alert("Este correo electrónico ya está registrado")
        return
      }

      // Crear nuevo usuario
      const newUser = {
        id: Date.now(),
        nombre: nombre,
        email: email,
        password: password, // En producción, esto debería estar encriptado
        createdAt: new Date().toISOString(),
        transactions: [],
        balance: 0,
      }

      users.push(newUser)
      localStorage.setItem("controlcash_users", JSON.stringify(users))

      alert("¡Cuenta creada exitosamente!")
      window.location.href = "login.html"
    })
  }

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault()

      const email = document.getElementById("loginEmail").value
      const password = document.getElementById("loginPassword").value

      // Buscar usuario
      const user = users.find((u) => u.email === email && u.password === password)

      if (user) {
        currentUser = user
        localStorage.setItem("controlcash_current_user", JSON.stringify(currentUser))
        window.location.href = "dashboard.html"
      } else {
        alert("Correo electrónico o contraseña incorrectos")
      }
    })
  }
})

function goBack() {
  window.history.back()
}

// Verificar si el usuario está logueado
function checkAuth() {
  if (!currentUser && window.location.pathname.includes("dashboard.html")) {
    window.location.href = "login.html"
  }
}

// Ejecutar verificación de autenticación
checkAuth()
