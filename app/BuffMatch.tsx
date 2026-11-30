'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, ArrowLeft, Heart, Search, Sparkles, Compass, MessageCircle, ExternalLink, SlidersHorizontal, RotateCcw, Menu, X, Send, Check, MapPin, Clock3 } from 'lucide-react';
import type { Club, Preferences, Match } from '../lib/ranking';
import { recommendClubs, completeRecommendations } from '../lib/ranking';
import { filterClubs } from '../lib/discovery';
import { availableActivities } from '../lib/preferences';
import { parsePreferences, parseSavedIds } from '../lib/storage';
import ClubCard from './ClubCard';
import ClubArtwork from './ClubArtwork';

type View = 'home' | 'quiz' | 'board' | 'discover' | 'finder' | 'saved' | 'interests' | 'detail';
type FinderResult = { id: string; whyItFits: string; kind?: 'match' | 'similar' | 'explore' };
type ChatEntry = { role: 'user' | 'assistant'; content: string; matches?: FinderResult[]; mode?: 'live' | 'baseline' };
const INITIAL: Preferences = { interests: [], goals: [], activity: null, commitment: null, activities: [], commitments: [], written: '' };
const INTERESTS = ['outdoors', 'sports', 'fitness', 'music', 'arts', 'gaming', 'technology', 'business', 'service', 'sustainability', 'culture', 'community'];
const GOALS = ['make friends', 'learn a skill', 'stay active', 'build professional connections', 'lead', 'volunteer', 'explore a new interest'];
const STARTERS = ['I want to meet people who love the outdoors', 'I like music and want to try something new', 'I want to meet people through volunteering'];

function readSaved(key: string): unknown {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as unknown : null; } catch { return null; }
}
function persist(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be disabled or full; in-memory choices still work. */ }
}

export default function BuffMatch({ clubs }: { clubs: Club[] }) {
  const [view, setView] = useState<View>('home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [preferences, setPreferences] = useState<Preferences>(INITIAL);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [previousView, setPreviousView] = useState<View>('discover');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [chat, setChat] = useState<ChatEntry[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [quizBusy, setQuizBusy] = useState(false);
  const [quizResults, setQuizResults] = useState<{ matches: FinderResult[]; mode: string; message?: string } | null>(null);
  const requestGeneration = useRef(0);
  const pendingRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    setPreferences(parsePreferences(readSaved('buffmatch-preferences'), clubs));
    setSavedIds(parseSavedIds(readSaved('buffmatch-saved'), clubs));
    setReady(true);
  }, [clubs]);
  useEffect(() => { if (ready) persist('buffmatch-preferences', preferences); }, [preferences, ready]);
  useEffect(() => { if (ready) persist('buffmatch-saved', savedIds); }, [savedIds, ready]);

  const matches = useMemo(() => recommendClubs(clubs, preferences), [clubs, preferences]);
  const categories = useMemo(() => ['All', ...Array.from(new Set(clubs.map(c => c.category))).sort()], [clubs]);
  const visible = useMemo(() => filterClubs(clubs, query, category), [clubs, query, category]);
  const byId = useMemo(() => new Map(clubs.map(c => [c.id, c])), [clubs]);
  const chosen = selected ? byId.get(selected) : null;
  const boardMatches: Match[] = quizResults ? quizResults.matches.flatMap(item => {
    const club = byId.get(item.id);
    return club ? [{ club, score: 0, reason: item.whyItFits, kind: item.kind }] : [];
  }) : matches;
  const browseAlternatives = useMemo(() => (query || category !== 'All') && visible.length < 5 ? completeRecommendations(clubs, visible.map(club => ({ club, score: 0, reason: '' }))).filter(match => !visible.some(club => club.id === match.club.id)) : [], [clubs, query, category, visible]);
  const interestOptions = useMemo(() => Array.from(new Set([...INTERESTS, ...clubs.flatMap(c => c.interestTags)])).filter(t => clubs.some(c => c.interestTags.includes(t))), [clubs]);
  const goalOptions = useMemo(() => Array.from(new Set([...GOALS, ...clubs.flatMap(c => c.goalTags)])).filter(t => clubs.some(c => c.goalTags.includes(t))), [clubs]);
  const activityOptions = useMemo(() => availableActivities(clubs), [clubs]);

  function navigate(to: View) { setView(to); setMobileOpen(false); window.scrollTo({ top: 0, behavior: 'instant' }); }
  function openClub(id: string) { setPreviousView(view); setSelected(id); navigate('detail'); }
  function toggleSaved(id: string) { setSavedIds(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id]); }
  function togglePreference(key: 'interests' | 'goals' | 'activities' | 'commitments', value: string, limit = 100) {
    setQuizResults(null);
    setPreferences(old => { const choices = old[key] || []; return { ...old, [key]: choices.includes(value) ? choices.filter(x => x !== value) : choices.length < limit ? [...choices, value] : choices }; });
  }
  function cancelRequests() {
    requestGeneration.current += 1;
    pendingRequest.current?.abort(); pendingRequest.current = null;
    setBusy(false); setQuizBusy(false);
  }
  function resetPreferences() {
    const empty = parsePreferences(null, clubs);
    setPreferences(empty); persist('buffmatch-preferences', empty);
    setQuizResults(null); setQuizStep(0); setQuery(''); setCategory('All');
  }
  function startQuiz() { cancelRequests(); resetPreferences(); setChat([]); setDraft(''); navigate('quiz'); }
  function resetFinder() { cancelRequests(); resetPreferences(); setChat([]); setDraft(''); }
  async function finishQuiz() {
    cancelRequests(); const generation = requestGeneration.current;
    const controller = new AbortController(); pendingRequest.current = controller;
    setQuizResults(null); setQuizBusy(true); navigate('board');
    try {
      const response = await fetch('/api/finder', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Recommend clubs based on my quiz preferences and written answer.', preferences, history: [] }), signal: controller.signal });
      if (!response.ok) throw new Error('Recommendation request failed');
      const data = await response.json();
      if (generation === requestGeneration.current) setQuizResults(data);
    } catch { /* The local five-club board stays available if the request fails. */ }
    finally { if (generation === requestGeneration.current) { setQuizBusy(false); pendingRequest.current = null; } }
  }
  async function askFinder(text: string) {
    const message = text.trim().slice(0, 500);
    if (!message || busy) return;
    cancelRequests(); const generation = requestGeneration.current;
    const controller = new AbortController(); pendingRequest.current = controller;
    const history = chat.slice(-6).map(({ role, content }) => ({ role, content }));
    setDraft(''); setBusy(true);
    setChat(current => [...current, { role: 'user', content: message }]);
    try {
      const response = await fetch('/api/finder', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message, history, preferences }), signal: controller.signal });
      const data = await response.json();
      if (!response.ok) throw new Error('The finder is temporarily unavailable.');
      if (generation !== requestGeneration.current) return;
      setChat(current => [...current, { role: 'assistant', content: [data.message, data.followUp].filter(Boolean).join(' ') || 'Here are five clubs to explore.', matches: data.matches, mode: data.mode }]);
    } catch {
      if (generation === requestGeneration.current) setChat(current => [...current, { role: 'assistant', content: 'The Finder could not connect. Try again or explore clubs below.', matches: matches.map(match => ({ id: match.club.id, whyItFits: match.reason, kind: match.kind })), mode: 'baseline' }]);
    } finally { if (generation === requestGeneration.current) { setBusy(false); pendingRequest.current = null; } }
  }
  function submitFinder(event: FormEvent) { event.preventDefault(); void askFinder(draft); }

  return <div className="site-shell">
    <header className="site-header"><div className="header-inner"><button className="wordmark" type="button" onClick={() => navigate('home')} aria-label="BuffMatch home"><span className="mark">b<span>✳</span></span> buff<span className="wordmark-strong">match</span><span className="wordmark-dot">.</span></button>
      <nav className={`main-nav ${mobileOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
        <button className={view === 'discover' ? 'active' : ''} onClick={() => navigate('discover')}>Discover</button>
        <button className={view === 'finder' ? 'active' : ''} onClick={() => navigate('finder')}>AI Finder</button>
        <button className={view === 'saved' ? 'active' : ''} onClick={() => navigate('saved')}>Saved <span className="nav-count">{savedIds.length}</span></button>
        <button className={view === 'interests' ? 'active' : ''} onClick={() => navigate('interests')}>My interests</button>
      </nav><button className="header-cta" onClick={startQuiz}>Find my clubs <ArrowRight size={16}/></button><button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>{mobileOpen ? <X/> : <Menu/>}</button>
    </div></header>
    <main id="main-content">
      {view === 'home' && <>
        <section className="hero"><div className="hero-copy"><div className="hero-kicker"><span className="pulse-dot"/> A better way to find your place at CU</div><h1>Find your people.<br/><em>Discover your thing.</em></h1><p className="hero-description">There’s a whole campus beyond the classroom. Tell us what you’re into, and discover student organizations that feel like you.</p><div className="hero-actions"><button className="button button-primary" onClick={startQuiz}>Find my clubs <ArrowRight size={19}/></button><button className="button button-outline" onClick={() => navigate('discover')}>Explore clubs <Compass size={19}/></button></div><div className="hero-note"><span className="avatars" aria-hidden="true"><i>✳</i><i>◒</i><i>✦</i></span><span>Real organizations. Your kind of community.</span></div></div>
          <div className="hero-stage" aria-hidden="true"><div className="hero-stage-caption">YOUR CAMPUS, YOUR CALL</div><div className="stage-card stage-one"><span className="stage-glyph">✳</span><span>follow your curiosity</span></div><div className="stage-card stage-two"><span className="stage-glyph">↗</span><span>meet your people</span></div><div className="stage-card stage-three"><span className="stage-glyph">◒</span><span>find your thing</span></div><span className="stage-scribble">made for the<br/>curious ones ↗</span></div></section>
        <section className="home-strip"><div><span className="eyebrow">DISCOVER MORE</span><h2>However you find your people, start here.</h2></div><div className="path-options"><button onClick={startQuiz}><span className="path-icon"><SlidersHorizontal size={23}/></span><span><strong>Take the quick quiz</strong><small>A few choices. A board made for you.</small></span><ArrowRight size={18}/></button><button onClick={() => navigate('finder')}><span className="path-icon"><MessageCircle size={23}/></span><span><strong>Ask the AI Finder</strong><small>Describe your vibe in your own words.</small></span><ArrowRight size={18}/></button></div></section>
        <section className="home-preview"><div className="section-heading"><div><span className="eyebrow">A LOOK AROUND</span><h2>Your next good thing might be right here.</h2></div><button className="text-link" onClick={() => navigate('discover')}>View all clubs <ArrowRight size={18}/></button></div>{clubs.length ? <div className="card-grid">{clubs.slice(0, 3).map(club => <ClubCard key={club.id} club={club} saved={savedIds.includes(club.id)} onOpen={openClub} onSave={toggleSaved}/>)}</div> : <p className="empty-state">The verified club catalog is being prepared. Check back soon.</p>}</section>
      </>}
      {view === 'quiz' && <section className="quiz-wrap"><div className="quiz-rail"><span className="eyebrow">THE BUFFMATCH QUIZ</span><h2>A little about you.<br/><em>A lot to discover.</em></h2><p>Four quick steps to find clubs that fit your interests and what you want from campus life.</p><div className="step-list">{['Your interests', 'Your goals', 'Your rhythm', 'Your words'].map((label, index) => <div className={`step-item ${quizStep === index ? 'step-current' : ''} ${quizStep > index ? 'step-done' : ''}`} key={label}><span>{quizStep > index ? <Check size={15}/> : `0${index + 1}`}</span>{label}</div>)}</div></div>
        <div className="quiz-panel"><div className="quiz-progress"><span>STEP {quizStep + 1} OF 4</span><span>{Math.round((quizStep + 1) / 4 * 100)}% complete</span></div><div className="progress-track"><span style={{ width: `${(quizStep + 1) * 25}%` }}/></div>
          {quizStep === 0 && <div className="quiz-body"><span className="eyebrow">01 / INTERESTS</span><h2>What are you into?</h2><p>Select all that interest you. You can choose more than one.</p><div className="chip-grid">{interestOptions.map(tag => <button key={tag} className={`choice-chip ${preferences.interests.includes(tag) ? 'selected' : ''}`} type="button" aria-pressed={preferences.interests.includes(tag)} onClick={() => togglePreference('interests', tag)}>{tag}<span>{preferences.interests.includes(tag) ? '✓' : '+'}</span></button>)}</div><small className="selection-count">{preferences.interests.length} selected</small></div>}
          {quizStep === 1 && <div className="quiz-body"><span className="eyebrow">02 / GOALS</span><h2>What would you like to get out of it?</h2><p>Choose all the goals that matter to you.</p><div className="choice-list">{goalOptions.map(goal => <button key={goal} className={`choice-row ${preferences.goals.includes(goal) ? 'selected' : ''}`} type="button" aria-pressed={preferences.goals.includes(goal)} onClick={() => togglePreference('goals', goal)}><span>{goal}</span><span className="row-check">{preferences.goals.includes(goal) && <Check size={16}/>}</span></button>)}</div><small className="selection-count">{preferences.goals.length} selected</small></div>}
          {quizStep === 2 && <div className="quiz-body"><span className="eyebrow">03 / YOUR RHYTHM</span><h2>What sounds fun to do?</h2><p>Optional. Select multiple activities you enjoy. These describe activities, not how much time you must commit.</p><div className="field-group"><span className="field-label">Activity type</span><div className="segmented">{activityOptions.map(value => <button key={value} className={preferences.activities?.includes(value) ? 'selected' : ''} aria-pressed={!!preferences.activities?.includes(value)} onClick={() => togglePreference('activities', value)}>{value}</button>)}</div></div>{<div className="field-group"><span className="field-label">Time commitment</span><div className="segmented">{['low','medium','high','flexible'].map(value => <button key={value} className={preferences.commitments?.includes(value) ? 'selected' : ''} aria-pressed={!!preferences.commitments?.includes(value)} onClick={() => togglePreference('commitments', value)}>{value}</button>)}</div><p className="data-caveat">Choose all that work for you. Clubs without verified commitment data are not treated as matching or failing these preferences.</p></div>}</div>}
          {quizStep === 3 && <div className="quiz-body"><span className="eyebrow">04 / IN YOUR WORDS</span><h2>Anything else we should know?</h2><p>Optional. Tell us about your ideal campus experience. Your written answer helps the live AI find relevant clubs. If AI is unavailable, we show labeled baseline suggestions and alternatives.</p><label className="textarea-label" htmlFor="written">Your campus vibe</label><textarea id="written" maxLength={500} value={preferences.written || ''} onChange={e => setPreferences(old => ({ ...old, written: e.target.value }))} placeholder="I’d love to find people to explore the outdoors with, but I’m new to it..."/><small className="selection-count">{preferences.written?.length || 0} / 500 characters</small></div>}
          <div className="quiz-controls"><button className="button button-subtle" onClick={() => quizStep ? setQuizStep(quizStep - 1) : navigate('home')}><ArrowLeft size={17}/> Back</button><button className="button button-primary" onClick={() => quizStep < 3 ? setQuizStep(quizStep + 1) : finishQuiz()}>{quizStep === 3 ? 'See my matches' : 'Continue'} <ArrowRight size={17}/></button></div>
        </div></section>}
      {view === 'board' && <section className="page-container"><div className="board-intro"><div><span className="eyebrow">YOUR VIBE BOARD</span><h1>A good place to <em>begin.</em></h1><p>{quizBusy ? 'Refining your five suggestions with the AI Finder…' : quizResults?.mode === 'live' ? 'AI suggestions based on your interests, goals, activities and written answer. Alternatives are labeled.' : 'Baseline suggestions based on your choices. Similar clubs and other interests are labeled separately.'}</p></div><button className="button button-outline" onClick={startQuiz}><RotateCcw size={17}/> Retake quiz</button></div>{boardMatches.length ? <div className="board-grid">{boardMatches.map((match: Match, index) => <ClubCard key={match.club.id} club={match.club} reason={match.reason} kind={match.kind} featured={index === 0} saved={savedIds.includes(match.club.id)} onOpen={openClub} onSave={toggleSaved}/>)}</div> : <div className="empty-state"><Sparkles size={30}/><h3>No strong matches yet</h3><p>Try another interest or explore the whole catalog. We won’t invent a match just to fill the board.</p><button className="button button-primary" onClick={() => navigate('discover')}>Browse all clubs <ArrowRight size={17}/></button></div>}<div className="board-next"><span><Sparkles size={21}/></span><div><strong>Want to get more specific?</strong><p>Tell the AI Finder what you’re looking for in your own words.</p></div><button className="text-link" onClick={() => navigate('finder')}>Open AI Finder <ArrowRight size={17}/></button></div></section>}
      {view === 'discover' && <section className="page-container"><div className="page-heading"><span className="eyebrow">THE CLUB EDIT</span><h1>Find something <em>worth joining.</em></h1><p>Explore source-checked student organization listings. Confirm current availability with each club.</p></div><div className="browse-toolbar"><label className="search-field"><Search size={20}/><span className="sr-only">Search clubs</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search clubs or interests..."/></label><label className="category-field"><span className="sr-only">Category</span><select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(cat => <option key={cat}>{cat}</option>)}</select></label></div><div className="result-row"><span>{visible.length} {visible.length === 1 ? 'club' : 'clubs'} found</span>{(query || category !== 'All') && <button onClick={() => { setQuery(''); setCategory('All'); }}>Reset filters <X size={14}/></button>}</div>{visible.length ? <div className="card-grid">{visible.map(club => <ClubCard key={club.id} club={club} saved={savedIds.includes(club.id)} onOpen={openClub} onSave={toggleSaved}/>)}</div> : <div className="empty-state"><Search size={30}/><h3>No clubs found</h3><p>Try a different search or reset the filters.</p><button className="button button-outline" onClick={() => { setQuery(''); setCategory('All'); }}>Show all clubs</button></div>}{browseAlternatives.length > 0 && <section className="browse-alternatives"><h2>{visible.length ? 'More clubs to explore' : 'No exact fit? Explore these clubs'}</h2><p>These alternatives may fall outside your search or category. They are not exact matches.</p><div className="card-grid">{browseAlternatives.map(match => <ClubCard key={match.club.id} club={match.club} reason={match.reason} kind={match.kind} saved={savedIds.includes(match.club.id)} onOpen={openClub} onSave={toggleSaved}/>)}</div></section>}</section>}
      {view === 'finder' && <section className="finder-layout"><aside className="finder-sidebar"><span className="eyebrow">YOUR CURIOUS COMPANION</span><h1>Ask about <em>anything.</em></h1><p>Describe what you’re looking for, even if you don’t know the name for it yet.</p><div className="finder-hint"><Sparkles size={19}/><span>The AI Finder recommends only clubs from our verified catalog. It may ask questions to narrow things down.</span></div><button className="text-link" onClick={resetFinder}>Start a new conversation <RotateCcw size={16}/></button></aside><div className="chat-panel"><div className="chat-header"><span className="chat-icon"><Sparkles size={19}/></span><span><strong>BuffMatch AI Finder</strong><small>Real clubs. Thoughtful suggestions.</small></span></div><div className="chat-messages" role="log" aria-live="polite">{!chat.length && <div className="chat-welcome"><span className="welcome-glyph">✳</span><h2>What are you looking for?</h2><p>Start with an interest, a goal, or just a feeling. We’ll take it from there.</p><div className="starter-list">{STARTERS.map(prompt => <button key={prompt} onClick={() => void askFinder(prompt)}>{prompt}<ArrowRight size={16}/></button>)}</div></div>}{chat.map((entry, index) => <div key={index} className={`chat-bubble ${entry.role}`}><div className="bubble-label">{entry.role === 'user' ? 'YOU' : entry.mode === 'baseline' ? 'BUFFMATCH · BASELINE FALLBACK' : 'BUFFMATCH · AI FINDER'}</div><p>{entry.content}</p>{entry.matches?.map(item => { const club = byId.get(item.id); return club ? <button key={item.id} className="chat-match" onClick={() => openClub(club.id)}><span><strong>{club.name}</strong><small className="chat-match-kind">{item.kind === 'similar' ? 'Similar club' : item.kind === 'explore' ? 'Explore another interest' : 'Potential match'}</small><small>{item.whyItFits}</small></span><ArrowRight size={18}/></button> : null; })}</div>)}{busy && <div className="chat-bubble assistant"><div className="bubble-label">BUFFMATCH</div><p>Looking through the club catalog…</p></div>}</div><form className="chat-compose" onSubmit={submitFinder}><label className="sr-only" htmlFor="chat-input">Ask the AI Finder</label><input id="chat-input" maxLength={500} value={draft} onChange={e => setDraft(e.target.value)} placeholder="Tell us what you're looking for..." disabled={busy}/><button type="submit" aria-label="Send message" disabled={busy || !draft.trim()}><Send size={19}/></button></form><p className="chat-disclaimer">AI suggestions can be imperfect. Check official listings for current details.</p></div></section>}
      {view === 'saved' && <section className="page-container"><div className="page-heading"><span className="eyebrow">YOUR SHORTLIST</span><h1>Keep the good <em>ones close.</em></h1><p>Clubs you save stay here on this browser.</p></div>{savedIds.some(id => byId.has(id)) ? <div className="card-grid">{clubs.filter(c => savedIds.includes(c.id)).map(club => <ClubCard key={club.id} club={club} saved={savedIds.includes(club.id)} onOpen={openClub} onSave={toggleSaved}/>)}</div> : <div className="empty-state"><Heart size={30}/><h3>Nothing saved yet</h3><p>See something interesting? Tap the heart on any club to keep it here.</p><button className="button button-primary" onClick={() => navigate('discover')}>Explore clubs <ArrowRight size={17}/></button></div>}</section>}
      {view === 'interests' && <section className="page-container interests-page"><div className="page-heading"><span className="eyebrow">YOUR PROFILE, YOUR WAY</span><h1>What makes you <em>you?</em></h1><p>Edit your preferences or take the quiz again. Your choices stay on this browser.</p></div><div className="preferences-panel"><div className="preference-section"><h2>Interests <small>select multiple</small></h2><div className="chip-grid">{interestOptions.map(tag => <button key={tag} className={`choice-chip ${preferences.interests.includes(tag) ? 'selected' : ''}`} aria-pressed={preferences.interests.includes(tag)} onClick={() => togglePreference('interests', tag)}>{tag}<span>{preferences.interests.includes(tag) ? '✓' : '+'}</span></button>)}</div></div><div className="preference-section"><h2>Goals <small>select multiple</small></h2><div className="chip-grid">{goalOptions.map(goal => <button key={goal} className={`choice-chip ${preferences.goals.includes(goal) ? 'selected' : ''}`} aria-pressed={preferences.goals.includes(goal)} onClick={() => togglePreference('goals', goal)}>{goal}<span>{preferences.goals.includes(goal) ? '✓' : '+'}</span></button>)}</div></div><div className="preference-section"><h2>Activities <small>select multiple</small></h2><div className="chip-grid">{activityOptions.map(value => <button key={value} className={`choice-chip ${preferences.activities?.includes(value) ? 'selected' : ''}`} aria-pressed={!!preferences.activities?.includes(value)} onClick={() => togglePreference('activities', value)}>{value}</button>)}</div></div><div className="preference-section"><h2>Time preferences <small>select multiple</small></h2><div className="chip-grid">{['low','medium','high','flexible'].map(value => <button key={value} className={`choice-chip ${preferences.commitments?.includes(value) ? 'selected' : ''}`} aria-pressed={!!preferences.commitments?.includes(value)} onClick={() => togglePreference('commitments', value)}>{value}</button>)}</div><p className="data-caveat">Unknown commitment information never establishes or rules out a fit.</p></div><button className="button button-primary" onClick={() => void finishQuiz()}>Refresh recommendations <ArrowRight size={17}/></button><button className="button button-subtle" onClick={startQuiz}>Retake full quiz</button></div></section>}
      {view === 'detail' && chosen && <section className="page-container detail-page"><button className="back-link" onClick={() => navigate(previousView)}><ArrowLeft size={17}/> Back to {previousView === 'board' ? 'your board' : previousView === 'finder' ? 'AI Finder' : previousView === 'saved' ? 'saved clubs' : 'discovery'}</button><div className="detail-layout"><div><div className="detail-art" data-category={chosen.category.toLowerCase()}><ClubArtwork club={chosen}/></div><div className="source-note"><Check size={17}/> Directory listing checked {chosen.lastVerifiedAt}</div></div><div className="detail-copy"><span className="eyebrow">{chosen.category}</span><h1>{chosen.name}</h1><p className="detail-description">{chosen.detailedDescription || chosen.description}</p>{chosen.highlights?.length ? <ul className="detail-highlights">{chosen.highlights.map(item => <li key={item}>{item}</li>)}</ul> : null}<div className="detail-actions"><a className="button button-primary" href={chosen.officialUrl} target="_blank" rel="noopener noreferrer">Official listing <ExternalLink size={17}/></a><button className="button button-outline" onClick={() => toggleSaved(chosen.id)}><Heart size={17} fill={savedIds.includes(chosen.id) ? 'currentColor' : 'none'}/>{savedIds.includes(chosen.id) ? 'Saved' : 'Save club'}</button></div><div className="detail-facts"><h2>About this club</h2><div><MapPin size={18}/><span><strong>Interests</strong>{chosen.interestTags.join(' · ') || 'Not specified'}</span></div><div><Clock3 size={18}/><span><strong>Meeting information</strong>{chosen.meetingDetails || 'Check the official listing for current details'}</span></div><div><MessageCircle size={18}/><span><strong>Who to contact</strong>{chosen.contactNames?.length ? chosen.contactNames.join(', ') : 'Club officers via BuffConnect'}{chosen.contactEmail && <><br/><a href={`mailto:${chosen.contactEmail}`}>{chosen.contactEmail}</a></>}<br/><a className="text-link" href={chosen.contactUrl || chosen.officialUrl} target="_blank" rel="noopener noreferrer">Contact officers on the official listing <ExternalLink size={14}/></a><small className="detail-help">BuffConnect may ask you to sign in to send a message.</small></span></div><div><Heart size={18}/><span><strong>Member count</strong>{chosen.memberCount == null ? 'Not published in the public listing' : `${chosen.memberCount} members`}</span></div><div><Check size={18}/><span><strong>Listing status</strong>{chosen.listingStatus || 'Public directory listing'}</span></div><div><ArrowRight size={18}/><span><strong>How to get involved</strong>{chosen.joiningInfo || 'Open the official listing and contact the club officers for current joining details.'}</span></div></div><p className="detail-caution">Club details can change. Always confirm schedules and requirements through the official source.</p></div></div></section>}
    </main><footer className="site-footer"><div><button className="wordmark footer-mark" onClick={() => navigate('home')}>buff<span className="wordmark-strong">match</span><span className="wordmark-dot">.</span></button><p>Find your people. Discover your thing.</p></div><div><span>Made for curious CU Boulder students.</span><span>Student-created project · Not affiliated with CU Boulder</span></div></footer>
  </div>;
}
