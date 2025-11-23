import Header from "@/components/header"
import Hero from "@/components/hero"
import FeaturedCarousel from "@/components/featured-carousel"
import HotNews from "@/components/hot-news"
import BlogGrid from "@/components/blog-grid"
import Footer from "@/components/footer"
import BackToTop from "@/components/back-to-top"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      <FeaturedCarousel />
      <HotNews />
      <BlogGrid />
      <Footer />
      <BackToTop />
    </div>
  )
}
