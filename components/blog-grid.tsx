"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Heart, MessageCircle, Share2, BookmarkIcon } from "lucide-react"
import Link from "next/link"

interface BlogPost {
  id: string
  title: string
  category: string
  author: string
  excerpt: string
  image: string
  date: string
  reads: number
  likes: number
  url?: string
  content?: string
  source?: string
  [key: string]: any
}

export default function BlogGrid() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [liked, setLiked] = useState<Set<string>>(new Set())
  const [error, setError] = useState<string | null>(null)
  const observerTarget = useRef<HTMLDivElement>(null)

  const fetchPosts = useCallback(async (pageNum: number, append: boolean = false, retryCount = 0) => {
    try {
      if (append) {
        setLoadingMore(true)
      } else {
        setLoading(true)
      }
      
      // Use proper pagination - each page gets different articles
      const pageSize = 20
      const response = await fetch(`/api/news?category=all&pageSize=${pageSize}&page=${pageNum}`)
      const data = await response.json()

      if (!response.ok || !data.articles) {
        throw new Error(data.error || "Failed to fetch articles")
      }
      
      // If no articles and this is the first page, wait a bit and retry (scraping might be in progress)
      if (data.articles.length === 0 && pageNum === 1 && retryCount < 3) {
        console.log(`[BlogGrid] No articles on first load, waiting for scraping... (retry ${retryCount + 1}/3)`)
        await new Promise(resolve => setTimeout(resolve, 3000)) // Wait 3 seconds
        return fetchPosts(pageNum, append, retryCount + 1)
      }

      // Filter out articles without images and deduplicate by URL and title
      const seenUrls = new Set<string>()
      const seenTitles = new Set<string>()
      
      let articlesWithImages = data.articles.filter((article: BlogPost) => {
        if (!article.image) return false
        
        // Normalize title for comparison
        const normalizedTitle = article.title?.toLowerCase().trim() || ''
        
        // Check for duplicates by URL or title
        if (article.url && seenUrls.has(article.url)) return false
        if (normalizedTitle && seenTitles.has(normalizedTitle)) return false
        
        // Add to seen sets
        if (article.url) seenUrls.add(article.url)
        if (normalizedTitle) seenTitles.add(normalizedTitle)
        return true
      })

      // For first page, skip first 10 articles (shown in featured/hot news)
      // For subsequent pages, use all articles
      let newPosts: BlogPost[] = []
      
      if (append) {
        // When appending, check against existing posts to avoid duplicates
        setPosts((prevPosts) => {
          const existingUrls = new Set(prevPosts.map(p => p.url).filter(Boolean))
          const existingTitles = new Set(prevPosts.map(p => p.title?.toLowerCase().trim()).filter(Boolean))
          const uniqueArticles = articlesWithImages.filter(article => {
            const normalizedTitle = article.title?.toLowerCase().trim() || ''
            return !(article.url && existingUrls.has(article.url)) && 
                   !(normalizedTitle && existingTitles.has(normalizedTitle))
          })
          const updatedPosts = [...prevPosts, ...uniqueArticles]
          
          // Update hasMore based on total
          const hasMoreArticles = data.total > updatedPosts.length
          setHasMore(hasMoreArticles && uniqueArticles.length > 0)
          console.log(`[BlogGrid] Appended ${uniqueArticles.length} articles, Total: ${updatedPosts.length}/${data.total}, HasMore: ${hasMoreArticles}`)
          
          return updatedPosts
        })
        return // Early return for append case
      } else {
        // First page: skip first 10 articles (for featured + hot news)
        if (pageNum === 1) {
          newPosts = articlesWithImages.slice(10)
        } else {
          newPosts = articlesWithImages
        }
        setPosts(newPosts)
      }

      // Check if we have more articles - compare total with current posts count
      const currentTotal = newPosts.length
      const hasMoreArticles = data.total > currentTotal
      setHasMore(hasMoreArticles && articlesWithImages.length > 0)
      
      console.log(`[BlogGrid] Page ${pageNum}: Loaded ${articlesWithImages.length} articles, Total: ${currentTotal}/${data.total}, HasMore: ${hasMoreArticles}`)
      
      setError(null)
    } catch (error) {
      console.error("[v0] Error fetching posts:", error)
      setError(error instanceof Error ? error.message : "Failed to load articles")
      setHasMore(false)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [])

  useEffect(() => {
    fetchPosts(1, false)
  }, [fetchPosts])

  // Infinite scroll observer
  useEffect(() => {
    if (!hasMore || loadingMore || loading) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loading) {
          const nextPage = page + 1
          console.log(`[v0] Loading page ${nextPage}`)
          setPage(nextPage)
          fetchPosts(nextPage, true)
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    )

    const currentTarget = observerTarget.current
    if (currentTarget && hasMore) {
      observer.observe(currentTarget)
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget)
      }
    }
  }, [page, hasMore, loadingMore, loading, fetchPosts])

  // Retry mechanism if no posts (scraping might be in progress)
  useEffect(() => {
    if (posts.length === 0 && !loading && !error) {
      const timer = setTimeout(() => {
        console.log('[BlogGrid] Retrying fetch after delay (scraping might be in progress)...')
        fetchPosts(1, false)
      }, 5000) // Wait 5 seconds then retry
      return () => clearTimeout(timer)
    }
  }, [posts.length, loading, error, fetchPosts])

  const handleLike = (postId: string) => {
    setLiked((prev) => new Set([...prev, postId]))
    setPosts((prev) => prev.map((post) => (post.id === postId ? { ...post, likes: post.likes + 1 } : post)))
  }

  const handleShare = (post: BlogPost) => {
    const text = `Check out: ${post.title}`
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: text,
        url: post.url,
      })
    } else {
      alert("Share: " + text)
    }
  }

  if (loading) {
    return (
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-96 bg-muted rounded-xl animate-pulse"></div>
          ))}
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-6 text-center">
          <p className="text-destructive font-medium">{error}</p>
        </div>
      </section>
    )
  }
  
  // Show loading state if no posts yet (might still be scraping)
  if (posts.length === 0 && !loading && !error) {
    return (
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="bg-muted/50 border border-border rounded-xl p-6 text-center">
          <p className="text-muted-foreground mb-2">Loading articles...</p>
          <p className="text-sm text-muted-foreground">Please wait while we fetch the latest content.</p>
        </div>
      </section>
    )
  }
  
  if (posts.length === 0) {
    return (
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-96 bg-muted rounded-xl animate-pulse"></div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section className="py-20 px-6 max-w-7xl mx-auto">
      <div className="mb-12">
        <h2 className="text-4xl font-bold text-foreground mb-2">Latest Articles</h2>
        <p className="text-muted-foreground">Explore our collection of insightful articles and tutorials</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {posts.map((post, index) => {
          // Use ID and URL for linking to avoid URL length limits with large content
          const articleLink = post.id && post.url 
            ? `/article?id=${encodeURIComponent(post.id)}&url=${encodeURIComponent(post.url)}`
            : `/article?article=${encodeURIComponent(JSON.stringify(post))}`
          // Use combination of ID and index to ensure unique keys
          const uniqueKey = post.id ? `${post.id}-${index}` : `article-${index}-${post.url || post.title || Date.now()}`
          return (
            <article
              key={uniqueKey}
              className="group rounded-xl overflow-hidden border border-border hover:border-accent transition-all duration-300 hover:shadow-xl hover:shadow-accent/10 bg-card animate-slide-in flex flex-col"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <Link
                href={articleLink}
                className="relative h-48 overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20 flex-shrink-0"
              >
                {post.image && (
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      // Hide image if it fails to load
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                )}
                <div className="absolute top-4 right-4 px-3 py-1 bg-accent text-white text-xs font-bold rounded-full">
                  {post.category}
                </div>
              </Link>

              <div className="p-6 flex flex-col flex-grow">
                <Link
                  href={articleLink}
                  className="font-bold text-lg text-foreground mb-3 line-clamp-2 group-hover:text-accent transition-colors"
                >
                  {post.title}
                </Link>
                <p className="text-muted-foreground text-sm mb-4 line-clamp-2 flex-grow">{post.excerpt}</p>

                <div className="flex items-center justify-between text-xs text-muted-foreground mb-4 pb-4 border-b border-border">
                  <div>
                    <p className="font-medium text-foreground">{post.author}</p>
                    <p>{post.date}</p>
                  </div>
                  <p className="text-right">
                    <span className="block font-semibold text-foreground">{post.reads}</span>
                    <span>reads</span>
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <button
                      onClick={() => handleLike(post.id)}
                      disabled={liked.has(post.id)}
                      className="flex items-center gap-1 hover:text-accent transition-colors disabled:opacity-50"
                    >
                      <Heart size={18} className={liked.has(post.id) ? "fill-accent text-accent" : ""} />
                      <span className="text-sm">{post.likes}</span>
                    </button>
                    <button className="flex items-center gap-1 hover:text-accent transition-colors">
                      <MessageCircle size={18} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground hover:text-accent">
                      <BookmarkIcon size={18} />
                    </button>
                    <button
                      onClick={() => handleShare(post)}
                      className="p-2 hover:bg-muted rounded-lg transition-colors text-foreground hover:text-accent"
                    >
                      <Share2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {/* Infinite Scroll Trigger & Loading Spinner */}
      {hasMore && (
        <div ref={observerTarget} className="flex justify-center items-center py-12 min-h-[200px]">
          {loadingMore ? (
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-transparent border-t-primary rounded-full animate-spin"></div>
                <div className="absolute inset-2 border-4 border-accent/20 rounded-full"></div>
                <div className="absolute inset-2 border-4 border-transparent border-t-accent rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }}></div>
              </div>
              <p className="text-muted-foreground text-sm font-medium">Loading more articles...</p>
            </div>
          ) : (
            <div className="h-4 w-4"></div>
          )}
        </div>
      )}
    </section>
  )
}
