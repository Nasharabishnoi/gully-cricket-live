export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=40')
  const key = process.env.CRICKETDATA_API_KEY
  if (!key) return res.status(503).json({ error: 'API key not configured', setup: true })
  try {
    const url = new URL('https://api.cricapi.com/v1/currentMatches')
    url.searchParams.set('apikey', key)
    url.searchParams.set('offset', '0')
    const upstream = await fetch(url)
    const data = await upstream.json()
    if (!upstream.ok || data.status === 'failure') return res.status(502).json({ error: data.reason || 'Cricket data provider error' })
    return res.status(200).json(data)
  } catch {
    return res.status(502).json({ error: 'Unable to reach cricket data provider' })
  }
}
