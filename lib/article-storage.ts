import type { ProcessedArticle } from './huffpost-scraper'
import { promises as fs } from 'fs'
import path from 'path'

const STORAGE_DIR = path.join(process.cwd(), '.data')
const ARTICLES_FILE = path.join(STORAGE_DIR, 'articles.json')
const LINKS_FILE = path.join(STORAGE_DIR, 'links.json')
const METADATA_FILE = path.join(STORAGE_DIR, 'metadata.json')
const REFRESH_INTERVAL = 3600000 // 1 hour in milliseconds
const DAILY_SCRAPE_INTERVAL = 86400000 // 24 hours in milliseconds

interface StoredArticles {
  articles: ProcessedArticle[]
  lastUpdated: number
}

interface StoredLinks {
  links: string[]
  lastChecked: number
}

interface Metadata {
  lastScrapeTime: number
  lastLinksCheck: number
  totalArticles: number
}

let articlesCache: Map<string, ProcessedArticle> = new Map()
let linksCache: Set<string> = new Set()
let lastLinksCheck = 0
let lastScrapeTime = 0

/**
 * Ensure storage directory exists
 */
async function ensureStorageDir() {
  try {
    await fs.mkdir(STORAGE_DIR, { recursive: true })
  } catch (error) {
    // Directory might already exist
  }
}

/**
 * Load articles from storage
 */
export async function loadArticles(): Promise<ProcessedArticle[]> {
  try {
    await ensureStorageDir()
    const data = await fs.readFile(ARTICLES_FILE, 'utf-8')
    const stored: StoredArticles = JSON.parse(data)
    
    // Populate cache
    stored.articles.forEach(article => {
      articlesCache.set(article.url, article)
    })
    
    const withImages = stored.articles.filter(a => a.image).length
    console.log(`[Storage] Loaded ${stored.articles.length} articles (${withImages} with images)`)
    return stored.articles
  } catch (error) {
    console.log('[Storage] No articles file found, starting fresh')
    return []
  }
}

/**
 * Save articles to storage
 */
export async function saveArticles(articles: ProcessedArticle[]): Promise<void> {
  try {
    await ensureStorageDir()
    const stored: StoredArticles = {
      articles,
      lastUpdated: Date.now()
    }
    await fs.writeFile(ARTICLES_FILE, JSON.stringify(stored, null, 2), 'utf-8')
    
    // Update cache
    articlesCache.clear()
    articles.forEach(article => {
      articlesCache.set(article.url, article)
    })
    
    console.log(`[Storage] Saved ${articles.length} articles`)
  } catch (error) {
    console.error('[Storage] Error saving articles:', error)
  }
}

/**
 * Add or update a single article
 */
export async function saveArticle(article: ProcessedArticle): Promise<void> {
  articlesCache.set(article.url, article)
  
  // Load existing articles
  const existing = await loadArticles()
  
  // Update or add article
  const index = existing.findIndex(a => a.url === article.url)
  if (index >= 0) {
    existing[index] = article
  } else {
    existing.push(article)
  }
  
  await saveArticles(existing)
}

/**
 * Get article by URL (from cache)
 */
export function getArticle(url: string): ProcessedArticle | null {
  return articlesCache.get(url) || null
}

/**
 * Get all articles
 */
export function getAllArticles(): ProcessedArticle[] {
  return Array.from(articlesCache.values())
}

/**
 * Load stored links
 */
export async function loadLinks(): Promise<string[]> {
  try {
    await ensureStorageDir()
    const data = await fs.readFile(LINKS_FILE, 'utf-8')
    const stored: StoredLinks = JSON.parse(data)
    
    linksCache = new Set(stored.links)
    lastLinksCheck = stored.lastChecked
    
    console.log(`[Storage] Loaded ${stored.links.length} links (checked ${Math.round((Date.now() - stored.lastChecked) / 1000 / 60)} minutes ago)`)
    return stored.links
  } catch (error) {
    console.log('[Storage] No links file found')
    return []
  }
}

/**
 * Save links to storage
 */
export async function saveLinks(links: string[]): Promise<void> {
  try {
    await ensureStorageDir()
    const now = Date.now()
    const stored: StoredLinks = {
      links,
      lastChecked: now
    }
    await fs.writeFile(LINKS_FILE, JSON.stringify(stored, null, 2), 'utf-8')
    
    linksCache = new Set(links)
    lastLinksCheck = now
    await saveMetadata({ lastLinksCheck: now })
    
    console.log(`[Storage] Saved ${links.length} links`)
  } catch (error) {
    console.error('[Storage] Error saving links:', error)
  }
}

/**
 * Check if links need refresh (older than 1 hour)
 */
export function shouldRefreshLinks(): boolean {
  return Date.now() - lastLinksCheck > REFRESH_INTERVAL
}

/**
 * Get new links that aren't in storage
 */
export function getNewLinks(fetchedLinks: string[]): string[] {
  return fetchedLinks.filter(link => !linksCache.has(link))
}

/**
 * Load metadata
 */
async function loadMetadata(): Promise<Metadata> {
  try {
    await ensureStorageDir()
    const data = await fs.readFile(METADATA_FILE, 'utf-8')
    const metadata: Metadata = JSON.parse(data)
    lastScrapeTime = metadata.lastScrapeTime || 0
    lastLinksCheck = metadata.lastLinksCheck || 0
    return metadata
  } catch (error) {
    return { lastScrapeTime: 0, lastLinksCheck: 0, totalArticles: 0 }
  }
}

/**
 * Save metadata
 */
async function saveMetadata(metadata: Partial<Metadata>): Promise<void> {
  try {
    await ensureStorageDir()
    const existing = await loadMetadata()
    const updated: Metadata = { ...existing, ...metadata }
    await fs.writeFile(METADATA_FILE, JSON.stringify(updated, null, 2), 'utf-8')
    lastScrapeTime = updated.lastScrapeTime
    lastLinksCheck = updated.lastLinksCheck
  } catch (error) {
    console.error('[Storage] Error saving metadata:', error)
  }
}

/**
 * Get last scrape time
 */
export function getLastScrapeTime(): number {
  return lastScrapeTime
}

/**
 * Update last scrape time
 */
export function updateLastScrapeTime(): void {
  lastScrapeTime = Date.now()
  saveMetadata({ lastScrapeTime }).catch(err => console.error('[Storage] Error updating scrape time:', err))
}

/**
 * Initialize storage on module load
 */
export async function initStorage() {
  const metadata = await loadMetadata()
  lastScrapeTime = metadata.lastScrapeTime
  lastLinksCheck = metadata.lastLinksCheck
  await loadArticles()
  await loadLinks()
}

