import { getHuffPostArticles, getHuffPostArticleByUrl } from '@/lib/huffpost-scraper'
import { initStorage } from '@/lib/article-storage'

// Initialize storage on module load
if (typeof window === 'undefined') {
  initStorage().catch(err => {
    console.error('[API] Error initializing storage:', err)
  })
}


export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    // Support both parameter names for compatibility
    const requestedId = searchParams.get("articleId") || searchParams.get("id")
    const requestedUrl = searchParams.get("articleUrl") || searchParams.get("url")
    
    // If looking for a specific article, scrape it directly
    if (requestedId || requestedUrl) {
      try {
        if (requestedUrl) {
          const decodedUrl = decodeURIComponent(requestedUrl)
          const article = await getHuffPostArticleByUrl(decodedUrl)
          if (article) {
            return Response.json({ article })
          }
        }
      } catch (error) {
        console.error(`[HuffPost] Error scraping article:`, error)
      }
      
      return Response.json(
        { error: "Article not found" },
        { status: 404 }
      )
    }
    
    // Get pagination and category parameters
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "20")
    const categoryParam = searchParams.get("category") || ""
    
    // Determine category from query
    let category: 'tech' | 'life' | 'science' | 'entertainment' | 'all' = 'all'
    const lowerParam = categoryParam.toLowerCase()
    if (lowerParam.includes('technology') || lowerParam.includes('tech') || lowerParam.includes('software') || lowerParam.includes('hardware')) {
      category = 'tech'
    } else if (lowerParam.includes('science')) {
      category = 'science'
    } else if (lowerParam.includes('entertainment')) {
      category = 'entertainment'
    } else if (lowerParam.includes('life')) {
      category = 'life'
    }
    
    // Calculate how many articles to fetch - request enough for pagination
    const fetchCount = Math.max(pageSize * page + 20, 100) // Request at least 100 articles for better pagination
    
    // Get articles from storage (with auto-refresh if needed)
    console.log(`[API] Requesting ${fetchCount} articles for category: ${category} (from param: "${categoryParam}")`)
    let huffPostArticles: any[] = []
    
    try {
      huffPostArticles = await getHuffPostArticles(fetchCount, category)
      console.log(`[API] Got ${huffPostArticles.length} articles from storage for category: ${category}`)
    } catch (error) {
      console.error(`[API] Error fetching articles:`, error)
      // Try to load from storage directly as fallback
      try {
        const { loadArticles } = await import('@/lib/article-storage')
        const stored = await loadArticles()
        huffPostArticles = stored || []
        console.log(`[API] Fallback: Loaded ${huffPostArticles.length} articles from storage`)
      } catch (fallbackError) {
        console.error(`[API] Fallback also failed:`, fallbackError)
      }
    }
    
    // If we have few articles, trigger immediate scraping and wait for it
    if (!huffPostArticles || huffPostArticles.length < 30) {
      console.log(`[API] Low article count (${huffPostArticles.length}), triggering immediate scrape...`)
      
      // Force a fresh scrape synchronously if we have few articles
      try {
        const { getArticleLinks, scrapeArticlesFromLinks, processHuffPostArticle } = await import('@/lib/huffpost-scraper')
        const { saveArticle, loadArticles } = await import('@/lib/article-storage')
        
        // Scrape from both categories
        const techLinks = await getArticleLinks('tech')
        const lifeLinks = await getArticleLinks('life')
        
        // Scrape more articles to ensure we have enough
        const techCount = Math.min(50, techLinks.length)
        const lifeCount = Math.min(50, lifeLinks.length)
        
        console.log(`[API] Scraping ${techCount} tech and ${lifeCount} life articles...`)
        const techArticles = await scrapeArticlesFromLinks(techLinks.slice(0, techCount), 10, 'tech')
        const lifeArticles = await scrapeArticlesFromLinks(lifeLinks.slice(0, lifeCount), 10, 'life')
        
        const processedTech = techArticles.map(a => processHuffPostArticle(a, 'tech'))
        const processedLife = lifeArticles.map(a => processHuffPostArticle(a, 'life'))
        const freshArticles = [...processedTech, ...processedLife]
        
        console.log(`[API] Scraped ${freshArticles.length} new articles, saving...`)
        
        // Save fresh articles
        for (const article of freshArticles) {
          await saveArticle(article)
        }
        
        // Reload articles from storage
        const updatedArticles = await loadArticles()
        
        // Filter by category
        let filtered = updatedArticles
        if (category !== 'all') {
          const { CATEGORIES } = await import('@/lib/huffpost-scraper')
          const cat = CATEGORIES.find((c: any) => c.key === category)
          if (cat) {
            filtered = updatedArticles.filter((a: any) => a.category === cat.name)
          }
        }
        
        huffPostArticles = filtered
        console.log(`[API] After scraping: ${huffPostArticles.length} articles available`)
      } catch (error) {
        console.error(`[API] Error during force refresh:`, error)
      }
      
      if (!huffPostArticles || huffPostArticles.length === 0) {
        console.log(`[API] Still no articles after scraping, returning empty`)
        return Response.json({ articles: [], total: 0 })
      }
    }
    
    // Filter articles with images (but log if we're filtering out articles)
    const articlesWithImages = huffPostArticles.filter((article: any) => {
      if (!article.image) {
        console.log(`[API] Filtering out article without image: ${article.title?.substring(0, 50)}... (URL: ${article.url})`)
        return false
      }
      return true
    })
    
    console.log(`[API] After image filter: ${articlesWithImages.length} articles (from ${huffPostArticles.length} total)`)
    
    if (articlesWithImages.length === 0 && huffPostArticles.length > 0) {
      console.log(`[API] WARNING: All articles were filtered out due to missing images!`)
      // Log first few articles to debug
      huffPostArticles.slice(0, 3).forEach((article: any, idx: number) => {
        console.log(`[API] Article ${idx + 1}: title="${article.title?.substring(0, 50)}", image="${article.image || 'NONE'}"`)
      })
      
      // If we have articles but no images, return them anyway (better than nothing)
      console.log(`[API] Returning articles without images as fallback`)
      const paginatedArticles = huffPostArticles.slice((page - 1) * pageSize, page * pageSize)
      return Response.json({ 
        articles: paginatedArticles, 
        total: huffPostArticles.length 
      })
    }
    
    // Apply pagination - ensure we don't go beyond available articles
    const startIndex = (page - 1) * pageSize
    const endIndex = startIndex + pageSize
    const paginatedArticles = articlesWithImages.slice(startIndex, endIndex)
    
    // If requested page is beyond available articles, return empty array
    if (startIndex >= articlesWithImages.length) {
      console.log(`[API] Page ${page} is beyond available articles (${articlesWithImages.length} total), returning empty`)
      return Response.json({ 
        articles: [], 
        total: articlesWithImages.length 
      })
    }
    
    console.log(`[API] Returning ${paginatedArticles.length} articles (page ${page}, size ${pageSize}, total: ${articlesWithImages.length})`)
    
    return Response.json({ 
      articles: paginatedArticles, 
      total: articlesWithImages.length 
    })
  } catch (error) {
    console.error("[v0] Error:", error)
    return Response.json(
      {
        articles: [],
        error: error instanceof Error ? error.message : "Failed to fetch news",
      },
      { status: 500 },
    )
  }
}
