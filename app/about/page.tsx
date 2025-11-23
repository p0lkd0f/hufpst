"use client"

import Link from "next/link"
import { ArrowLeft, AlertTriangle, Zap, Shield, Globe, Users, Target, TrendingUp } from "lucide-react"
import Header from "@/components/header"
import Footer from "@/components/footer"

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-6xl mx-auto px-6 py-16">
        <Link href="/" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 mb-8 transition-colors">
          <ArrowLeft size={20} />
          Back to home
        </Link>

        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-black text-2xl">⚠</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-black bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 bg-clip-text text-transparent tracking-tight">
              SOSInformatic
            </h1>
          </div>
          <p className="text-2xl md:text-3xl text-muted-foreground font-medium mb-4">
            Your Ultimate Tech & Information Hub
          </p>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Breaking tech news, critical insights, and emergency alerts from the digital world
          </p>
        </div>

        {/* Mission Section */}
        <section className="mb-16">
          <div className="bg-gradient-to-br from-red-500/10 via-orange-500/10 to-yellow-500/10 rounded-2xl p-8 md:p-12 border border-red-500/20">
            <div className="flex items-start gap-4 mb-6">
              <div className="p-3 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg">
                <Target size={24} className="text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-foreground mb-4">Our Mission</h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                  At SOSInformatic, we're on a mission to keep you informed about the most critical developments in technology, 
                  cybersecurity, and digital innovation. We believe that in today's fast-paced digital world, staying ahead of 
                  the curve isn't just an advantage—it's a necessity.
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  We curate and deliver breaking news, in-depth analysis, and actionable insights that matter most to tech 
                  professionals, entrepreneurs, and digital enthusiasts worldwide.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* What We Do */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-foreground mb-8 text-center">What We Do</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 bg-card rounded-xl border border-border hover:border-accent transition-all hover:shadow-lg">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center mb-4">
                <Zap size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Breaking News</h3>
              <p className="text-muted-foreground">
                Get instant updates on the latest tech breakthroughs, security alerts, and industry disruptions as they happen.
              </p>
            </div>

            <div className="p-6 bg-card rounded-xl border border-border hover:border-accent transition-all hover:shadow-lg">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-lg flex items-center justify-center mb-4">
                <Shield size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Critical Insights</h3>
              <p className="text-muted-foreground">
                Deep-dive analysis and expert perspectives on cybersecurity threats, tech trends, and digital transformation.
              </p>
            </div>

            <div className="p-6 bg-card rounded-xl border border-border hover:border-accent transition-all hover:shadow-lg">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-red-500 rounded-lg flex items-center justify-center mb-4">
                <AlertTriangle size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Emergency Alerts</h3>
              <p className="text-muted-foreground">
                Real-time notifications about critical security vulnerabilities, system outages, and urgent tech updates.
              </p>
            </div>

            <div className="p-6 bg-card rounded-xl border border-border hover:border-accent transition-all hover:shadow-lg">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-yellow-500 rounded-lg flex items-center justify-center mb-4">
                <Globe size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Global Coverage</h3>
              <p className="text-muted-foreground">
                Comprehensive coverage of tech news from Silicon Valley to emerging tech hubs around the world.
              </p>
            </div>

            <div className="p-6 bg-card rounded-xl border border-border hover:border-accent transition-all hover:shadow-lg">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Trend Analysis</h3>
              <p className="text-muted-foreground">
                Identify emerging technologies and market trends before they become mainstream.
              </p>
            </div>

            <div className="p-6 bg-card rounded-xl border border-border hover:border-accent transition-all hover:shadow-lg">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center mb-4">
                <Users size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Community Driven</h3>
              <p className="text-muted-foreground">
                A platform where tech professionals share knowledge, insights, and collaborate on solving digital challenges.
              </p>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="mb-16">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-950 dark:to-slate-900 rounded-2xl p-8 md:p-12 text-white">
            <h2 className="text-3xl font-bold mb-8 text-center">Why Choose SOSInformatic?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-gradient-to-r from-red-400 to-orange-400 rounded-full"></span>
                  Speed & Accuracy
                </h3>
                <p className="text-white/80 leading-relaxed">
                  We deliver news faster than traditional media, with verified sources and fact-checked information. 
                  When seconds count, we're there first.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-full"></span>
                  Expert Curation
                </h3>
                <p className="text-white/80 leading-relaxed">
                  Our team of tech journalists and industry experts filter the noise to bring you only the most 
                  important and relevant information.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-gradient-to-r from-yellow-400 to-red-400 rounded-full"></span>
                  Unbiased Reporting
                </h3>
                <p className="text-white/80 leading-relaxed">
                  We maintain editorial independence and provide objective analysis without corporate influence or 
                  hidden agendas.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-gradient-to-r from-red-400 to-yellow-400 rounded-full"></span>
                  Actionable Intelligence
                </h3>
                <p className="text-white/80 leading-relaxed">
                  Beyond just news, we provide actionable insights that help you make informed decisions in 
                  your tech career and business.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="text-center">
          <div className="bg-gradient-to-br from-red-500/10 via-orange-500/10 to-yellow-500/10 rounded-2xl p-8 md:p-12 border border-red-500/20">
            <h2 className="text-3xl font-bold text-foreground mb-4">Join the SOSInformatic Community</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Stay informed, stay ahead. Join thousands of tech professionals who trust SOSInformatic for their 
              daily tech news and insights.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/"
                className="px-8 py-3 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white rounded-lg font-semibold transition-all transform hover:scale-105 shadow-lg"
              >
                Explore Articles
              </Link>
              <Link
                href="/write"
                className="px-8 py-3 bg-background border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white rounded-lg font-semibold transition-all transform hover:scale-105"
              >
                Contribute Content
              </Link>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  )
}

