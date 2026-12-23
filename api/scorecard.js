export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=30')
  const key = process.env.CRICKETDATA_API_KEY
  const id = req.query?.id
  if (!key) return res.status(503).json({ error: 'API key not configured', setup: true })
  if (!id || typeof id !== 'string' || id.length > 100) return res.status(400).json({ error: 'A valid match id is required' })
  try {
    const url = new URL('https://api.cricapi.com/v1/match_scorecard')
    url.searchParams.set('apikey', key)
    url.searchParams.set('id', id)
    const upstream = await fetch(url)
    const data = await upstream.json()
    if (!upstream.ok || data.status === 'failure') return res.status(502).json({ error: data.reason || 'Scorecard unavailable for this match' })
    return res.status(200).json(data)
  } catch {
    return res.status(502).json({ error: 'Unable to reach cricket data provider' })
  }
}
