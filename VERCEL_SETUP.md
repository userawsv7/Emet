# Vercel Deployment Guide

## Environment Variables Setup

### 1. Create `.env.local` in project root:
```
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 2. In Vercel Dashboard:
1. Go to your project settings
2. Navigate to "Environment Variables"
3. Add:
   - **Name:** `GROQ_API_KEY`
   - **Value:** `gsk_your_actual_key_here`
   - **Environment:** Production, Preview, Development

### 3. Replace API Key:
Edit `.env.local` and replace `gsk_your_actual_groq_api_key_here` with your real Groq key.

## Groq API Key Format:
- Starts with: `gsk_`
- Example: `gsk_abc123def456ghi789jkl012mno345pqr678`

## Files Location:
- Environment file: `/root/Emet/.env.local`
- API configuration: `/root/Emet/src/utils/groq.ts` (line 14)

## Quick Commands:
```bash
# Local development
npm run dev

# Build for production
npm run build

# Deploy to Vercel
vercel --prod
```