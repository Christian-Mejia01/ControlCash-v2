const currentUser = JSON.parse(localStorage.getItem("controlcash_current_user"))
const users = JSON.parse(localStorage.getItem("controlcash_users")) || []

// Verificar autenticación
if (!currentUser) {
  window.location.href = "login.html"
}

document.addEventListener("DOMContentLoaded", () => {
  loadUserData()
  setupEventListeners()
})

function loadUserData() {
  // Actualizar nombre de usuario
  document.getElementById("userName").textContent = currentUser.nombre

  // Calcular estadísticas
  updateStats()
  loadTransactions()
}

function updateStats() {
  const transactions = currentUser.transactions || []

  let totalIncome = 0
  let totalExpenses = 0

  transactions.forEach((transaction) => {
    if (transaction.type === "income") {
      totalIncome += transaction.amount
    } else {
      totalExpenses += transaction.amount
    }
  })

  const balance = totalIncome - totalExpenses

  document.getElementById("totalIncome").textContent = `$${totalIncome.toFixed(2)}`
  document.getElementById("totalExpenses").textContent = `$${totalExpenses.toFixed(2)}`
  document.getElementById("balance").textContent = `$${balance.toFixed(2)}`

  // Actualizar color del balance
  const balanceElement = document.getElementById("balance")
  if (balance > 0) {
    balanceElement.className = "amount income"
  } else if (balance < 0) {
    balanceElement.className = "amount expense"
  } else {
    balanceElement.className = "amount balance"
  }
}

function loadTransactions() {
  const transactionsList = document.getElementById("transactionsList")
  const transactions = currentUser.transactions || []

  if (transactions.length === 0) {
    transactionsList.innerHTML = '<p style="text-align: center; color: #666;">No hay transacciones registradas</p>'
    return
  }

  // Mostrar las últimas 5 transacciones
  const recentTransactions = transactions.slice(-5).reverse()

  transactionsList.innerHTML = recentTransactions
    .map(
      (transaction) => `
        <div class="transaction-item">
            <div class="transaction-info">
                <h4>${transaction.description}</h4>
                <p>${new Date(transaction.date).toLocaleDateString("es-ES")}</p>
            </div>
            <div class="transaction-amount ${transaction.type === "income" ? "positive" : "negative"}">
                ${transaction.type === "income" ? "+" : "-"}$${transaction.amount.toFixed(2)}
            </div>
        </div>
    `,
    )
    .join("")
}

function setupEventListeners() {
  // Formulario de ingresos
  document.getElementById("incomeForm").addEventListener("submit", function (e) {
    e.preventDefault()

    const amount = Number.parseFloat(document.getElementById("incomeAmount").value)
    const description = document.getElementById("incomeDescription").value

    addTransaction("income", amount, description)
    closeModal("incomeModal")
    this.reset()
  })

  // Formulario de gastos
  document.getElementById("expenseForm").addEventListener("submit", function (e) {
    e.preventDefault()

    const amount = Number.parseFloat(document.getElementById("expenseAmount").value)
    const description = document.getElementById("expenseDescription").value

    addTransaction("expense", amount, description)
    closeModal("expenseModal")
    this.reset()
  })
}

function addTransaction(type, amount, description) {
  if (!currentUser.transactions) {
    currentUser.transactions = []
  }

  const transaction = {
    id: Date.now(),
    type: type,
    amount: amount,
    description: description,
    date: new Date().toISOString(),
  }

  currentUser.transactions.push(transaction)

  // Actualizar en localStorage
  const userIndex = users.findIndex((u) => u.id === currentUser.id)
  if (userIndex !== -1) {
    users[userIndex] = currentUser
    localStorage.setItem("controlcash_users", JSON.stringify(users))
    localStorage.setItem("controlcash_current_user", JSON.stringify(currentUser))
  }

  // Actualizar interfaz
  updateStats()
  loadTransactions()

  // Mostrar mensaje de éxito
  alert(`${type === "income" ? "Ingreso" : "Gasto"} agregado exitosamente`)
}

function openModal(modalId) {
  document.getElementById(modalId).style.display = "block"
}

function closeModal(modalId) {
  document.getElementById(modalId).style.display = "none"
}

function logout() {
  if (confirm("¿Estás seguro de que quieres cerrar sesión?")) {
    localStorage.removeItem("controlcash_current_user")
    window.location.href = "login.html"
  }
}

function generateReport() {
  const transactions = currentUser.transactions || []
  if (transactions.length === 0) {
    alert("No hay transacciones para generar un reporte")
    return
  }

  let report = "REPORTE FINANCIERO - CONTROLCASH\n"
  report += "=====================================\n\n"

  let totalIncome = 0
  let totalExpenses = 0

  transactions.forEach((transaction) => {
    if (transaction.type === "income") {
      totalIncome += transaction.amount
    } else {
      totalExpenses += transaction.amount
    }
  })

  report += `Ingresos Totales: $${totalIncome.toFixed(2)}\n`
  report += `Gastos Totales: $${totalExpenses.toFixed(2)}\n`
  report += `Balance: $${(totalIncome - totalExpenses).toFixed(2)}\n\n`

  report += "TRANSACCIONES RECIENTES:\n"
  report += "------------------------\n"

  transactions
    .slice(-10)
    .reverse()
    .forEach((transaction) => {
      report += `${new Date(transaction.date).toLocaleDateString("es-ES")} - ${transaction.description}: ${transaction.type === "income" ? "+" : "-"}$${transaction.amount.toFixed(2)}\n`
    })

  // Crear y descargar archivo
  const blob = new Blob([report], { type: "text/plain" })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `reporte_controlcash_${new Date().toISOString().split("T")[0]}.txt`
  a.click()
  window.URL.revokeObjectURL(url)
}

function setGoal() {
  const goal = prompt("Establece tu meta de ahorro mensual:")
  if (goal && !isNaN(goal)) {
    currentUser.savingGoal = Number.parseFloat(goal)

    // Actualizar en localStorage
    const userIndex = users.findIndex((u) => u.id === currentUser.id)
    if (userIndex !== -1) {
      users[userIndex] = currentUser
      localStorage.setItem("controlcash_users", JSON.stringify(users))
      localStorage.setItem("controlcash_current_user", JSON.stringify(currentUser))
    }

    alert(`Meta establecida: $${goal} mensuales`)
  }
}

// Cerrar modales al hacer clic fuera de ellos
window.onclick = (event) => {
  const modals = document.querySelectorAll(".modal")
  modals.forEach((modal) => {
    if (event.target === modal) {
      modal.style.display = "none"
    }
  })
}
