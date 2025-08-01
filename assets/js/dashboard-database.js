// 🎮 Importar nuestras herramientas mágicas
import { authHelpers, transactionHelpers, supabase } from "../lib/supabase.js"

let currentUser = null

// 🎯 Cuando la página se carga
document.addEventListener("DOMContentLoaded", async () => {
  // 🛡️ Verificar que el usuario esté logueado
  currentUser = await authHelpers.getCurrentUser()

  if (!currentUser) {
    window.location.href = "login.html"
    return
  }

  // 🚀 Cargar toda la información
  await loadUserData()
  setupEventListeners()
})

// 📊 Cargar información del usuario (como revisar tu cuarto)
async function loadUserData() {
  try {
    // 📝 Obtener información del usuario desde la base de datos
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("*")
      .eq("id", currentUser.id)
      .single()

    if (userError) throw userError

    // 👤 Mostrar nombre del usuario
    document.getElementById("userName").textContent = userData.nombre

    // 📊 Actualizar estadísticas
    await updateStats()

    // 📋 Cargar transacciones
    await loadTransactions()
  } catch (error) {
    console.error("Error cargando datos:", error)
    alert("Error cargando información. Intenta recargar la página.")
  }
}

// 📊 Actualizar estadísticas (como contar tu dinero)
async function updateStats() {
  try {
    const result = await transactionHelpers.getStats(currentUser.id)

    if (result.success) {
      const { totalIncome, totalExpenses, balance } = result.stats

      // 💰 Actualizar números en pantalla
      document.getElementById("totalIncome").textContent = `$${totalIncome.toFixed(2)}`
      document.getElementById("totalExpenses").textContent = `$${totalExpenses.toFixed(2)}`
      document.getElementById("balance").textContent = `$${balance.toFixed(2)}`

      // 🎨 Cambiar colores según el balance
      const balanceElement = document.getElementById("balance")
      if (balance > 0) {
        balanceElement.className = "amount income"
      } else if (balance < 0) {
        balanceElement.className = "amount expense"
      } else {
        balanceElement.className = "amount balance"
      }
    }
  } catch (error) {
    console.error("Error actualizando estadísticas:", error)
  }
}

// 📋 Cargar transacciones (como revisar tu lista de gastos)
async function loadTransactions() {
  try {
    const result = await transactionHelpers.getTransactions(currentUser.id, 5)

    if (result.success) {
      const transactionsList = document.getElementById("transactionsList")
      const transactions = result.transactions

      if (transactions.length === 0) {
        transactionsList.innerHTML = '<p style="text-align: center; color: #666;">No hay transacciones registradas</p>'
        return
      }

      // 🎨 Crear HTML para mostrar transacciones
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
    }
  } catch (error) {
    console.error("Error cargando transacciones:", error)
  }
}

// 🎮 Configurar botones y formularios
function setupEventListeners() {
  // 💰 Formulario de ingresos
  document.getElementById("incomeForm").addEventListener("submit", async function (e) {
    e.preventDefault()

    const amount = Number.parseFloat(document.getElementById("incomeAmount").value)
    const description = document.getElementById("incomeDescription").value

    await addTransaction("income", amount, description)
    closeModal("incomeModal")
    this.reset()
  })

  // 💸 Formulario de gastos
  document.getElementById("expenseForm").addEventListener("submit", async function (e) {
    e.preventDefault()

    const amount = Number.parseFloat(document.getElementById("expenseAmount").value)
    const description = document.getElementById("expenseDescription").value

    await addTransaction("expense", amount, description)
    closeModal("expenseModal")
    this.reset()
  })
}

// ➕ Agregar nueva transacción (como poner dinero en tu alcancía)
async function addTransaction(type, amount, description) {
  try {
    const result = await transactionHelpers.addTransaction(currentUser.id, type, amount, description)

    if (result.success) {
      // 🎉 ¡Éxito! Actualizar todo
      await updateStats()
      await loadTransactions()
      alert(`${type === "income" ? "Ingreso" : "Gasto"} agregado exitosamente! 🎉`)
    } else {
      alert(`Error: ${result.error}`)
    }
  } catch (error) {
    console.error("Error agregando transacción:", error)
    alert("Error agregando transacción. Intenta de nuevo.")
  }
}

// 🚪 Cerrar sesión (como salir de casa)
async function logout() {
  if (confirm("¿Estás seguro de que quieres cerrar sesión?")) {
    const result = await authHelpers.signOut()

    if (result.success) {
      localStorage.removeItem("controlcash_current_user")
      window.location.href = "login.html"
    } else {
      alert("Error cerrando sesión")
    }
  }
}

// 🎨 Funciones para abrir y cerrar ventanas emergentes
function openModal(modalId) {
  document.getElementById(modalId).style.display = "block"
}

function closeModal(modalId) {
  document.getElementById(modalId).style.display = "none"
}

// 📊 Generar reporte (como hacer un resumen de tu dinero)
async function generateReport() {
  try {
    const result = await transactionHelpers.getTransactions(currentUser.id, 100)

    if (!result.success || result.transactions.length === 0) {
      alert("No hay transacciones para generar un reporte")
      return
    }

    const transactions = result.transactions
    const statsResult = await transactionHelpers.getStats(currentUser.id)

    if (!statsResult.success) {
      alert("Error generando reporte")
      return
    }

    const { totalIncome, totalExpenses, balance } = statsResult.stats

    // 📝 Crear reporte
    let report = "REPORTE FINANCIERO - CONTROLCASH\n"
    report += "=====================================\n\n"
    report += `Ingresos Totales: $${totalIncome.toFixed(2)}\n`
    report += `Gastos Totales: $${totalExpenses.toFixed(2)}\n`
    report += `Balance: $${balance.toFixed(2)}\n\n`
    report += "TRANSACCIONES RECIENTES:\n"
    report += "------------------------\n"

    transactions.slice(0, 10).forEach((transaction) => {
      report += `${new Date(transaction.created_at).toLocaleDateString("es-ES")} - ${transaction.description}: ${transaction.type === "income" ? "+" : "-"}$${Number.parseFloat(transaction.amount).toFixed(2)}\n`
    })

    // 💾 Descargar archivo
    const blob = new Blob([report], { type: "text/plain" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `reporte_controlcash_${new Date().toISOString().split("T")[0]}.txt`
    a.click()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error("Error generando reporte:", error)
    alert("Error generando reporte")
  }
}

// 🎯 Establecer meta (como decidir cuánto quieres ahorrar)
async function setGoal() {
  const goalAmount = prompt("Establece tu meta de ahorro mensual:")

  if (goalAmount && !isNaN(goalAmount)) {
    try {
      const { data, error } = await supabase.from("goals").insert([
        {
          user_id: currentUser.id,
          title: "Meta de Ahorro Mensual",
          target_amount: Number.parseFloat(goalAmount),
          target_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días
        },
      ])

      if (error) throw error

      alert(`¡Meta establecida: $${goalAmount} mensuales! 🎯`)
    } catch (error) {
      console.error("Error estableciendo meta:", error)
      alert("Error estableciendo meta")
    }
  }
}

// 🖱️ Cerrar ventanas emergentes al hacer clic fuera
window.onclick = (event) => {
  const modals = document.querySelectorAll(".modal")
  modals.forEach((modal) => {
    if (event.target === modal) {
      modal.style.display = "none"
    }
  })
}

// 🌍 Hacer funciones disponibles globalmente
window.logout = logout
window.openModal = openModal
window.closeModal = closeModal
window.generateReport = generateReport
window.setGoal = setGoal
