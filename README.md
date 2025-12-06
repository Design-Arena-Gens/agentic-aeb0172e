# Social Media Content Agent

An AI-powered tool that fetches content from Feedly RSS feeds and generates professional LinkedIn posts using Claude AI.

## Features

- 📰 Fetch articles from any Feedly RSS feed
- 🤖 AI-powered LinkedIn post generation using Claude
- ✏️ Professional, engaging content tailored for LinkedIn
- 📋 One-click copy to clipboard
- 🎨 Beautiful, responsive UI

## Setup

1. Install dependencies:
```bash
npm install
```

2. Add your Anthropic API key to `.env.local`:
```
ANTHROPIC_API_KEY=your_api_key_here
```

Get your API key from: https://console.anthropic.com/

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Usage

1. **Enter Feed URL**: Paste any RSS feed URL from Feedly or other sources
2. **Select Article**: Click on an article from the fetched list
3. **Generate Post**: AI will create a LinkedIn-ready post
4. **Copy & Share**: Copy to clipboard and post on LinkedIn

## Deployment

Deploy to Vercel:
```bash
vercel deploy --prod
```

Make sure to add your `ANTHROPIC_API_KEY` to Vercel environment variables.

## Technologies

- Next.js 14
- React
- TypeScript
- Tailwind CSS
- Anthropic Claude API
- RSS Parser

## License

MIT
