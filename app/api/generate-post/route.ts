import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { title, content, link } = await request.json()

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      )
    }

    // Clean up content (remove HTML tags)
    const cleanContent = content.replace(/<[^>]*>/g, '').substring(0, 500)

    // Use Anthropic Claude API to generate LinkedIn post
    const prompt = `You are a professional LinkedIn content creator. Based on the following article, create an engaging LinkedIn post that:

1. Starts with a compelling hook
2. Highlights key insights from the article
3. Adds professional commentary or perspective
4. Includes relevant emojis sparingly
5. Ends with a question or call-to-action to encourage engagement
6. Keeps it concise (150-250 words)
7. Include the source link at the end

Article Title: ${title}

Article Content: ${cleanContent}

Source Link: ${link}

Generate a LinkedIn post:`

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY || '',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    })

    if (!response.ok) {
      // Fallback to a template-based post if API fails
      const fallbackPost = generateFallbackPost(title, cleanContent, link)
      return NextResponse.json({ post: fallbackPost })
    }

    const data = await response.json()
    const generatedPost = data.content[0].text

    return NextResponse.json({ post: generatedPost })
  } catch (error: any) {
    console.error('Error generating post:', error)

    // Return fallback post on error
    const { title, content, link } = await request.json()
    const cleanContent = content.replace(/<[^>]*>/g, '').substring(0, 500)
    const fallbackPost = generateFallbackPost(title, cleanContent, link)

    return NextResponse.json({ post: fallbackPost })
  }
}

function generateFallbackPost(title: string, content: string, link: string): string {
  const excerpt = content.substring(0, 200).trim() + '...'

  return `💡 Interesting insights on: ${title}

${excerpt}

This caught my attention because it highlights important trends in our industry.

What are your thoughts on this? Have you experienced something similar?

Read the full article here: ${link}

#LinkedIn #ProfessionalDevelopment #Industry`
}
