import { ArrowRight, ExternalLink, Heart, Sparkles } from 'lucide-react';
import type { Club } from '../lib/ranking';

export default function ClubCard({ club, reason, featured = false, saved, onOpen, onSave }: {
  club: Club; reason?: string; featured?: boolean; saved: boolean;
  onOpen: (id: string) => void; onSave: (id: string) => void;
}) {
  return <article className={`club-card ${featured ? 'club-card-featured' : ''}`}>
    <button className="club-art" type="button" onClick={() => onOpen(club.id)} aria-label={`View ${club.name}`} data-category={club.category.toLowerCase()}>
      {club.imagePath ? <img src={club.imagePath} alt={`AI-generated illustration for ${club.name}`} loading="lazy" /> : <><span className="art-orbit orbit-one"/><span className="art-orbit orbit-two"/><span className="art-monogram" aria-hidden="true">{club.name.slice(0, 1)}</span></>}
      <span className="art-label">{club.imagePath ? 'AI-generated illustration' : 'Artwork placeholder'}</span>
    </button>
    <div className="club-content">
      <div className="card-topline"><span className="eyebrow">{club.category}</span><button className={`save-button ${saved ? 'is-saved' : ''}`} type="button" aria-label={`${saved ? 'Remove' : 'Save'} ${club.name}`} aria-pressed={saved} onClick={() => onSave(club.id)}><Heart size={19} fill={saved ? 'currentColor' : 'none'} /></button></div>
      <h3>{club.name}</h3><p className="club-description">{club.description}</p>
      {reason && <p className="match-reason"><Sparkles size={15} aria-hidden="true" />{reason}</p>}
      <div className="card-footer"><button className="text-link" type="button" onClick={() => onOpen(club.id)}>View details <ArrowRight size={16}/></button><a href={club.officialUrl} target="_blank" rel="noopener noreferrer" aria-label={`Official listing for ${club.name} (opens in new tab)`}><ExternalLink size={17}/></a></div>
    </div>
  </article>;
}
