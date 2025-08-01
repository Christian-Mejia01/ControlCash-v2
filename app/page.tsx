"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, ArrowRight } from "lucide-react"

const onboardingSteps = [
  {
    id: 1,
    title: "Adquiere el Poder de Controlar tus Finanzas",
    subtitle: "Gestiona tu dinero de manera inteligente y alcanza tus metas financieras",
    image: "/images/logo.png",
    showLogo: true,
  },
  {
    id: 2,
    title: "Bienvenido al futuro de las finanzas",
    subtitle: "Haz que tu Dinero trabaje para ti",
    image: "/images/personas-monedas.png",
    showLogo: false,
  },
  {
    id: 3,
    title: "Comienza a Administrar tus Ingresos Mejor",
    subtitle: "Toma el control total de tu economía personal",
    image: "/images/hombre-billetes.png",
    showLogo: false,
  },
]

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0)

  const nextStep = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const currentData = onboardingSteps[currentStep]

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white shadow-2xl animate-fade-in">
        <CardContent className="p-8 text-center relative">
          {currentStep > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={prevStep}
              className="absolute top-4 left-4 text-gray-600 hover:bg-gray-100"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}

          {currentData.showLogo ? (
            <div className="mb-8">
              <Image
                src={currentData.image || "/placeholder.svg"}
                alt="ControlCash Logo"
                width={120}
                height={120}
                className="mx-auto"
                priority
                unoptimized
              />
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-800 mb-6">ControlCash</h1>
              <div className="mb-8">
                <Image
                  src={currentData.image || "/placeholder.svg"}
                  alt="Illustration"
                  width={200}
                  height={200}
                  className="mx-auto"
                  unoptimized
                />
              </div>
            </>
          )}

          <h2 className="text-xl font-bold text-gray-800 mb-4 leading-tight">{currentData.title}</h2>

          <p className="text-gray-600 mb-8 leading-relaxed">{currentData.subtitle}</p>

          <div className="space-y-4">
            {currentStep < onboardingSteps.length - 1 ? (
              <Button
                onClick={nextStep}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-full transition-all duration-300 transform hover:scale-105"
              >
                Siguiente
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Link href="/register">
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-full transition-all duration-300 transform hover:scale-105">
                  Comenzar
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            )}

            <Link href="/login">
              <Button variant="link" className="text-blue-600 hover:text-blue-800 font-medium">
                Ya tengo una cuenta
              </Button>
            </Link>
          </div>

          {/* Indicadores de progreso */}
          <div className="flex justify-center space-x-2 mt-6">
            {onboardingSteps.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index === currentStep ? "bg-green-600" : "bg-gray-300"
                }`}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
