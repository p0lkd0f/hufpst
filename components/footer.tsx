"use client"

import { Mail, Github, Linkedin, Twitter, Rss, Heart, ArrowUp } from "lucide-react"
import { useState } from "react"
import Link from "next/link"

export default function Footer() {
  const [scrollToTop] = useState(false)

  const scrollToTopClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <footer className="bg-slate-900 dark:bg-slate-950 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12 pb-8 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-black text-sm">⚠</span>
              </div>
              <h3 className="text-xl font-black bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 bg-clip-text text-transparent tracking-tight">
                SOSInformatic
              </h3>
            </div>
            <p className="text-white/60 text-sm leading-relaxed">
              Your daily source for inspiring stories, insights, and the latest technology news.
            </p>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-white">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-white/60 hover:text-accent transition-colors text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link href="#articles" className="text-white/60 hover:text-accent transition-colors text-sm">
                  Articles
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-white/60 hover:text-accent transition-colors text-sm">
                  About
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-white">Categories</h4>
            <ul className="space-y-2">
              <li>
                <a href="#articles" className="text-white/60 hover:text-accent transition-colors text-sm">
                  Featured Stories
                </a>
              </li>
              <li>
                <a href="#articles" className="text-white/60 hover:text-accent transition-colors text-sm">
                  Hot News
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-white">Subscribe</h4>
            <div className="flex flex-col gap-2">
              <input
                type="email"
                placeholder="Your email"
                className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:border-accent transition-colors text-sm"
              />
              <button className="px-4 py-2 bg-accent hover:bg-accent/90 text-slate-900 font-semibold rounded-lg transition-colors text-sm">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8 pb-8 border-b border-white/10">
          <div className="flex gap-3">
            {[
              { icon: Mail, label: "Email" },
              { icon: Twitter, label: "Twitter" },
              { icon: Linkedin, label: "LinkedIn" },
              { icon: Github, label: "GitHub" },
              { icon: Rss, label: "RSS" },
            ].map(({ icon: Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/10 hover:bg-accent text-white hover:text-slate-900 transition-all hover:scale-110"
              >
                <Icon size={18} />
              </a>
            ))}
          </div>

          <button
            onClick={scrollToTopClick}
            className="group relative w-10 h-10 flex items-center justify-center bg-gradient-to-br from-red-500/20 via-orange-500/20 to-yellow-500/20 hover:from-red-500 hover:via-orange-500 hover:to-yellow-500 border border-white/20 hover:border-transparent text-white rounded-full transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-accent/50"
            aria-label="Back to top"
          >
            <ArrowUp size={18} className="group-hover:animate-bounce" />
          </button>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/60 text-sm">© 2025 SOSInformatic. All rights reserved.</p>
          <div className="flex items-center gap-2 text-white/60 text-sm">
            <span>Made with</span>
            <Heart size={16} className="text-accent fill-accent" />
            <span>by developers like you</span>
          </div>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-white/60 hover:text-accent transition-colors text-sm">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-white/60 hover:text-accent transition-colors text-sm">
              Terms of Service
            </Link>
          </div>
        </div>

        {/* Sponsor Note */}
        <div className="mt-6 pt-6 border-t border-white/10 text-center">
          <p className="text-white/40 text-xs">
            Powered by news from{" "}
            <a
              href="https://www.huffingtonpost.fr/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/50 hover:text-accent transition-colors underline underline-offset-2"
            >
              HuffPost
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
