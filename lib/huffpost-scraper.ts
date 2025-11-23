import * as cheerio from 'cheerio'

interface HuffPostArticle {
  id: string
  url: string
  title: string
  author: string | null
  date: string | null
  body: string
  image: string | null
  excerpt: string
  scrapedAt: string
}

interface ProcessedArticle {
  id: string
  title: string
  content: string
  author: string
  category: string
  image: string | null
  excerpt: string
  date: string
  likes: number
  reads: number
  url: string
  source: string
  timestamp: number
  publishedAt: string
  images?: string[]
}

// Category definitions with their URLs (using working URLs)
interface CategoryDef {
  name: string
  url: string
  key: string
  fallback?: boolean
}

export const CATEGORIES: CategoryDef[] = [
  { name: 'Tech', url: 'https://www.huffpost.com/life/technology', key: 'tech' },
  { name: 'Life', url: 'https://www.huffpost.com/life', key: 'life' },
]

const DELAY_BETWEEN_REQUESTS = 2000 // 2 seconds between requests
const DELAY_BETWEEN_BATCHES = 200 // 200ms between batches

/**
 * Sleep utility
 */
async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Fetch page with retries and better error handling
 */
async function fetchPage(url: string, retries = 3): Promise<string | null> {
  // More realistic browser headers to avoid 406 errors
  const headers: Record<string, string> = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
    "Accept-Language": "en-US,en;q=0.9",
    "Accept-Encoding": "gzip, deflate, br",
    "Connection": "keep-alive",
    "Upgrade-Insecure-Requests": "1",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
    "Cache-Control": "max-age=0",
    "Referer": "https://www.huffpost.com/",
    "DNT": "1",
  }

  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, { 
        headers,
        redirect: 'follow',
        // Add timeout
        signal: AbortSignal.timeout(15000)
      })
      
      // Handle 406 specifically - try without some headers
      if (response.status === 406 && i === 0) {
        console.log(`[HuffPost] Got 406, retrying with simpler headers...`)
        const simpleHeaders = {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        }
        const retryResponse = await fetch(url, { headers: simpleHeaders, redirect: 'follow' })
        if (retryResponse.ok) {
          return await retryResponse.text()
        }
      }
      
      if (!response.ok) {
        // Don't throw for 406, just log and return null
        if (response.status === 406) {
          console.warn(`[HuffPost] 406 Not Acceptable for ${url} - skipping`)
          return null
        }
        throw new Error(`HTTP ${response.status}`)
      }
      
      return await response.text()
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.error(`[HuffPost] Request timeout for ${url}`)
      } else {
        console.error(`[HuffPost] Fetch attempt ${i + 1} failed for ${url}:`, error)
      }
      if (i < retries - 1) await sleep(Math.pow(2, i) * 1000)
    }
  }
  return null
}

/**
 * Extract article links from a category page
 */
export async function getArticleLinks(category: 'tech' | 'life' | 'science' | 'entertainment' | 'all' = 'all'): Promise<string[]> {
  const urls: string[] = []
  
  if (category === 'all') {
    // Only use non-fallback URLs for 'all'
    CATEGORIES.filter(cat => !cat.fallback).forEach(cat => urls.push(cat.url))
  } else {
    // Try primary URL first, then fallback if needed
    const primaryCat = CATEGORIES.find(c => c.key === category && !c.fallback)
    const fallbackCat = CATEGORIES.find(c => c.key === category && c.fallback)
    if (primaryCat) urls.push(primaryCat.url)
    if (fallbackCat) urls.push(fallbackCat.url)
  }
  
  const allLinks = new Set<string>()

  for (const url of urls) {
    try {
      console.log(`[HuffPost] Fetching links from ${url}...`)
      const html = await fetchPage(url)
      if (!html) {
        console.warn(`[HuffPost] No HTML returned from ${url}, skipping...`)
        continue
      }

      const $ = cheerio.load(html)
      
      // Multiple selectors to find article links
      const selectors = [
        'a[href*="/entry/"]',
        'a[href*="_n_"]',
        'a[href*="_l_"]',
        '.card a',
        '.card__headline',
        '.card__image__link',
        'article a',
        '[data-article-id] a',
        '[data-component-type="Article"] a',
      ]

      selectors.forEach(selector => {
        $(selector).each((_, element) => {
          const href = $(element).attr('href')
          if (href) {
            const match = href.match(/(\/entry\/[^?]+|_n_[0-9a-f]{10,}|_l_[0-9a-f]{10,})/i)
            if (match) {
              let fullUrl = href
              if (href.startsWith('/')) {
                fullUrl = `https://www.huffpost.com${href}`
              }
              fullUrl = fullUrl.split('?')[0].split('#')[0]
              if (fullUrl.includes('huffpost.com')) {
                allLinks.add(fullUrl)
              }
            }
          }
        })
      })

      await sleep(DELAY_BETWEEN_REQUESTS)
    } catch (error) {
      console.error(`[HuffPost] Error fetching from ${url}:`, error)
    }
  }

  const linksArray = Array.from(allLinks)
  console.log(`[HuffPost] Found ${linksArray.length} unique article links`)
  return linksArray
}

/**
 * Scrape a single article
 */
export async function scrapeArticle(url: string): Promise<HuffPostArticle | null> {
  const headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.5",
  }

  try {
    const html = await fetchPage(url)
    if (!html) return null

    const $ = cheerio.load(html)

    // Extract title
    const title = $('h1.headline, h1[data-module="ArticleHeadline"], .headline, h1').first().text().trim() ||
                 $('meta[property="og:title"]').attr('content')?.trim() ||
                 $('title').text().split('|')[0].trim() ||
                 ''

    if (!title || title.length < 10) return null

    // Extract author
    const author = $('.author, [class*="author"], [class*="byline"], .byline').first().text().trim() ||
                   $('meta[name="author"]').attr('content')?.trim() ||
                   'HuffPost'

    // Extract date
    const dateMeta = $('meta[property="article:published_time"]').attr('content') ||
                     $('time[datetime]').attr('datetime') ||
                     $('.timestamp, [class*="date"]').first().text().trim() ||
                     new Date().toISOString()

    // Extract main image
    let image = $('meta[property="og:image"]').attr('content') ||
                $('.headline-image img, .article-image img, .entry-image img').first().attr('src') ||
                $('img[data-module="ArticleImage"]').first().attr('src') ||
                null

    // Clean image URL
    if (image) {
      if (image.startsWith('//')) image = 'https:' + image
      else if (image.startsWith('/')) image = 'https://www.huffpost.com' + image
      image = image.split('?')[0].split('#')[0]
    }

    // Extract article body with aggressive cleaning
    $('script, style, .advertisement, .ad, .social-share, .comments, .related-articles, .comment-section, .comment-thread, .discussion, .reply, .thread, .forum, .navigation, .pagination, .sidebar, .widget, .newsletter, .signup, footer, .footer, header, .header, nav, .nav, .breadcrumb, .tags, .share-buttons, .social-media, [class*="comment"], [class*="reply"], [class*="discussion"], [id*="comment"], [id*="reply"], [id*="discussion"]').remove()
    
    const contentSelectors = [
      '.entry__text, .entry__body',
      '.entry-body, .article-body',
      '[data-module="ArticleBody"]',
      '.entry__content',
      'article .content',
      '.post-content',
      '.article-content',
      '.story-body'
    ]

    let body = ''
    for (const selector of contentSelectors) {
      const content = $(selector).first()
      if (content.length > 0) {
        content.find('script, style, .advertisement, .ad, .social-share, .comments, .related-articles, header, footer, nav, form, aside, [class*="footer"], [class*="nav"], [class*="header"], [class*="ad"], [class*="advertisement"], [class*="social"], [class*="share"], [class*="comment"], [class*="discussion"], [class*="reply"], [class*="newsletter"], [class*="subscribe"], [class*="signup"], [class*="promo"], [class*="widget"], [class*="related"], [class*="more-from"]').remove()
        body = content.text().trim()
        if (body.length > 300) break
      }
    }

    // Fallback: extract from paragraphs
    if (body.length < 300) {
      const paragraphs: string[] = []
      $('article p, .entry p, .content p').each((_, el) => {
        const text = $(el).text().trim()
        if (text.length > 50) paragraphs.push(text)
      })
      body = paragraphs.join('\n\n')
    }

    // Clean body text
    body = body
      .replace(/\s+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/^(?:read|view|more|next|previous|first|last|comments|discussion|thread|reply|navigation|share|social|subscribe|newsletter|signup|promo|widget|related|more from huffpost|terms|privacy|cookie policy|about us|advertise|contact us|rss|faq|careers|user agreement|comment policy|dmca policy|accessibility statement|privacy settings)\s*$/gim, '')
      .replace(/keywords?:[\s\S]*?$/gi, '')
      .replace(/message from[\s\S]*?god bless you[\s\S]*?$/gi, '')
      .replace(/\d+\s+posted\s+on[\s\S]*?$/gi, '')
      .replace(/part of lifestyle\. ©\d{4} buzzfeed, inc\. all rights reserved\./gim, '')
      .replace(/the huffington post/gim, '')
      .trim()

    if (!body || body.length < 300) return null

    // Generate ID
    const idString = url + dateMeta + title
    const id = Buffer.from(idString).toString('base64').replace(/[^a-zA-Z0-9]/g, '').substring(0, 32)

    // Generate excerpt
    const excerpt = body.substring(0, 200) + (body.length > 200 ? '...' : '')

    return {
      id,
      url,
      title,
      author: author || 'HuffPost',
      date: dateMeta,
      body,
      image,
      excerpt,
      scrapedAt: new Date().toISOString() + 'Z'
    }
  } catch (error) {
    console.error(`[HuffPost] Error scraping article ${url}:`, error)
    return null
  }
}

/**
 * Scrape articles from links in parallel batches
 */
export async function scrapeArticlesFromLinks(links: string[], batchSize: number = 10, sourceCategory?: string): Promise<HuffPostArticle[]> {
  const articles: HuffPostArticle[] = []

  for (let i = 0; i < links.length; i += batchSize) {
    const batch = links.slice(i, i + batchSize)
    
    const batchResults = await Promise.allSettled(
      batch.map(url => scrapeArticle(url))
    )
    
    batchResults.forEach((result, idx) => {
      if (result.status === 'fulfilled' && result.value) {
        articles.push(result.value)
        console.log(`[HuffPost]   ✓ ${result.value.title.substring(0, 60)}...`)
      } else {
        console.log(`[HuffPost]   ✗ Failed: ${batch[idx]}`)
      }
    })

    if (i + batchSize < links.length) {
      await sleep(DELAY_BETWEEN_BATCHES)
    }
  }

  console.log(`[HuffPost] Scraped ${articles.length}/${links.length} articles`)
  return articles
}

/**
 * Determine category from URL or source
 */
function determineCategoryFromUrl(url: string, sourceCategory?: string): string {
  if (sourceCategory) {
    const cat = CATEGORIES.find(c => c.key === sourceCategory)
    if (cat) return cat.name
  }
  
  // Check URL patterns
  if (url.includes('/life/technology') || url.includes('/technology') || url.includes('/section/tech')) return 'Tech'
  if (url.includes('/life/') && !url.includes('/life/technology')) return 'Life'
  if (url.includes('/section/science')) return 'Science'
  if (url.includes('/section/entertainment')) return 'Entertainment'
  
  return 'Tech' // Default
}

/**
 * Process scraped article to app format
 */
export function processHuffPostArticle(article: HuffPostArticle, sourceCategory?: string): ProcessedArticle {
  let publishedDate: Date
  if (article.date) {
    publishedDate = new Date(article.date)
    if (isNaN(publishedDate.getTime())) {
      publishedDate = new Date()
    }
  } else {
    publishedDate = new Date()
  }

  const idString = article.url + publishedDate.toISOString() + article.title
  const id = Buffer.from(idString).toString('base64').replace(/[^a-zA-Z0-9]/g, '').substring(0, 32)

  const formattedDate = publishedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })

  const category = determineCategoryFromUrl(article.url, sourceCategory)
  const images: string[] = []
  if (article.image) images.push(article.image)

  return {
    id,
    title: article.title.replace(/\s+/g, " ").trim(),
    content: article.body,
    author: article.author || "HuffPost",
    category,
    image: article.image || null,
    images: images.length > 0 ? images : undefined,
    excerpt: article.excerpt || article.body.substring(0, 200) + (article.body.length > 200 ? "..." : ""),
    date: formattedDate,
    likes: 0,
    reads: Math.floor(Math.random() * 5000),
    url: article.url,
    source: "HuffPost",
    timestamp: publishedDate.getTime(),
    publishedAt: publishedDate.toISOString(),
  }
}

/**
 * Main function to get processed articles - handles daily refresh
 * Returns cached data immediately, scrapes in background if needed
 */
export async function getHuffPostArticles(maxArticles: number = 20, category: 'tech' | 'life' | 'science' | 'entertainment' | 'all' = 'all'): Promise<ProcessedArticle[]> {
  const { loadArticles, saveArticles, loadLinks, saveLinks, shouldRefreshLinks, saveArticle, getLastScrapeTime, updateLastScrapeTime } = await import('./article-storage')
  
  // Load cached articles immediately (fast response)
  let storedArticles = await loadArticles()
  
  // Filter by category first to return quickly
  let filteredArticles = storedArticles
  if (category !== 'all') {
    const cat = CATEGORIES.find(c => c.key === category)
    if (cat) {
      filteredArticles = storedArticles.filter(a => a.category === cat.name)
    }
  }
  
  // Return cached data immediately if we have articles
  if (filteredArticles.length > 0) {
    // Trigger background refresh if needed (don't wait)
    const lastScrape = getLastScrapeTime()
    const hoursSinceScrape = (Date.now() - lastScrape) / (1000 * 60 * 60)
    const shouldScrapeDaily = hoursSinceScrape >= 24
    
    if (shouldScrapeDaily || storedArticles.length < 50) {
      // Scrape in background if we have less than 50 articles (don't await)
      refreshArticlesInBackground().catch((err: any) => console.error('[HuffPost] Background refresh error:', err))
    }
    
    const counts = CATEGORIES.map(cat => ({
      name: cat.name,
      count: storedArticles.filter(a => a.category === cat.name).length
    }))
    console.log(`[HuffPost] Returning ${filteredArticles.length} cached articles:`, counts.map(c => `${c.name}:${c.count}`).join(', '))
    return filteredArticles.slice(0, maxArticles)
  }
  
  // Only scrape synchronously if we have no cached articles
  const lastScrape = getLastScrapeTime()
  const hoursSinceScrape = (Date.now() - lastScrape) / (1000 * 60 * 60)
  const shouldScrapeDaily = hoursSinceScrape >= 24

  if (shouldScrapeDaily || storedArticles.length === 0) {
    console.log(`[HuffPost] ${shouldScrapeDaily ? 'Daily refresh' : 'Initial'} scrape triggered...`)
    
    // Scrape from all categories (only non-fallback)
    const allLinks: string[] = []
    const categoryLinks: Record<string, string[]> = {}
    const categoriesToScrape = CATEGORIES.filter(cat => !cat.fallback)
    
    for (const cat of categoriesToScrape) {
      console.log(`[HuffPost] Fetching ${cat.name} articles...`)
      try {
        const links = await getArticleLinks(cat.key as any)
        categoryLinks[cat.key] = links
        allLinks.push(...links)
        console.log(`[HuffPost] Found ${links.length} links for ${cat.name}`)
      } catch (error) {
        console.error(`[HuffPost] Error fetching ${cat.name} links:`, error)
        categoryLinks[cat.key] = []
      }
      await sleep(DELAY_BETWEEN_REQUESTS)
    }
    
    if (allLinks.length > 0) {
      await saveLinks(allLinks)
    } else {
      console.warn(`[HuffPost] No links found, using existing stored links`)
    }
    
    // Scrape articles from each category
    const allScrapedArticles: ProcessedArticle[] = []
    
    for (const cat of categoriesToScrape) {
      // Scrape more articles per category to ensure we have enough for pagination
      const links = categoryLinks[cat.key]?.slice(0, 100) || [] // Increased to 100 per category
      if (links.length === 0) {
        console.warn(`[HuffPost] No links for ${cat.name}, skipping...`)
        continue
      }
      
      console.log(`[HuffPost] Scraping ${links.length} ${cat.name} articles...`)
      try {
        const articles = await scrapeArticlesFromLinks(links, 10, cat.key)
        const processed = articles.map(a => processHuffPostArticle(a, cat.key))
        allScrapedArticles.push(...processed)
        
        // Save as we go
        for (const article of processed) {
          await saveArticle(article)
        }
        console.log(`[HuffPost] Successfully scraped ${processed.length} ${cat.name} articles`)
      } catch (error) {
        console.error(`[HuffPost] Error scraping ${cat.name} articles:`, error)
      }
    }
    
    if (allScrapedArticles.length > 0) {
      updateLastScrapeTime()
      storedArticles = await loadArticles()
      console.log(`[HuffPost] Daily scrape complete: ${storedArticles.length} total articles`)
    } else {
      console.warn(`[HuffPost] No articles scraped, using existing stored articles`)
    }
  } else {
    // Check for hourly refresh of links (to find new articles)
    if (shouldRefreshLinks()) {
      console.log(`[HuffPost] Hourly link refresh...`)
      const allLinks = await getArticleLinks('all')
      await saveLinks(allLinks)
      
      const storedLinks = await loadLinks()
      const storedLinksSet = new Set(storedLinks)
      const newLinks = allLinks.filter(link => !storedLinksSet.has(link))
      
      if (newLinks.length > 0) {
        console.log(`[HuffPost] Found ${newLinks.length} new articles, scraping...`)
        
        // Determine category for new links
        const newArticles = await scrapeArticlesFromLinks(newLinks.slice(0, 20), 10)
        const processedNew = newArticles.map(a => processHuffPostArticle(a))
        
        for (const article of processedNew) {
          await saveArticle(article)
        }
        
        storedArticles = await loadArticles()
      }
    }
  }
  
  // Filter by category (for sync scrape path)
  let finalFiltered = storedArticles
  if (category !== 'all') {
    const cat = CATEGORIES.find(c => c.key === category)
    if (cat) {
      finalFiltered = storedArticles.filter(a => a.category === cat.name)
      console.log(`[HuffPost] Filtered to ${finalFiltered.length} ${cat.name} articles (from ${storedArticles.length} total)`)
    }
  } else {
    const counts = CATEGORIES.map(cat => ({
      name: cat.name,
      count: storedArticles.filter(a => a.category === cat.name).length
    }))
    console.log(`[HuffPost] Using all ${finalFiltered.length} articles:`, counts.map(c => `${c.name}:${c.count}`).join(', '))
  }
  
  return finalFiltered.slice(0, maxArticles)
}

/**
 * Background refresh function (non-blocking)
 */
async function refreshArticlesInBackground(): Promise<void> {
  const { loadArticles, saveLinks, saveArticle, getLastScrapeTime, updateLastScrapeTime } = await import('./article-storage')
  
  console.log(`[HuffPost] [Background] Starting refresh...`)
  
  try {
    const allLinks: string[] = []
    const categoryLinks: Record<string, string[]> = {}
    const categoriesToScrape = CATEGORIES.filter(cat => !cat.fallback)
    
    for (const cat of categoriesToScrape) {
      try {
        const links = await getArticleLinks(cat.key as any)
        categoryLinks[cat.key] = links
        allLinks.push(...links)
      } catch (error) {
        console.error(`[HuffPost] [Background] Error fetching ${cat.name} links:`, error)
        categoryLinks[cat.key] = []
      }
      await sleep(DELAY_BETWEEN_REQUESTS)
    }
    
    if (allLinks.length > 0) {
      await saveLinks(allLinks)
      
      // Get existing articles to avoid duplicates
      const existing = await loadArticles()
      const existingUrls = new Set(existing.map(a => a.url))
      
      // Scrape new articles only
      for (const cat of categoriesToScrape) {
        const links = categoryLinks[cat.key]?.slice(0, 50) || [] // Increased to 50 for background refresh
        const newLinks = links.filter(link => !existingUrls.has(link))
        
        if (newLinks.length > 0) {
          console.log(`[HuffPost] [Background] Scraping ${newLinks.length} new ${cat.name} articles...`)
          const articles = await scrapeArticlesFromLinks(newLinks, 10, cat.key)
          const processed = articles.map(a => processHuffPostArticle(a, cat.key))
          
          for (const article of processed) {
            await saveArticle(article)
          }
        }
      }
      
      updateLastScrapeTime()
      console.log(`[HuffPost] [Background] Refresh complete`)
    }
  } catch (error) {
    console.error(`[HuffPost] [Background] Refresh error:`, error)
  }
}

/**
 * Get a single article by URL
 */
export async function getHuffPostArticleByUrl(url: string): Promise<ProcessedArticle | null> {
  const { getArticle, saveArticle } = await import('./article-storage')
  
  const stored = getArticle(url)
  if (stored) {
    console.log(`[HuffPost] Serving article from storage: ${url}`)
    return stored
  }
  
  console.log(`[HuffPost] Scraping article (not in storage): ${url}`)
  const article = await scrapeArticle(url)
  if (article) {
    const processed = processHuffPostArticle(article)
    await saveArticle(processed)
    return processed
  }
  return null
}
