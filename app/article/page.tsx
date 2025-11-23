"use client"

import { useSearchParams } from "next/navigation"
import { useState, useEffect, useMemo } from "react"
import type React from "react"
import { ArrowLeft, Heart, Share2, BookmarkIcon, Calendar, User, Eye, ExternalLink } from "lucide-react"
import Link from "next/link"
import Header from "@/components/header"
import Footer from "@/components/footer"
import AdSenseAd from "@/components/adsense-ad"
import { useToast } from "@/hooks/use-toast"

interface Article {
  id: string
  title: string
  content: string
  author: string
  category: string
  image: string
  images?: string[]
  excerpt: string
  date: string
  reads: number
  likes: number
  url?: string
  source?: string
}

// Component to render article content with proper markdown parsing
function ArticleContent({ content, title }: { content: string; title: string }) {
  // Parse markdown-like content and convert to JSX
  const parseContent = (text: string) => {
    const elements: React.ReactNode[] = []
    let keyCounter = 0
    
    // Split by double newlines (paragraphs)
    const paragraphs = text.split(/\n\n+/)
    
    paragraphs.forEach((para) => {
      if (!para.trim()) return
      
      const paraKey = `para-${keyCounter++}`
      const nodes: React.ReactNode[] = []
      let currentText = para
      let textKey = 0
      
      // Parse images: ![alt](url)
      const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g
      let imageMatch
      let lastIndex = 0
      
      while ((imageMatch = imageRegex.exec(para)) !== null) {
        // Add text before image
        if (imageMatch.index > lastIndex) {
          const beforeText = para.substring(lastIndex, imageMatch.index)
          if (beforeText.trim()) {
            const parsedText = parseTextWithLinks(beforeText, textKey++)
            nodes.push(
              <span key={`text-before-img-${keyCounter++}`}>
                {parsedText}
              </span>
            )
          }
        }
        
        // Add image
        const imgUrl = imageMatch[2]
        const imgAlt = imageMatch[1] || `${title} - Image`
        nodes.push(
          <img
            key={`img-${keyCounter++}`}
            src={imgUrl}
            alt={imgAlt}
            className="w-full max-w-4xl mx-auto rounded-xl object-contain my-6 h-auto"
            loading="lazy"
            onError={(e) => {
              // Hide image if it fails to load
              e.currentTarget.style.display = 'none'
            }}
          />
        )
        lastIndex = imageRegex.lastIndex
      }
      
      // Add remaining text
      if (lastIndex < para.length) {
        const remainingText = para.substring(lastIndex)
        if (remainingText.trim()) {
          const parsedText = parseTextWithLinks(remainingText, textKey++)
          nodes.push(
            <span key={`text-after-img-${keyCounter++}`}>
              {parsedText}
            </span>
          )
        }
      }
      
      // If no images found, just parse the whole paragraph
      if (nodes.length === 0) {
        const parsedText = parseTextWithLinks(para, textKey++)
        nodes.push(
          <span key={`text-node-${keyCounter++}`}>
            {parsedText}
          </span>
        )
      }
      
      elements.push(
        <p key={paraKey} className="mb-4 text-foreground leading-relaxed">
          {nodes}
        </p>
      )
      
      // Insert ads after every 4 paragraphs (starting from paragraph 3)
      // This creates natural ad placement without being too intrusive
      if (keyCounter > 0 && keyCounter % 4 === 0 && keyCounter >= 3) {
        elements.push(
          <AdSenseAd
            key={`ad-${keyCounter}`}
            adClient="ca-pub-7882000711077386"
            adSlot="7791867282"
            adFormat="auto"
            fullWidthResponsive={true}
            className="my-12"
          />
        )
      }
    })
    
    return elements
  }
  
  // Parse text with links: [text](url)
  const parseTextWithLinks = (text: string, key: number): React.ReactNode => {
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g
    const parts: React.ReactNode[] = []
    let lastIndex = 0
    let linkKey = 0
    let textKey = 0
    let match
    
    while ((match = linkRegex.exec(text)) !== null) {
      // Add text before link
      if (match.index > lastIndex) {
        const textBefore = text.substring(lastIndex, match.index)
        if (textBefore) {
          parts.push(
            <span key={`text-${key}-${textKey++}`}>
              {textBefore}
            </span>
          )
        }
      }
      
      // Add link - preserve the original URL exactly as it appears
      const linkText = match[1]
      let linkUrl = match[2]
      
      // Ensure URL is absolute and preserve original if it's already absolute
      // Don't convert to localhost - use the URL as-is from the article
      if (linkUrl && !linkUrl.startsWith('http') && !linkUrl.startsWith('//') && !linkUrl.startsWith('mailto:') && !linkUrl.startsWith('#')) {
        // Only convert relative URLs that don't start with http
        // But preserve the original URL structure
        linkUrl = linkUrl
      }
      
      parts.push(
        <a
          key={`link-${key}-${linkKey++}`}
          href={linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:text-primary/80 underline underline-offset-2 break-all"
        >
          {linkText}
        </a>
      )
      lastIndex = linkRegex.lastIndex
    }
    
    // Add remaining text
    if (lastIndex < text.length) {
      const remainingText = text.substring(lastIndex)
      if (remainingText) {
        parts.push(
          <span key={`text-${key}-${textKey++}`}>
            {remainingText}
          </span>
        )
      }
    }
    
    return parts.length > 0 ? <>{parts}</> : text
  }
  
  return <div className="article-content">{parseContent(content)}</div>
}

export default function ArticlePage() {
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const [article, setArticle] = useState<Article | null>(null)
  const [loading, setLoading] = useState(true)
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)

  const articleData = useMemo(() => searchParams.get("article"), [searchParams.toString()])
  const articleId = useMemo(() => searchParams.get("id"), [searchParams.toString()])
  const articleUrl = useMemo(() => searchParams.get("url"), [searchParams.toString()])

  useEffect(() => {
    const loadArticle = async () => {
      setLoading(true)
      
      // Method 1: Try to parse article data from URL parameter (for backward compatibility)
      if (articleData) {
        try {
          // Check if the data is too long (might be truncated by browser)
          if (articleData.length > 10000) {
            console.warn("[v0] Article data in URL is very long, may be truncated")
          }
          
          // Try to decode - handle both encoded and already decoded data
          let decodedString = articleData
          try {
            // First try to decode (in case it's encoded)
            decodedString = decodeURIComponent(articleData)
          } catch (decodeError) {
            // If decode fails, it might already be decoded or malformed
            // Try using it as-is
            console.warn("[v0] URI decode failed, trying raw data:", decodeError)
            decodedString = articleData
          }
          
          // Try to parse JSON
          let decoded
          try {
            decoded = JSON.parse(decodedString)
          } catch (parseError) {
            // If direct parse fails, try to fix common issues
            try {
              // Remove any leading/trailing whitespace or quotes
              const cleaned = decodedString.trim().replace(/^["']|["']$/g, '')
              decoded = JSON.parse(cleaned)
            } catch (e) {
              throw parseError // Throw original error
            }
          }
          
          if (decoded && decoded.title) {
            setArticle(decoded)
            setLoading(false)
            return
          }
        } catch (error) {
          console.error("[v0] Error parsing article data from URL:", error)
          // If parsing fails, try to extract ID or URL from the partial data
          try {
            // Try to extract without decoding first
            let searchText = articleData
            try {
              searchText = decodeURIComponent(articleData)
            } catch {
              // Use as-is if decode fails
            }
            
            const partial = searchText.substring(0, 1000)
            const idMatch = partial.match(/"id"\s*:\s*"([^"]+)"/)
            const urlMatch = partial.match(/"url"\s*:\s*"([^"]+)"/)
            
            if (idMatch && idMatch[1]) {
              // Try to fetch by ID - search tech/infosec categories
              const categories = [
                'technology cybersecurity',
                'information security',
                'tech news',
                'cybersecurity',
                'information technology',
                'tech talks'
              ]
              for (const category of categories) {
                try {
                  const response = await fetch(`/api/news?category=${category}&pageSize=50`)
                  const data = await response.json()
                  if (data.articles) {
                    const found = data.articles.find((a: Article) => a.id === idMatch[1])
                    if (found) {
                      setArticle(found)
                      setLoading(false)
                      return
                    }
                  }
                } catch (e) {
                  // Continue to next category
                }
              }
            }
            
            if (urlMatch && urlMatch[1]) {
              // Try to fetch by URL
              const categories = ['technology', 'science', 'business', 'development', 'design', 'ai']
              for (const category of categories) {
                try {
                  const response = await fetch(`/api/news?category=${category}&pageSize=50`)
                  const data = await response.json()
                  if (data.articles) {
                    const found = data.articles.find((a: Article) => a.url === urlMatch[1])
                    if (found) {
                      setArticle(found)
                      setLoading(false)
                      return
                    }
                  }
                } catch (e) {
                  // Continue to next category
                }
              }
            }
          } catch (e) {
            console.error("[v0] Could not extract ID or URL from partial data:", e)
          }
        }
      }
      
      // Method 2: Fetch article by ID or URL from API
      if (articleId || articleUrl) {
        try {
          // First try the dedicated endpoint
          const params = new URLSearchParams()
          if (articleId) params.append('articleId', articleId)
          if (articleUrl) {
            // Decode the URL if it's encoded
            try {
              const decodedUrl = decodeURIComponent(articleUrl)
              params.append('articleUrl', decodedUrl)
            } catch {
              params.append('articleUrl', articleUrl)
            }
          }
          
          const response = await fetch(`/api/news?${params.toString()}`)
          const data = await response.json()
          
          if (data.article) {
            setArticle(data.article)
            setLoading(false)
            return
          }
          
          // Fallback: search through tech/infosec categories
          const categories = [
            'technology cybersecurity',
            'information security',
            'tech news',
            'cybersecurity',
            'information technology',
            'tech talks'
          ]
          for (const category of categories) {
            try {
              const response = await fetch(`/api/news?category=${category}&pageSize=50`)
              const data = await response.json()
              
              if (data.articles) {
                // Try to decode URLs for comparison
                let decodedArticleUrl = articleUrl
                try {
                  if (articleUrl) decodedArticleUrl = decodeURIComponent(articleUrl)
                } catch {}
                
                const found = data.articles.find((a: Article) => {
                  if (articleId && a.id === articleId) return true
                  if (articleUrl) {
                    if (a.url === articleUrl || a.url === decodedArticleUrl) return true
                    try {
                      const decodedA = decodeURIComponent(a.url || '')
                      if (decodedA === articleUrl || decodedA === decodedArticleUrl) return true
                    } catch {}
                  }
                  return false
                })
                
                if (found) {
                  setArticle(found)
                  setLoading(false)
                  return
                }
              }
            } catch (e) {
              // Continue to next category
            }
          }
        } catch (error) {
          console.error("[v0] Error fetching article by ID/URL:", error)
        }
      }
      
      // If all methods fail, set loading to false
      setLoading(false)
    }
    
    loadArticle()
  }, [articleData, articleId, articleUrl])

  const handleLike = () => {
    setLiked(!liked)
  }

  const handleShare = () => {
    if (article) {
      const text = `Check out: ${article.title}`
      if (navigator.share) {
        navigator.share({
          title: article.title,
          text: text,
          url: article.url,
        })
      } else {
        alert("Share: " + text)
      }
    }
  }

  const handleSave = () => {
    if (!article) return

    const currentUrl = window.location.href
    const articleTitle = article.title

    // Try to use the Bookmarks API (if available in extension context)
    if (typeof chrome !== 'undefined' && chrome.bookmarks) {
      chrome.bookmarks.create({
        title: articleTitle,
        url: currentUrl,
      }, () => {
        setSaved(true)
        toast({
          title: "Bookmarked!",
          description: "Article saved to your bookmarks",
        })
      })
      return
    }

    // For regular browsers, try to trigger bookmark dialog
    // Most browsers don't allow programmatic bookmarking, so we'll provide instructions
    try {
      // Try to use the Web Share API as fallback
      if (navigator.share) {
        navigator.share({
          title: articleTitle,
          text: `Save: ${articleTitle}`,
          url: currentUrl,
        }).then(() => {
          setSaved(true)
          toast({
            title: "Saved!",
            description: "Article shared/saved",
          })
        }).catch(() => {
          // If share is cancelled, show bookmark instructions
          showBookmarkInstructions()
        })
      } else {
        // Show instructions for manual bookmarking
        showBookmarkInstructions()
      }
    } catch (error) {
      showBookmarkInstructions()
    }
  }

  const showBookmarkInstructions = () => {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0
    const shortcut = isMac ? 'Cmd+D' : 'Ctrl+D'
    
    toast({
      title: "Bookmark this page",
      description: `Press ${shortcut} to add this page to your bookmarks, or use the browser menu.`,
      duration: 5000,
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-6 py-20">
          <div className="space-y-6">
            <div className="h-12 bg-muted rounded-lg animate-pulse"></div>
            <div className="h-96 bg-muted rounded-lg animate-pulse"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-4 bg-muted rounded animate-pulse"></div>
              ))}
            </div>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-6 py-20">
          <Link href="/" className="flex items-center gap-2 text-primary hover:text-primary/80 mb-8">
            <ArrowLeft size={20} />
            Back to home
          </Link>
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-8 text-center">
            <p className="text-destructive font-medium mb-2">Article not found</p>
            <p className="text-muted-foreground">The article you're looking for could not be loaded.</p>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <article className="max-w-4xl mx-auto px-6 py-12">
        <Link href="/" className="flex items-center gap-2 text-primary hover:text-primary/80 mb-8 transition-colors">
          <ArrowLeft size={20} />
          Back to home
        </Link>

        <div className="mb-8">
          <span className="inline-block px-4 py-2 bg-accent text-white text-sm font-bold rounded-full mb-6">
            {article.category}
          </span>

          <h1 className="text-5xl font-bold text-foreground mb-6 leading-tight">{article.title}</h1>

          <div className="flex flex-wrap items-center gap-6 text-muted-foreground mb-8 pb-8 border-b border-border">
            <div className="flex items-center gap-2">
              <User size={18} />
              <span className="font-medium text-foreground">{article.author}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={18} />
              <span>{article.date}</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye size={18} />
              <span>{article.reads} reads</span>
            </div>
            {article.source && (
              <div className="text-xs">
                <span className="text-muted-foreground">Source:</span>
                <span className="font-medium text-foreground ml-2">{article.source}</span>
              </div>
            )}
          </div>
        </div>

        {article.image && (
          <div className="mb-12">
            <img
              src={article.image}
              alt={article.title}
              className="w-full h-96 object-cover rounded-xl mb-8"
              onError={(e) => {
                // Hide image if it fails to load
                e.currentTarget.style.display = 'none'
              }}
            />
          </div>
        )}

        <div className="prose prose-lg dark:prose-invert max-w-none mb-12">
          {article.excerpt && (
            <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap mb-6">{article.excerpt}</p>
          )}
          <div className="mt-8 pt-8 border-t border-border">
            {/* Ad at the beginning of content */}
            <AdSenseAd
              adClient="ca-pub-7882000711077386"
              adSlot="7791867282"
              adFormat="auto"
              fullWidthResponsive={true}
              className="mb-8"
            />
            
            <ArticleContent content={article.content} title={article.title} />
            
            {/* Display additional images from the article */}
            {article.images && article.images.length > 0 && (
              <div className="mt-8 space-y-6">
                {article.images.map((imgUrl, idx) => (
                  <img
                    key={idx}
                    src={imgUrl}
                    alt={`${article.title} - Image ${idx + 1}`}
                    className="w-full max-w-4xl mx-auto rounded-xl object-cover my-6"
                    onError={(e) => {
                      // Hide image if it fails to load
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ))}
              </div>
            )}
            
            {/* Ad at the end of content */}
            <AdSenseAd
              adClient="ca-pub-7882000711077386"
              adSlot="7791867282"
              adFormat="auto"
              fullWidthResponsive={true}
              className="mt-12"
            />
          </div>
        </div>

        <div className="border-t border-b border-border py-8 mb-12">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <button
                onClick={handleLike}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted hover:bg-accent/10 transition-colors"
              >
                <Heart size={20} className={liked ? "fill-accent text-accent" : "text-muted-foreground"} />
                <span className="font-medium">{liked ? article.likes + 1 : article.likes}</span>
              </button>
              <button
                onClick={handleSave}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-muted hover:bg-accent/10 transition-colors ${
                  saved ? 'text-accent' : 'text-muted-foreground'
                }`}
              >
                <BookmarkIcon size={20} className={saved ? "fill-accent text-accent" : ""} />
                <span className="font-medium">{saved ? "Saved" : "Save"}</span>
              </button>
            </div>
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-6 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors font-medium"
            >
              <Share2 size={20} />
              Share Article
            </button>
          </div>
        </div>

        {article.url && (
          <div className="mt-12 pt-8 border-t border-border">
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <span>Read original article</span>
              <ExternalLink size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>
        )}
      </article>

      <Footer />
    </div>
  )
}
