"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight, Calendar, User } from "lucide-react"
import Link from "next/link"

interface CarouselArticle {
  id: string
  title: string
  category: string
  author: string
  date: string
  image: string
  excerpt?: string
  url?: string
  content?: string
  reads?: number
  likes?: number
  source?: string
  [key: string]: any
}

export default function FeaturedCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)
  const [articles, setArticles] = useState<CarouselArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/news?category=all&pageSize=10&page=1")
        const data = await response.json()

        if (!response.ok || !data.articles) {
          throw new Error(data.error || "Failed to fetch articles")
        }

        // Filter out articles without images and deduplicate by URL and title
        const seenUrls = new Set<string>()
        const seenTitles = new Set<string>()
        const articlesWithImages = data.articles
          .filter((article: CarouselArticle) => {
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
        
        // Take first 4 articles with images, or all if less than 4
        const displayArticles = articlesWithImages.slice(0, 4)
        setArticles(displayArticles)
        setError(null)
      } catch (error) {
        console.error("[v0] Error fetching articles:", error)
        setError(error instanceof Error ? error.message : "Failed to load articles")
      } finally {
        setLoading(false)
      }
    }

    fetchArticles()
  }, [])

  useEffect(() => {
    if (!autoPlay || articles.length === 0) return

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % articles.length)
    }, 5000)

    return () => clearInterval(timer)
  }, [autoPlay, articles.length])

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + articles.length) % articles.length)
    setAutoPlay(false)
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % articles.length)
    setAutoPlay(false)
  }

  if (loading) {
    return (
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="h-96 bg-muted rounded-xl animate-pulse"></div>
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
  
  // Show message only if not loading and no articles
  if (articles.length === 0 && !loading) {
    return (
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="bg-muted/50 border border-border rounded-xl p-6 text-center">
          <p className="text-muted-foreground">No featured articles available. Check back later!</p>
        </div>
      </section>
    )
  }
  
  if (articles.length === 0) {
    return null // Still loading
  }

  const currentArticle = articles[currentIndex]
  const articleLink = currentArticle.id && currentArticle.url
    ? `/article?id=${encodeURIComponent(currentArticle.id)}&url=${encodeURIComponent(currentArticle.url)}`
    : `/article?article=${encodeURIComponent(JSON.stringify(currentArticle))}`

  return (
    <section id="articles" className="py-16 px-6 max-w-7xl mx-auto">
      <div className="mb-10">
        <h2 className="text-4xl font-bold text-foreground mb-2">Featured Stories</h2>
        <p className="text-muted-foreground">Check out our latest and most popular articles</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 min-h-96">
        {articles
          .filter((post, idx, self) => {
            // Additional deduplication: filter by URL and title to ensure no duplicates in display
            const normalizedTitle = post.title?.toLowerCase().trim() || ''
            return idx === self.findIndex((p) => 
              (p.url && p.url === post.url) || 
              (normalizedTitle && p.title?.toLowerCase().trim() === normalizedTitle)
            )
          })
          .map((post, index) => {
          // Use ID and URL for linking to avoid URL length limits with large content
          const link = post.id && post.url
            ? `/article?id=${encodeURIComponent(post.id)}&url=${encodeURIComponent(post.url)}`
            : `/article?article=${encodeURIComponent(JSON.stringify(post))}`
          // Use combination of ID and index to ensure unique keys
          const uniqueKey = post.id ? `${post.id}-${index}` : `article-${index}-${post.url || post.title || Date.now()}`
          return (
            <Link
              key={uniqueKey}
              href={link}
              className={`relative rounded-xl overflow-hidden cursor-pointer transition-all duration-500 transform group ${
                index === currentIndex
                  ? "lg:col-span-2 lg:row-span-2 scale-100"
                  : "opacity-60 hover:opacity-80 scale-95 hover:scale-100"
              }`}
              onClick={(e) => {
                if (index !== currentIndex) {
                  e.preventDefault()
                  setCurrentIndex(index)
                  setAutoPlay(false)
                }
              }}
              onMouseEnter={() => setAutoPlay(false)}
              onMouseLeave={() => setAutoPlay(true)}
            >
              <div className="relative h-full min-h-96 md:min-h-auto overflow-hidden bg-gradient-to-br from-primary to-accent">
                {post.image ? (
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      // Hide image if it fails to load
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center">
                    <span className="text-white/60 text-sm">No image available</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
              </div>

              <div className="absolute inset-0 p-6 flex flex-col justify-end">
                <span className="inline-block w-fit px-3 py-1 bg-accent/90 text-white text-xs font-semibold rounded-full mb-4">
                  {post.category}
                </span>
                <h3 className="text-white font-bold text-lg md:text-2xl mb-4 line-clamp-2">{post.title}</h3>
                <div className="flex items-center gap-4 text-white/80 text-sm">
                  <span className="flex items-center gap-1">
                    <User size={16} />
                    {post.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={16} />
                    {post.date}
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {articles.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentIndex(index)
                setAutoPlay(false)
              }}
              className={`h-2 rounded-full transition-all ${
                index === currentIndex ? "bg-primary w-8" : "bg-border w-2 hover:bg-muted-foreground"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handlePrev}
            className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground hover:text-primary"
            aria-label="Previous slide"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={handleNext}
            className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground hover:text-primary"
            aria-label="Next slide"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </div>
    </section>
  )
}
