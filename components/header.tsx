"use client"

import Link from "next/link"
import { Mail, Github, Linkedin, Twitter, Rss } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-slate-950 border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-lg flex items-center justify-center shadow-lg">
            <span className="text-white font-black text-sm">⚠</span>
          </div>
          <h1 className="text-2xl font-black bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 bg-clip-text text-transparent tracking-tight">
            SOSInformatic
          </h1>
        </div>

        <nav className="hidden md:flex items-center gap-8">
          <Link href="/" className="text-foreground hover:text-primary transition-colors font-medium">
            Home
          </Link>
          <Link href="#articles" className="text-foreground hover:text-primary transition-colors font-medium">
            Articles
          </Link>
          <Link href="/about" className="text-foreground hover:text-primary transition-colors font-medium">
            About
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/write">
            <Button variant="default" size="sm">
              Write
            </Button>
          </Link>
          <a
            href="mailto:contact@sosinformatic.com"
            aria-label="Email"
            className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground hover:text-primary"
          >
            <Mail size={20} />
          </a>
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Twitter"
            className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground hover:text-primary"
          >
            <Twitter size={20} />
          </a>
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground hover:text-primary"
          >
            <Linkedin size={20} />
          </a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground hover:text-primary"
          >
            <Github size={20} />
          </a>
          <a
            href="#rss"
            aria-label="RSS Feed"
            className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground hover:text-primary"
          >
            <Rss size={20} />
          </a>
        </div>
      </div>
    </header>
  )
}
