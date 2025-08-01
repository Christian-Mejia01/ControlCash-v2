// 🎮 Dashboard SIN MÓDULOS

console.log("🏠 Cargando dashboard...")

let currentUser = null

// 🎯 Cuando la página se carga
document.addEventListener("DOMContentLoaded", async () => {
  console.log("📄 Dashboard cargado")

  // Esperar a que todo esté listo
  setTimeout(async () => {
    await initDashboard()
  }, 1500)
})

async function initDashboard() {
  // 🛡️ Verificar autenticación
  currentUser = window.authHelpers?.getCurrentUser()
  console.log("👤 Usuario actual:", currentUser)

  if (!currentUser) {
    console.log("⚠️ No hay usuario, redirigiendo al login...")
    window.location.href = "login.html"
    return
  }

  // 🚀 Cargar datos
  await loadUserData()
  setupEventListeners()
}

// 📊 Cargar datos del usuario
async function loadUserData() {
  try {
    console.log("📊 Cargando datos del usuario...")

    // 👤 Mostrar nombre
    document.getElementById("userName").textContent = currentUser.nombre || "Usuario"

    // 📊 Actualizar estadísticas
    await updateStats()

    // 📋 Cargar transacciones
    await loadTransactions()

    console.log("✅ Datos cargados correctamente")
  } catch (error) {
    console.error("❌ Error cargando datos:", error)
    alert("Error cargando información")
  }
}

// 📊 Actualizar estadísticas
async function updateStats() {
  try {
    console.log("📊 Actualizando estadísticas...")

    const result = await window.transactionHelpers.getStats(currentUser.id)

    if (result.success) {
      const { totalIncome, totalExpenses, balance } = result.stats

      // 💰 Actualizar números
      document.getElementById("totalIncome").textContent = `$${totalIncome.toFixed(2)}`
      document.getElementById("totalExpenses").textContent = `$${totalExpenses.toFixed(2)}`
      document.getElementById("balance").textContent = `$${balance.toFixed(2)}`

      // 🎨 Cambiar colores
      const balanceElement = document.getElementById("balance")
      if (balance > 0) {
        balanceElement.className = "amount income"
      } else if (balance < 0) {
        balanceElement.className = "amount expense"
      } else {
        balanceElement.className = "amount balance"
      }

      console.log("✅ Estadísticas actualizadas:", { totalIncome, totalExpenses, balance })
    } else {
      console.error("❌ Error obteniendo estadísticas:", result.error)
    }
  } catch (error) {
    console.error("❌ Error actualizando estadísticas:", error)
  }
}

// 📋 Cargar transacciones
async function loadTransactions() {
  try {
    console.log("📋 Cargando transacciones...")

    const result = await window.transactionHelpers.getTransactions(currentUser.id, 5)

    if (result.success) {
      const transactionsList = document.getElementById("transactionsList")
      const transactions = result.transactions

      if (transactions.length === 0) {
        transactionsList.innerHTML = '<p style="text-align: center; color: #666;">No hay transacciones registradas</p>'
        return
      }

      // 🎨 Crear HTML
      transactionsList.innerHTML = transactions
        .map(
          (transaction) => `
          <div class="transaction-item">
            <div class="transaction-info">
              <h4>${transaction.description}</h4>
              <p>${new Date(transaction.created_at).toLocaleDateString("es-ES")}</p>
            </div>
            <div class="transaction-amount ${transaction.type === "income" ? "positive" : "negative"}">
              ${transaction.type === "income" ? "+" : "-"}$${Number.parseFloat(transaction.amount).toFixed(2)}
            </div>
          </div>
        `,
        )
        .join("")

      console.log("✅ Transacciones cargadas:", transactions.length)
    } else {
      console.error("❌ Error obteniendo transacciones:", result.error)
    }
  } catch (error) {
    console.error("❌ Error cargando transacciones:", error)
  }
}

// 🎮 Configurar eventos
function setupEventListeners() {
  console.log("🎮 Configurando eventos...")

  // 💰 Formulario de ingresos
  document.getElementById("incomeForm").addEventListener("submit", async function (e) {
    e.preventDefault()
    console.log("💰 Agregando ingreso...")

    const amount = Number.parseFloat(document.getElementById("incomeAmount").value)
    const description = document.getElementById("incomeDescription").value

    await addTransaction("income", amount, description)
    closeModal("incomeModal")
    this.reset()
  })

  // 💸 Formulario de gastos
  document.getElementById("expenseForm").addEventListener("submit", async function (e) {
    e.preventDefault()
    console.log("💸 Agregando gasto...")

    const amount = Number.parseFloat(document.getElementById("expenseAmount").value)
    const description = document.getElementById("expenseDescription").value

    await addTransaction("expense", amount, description)
    closeModal("expenseModal")
    this.reset()
  })
}

// ➕ Agregar transacción
async function addTransaction(type, amount, description) {
  try {
    console.log("➕ Agregando transacción:", { type, amount, description })

    const result = await window.transactionHelpers.addTransaction(currentUser.id, type, amount, description)

    if (result.success) {
      console.log("✅ Transacción agregada exitosamente")
      alert(`${type === "income" ? "Ingreso" : "Gasto"} agregado exitosamente! 🎉`)

      // 🔄 Actualizar datos
      await updateStats()
      await loadTransactions()
    } else {
      console.error("❌ Error agregando transacción:", result.error)
      alert("❌ Error: " + result.error)
    }
  } catch (error) {
    console.error("❌ Error completo:", error)
    alert("❌ Error agregando transacción")
  }
}

// 🚪 Cerrar sesión
async function logout() {
  if (confirm("¿Estás seguro de que quieres cerrar sesión?")) {
    console.log("🚪 Cerrando sesión...")

    localStorage.removeItem("controlcash_current_user")
    await window.authHelpers.signOut()

    alert("¡Sesión cerrada! 👋")
    window.location.href = "login.html"
  }
}

// 🎨 Modales
function openModal(modalId) {
  document.getElementById(modalId).style.display = "block"
}

function closeModal(modalId) {
  document.getElementById(modalId).style.display = "none"
}

// 📊 Generar reporte
async function generateReport() {
  try {
    const result = await window.transactionHelpers.getTransactions(currentUser.id, 100)

    if (!result.success || result.transactions.length === 0) {
      alert("No hay transacciones para generar un reporte")
      return
    }

    const statsResult = await window.transactionHelpers.getStats(currentUser.id)
    if (!statsResult.success) {
      alert("Error generando reporte")
      return
    }

    const { totalIncome, totalExpenses, balance } = statsResult.stats

    let report = "REPORTE FINANCIERO - CONTROLCASH\n"
    report += "=====================================\n\n"
    report += `Ingresos Totales: $${totalIncome.toFixed(2)}\n`
    report += `Gastos Totales: $${totalExpenses.toFixed(2)}\n`
    report += `Balance: $${balance.toFixed(2)}\n\n`
    report += "TRANSACCIONES RECIENTES:\n"
    report += "------------------------\n"

    result.transactions.slice(0, 10).forEach((transaction) => {
      report += `${new Date(transaction.created_at).toLocaleDateString("es-ES")} - ${transaction.description}: ${transaction.type === "income" ? "+" : "-"}$${Number.parseFloat(transaction.amount).toFixed(2)}\n`
    })

    const blob = new Blob([report], { type: "text/plain" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `reporte_controlcash_${new Date().toISOString().split("T")[0]}.txt`
    a.click()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error("❌ Error generando reporte:", error)
    alert("Error generando reporte")
  }
}

// 🎯 Meta simple
async function setGoal() {
  const goalAmount = prompt("Establece tu meta de ahorro mensual:")
  if (goalAmount && !isNaN(goalAmount)) {
    alert(`¡Meta establecida: $${goalAmount} mensuales! 🎯`)
  }
}

// 🖱️ Cerrar modales al hacer clic fuera
window.onclick = (event) => {
  const modals = document.querySelectorAll(".modal")
  modals.forEach((modal) => {
    if (event.target === modal) {
      modal.style.display = "none"
    }
  })
}

// 🌍 Funciones globales
window.logout = logout
window.openModal = openModal
window.closeModal = closeModal
window.generateReport = generateReport
window.setGoal = setGoal
