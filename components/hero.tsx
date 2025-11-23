"use client"

import { ChevronDown } from "lucide-react"

export default function Hero() {
  const scrollToArticles = () => {
    const articlesSection = document.getElementById("articles")
    if (articlesSection) {
      articlesSection.scrollIntoView({ behavior: "smooth" })
    } else {
      // Fallback: scroll to featured carousel
      window.scrollTo({ top: window.innerHeight, behavior: "smooth" })
    }
  }

  return (
    <section className="relative min-h-[50vh] flex items-center justify-center bg-gradient-to-br from-slate-900 via-primary to-slate-900 dark:from-slate-950 dark:via-slate-800 dark:to-slate-950 overflow-hidden py-12">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 bg-accent/20 rounded-full blur-3xl -top-20 -left-20 animate-pulse"></div>
        <div className="absolute w-96 h-96 bg-primary/20 rounded-full blur-3xl -bottom-20 -right-20 animate-pulse"></div>
      </div>

      <div className="relative z-10 text-center max-w-3xl mx-auto px-6">
        <h2 className="text-5xl md:text-6xl font-bold text-white mb-4 animate-fade-in-up">
          Welcome to{" "}
          <span className="bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
            SOSInformatic
          </span>
        </h2>
        <p className="text-lg md:text-xl text-white/80 mb-3 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
          Your Ultimate Tech & Information Hub
        </p>
        <p className="text-base md:text-lg text-white/70 mb-6 animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
          Breaking tech news, critical insights, and emergency alerts from the digital world
        </p>
        <button
          onClick={scrollToArticles}
          className="px-8 py-3 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white rounded-lg font-semibold transition-all transform hover:scale-105 shadow-lg animate-fade-in-up cursor-pointer"
          style={{ animationDelay: "0.4s" }}
        >
          Explore Latest Updates
        </button>
      </div>

      <button
        onClick={scrollToArticles}
        className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10 p-2 hover:bg-white/10 rounded-full transition-all cursor-pointer"
        aria-label="Scroll to articles"
      >
        <ChevronDown className="text-white/60 hover:text-white animate-bounce" size={28} />
      </button>
    </section>
  )
}
