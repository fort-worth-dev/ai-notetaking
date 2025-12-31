# AI Notes - Intelligent Note Taking

A beautiful, AI-powered note-taking application built with Next.js, featuring real-time writing assistance, auto-completion, and intelligent summarization powered by Anthropic Claude.

## Features

- **Rich Text Editor** - Beautiful Tiptap editor with formatting options
- **AI Auto-Complete** - GitHub Copilot-style writing assistance as you type
- **AI Continue Writing** - Generate next paragraphs with one click
- **Smart Summarization** - Get concise summaries of your notes
- **Intelligent Insights** - Extract key takeaways and action items
- **Local-First Storage** - Fast, private note storage with IndexedDB
- **Dark Mode** - Easy on the eyes day or night
- **Beautiful UI** - Modern interface with shadcn/ui components

## Tech Stack

- **Framework:** Next.js 14+ with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **Editor:** Tiptap (ProseMirror-based)
- **AI:** Anthropic Claude API
- **Storage:** IndexedDB via Dexie.js
- **State:** Zustand + React Context

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Anthropic API key ([Get one here](https://console.anthropic.com/))

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd ai-notetaking
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

Then edit `.env.local` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=your_api_key_here
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
ai-notetaking/
├── src/
│   ├── app/              # Next.js app router pages
│   ├── components/       # React components
│   │   ├── ui/          # shadcn/ui components
│   │   ├── editor/      # Tiptap editor components
│   │   ├── notes/       # Note management components
│   │   └── ai/          # AI feature components
│   ├── lib/             # Core logic
│   │   ├── db/         # Database layer (IndexedDB)
│   │   ├── ai/         # AI integration
│   │   ├── hooks/      # Custom React hooks
│   │   └── store/      # State management
│   └── types/           # TypeScript types
```

## Development

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Architecture

This app uses a **repository pattern** for data access, making it easy to migrate from IndexedDB to a PostgreSQL/MongoDB backend in the future. All data access goes through repository interfaces, so the storage layer can be swapped without changing components.

## Roadmap

- [x] Phase 1: Foundation & Setup
- [ ] Phase 2: Database Layer
- [ ] Phase 3: Basic Editor
- [ ] Phase 4: Notes Management
- [ ] Phase 5: AI Backend Integration
- [ ] Phase 6: AI Frontend Features
- [ ] Phase 7: Polish & UX
- [ ] Phase 8: Testing & Optimization

## License

MIT

## Contributing

Contributions welcome! Please open an issue or submit a PR.
