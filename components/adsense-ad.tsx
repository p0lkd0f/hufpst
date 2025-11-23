"use client"

import { useEffect, useRef, useState } from "react"

interface AdSenseAdProps {
  adSlot: string
  adClient: string
  adFormat?: string
  fullWidthResponsive?: boolean
  className?: string
}

export default function AdSenseAd({
  adSlot,
  adClient,
  adFormat = "auto",
  fullWidthResponsive = true,
  className = "",
}: AdSenseAdProps) {
  const adRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [adInitialized, setAdInitialized] = useState(false)
  const [hasError, setHasError] = useState(false)

  // Check if we're in a valid environment for AdSense
  const isValidEnvironment = typeof window !== "undefined" && 
    !window.location.hostname.includes("localhost") && 
    !window.location.hostname.includes("127.0.0.1") &&
    window.location.protocol === "https:"

  // Suppress AdSense errors in console
  useEffect(() => {
    if (typeof window === "undefined") return

    const originalError = console.error
    console.error = (...args: any[]) => {
      // Filter out AdSense 400 errors
      const errorString = args.join(" ")
      if (
        errorString.includes("adsbygoogle") ||
        errorString.includes("ads?client") ||
        errorString.includes("Failed to load resource") ||
        errorString.includes("status of 400")
      ) {
        // Silently ignore AdSense errors
        return
      }
      originalError.apply(console, args)
    }

    return () => {
      console.error = originalError
    }
  }, [])

  // Use IntersectionObserver to only initialize when ad is visible
  useEffect(() => {
    if (!adRef.current || adInitialized || !isValidEnvironment) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !adInitialized && !hasError) {
            setIsVisible(true)
          }
        })
      },
      { threshold: 0.1, rootMargin: "50px" }
    )

    observer.observe(adRef.current)

    return () => {
      if (adRef.current) {
        observer.unobserve(adRef.current)
      }
    }
  }, [adInitialized, hasError, isValidEnvironment])

  // Initialize ad when visible and container has dimensions
  useEffect(() => {
    if (!isVisible || adInitialized || hasError || !isValidEnvironment || typeof window === "undefined") return

    let retryCount = 0
    const maxRetries = 5

    const initAd = () => {
      // Check if container has width
      if (adRef.current) {
        const width = adRef.current.offsetWidth
        if (width === 0) {
          retryCount++
          if (retryCount < maxRetries) {
            setTimeout(initAd, 200)
            return
          } else {
            setHasError(true)
            return
          }
        }
      }

      // Wait for adsbygoogle to be available
      if ((window as any).adsbygoogle) {
        try {
          ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({})
          setAdInitialized(true)
          
          // Set error handler for this specific ad
          setTimeout(() => {
            if (adRef.current && adRef.current.querySelector('.adsbygoogle')?.children.length === 0) {
              // Ad didn't load, mark as error
              setHasError(true)
            }
          }, 2000)
        } catch (e) {
          retryCount++
          if (retryCount < maxRetries) {
            setTimeout(initAd, 500)
          } else {
            setHasError(true)
          }
        }
      } else {
        retryCount++
        if (retryCount < maxRetries) {
          setTimeout(initAd, 200)
        } else {
          setHasError(true)
        }
      }
    }

    // Start initialization after ensuring DOM is ready
    const timer = setTimeout(initAd, 500)
    
    return () => clearTimeout(timer)
  }, [isVisible, adInitialized, hasError, isValidEnvironment, adClient, adSlot])

  // Don't render in invalid environments or if there's an error
  if (!isValidEnvironment || hasError) {
    return null
  }

  return (
    <div 
      ref={adRef}
      className={`my-8 flex justify-center min-w-[320px] w-full ${className}`}
      style={{ minHeight: "100px" }}
    >
      <ins
        className="adsbygoogle"
        style={{ 
          display: "block",
          minWidth: "320px",
          width: "100%",
          maxWidth: "100%"
        }}
        data-ad-client={adClient}
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive={fullWidthResponsive ? "true" : "false"}
      />
    </div>
  )
}

