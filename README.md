# First Aid Fast 🏥

Your AI-powered first aid companion. Get instant guidance for emergencies, scan your kit, and stay prepared.

## Features

- **🚨 Emergency Guidance** - AI-powered triage and step-by-step first aid instructions
- **📷 Kit Scanner** - Photograph your first aid kit to automatically build inventory
- **📦 Smart Inventory** - Track supplies with automatic depletion alerts
- **🎯 Readiness Score** - Know if your kit is emergency-ready
- **🏔️ Mission Advisor** - Get activity-specific preparation advice
- **📱 PWA** - Works offline with cached emergency guidance

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Database:** Supabase (PostgreSQL + Auth + Storage)
- **AI:** Anthropic Claude, OpenAI GPT-4V, Google Gemini
- **UI:** shadcn/ui + Tailwind CSS
- **State:** Zustand
- **PWA:** next-pwa

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- API keys for AI providers

### Installation

1. Clone and install:
   ```bash
   cd first-aid-fast
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your API keys in `.env.local`

3. Set up Supabase:
   - Create a new Supabase project
   - Run the SQL schema from `supabase/schema.sql`
   - Enable Google OAuth, Phone Auth, and Magic Link in Authentication settings
   - Create a storage bucket named `kit-images`

4. Run development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# AI Providers
ANTHROPIC_API_KEY=your_anthropic_key
OPENAI_API_KEY=your_openai_key
GOOGLE_GENERATIVE_AI_API_KEY=your_google_key

# Optional
YOUTUBE_API_KEY=your_youtube_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Project Structure

```
src/
├── app/
│   ├── (app)/           # Authenticated app routes
│   │   ├── emergency/   # Triage & guidance
│   │   ├── scan/        # Kit scanner
│   │   ├── kit/         # Inventory management
│   │   └── readiness/   # Readiness & mission
│   ├── (auth)/          # Auth routes
│   ├── api/ai/          # AI endpoints
│   └── offline/         # Offline fallback
├── components/
│   ├── ui/              # shadcn components
│   ├── layout/          # App shell, nav
│   ├── triage/          # Triage components
│   ├── guidance/        # Guidance components
│   ├── kit/             # Scanner components
│   ├── inventory/       # Inventory components
│   ├── readiness/       # Readiness components
│   └── mission/         # Mission components
├── hooks/               # Custom React hooks
├── lib/
│   ├── supabase/        # Supabase clients
│   └── ai/              # AI configuration
├── stores/              # Zustand stores
├── types/               # TypeScript types
└── data/                # Static knowledge base
```

## AI Agents

| Agent | Model | Purpose |
|-------|-------|---------|
| Triage | Claude | Analyze injury descriptions, determine severity |
| Guidance | Claude | Generate step-by-step first aid instructions |
| Vision | GPT-4V | Identify items in kit photos |
| Mission | Claude | Activity-specific readiness advice |

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy

## Safety Disclaimer

⚠️ **This app provides general first aid guidance only.** It is not a substitute for professional medical advice, diagnosis, or treatment. Always call emergency services (911) for serious injuries or medical emergencies.

## License

MIT License
