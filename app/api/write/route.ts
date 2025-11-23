// Simple in-memory storage for user-submitted articles
const userArticles: any[] = []

export async function POST(request: Request) {
  try {
    const data = await request.json()

    if (data.password !== "Password123") {
      return Response.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!data.title || !data.content || !data.author || !data.excerpt) {
      return Response.json({ error: "Missing required fields" }, { status: 400 })
    }

    const article = {
      id: `user-${Date.now()}`,
      title: data.title,
      content: data.content,
      author: data.author,
      category: data.category || "Technology",
      image: data.image || "https://via.placeholder.com/800x400?text=User+Article",
      excerpt: data.excerpt,
      date: new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
      likes: 0,
      reads: 0,
      url: "#",
      source: "Blog",
      timestamp: Date.now(),
    }

    userArticles.push(article)
    console.log("[v0] Article published:", article.id)

    return Response.json(article, { status: 201 })
  } catch (error) {
    console.error("[v0] Error publishing article:", error)
    return Response.json({ error: "Failed to publish article" }, { status: 500 })
  }
}

export async function GET() {
  return Response.json(userArticles)
}
