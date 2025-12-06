import { NextRequest, NextResponse } from 'next/server'
import Parser from 'rss-parser'

const parser = new Parser()

export async function POST(request: NextRequest) {
  try {
    const { feedUrl } = await request.json()

    if (!feedUrl) {
      return NextResponse.json(
        { error: 'Feed URL is required' },
        { status: 400 }
      )
    }

    const feed = await parser.parseURL(feedUrl)

    const items = feed.items.slice(0, 10).map((item) => ({
      title: item.title || 'No title',
      link: item.link || '',
      content: item.contentSnippet || item.content || '',
      pubDate: item.pubDate || new Date().toISOString(),
      source: feed.title || 'Unknown source',
    }))

    return NextResponse.json({ items })
  } catch (error: any) {
    console.error('Error fetching feed:', error)
    return NextResponse.json(
      { error: 'Failed to fetch feed. Please check the URL and try again.' },
      { status: 500 }
    )
  }
}
