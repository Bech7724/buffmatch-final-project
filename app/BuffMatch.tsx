'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, ArrowLeft, Heart, Search, Sparkles, Compass, MessageCircle, ExternalLink, SlidersHorizontal, RotateCcw, Menu, X, Send, Check, MapPin, Clock3 } from 'lucide-react';
import type { Club, Preferences, Match } from '../lib/ranking';
import { rankClubs } from '../lib/ranking';
import { filterClubs } from '../lib/discovery';
import { availableActivities, hasCommitmentData } from '../lib/preferences';

type View = 'home' | 'quiz' | 'board' | 'discover' | 'finder' | 'saved' | 'interests' | 'detail';
type FinderResult = { id: string; whyItFits: string };
type ChatEntry = { role: 'user' | 'assistant'; content: string; matches?: FinderResult[]; mode?: 'live' | 'baseline' };
const INITIAL: Preferences = { interests: [], goals: [], activity: null, commitment: null, written: '' };
const INTERESTS = ['outdoors', 'sports', 'fitness', 'music', 'arts', 'gaming', 'technology', 'business', 'service', 'sustainability', 'culture', 'community'];
const GOALS = ['make friends', 'learn a skill', 'stay active', 'build professional connections', 'lead', 'volunteer', 'explore a new interest'];
const STARTERS = ['I want to meet people who love the outdoors', 'I like music and want to try something new', 'What can I join with a busy schedule?'];

function readSaved<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; }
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

  useEffect(() => {
    setPreferences(readSaved('buffmatch-preferences', INITIAL));
    setSavedIds(readSaved('buffmatch-saved', []));
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem('buffmatch-preferences', JSON.stringify(preferences)); }, [preferences, ready]);
  useEffect(() => { if (ready) localStorage.setItem('buffmatch-saved', JSON.stringify(savedIds)); }, [savedIds, ready]);

  const matches = useMemo(() => rankClubs(clubs, preferences), [clubs, preferences]);
  const categories = useMemo(() => ['All', ...Array.from(new Set(clubs.map(c => c.category))).sort()], [clubs]);
  const visible = useMemo(() => filterClubs(clubs, query, category), [clubs, query, category]);
  const byId = useMemo(() => new Map(clubs.map(c => [c.id, c])), [clubs]);
  const chosen = selected ? byId.get(selected) : null;
  const interestOptions = useMemo(() => Array.from(new Set([...INTERESTS, ...clubs.flatMap(c => c.interestTags)])).filter(t => clubs.some(c => c.interestTags.includes(t))), [clubs]);
  const goalOptions = useMemo(() => Array.from(new Set([...GOALS, ...clubs.flatMap(c => c.goalTags)])).filter(t => clubs.some(c => c.goalTags.includes(t))), [clubs]);
  const activityOptions = useMemo(() => availableActivities(clubs), [clubs]);
  const commitmentKnown = useMemo(() => hasCommitmentData(clubs), [clubs]);

  function navigate(to: View) { setView(to); setMobileOpen(false); window.scrollTo({ top: 0, behavior: 'instant' }); }
  function openClub(id: string) { setPreviousView(view); setSelected(id); navigate('detail'); }
  function toggleSaved(id: string) { setSavedIds(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id]); }
  function togglePreference(key: 'interests' | 'goals', value: string, limit: number) {
    setPreferences(old => ({ ...old, [key]: old[key].includes(value) ? old[key].filter(x => x !== value) : old[key].length < limit ? [...old[key], value] : old[key] }));
  }
  function startQuiz() { setQuizStep(0); navigate('quiz'); }
  function finishQuiz() { navigate('board'); }

  async function askFinder(text: string) {
    const message = text.trim().slice(0, 500);
    if (!message || busy) return;
    const history = chat.slice(-6).map(({ role, content }) => ({ role, content }));
    setDraft(''); setBusy(true);
    setChat(current => [...current, { role: 'user', content: message }]);
    try {
      const response = await fetch('/api/finder', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message, history, preferences }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'The finder is temporarily unavailable.');
      setChat(current => [...current, { role: 'assistant', content: data.followUp || data.message || (data.matches?.length ? 'Here are a few places to start.' : 'No strong matches yet. Try another interest or browse all clubs.'), matches: data.matches, mode: data.mode }]);
    } catch {
      setChat(current => [...current, { role: 'assistant', content: 'The AI finder is unavailable right now. You can still explore every club or take the quiz.' }]);
    } finally { setBusy(false); }
  }
  function submitFinder(event: FormEvent) { event.preventDefault(); void askFinder(draft); }

  function ClubCard({ club, reason, featured = false }: { club: Club; reason?: string; featured?: boolean }) {
    return <article className={`club-card ${featured ? 'club-card-featured' : ''}`}>
      <button className="club-art" type="button" onClick={() => openClub(club.id)} aria-label={`View ${club.name}`} data-category={club.category.toLowerCase()}>
        {club.imagePath ? <img src={club.imagePath} alt={`AI-generated illustration for ${club.name}`} loading="lazy" /> : <><span className="art-orbit orbit-one"/><span className="art-orbit orbit-two"/><span className="art-monogram" aria-hidden="true">{club.name.slice(0, 1)}</span></>}
        <span className="art-label">{club.imagePath ? 'AI-generated illustration' : 'Artwork placeholder'}</span>
      </button>
      <div className="club-content">
        <div className="card-topline"><span className="eyebrow">{club.category}</span><button className={`save-button ${savedIds.includes(club.id) ? 'is-saved' : ''}`} type="button" aria-label={`${savedIds.includes(club.id) ? 'Remove' : 'Save'} ${club.name}`} aria-pressed={savedIds.includes(club.id)} onClick={() => toggleSaved(club.id)}><Heart size={19} fill={savedIds.includes(club.id) ? 'currentColor' : 'none'} /></button></div>
        <h3>{club.name}</h3><p className="club-description">{club.description}</p>
        {reason && <p className="match-reason"><Sparkles size={15} aria-hidden="true" />{reason}</p>}
        <div className="card-footer"><button className="text-link" type="button" onClick={() => openClub(club.id)}>View details <ArrowRight size={16}/></button><a href={club.officialUrl} target="_blank" rel="noopener noreferrer" aria-label={`Official listing for ${club.name} (opens in new tab)`}><ExternalLink size={17}/></a></div>
      </div>
    </article>;
  }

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
        <section className="home-preview"><div className="section-heading"><div><span className="eyebrow">A LOOK AROUND</span><h2>Your next good thing might be right here.</h2></div><button className="text-link" onClick={() => navigate('discover')}>View all clubs <ArrowRight size={18}/></button></div>{clubs.length ? <div className="card-grid">{clubs.slice(0, 3).map(club => <ClubCard key={club.id} club={club}/>)}</div> : <p className="empty-state">The verified club catalog is being prepared. Check back soon.</p>}</section>
      </>}
      {view === 'quiz' && <section className="quiz-wrap"><div className="quiz-rail"><span className="eyebrow">THE BUFFMATCH QUIZ</span><h2>A little about you.<br/><em>A lot to discover.</em></h2><p>Four quick steps to find clubs that fit your interests and what you want from campus life.</p><div className="step-list">{['Your interests', 'Your goals', 'Your rhythm', 'Your words'].map((label, index) => <div className={`step-item ${quizStep === index ? 'step-current' : ''} ${quizStep > index ? 'step-done' : ''}`} key={label}><span>{quizStep > index ? <Check size={15}/> : `0${index + 1}`}</span>{label}</div>)}</div></div>
        <div className="quiz-panel"><div className="quiz-progress"><span>STEP {quizStep + 1} OF 4</span><span>{Math.round((quizStep + 1) / 4 * 100)}% complete</span></div><div className="progress-track"><span style={{ width: `${(quizStep + 1) * 25}%` }}/></div>
          {quizStep === 0 && <div className="quiz-body"><span className="eyebrow">01 / INTERESTS</span><h2>What are you into?</h2><p>Pick up to five. There are no wrong answers.</p><div className="chip-grid">{interestOptions.map(tag => <button key={tag} className={`choice-chip ${preferences.interests.includes(tag) ? 'selected' : ''}`} type="button" aria-pressed={preferences.interests.includes(tag)} onClick={() => togglePreference('interests', tag, 5)}>{tag}<span>{preferences.interests.includes(tag) ? '✓' : '+'}</span></button>)}</div><small className="selection-count">{preferences.interests.length} of 5 selected</small></div>}
          {quizStep === 1 && <div className="quiz-body"><span className="eyebrow">02 / GOALS</span><h2>What would you like to get out of it?</h2><p>Choose up to two things that matter most to you.</p><div className="choice-list">{goalOptions.map(goal => <button key={goal} className={`choice-row ${preferences.goals.includes(goal) ? 'selected' : ''}`} type="button" aria-pressed={preferences.goals.includes(goal)} onClick={() => togglePreference('goals', goal, 2)}><span>{goal}</span><span className="row-check">{preferences.goals.includes(goal) && <Check size={16}/>}</span></button>)}</div><small className="selection-count">{preferences.goals.length} of 2 selected</small></div>}
          {quizStep === 2 && <div className="quiz-body"><span className="eyebrow">03 / YOUR RHYTHM</span><h2>What sounds fun to do?</h2><p>Optional. These activity types come from the catalog; they describe activities, not how much time you must commit.</p><div className="field-group"><span className="field-label">Activity type</span><div className="segmented">{activityOptions.map(value => <button key={value} className={preferences.activity === value ? 'selected' : ''} aria-pressed={preferences.activity === value} onClick={() => setPreferences(old => ({ ...old, activity: old.activity === value ? null : value }))}>{value}</button>)}</div></div>{commitmentKnown ? <div className="field-group"><span className="field-label">Time commitment</span><div className="segmented">{['low','medium','high'].map(value => <button key={value} className={preferences.commitment === value ? 'selected' : ''} aria-pressed={preferences.commitment === value} onClick={() => setPreferences(old => ({ ...old, commitment: old.commitment === value ? null : value }))}>{value}</button>)}</div></div> : <p className="data-caveat">Commitment information is not verified for these clubs, so it is not used to rank your matches.</p>}</div>}
          {quizStep === 3 && <div className="quiz-body"><span className="eyebrow">04 / IN YOUR WORDS</span><h2>Anything else we should know?</h2><p>Optional. Tell us about your ideal campus experience. Written answers are interpreted in live AI mode, not in baseline quiz results.</p><label className="textarea-label" htmlFor="written">Your campus vibe</label><textarea id="written" maxLength={500} value={preferences.written || ''} onChange={e => setPreferences(old => ({ ...old, written: e.target.value }))} placeholder="I’d love to find people to explore the outdoors with, but I’m new to it..."/><small className="selection-count">{preferences.written?.length || 0} / 500 characters</small></div>}
          <div className="quiz-controls"><button className="button button-subtle" onClick={() => quizStep ? setQuizStep(quizStep - 1) : navigate('home')}><ArrowLeft size={17}/> Back</button><button className="button button-primary" onClick={() => quizStep < 3 ? setQuizStep(quizStep + 1) : finishQuiz()}>{quizStep === 3 ? 'See my matches' : 'Continue'} <ArrowRight size={17}/></button></div>
        </div></section>}
      {view === 'board' && <section className="page-container"><div className="board-intro"><div><span className="eyebrow">YOUR VIBE BOARD</span><h1>A good place to <em>begin.</em></h1><p>These baseline matches come from your selected interests and goals. They’re suggestions, not compatibility scores.</p></div><button className="button button-outline" onClick={startQuiz}><RotateCcw size={17}/> Retake quiz</button></div>{matches.length ? <div className="board-grid">{matches.map((match: Match, index) => <ClubCard key={match.club.id} club={match.club} reason={match.reason} featured={index === 0}/>)}</div> : <div className="empty-state"><Sparkles size={30}/><h3>No strong matches yet</h3><p>Try another interest or explore the whole catalog. We won’t invent a match just to fill the board.</p><button className="button button-primary" onClick={() => navigate('discover')}>Browse all clubs <ArrowRight size={17}/></button></div>}<div className="board-next"><span><Sparkles size={21}/></span><div><strong>Want to get more specific?</strong><p>Tell the AI Finder what you’re looking for in your own words.</p></div><button className="text-link" onClick={() => navigate('finder')}>Open AI Finder <ArrowRight size={17}/></button></div></section>}
      {view === 'discover' && <section className="page-container"><div className="page-heading"><span className="eyebrow">THE CLUB EDIT</span><h1>Find something <em>worth joining.</em></h1><p>Explore verified student organizations. Follow your curiosity.</p></div><div className="browse-toolbar"><label className="search-field"><Search size={20}/><span className="sr-only">Search clubs</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search clubs or interests..."/></label><label className="category-field"><span className="sr-only">Category</span><select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(cat => <option key={cat}>{cat}</option>)}</select></label></div><div className="result-row"><span>{visible.length} {visible.length === 1 ? 'club' : 'clubs'} found</span>{(query || category !== 'All') && <button onClick={() => { setQuery(''); setCategory('All'); }}>Reset filters <X size={14}/></button>}</div>{visible.length ? <div className="card-grid">{visible.map(club => <ClubCard key={club.id} club={club}/>)}</div> : <div className="empty-state"><Search size={30}/><h3>No clubs found</h3><p>Try a different search or reset the filters.</p><button className="button button-outline" onClick={() => { setQuery(''); setCategory('All'); }}>Show all clubs</button></div>}</section>}
      {view === 'finder' && <section className="finder-layout"><aside className="finder-sidebar"><span className="eyebrow">YOUR CURIOUS COMPANION</span><h1>Ask about <em>anything.</em></h1><p>Describe what you’re looking for, even if you don’t know the name for it yet.</p><div className="finder-hint"><Sparkles size={19}/><span>The AI Finder recommends only clubs from our verified catalog. It may ask questions to narrow things down.</span></div><button className="text-link" onClick={() => { setChat([]); setDraft(''); }}>Start a new conversation <RotateCcw size={16}/></button></aside><div className="chat-panel"><div className="chat-header"><span className="chat-icon"><Sparkles size={19}/></span><span><strong>BuffMatch AI Finder</strong><small>Real clubs. Thoughtful suggestions.</small></span></div><div className="chat-messages" role="log" aria-live="polite">{!chat.length && <div className="chat-welcome"><span className="welcome-glyph">✳</span><h2>What are you looking for?</h2><p>Start with an interest, a goal, or just a feeling. We’ll take it from there.</p><div className="starter-list">{STARTERS.map(prompt => <button key={prompt} onClick={() => void askFinder(prompt)}>{prompt}<ArrowRight size={16}/></button>)}</div></div>}{chat.map((entry, index) => <div key={index} className={`chat-bubble ${entry.role}`}><div className="bubble-label">{entry.role === 'user' ? 'YOU' : entry.mode === 'baseline' ? 'BUFFMATCH · BASELINE FALLBACK' : 'BUFFMATCH · AI FINDER'}</div><p>{entry.content}</p>{entry.matches?.map(item => { const club = byId.get(item.id); return club ? <button key={item.id} className="chat-match" onClick={() => openClub(club.id)}><span><strong>{club.name}</strong><small>{item.whyItFits}</small></span><ArrowRight size={18}/></button> : null; })}</div>)}{busy && <div className="chat-bubble assistant"><div className="bubble-label">BUFFMATCH</div><p>Looking through the club catalog…</p></div>}</div><form className="chat-compose" onSubmit={submitFinder}><label className="sr-only" htmlFor="chat-input">Ask the AI Finder</label><input id="chat-input" maxLength={500} value={draft} onChange={e => setDraft(e.target.value)} placeholder="Tell us what you're looking for..." disabled={busy}/><button type="submit" aria-label="Send message" disabled={busy || !draft.trim()}><Send size={19}/></button></form><p className="chat-disclaimer">AI suggestions can be imperfect. Check official listings for current details.</p></div></section>}
      {view === 'saved' && <section className="page-container"><div className="page-heading"><span className="eyebrow">YOUR SHORTLIST</span><h1>Keep the good <em>ones close.</em></h1><p>Clubs you save stay here on this browser.</p></div>{savedIds.some(id => byId.has(id)) ? <div className="card-grid">{clubs.filter(c => savedIds.includes(c.id)).map(club => <ClubCard key={club.id} club={club}/>)}</div> : <div className="empty-state"><Heart size={30}/><h3>Nothing saved yet</h3><p>See something interesting? Tap the heart on any club to keep it here.</p><button className="button button-primary" onClick={() => navigate('discover')}>Explore clubs <ArrowRight size={17}/></button></div>}</section>}
      {view === 'interests' && <section className="page-container interests-page"><div className="page-heading"><span className="eyebrow">YOUR PROFILE, YOUR WAY</span><h1>What makes you <em>you?</em></h1><p>Edit your preferences or take the quiz again. Your choices stay on this browser.</p></div><div className="preferences-panel"><div className="preference-section"><h2>Interests <small>up to five</small></h2><div className="chip-grid">{interestOptions.map(tag => <button key={tag} className={`choice-chip ${preferences.interests.includes(tag) ? 'selected' : ''}`} aria-pressed={preferences.interests.includes(tag)} onClick={() => togglePreference('interests', tag, 5)}>{tag}<span>{preferences.interests.includes(tag) ? '✓' : '+'}</span></button>)}</div></div><div className="preference-section"><h2>Goals <small>up to two</small></h2><div className="chip-grid">{goalOptions.map(goal => <button key={goal} className={`choice-chip ${preferences.goals.includes(goal) ? 'selected' : ''}`} aria-pressed={preferences.goals.includes(goal)} onClick={() => togglePreference('goals', goal, 2)}>{goal}<span>{preferences.goals.includes(goal) ? '✓' : '+'}</span></button>)}</div></div><button className="button button-primary" onClick={() => navigate('board')}>Refresh recommendations <ArrowRight size={17}/></button><button className="button button-subtle" onClick={startQuiz}>Retake full quiz</button></div></section>}
      {view === 'detail' && chosen && <section className="page-container detail-page"><button className="back-link" onClick={() => navigate(previousView)}><ArrowLeft size={17}/> Back to {previousView === 'board' ? 'your board' : previousView === 'finder' ? 'AI Finder' : previousView === 'saved' ? 'saved clubs' : 'discovery'}</button><div className="detail-layout"><div><div className="detail-art" data-category={chosen.category.toLowerCase()}>{chosen.imagePath ? <img src={chosen.imagePath} alt={`AI-generated illustration for ${chosen.name}`}/> : <span className="detail-monogram">{chosen.name.slice(0, 1)}</span>}<span>{chosen.imagePath ? 'AI-generated illustration' : 'Artwork placeholder'}</span></div><div className="source-note"><Check size={17}/> Verified catalog entry · Source checked {chosen.lastVerifiedAt}</div></div><div className="detail-copy"><span className="eyebrow">{chosen.category}</span><h1>{chosen.name}</h1><p className="detail-description">{chosen.description}</p><div className="detail-actions"><a className="button button-primary" href={chosen.officialUrl} target="_blank" rel="noopener noreferrer">Official listing <ExternalLink size={17}/></a><button className="button button-outline" onClick={() => toggleSaved(chosen.id)}><Heart size={17} fill={savedIds.includes(chosen.id) ? 'currentColor' : 'none'}/>{savedIds.includes(chosen.id) ? 'Saved' : 'Save club'}</button></div><div className="detail-facts"><h2>The details</h2><div><MapPin size={18}/><span><strong>Interests</strong>{chosen.interestTags.join(' · ') || 'Not specified'}</span></div><div><Clock3 size={18}/><span><strong>Meeting information</strong>{chosen.meetingDetails || 'Check the official listing for current details'}</span></div>{chosen.contactEmail && <div><MessageCircle size={18}/><span><strong>Contact</strong>{chosen.contactEmail}</span></div>}</div><p className="detail-caution">Club details can change. Always confirm schedules and requirements through the official source.</p></div></div></section>}
    </main><footer className="site-footer"><div><button className="wordmark footer-mark" onClick={() => navigate('home')}>buff<span className="wordmark-strong">match</span><span className="wordmark-dot">.</span></button><p>Find your people. Discover your thing.</p></div><div><span>Made for curious CU Boulder students.</span><span>Student-created project · Not affiliated with CU Boulder</span></div></footer>
  </div>;
}
