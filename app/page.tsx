'use client'

import { useState } from 'react'
import axios from 'axios'

interface FeedItem {
  title: string
  link: string
  content: string
  pubDate: string
  source: string
}

interface GeneratedPost {
  content: string
  sourceArticle: FeedItem
}

export default function Home() {
  const [feedUrl, setFeedUrl] = useState('')
  const [feedItems, setFeedItems] = useState<FeedItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedItem, setSelectedItem] = useState<FeedItem | null>(null)
  const [generatedPost, setGeneratedPost] = useState<GeneratedPost | null>(null)
  const [generating, setGenerating] = useState(false)

  const fetchFeed = async () => {
    if (!feedUrl.trim()) {
      setError('Please enter a feed URL')
      return
    }

    setLoading(true)
    setError('')
    setFeedItems([])

    try {
      const response = await axios.post('/api/fetch-feed', { feedUrl })
      setFeedItems(response.data.items)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch feed')
    } finally {
      setLoading(false)
    }
  }

  const generateLinkedInPost = async (item: FeedItem) => {
    setSelectedItem(item)
    setGenerating(true)
    setError('')

    try {
      const response = await axios.post('/api/generate-post', {
        title: item.title,
        content: item.content,
        link: item.link,
      })
      setGeneratedPost({
        content: response.data.post,
        sourceArticle: item,
      })
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to generate post')
    } finally {
      setGenerating(false)
    }
  }

  const copyToClipboard = () => {
    if (generatedPost) {
      navigator.clipboard.writeText(generatedPost.content)
      alert('Post copied to clipboard!')
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Social Media Content Agent
          </h1>
          <p className="text-gray-600">
            Fetch content from Feedly and generate LinkedIn posts with AI
          </p>
        </div>

        {/* Feed URL Input */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            Step 1: Enter Feedly RSS Feed URL
          </h2>
          <div className="flex gap-3">
            <input
              type="text"
              value={feedUrl}
              onChange={(e) => setFeedUrl(e.target.value)}
              placeholder="https://feedly.com/feed/..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
              onKeyPress={(e) => e.key === 'Enter' && fetchFeed()}
            />
            <button
              onClick={fetchFeed}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium transition-colors"
            >
              {loading ? 'Fetching...' : 'Fetch Feed'}
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Example: Paste any RSS feed URL from Feedly or other sources
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Feed Items Grid */}
        {feedItems.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Step 2: Select an Article
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {feedItems.map((item, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => generateLinkedInPost(item)}
                >
                  <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-3">
                    {item.content.replace(/<[^>]*>/g, '').substring(0, 150)}...
                  </p>
                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span>{item.source}</span>
                    <span>{new Date(item.pubDate).toLocaleDateString()}</span>
                  </div>
                  <button className="mt-3 w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors">
                    Generate LinkedIn Post
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Generated Post */}
        {generating && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Generating LinkedIn post...</p>
            </div>
          </div>
        )}

        {generatedPost && !generating && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Step 3: Your LinkedIn Post
            </h2>
            <div className="bg-gray-50 rounded-lg p-6 mb-4">
              <pre className="whitespace-pre-wrap font-sans text-gray-800">
                {generatedPost.content}
              </pre>
            </div>
            <div className="flex gap-3">
              <button
                onClick={copyToClipboard}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
              >
                Copy to Clipboard
              </button>
              <a
                href={generatedPost.sourceArticle.link}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium transition-colors"
              >
                View Original Article
              </a>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
