import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Activity, ArrowLeft, ChevronRight, CircleDot, Clock3, Cricket, RefreshCw, Search, ShieldCheck, Trophy, X } from 'lucide-react'
import './style.css'

const tabs = ['All', 'Live', 'Upcoming', 'Recent']
const fmtScore = s => {
  if (!s) return 'Yet to bat'
  return `${s.r ?? 0}/${s.w ?? 0} (${s.o ?? '0'} ov)`
}
const matchState = m => {
  const s = (m.status || '').toLowerCase()
  if (s.includes('won') || s.includes('draw') || s.includes('no result') || s.includes('abandon')) return 'Recent'
  if (m.matchStarted && !m.matchEnded) return 'Live'
  if (m.matchStarted && m.matchEnded) return 'Recent'
  return 'Upcoming'
}
const teamNames = m => m.teams?.length ? m.teams : (m.name || 'Match').split(' vs ')
const initials = n => (n || '??').split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()

function App() {
  const [matches, setMatches] = useState([])
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [scorecard, setScorecard] = useState(null)
  const [scoreLoading, setScoreLoading] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(null)

  async function loadMatches() {
    setLoading(true)
    try {
      const r = await fetch('/api/matches')
      const j = await r.json()
      if (!r.ok) throw new Error(j.setup ? 'API key not configured yet' : (j.error || 'Could not load matches'))
      setMatches(Array.isArray(j.data) ? j.data : [])
      setError('')
      setLastUpdated(new Date())
    } catch (e) { setError(e.message); setMatches([]) }
    finally { setLoading(false) }
  }
  async function openMatch(m) {
    setSelected(m); setScorecard(null); setScoreLoading(true)
    try {
      const r = await fetch(`/api/scorecard?id=${encodeURIComponent(m.id)}`)
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Scorecard unavailable')
      setScorecard(j.data)
    } catch (e) { setScorecard({ _error: e.message }) }
    finally { setScoreLoading(false) }
  }
  useEffect(() => { loadMatches(); const t = setInterval(loadMatches, 30 * 60 * 1000); return () => clearInterval(t) }, [])

  const filtered = useMemo(() => matches.filter(m => {
    const state = matchState(m)
    const names = `${m.name || ''} ${(m.teams || []).join(' ')} ${m.series || ''}`.toLowerCase()
    return (filter === 'All' || state === filter) && names.includes(query.toLowerCase())
  }), [matches, filter, query])
  const liveCount = matches.filter(m => matchState(m) === 'Live').length

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Activity size={21}/></span><span>GULLY <b>CRICKET LIVE</b><small>LIVE SCORE • EVERY BALL MATTERS</small></span></a>
      <div className="top-actions"><span className="api-pill"><span className="pulse"/> LIVE CENTRE</span><button className="icon-btn" onClick={loadMatches} aria-label="Refresh"><RefreshCw size={17}/></button></div>
    </header>
    <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> THE GAME NEVER STOPS</div><h1>Every run.<br/><em>Every moment.</em></h1><p>Your cricket world, in real time. Follow matches, track the action and dive into every scorecard.</p>
          <div className="hero-stats"><div><strong>{matches.length}</strong><span>MATCHES</span></div><div><strong className="green">{liveCount}</strong><span>LIVE NOW</span></div><div><strong>30m</strong><span>FREE-TIER REFRESH</span></div></div>
        </div>
        <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="ball"><span/></div><div className="art-tag"><CircleDot size={13}/> BALL-BY-BALL COVERAGE</div></div>
      </section>

      <section className="match-section">
        <div className="section-head"><div><div className="eyebrow"><span className="eyebrow-line"/> MATCH CENTRE</div><h2>Cricket <em>at a glance</em></h2></div><div className="updated">{lastUpdated ? `UPDATED ${lastUpdated.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}` : 'CONNECTING'} <span className="pulse"/></div></div>
        <div className="toolbar"><div className="tabs">{tabs.map(t=><button key={t} className={filter===t?'active':''} onClick={()=>setFilter(t)}>{t}{t==='Live' && liveCount>0 && <sup>{liveCount}</sup>}</button>)}</div><label className="search"><Search size={16}/><input placeholder="Search teams or series..." value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
        {loading && <div className="empty"><div className="loader"/><h3>Getting the latest scores</h3><p>Connecting to the cricket data feed…</p></div>}
        {!loading && error && <div className="setup-panel"><div className="setup-icon"><ShieldCheck size={23}/></div><div><h3>Live scores are one setup step away</h3><p>{error}. Add your CricketData API key to the hosting environment to activate live match data.</p><a href="https://cricketdata.org/" target="_blank" rel="noreferrer">Get a CricketData API key <ChevronRight size={15}/></a></div></div>}
        {!loading && !error && filtered.length===0 && <div className="empty"><Trophy size={30}/><h3>{matches.length ? 'No matches in this filter' : 'No matches at the moment'}</h3><p>Try another tab or check back soon.</p></div>}
        <div className="match-grid">{filtered.map((m,i)=>{
          const state=matchState(m), teams=teamNames(m), scores=m.score||[]
          return <button className="match-card" key={m.id||i} onClick={()=>openMatch(m)}>
            <div className="card-top"><span className="format">{(m.matchType||'CRICKET').toUpperCase()}</span><span className={`state ${state.toLowerCase()}`}>{state==='Live' && <i/>}{state==='Live'?'LIVE':state==='Upcoming'?'UPCOMING':'RESULT'}</span></div>
            <div className="series">{m.series || m.name || 'International Cricket'}</div>
            <div className="teams">
              {teams.slice(0,2).map((team,j)=><div className="team-row" key={team}><span className="team-badge">{initials(team)}</span><strong>{team}</strong><b>{scores[j]?fmtScore(scores[j]):'—'}</b></div>)}
            </div>
            <div className="match-status">{m.status || m.venue || 'Match details'}</div>
            <div className="card-bottom"><span>{m.venue || m.date || 'Match Centre'}</span><span className="details">SCORECARD <ChevronRight size={14}/></span></div>
          </button>
        })}</div>
      </section>
      <footer><div className="footer-brand">GULLY <b>CRICKET LIVE</b></div><span>Made for the love of the game.</span><span className="footer-note">Scores provided by CricketData API. Coverage and update speed depend on provider availability.</span></footer>
    </main>
    {selected && <div className="modal-backdrop" onClick={()=>setSelected(null)}><section className="score-modal" onClick={e=>e.stopPropagation()}>
      <div className="modal-head"><button className="back-btn" onClick={()=>setSelected(null)}><ArrowLeft size={17}/> BACK</button><button className="icon-btn" onClick={()=>setSelected(null)}><X size={18}/></button></div>
      <div className="modal-title"><span className="format">{(selected.matchType||'CRICKET').toUpperCase()}</span><h2>{selected.name}</h2><p>{selected.status || selected.venue}</p></div>
      <div className="innings-list">{(selected.score||[]).map((s,i)=><div className="innings" key={i}><span>{s.inning || `INNINGS ${i+1}`}</span><strong>{fmtScore(s)}</strong></div>)}</div>
      <div className="scorecard-content"><div className="eyebrow"><span className="eyebrow-line"/> FULL SCORECARD</div>
        {scoreLoading && <div className="empty compact"><div className="loader"/>Loading scorecard…</div>}
        {!scoreLoading && scorecard?._error ? <p className="inline-error">{scorecard._error}. Detailed scorecard may not be included in your provider plan for this match.</p> : null}
        {!scoreLoading && scorecard && !scorecard._error && <Scorecard data={scorecard}/>}
      </div>
    </section></div>}
  </div>
}

function Scorecard({data}) {
  const innings = data.scorecard || data.scoreCard || []
  if (!Array.isArray(innings) || innings.length===0) return <p className="muted">Detailed batting and bowling figures are not available in this response.</p>
  return <div>{innings.map((inn,i)=><div className="innings-table" key={i}><h3>{inn.inning || `Innings ${i+1}`}</h3>
    <div className="table-scroll"><table><thead><tr><th>Batter</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr></thead><tbody>{(inn.batting||[]).map((b,j)=><tr key={j}><td><b>{b.batsman||b.name}</b><small>{b.dismissal||b.outDesc||''}</small></td><td>{b.r??b.runs??0}</td><td>{b.b??b.balls??0}</td><td>{b['4s']??b.fours??0}</td><td>{b['6s']??b.sixes??0}</td><td>{b.sr??b.strikeRate??'-'}</td></tr>)}</tbody></table></div>
    <h4>Bowling</h4><div className="table-scroll"><table><thead><tr><th>Bowler</th><th>O</th><th>M</th><th>R</th><th>W</th><th> Econ</th></tr></thead><tbody>{(inn.bowling||[]).map((b,j)=><tr key={j}><td><b>{b.bowler||b.name}</b></td><td>{b.o??b.overs??0}</td><td>{b.m??b.maidens??0}</td><td>{b.r??b.runs??0}</td><td>{b.w??b.wickets??0}</td><td>{b.eco??b.economy??'-'}</td></tr>)}</tbody></table></div>
  </div>)}</div>
}
createRoot(document.getElementById('root')).render(<App/>)
