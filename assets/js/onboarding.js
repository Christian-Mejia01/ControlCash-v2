function nextPage() {
  const currentPage = window.location.pathname

  if (currentPage.includes("index.html") || currentPage === "/") {
    window.location.href = "onboarding-2.html"
  } else if (currentPage.includes("onboarding-2.html")) {
    window.location.href = "onboarding-3.html"
  } else if (currentPage.includes("onboarding-3.html")) {
    window.location.href = "register.html"
  }
}

function goBack() {
  const currentPage = window.location.pathname

  if (currentPage.includes("onboarding-2.html")) {
    window.location.href = "index.html"
  } else if (currentPage.includes("onboarding-3.html")) {
    window.location.href = "onboarding-2.html"
  } else if (currentPage.includes("register.html")) {
    window.location.href = "onboarding-3.html"
  } else if (currentPage.includes("login.html")) {
    window.location.href = "index.html"
  }
}

// Animaciones suaves para las transiciones
document.addEventListener("DOMContentLoaded", () => {
  const container = document.querySelector(".onboarding-container") || document.querySelector(".login-container")
  if (container) {
    container.style.opacity = "0"
    container.style.transform = "translateY(20px)"

    setTimeout(() => {
      container.style.transition = "all 0.5s ease"
      container.style.opacity = "1"
      container.style.transform = "translateY(0)"
    }, 100)
  }
})
