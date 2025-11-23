"use client"

import { useState, useEffect } from "react"
import { Flame, TrendingUp } from "lucide-react"
import Link from "next/link"

interface HotNewsItem {
  id: string
  title: string
  badge: string
  trend: number
  excerpt: string
  timestamp: string
  category: string
  url?: string
  content?: string
  author?: string
  image?: string
  reads?: number
  likes?: number
  date?: string
  source?: string
  [key: string]: any
}

export default function HotNews() {
  const [news, setNews] = useState<HotNewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchHotNews = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/news?category=all&pageSize=10&page=1")
        const data = await response.json()

        if (!response.ok || !data.articles) {
          throw new Error(data.error || "Failed to fetch news")
        }

        // Filter out articles without images and deduplicate by URL and title
        const seenUrls = new Set<string>()
        const seenTitles = new Set<string>()
        const articlesWithImages = data.articles
          .filter((article: any) => {
            if (!article.image) return false
            
            // Normalize title for comparison (lowercase, trim)
            const normalizedTitle = article.title?.toLowerCase().trim() || ''
            
            // Check for duplicates by URL or title
            if (article.url && seenUrls.has(article.url)) return false
            if (normalizedTitle && seenTitles.has(normalizedTitle)) return false
            
            // Add to seen sets
            if (article.url) seenUrls.add(article.url)
            if (normalizedTitle) seenTitles.add(normalizedTitle)
            return true
          })
        // Take first 3 articles with images, or all if less than 3
        const displayArticles = articlesWithImages.slice(0, 3)
        const hotNews = displayArticles.map((article: any) => ({
          ...article,
          id: article.id,
          title: article.title,
          badge: article.category,
          trend: Math.floor(Math.random() * 10000),
          excerpt: article.excerpt,
          timestamp: article.date,
        }))
        setNews(hotNews)
        setError(null)
      } catch (error) {
        console.error("[v0] Error fetching hot news:", error)
        setError(error instanceof Error ? error.message : "Failed to load hot news")
      } finally {
        setLoading(false)
      }
    }

    fetchHotNews()
  }, [])

  if (loading) {
    return (
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 bg-muted rounded-xl animate-pulse"></div>
          ))}
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-6 text-center">
          <p className="text-destructive font-medium">{error}</p>
        </div>
      </section>
    )
  }
  
  // Show message only if not loading and no news
  if (news.length === 0 && !loading) {
    return (
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="bg-muted/50 border border-border rounded-xl p-6 text-center">
          <p className="text-muted-foreground">No hot news available. Check back later!</p>
        </div>
      </section>
    )
  }
  
  if (news.length === 0) {
    return null // Still loading
  }

  return (
    <section className="py-16 px-6 max-w-7xl mx-auto bg-gradient-to-br from-background to-muted/30">
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-3">
          <Flame className="text-accent" size={28} />
          <h2 className="text-4xl font-bold text-foreground">Hot News</h2>
        </div>
        <p className="text-muted-foreground">Stay updated with the latest trending stories</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {news.map((item, index) => {
          // Use ID and URL for linking to avoid URL length limits with large content
          const articleLink = item.id && item.url
            ? `/article?id=${encodeURIComponent(item.id)}&url=${encodeURIComponent(item.url)}`
            : `/article?article=${encodeURIComponent(JSON.stringify(item))}`
          // Use combination of ID and index to ensure unique keys
          const uniqueKey = item.id ? `${item.id}-${index}` : `article-${index}-${item.url || item.title || Date.now()}`
          return (
            <Link
              key={uniqueKey}
              href={articleLink}
              className="group relative p-6 bg-white dark:bg-slate-900 rounded-xl border border-border hover:border-accent transition-all duration-300 hover:shadow-lg hover:shadow-accent/10 animate-slide-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 bg-accent/10 text-accent text-xs font-bold rounded-full">{item.badge}</span>
                <span className="flex items-center gap-1 text-accent font-semibold text-sm">
                  <TrendingUp size={14} />
                  {item.trend}
                </span>
              </div>

              <div className="mb-4">
                <h3 className="font-bold text-foreground text-lg mb-2 group-hover:text-accent transition-colors line-clamp-2">
                  {item.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2">{item.excerpt}</p>
              </div>

              <p className="text-xs text-muted-foreground">{item.timestamp}</p>

              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-accent to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-300 rounded-b-xl"></div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
