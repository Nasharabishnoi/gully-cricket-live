# Gully Cricket Live

Responsive cricket live-score website built with React + Vite and Vercel serverless API routes.

## Live data provider
This project uses CricketData (formerly CricAPI):
- Current matches: `https://api.cricapi.com/v1/currentMatches`
- Match scorecard: `https://api.cricapi.com/v1/match_scorecard`

Provider docs: https://cricketdata.org/how-to-use-cricket-data-api.aspx

## Run locally
1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `CRICKETDATA_API_KEY` to your own key.
5. Run `npm run dev`.

The API key is read only by serverless functions and is not exposed in browser JavaScript.

## Deploy free on Vercel
1. Create a free account at https://vercel.com/
2. Upload this project to a GitHub repository.
3. In Vercel, choose **Add New → Project** and import the repository.
4. Add Environment Variable:
   - Name: `CRICKETDATA_API_KEY`
   - Value: your CricketData API key
5. Deploy. Vercel will provide a public `*.vercel.app` URL.
6. If you later change the key, redeploy.

## Notes
- The frontend refreshes the match list every 30 minutes by default to help stay within CricketData's 100-request/day lifetime-free quota. Manual refreshes and scorecard requests also consume quota. Increase the refresh rate only if your plan allows it.
- The API route caches match data briefly to avoid excessive provider requests.
- Provider coverage, scorecard availability, refresh limits and commercial reuse are controlled by CricketData's plan and terms. Check those terms before public/commercial use.
- This starter does not include streaming video or reproduce Cricbuzz branding/assets.
