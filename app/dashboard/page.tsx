"use client"

import { useEffect, useState, useMemo } from "react"
import { useAuth } from "@/components/auth-provider"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Plus,
  FileText,
  Target,
  LogOut,
  User,
  BarChartIcon,
  PieChartIcon,
} from "lucide-react"
import { TransactionModal } from "@/components/transaction-modal"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { format } from "date-fns"
import { es } from "date-fns/locale"

interface Transaction {
  id: string
  type: "income" | "expense"
  amount: number
  description: string
  category: string
  created_at: string
}

interface Stats {
  totalIncome: number
  totalExpenses: number
  balance: number
  transactionCount: number
}

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#0088FE", "#00C49F", "#FFBB28", "#FF8042"]

export default function DashboardPage() {
  const { user, signOut } = useAuth()
  const { toast } = useToast()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [stats, setStats] = useState<Stats>({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    transactionCount: 0,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [showIncomeModal, setShowIncomeModal] = useState(false)
  const [showExpenseModal, setShowExpenseModal] = useState(false)

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  const loadData = async () => {
    try {
      await Promise.all([loadTransactions(), loadStats()])
    } catch (error) {
      console.error("Error loading data:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los datos",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const loadTransactions = async () => {
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user?.id)
      .order("created_at", { ascending: false })
      .limit(50)

    if (error) {
      throw error
    }

    setTransactions(data || [])
  }

  const loadStats = async () => {
    const { data, error } = await supabase.from("transactions").select("type, amount").eq("user_id", user?.id)

    if (error) {
      throw error
    }

    const newStats = (data || []).reduce(
      (acc, transaction) => {
        const amount = Number(transaction.amount)
        if (transaction.type === "income") {
          acc.totalIncome += amount
        } else {
          acc.totalExpenses += amount
        }
        acc.transactionCount++
        return acc
      },
      { totalIncome: 0, totalExpenses: 0, balance: 0, transactionCount: 0 },
    )

    newStats.balance = newStats.totalIncome - newStats.totalExpenses
    setStats(newStats)
  }

  const handleTransactionAdded = () => {
    loadData()
    setShowIncomeModal(false)
    setShowExpenseModal(false)
    toast({
      title: "¡Éxito!",
      description: "Transacción agregada correctamente",
    })
  }

  const handleSignOut = async () => {
    await signOut()
    toast({
      title: "Sesión cerrada",
      description: "Has cerrado sesión exitosamente",
    })
  }

  const generateReport = () => {
    const reportText = `
REPORTE FINANCIERO - CONTROLCASH
=====================================
Generado el: ${new Date().toLocaleDateString("es-ES")}

RESUMEN FINANCIERO:
- Ingresos Totales: $${stats.totalIncome.toFixed(2)}
- Gastos Totales: $${stats.totalExpenses.toFixed(2)}
- Balance: $${stats.balance.toFixed(2)}
- Total de Transacciones: ${stats.transactionCount}

TRANSACCIONES RECIENTES:
${transactions
  .slice(0, 10)
  .map(
    (t) =>
      `${new Date(t.created_at).toLocaleDateString("es-ES")} - ${t.description}: ${t.type === "income" ? "+" : "-"}$${t.amount}`,
  )
  .join("\n")}
    `.trim()

    const blob = new Blob([reportText], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `reporte-controlcash-${new Date().toISOString().split("T")[0]}.txt`
    a.click()
    URL.revokeObjectURL(url)

    toast({
      title: "Reporte generado",
      description: "El reporte se ha descargado exitosamente",
    })
  }

  const monthlyChartData = useMemo(() => {
    const monthlyMap = new Map<string, { income: number; expense: number }>()

    transactions.forEach((t) => {
      const monthYear = format(new Date(t.created_at), "MMM yyyy", { locale: es })
      if (!monthlyMap.has(monthYear)) {
        monthlyMap.set(monthYear, { income: 0, expense: 0 })
      }
      const data = monthlyMap.get(monthYear)!
      if (t.type === "income") {
        data.income += Number(t.amount)
      } else {
        data.expense += Number(t.amount)
      }
    })

    const sortedData = Array.from(monthlyMap.entries())
      .map(([month, values]) => ({ month, ...values }))
      .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime())

    return sortedData
  }, [transactions])

  const expenseCategoryData = useMemo(() => {
    const categoryMap = new Map<string, number>()

    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        const category = t.category || "Sin Categoría"
        categoryMap.set(category, (categoryMap.get(category) || 0) + Number(t.amount))
      })

    const data = Array.from(categoryMap.entries()).map(([name, value], index) => ({
      name,
      value,
      color: COLORS[index % COLORS.length],
    }))

    return data.sort((a, b) => b.value - a.value)
  }, [transactions])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Wallet className="h-8 w-8 text-green-600" />
              <h1 className="text-2xl font-bold text-gray-900">ControlCash</h1>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">{user?.user_metadata?.name || user?.email}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                className="text-gray-600 hover:text-gray-900 bg-transparent"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="animate-fade-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Ingresos Totales</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">${stats.totalIncome.toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Gastos Totales</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">${stats.totalExpenses.toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card className="animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Balance</CardTitle>
              <Wallet className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stats.balance >= 0 ? "text-blue-600" : "text-red-600"}`}>
                ${stats.balance.toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-8 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <CardHeader>
            <CardTitle>Acciones Rápidas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button onClick={() => setShowIncomeModal(true)} className="bg-green-600 hover:bg-green-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Agregar Ingreso
              </Button>

              <Button onClick={() => setShowExpenseModal(true)} className="bg-red-600 hover:bg-red-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Agregar Gasto
              </Button>

              <Button
                onClick={generateReport}
                variant="outline"
                className="border-blue-600 text-blue-600 hover:bg-blue-50 bg-transparent"
              >
                <FileText className="h-4 w-4 mr-2" />
                Ver Reporte
              </Button>

              <Button variant="outline" className="border-purple-600 text-purple-600 hover:bg-purple-50 bg-transparent">
                <Target className="h-4 w-4 mr-2" />
                Establecer Meta
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="animate-fade-in" style={{ animationDelay: "0.5s" }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg font-medium text-gray-900">Ingresos vs. Gastos Mensuales</CardTitle>
              <BarChartIcon className="h-5 w-5 text-gray-500" />
            </CardHeader>
            <CardContent className="h-[300px] w-full">
              {monthlyChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="month" stroke="#666" />
                    <YAxis stroke="#666" />
                    <Tooltip
                      formatter={(value: number) => `$${value.toFixed(2)}`}
                      labelFormatter={(label: string) => `Mes: ${label}`}
                    />
                    <Legend />
                    <Bar dataKey="income" name="Ingresos" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" name="Gastos" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  No hay datos de transacciones para mostrar el gráfico mensual.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="animate-fade-in" style={{ animationDelay: "0.6s" }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg font-medium text-gray-900">Gastos por Categoría</CardTitle>
              <PieChartIcon className="h-5 w-5 text-gray-500" />
            </CardHeader>
            <CardContent className="h-[300px] w-full">
              {expenseCategoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseCategoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {expenseCategoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number, name: string) => [`$${value.toFixed(2)}`, name]}
                      labelFormatter={(label: string) => `Categoría: ${label}`}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  No hay datos de gastos para mostrar el gráfico de categorías.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Transactions */}
        <Card className="animate-fade-in" style={{ animationDelay: "0.4s" }}>
          <CardHeader>
            <CardTitle>Transacciones Recientes</CardTitle>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Wallet className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No hay transacciones registradas</p>
                <p className="text-sm">Comienza agregando tu primera transacción</p>
              </div>
            ) : (
              <div className="space-y-4">
                {transactions.slice(0, 10).map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`p-2 rounded-full ${
                          transaction.type === "income" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                        }`}
                      >
                        {transaction.type === "income" ? (
                          <TrendingUp className="h-4 w-4" />
                        ) : (
                          <TrendingDown className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{transaction.description}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(transaction.created_at).toLocaleDateString("es-ES")}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-semibold ${transaction.type === "income" ? "text-green-600" : "text-red-600"}`}
                      >
                        {transaction.type === "income" ? "+" : "-"}${transaction.amount}
                      </p>
                      <Badge variant="secondary" className="text-xs">
                        {transaction.category}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Modals */}
      <TransactionModal
        isOpen={showIncomeModal}
        onClose={() => setShowIncomeModal(false)}
        onSuccess={handleTransactionAdded}
        type="income"
        title="Agregar Ingreso"
      />

      <TransactionModal
        isOpen={showExpenseModal}
        onClose={() => setShowExpenseModal(false)}
        onSuccess={handleTransactionAdded}
        type="expense"
        title="Agregar Gasto"
      />
    </div>
  )
}
