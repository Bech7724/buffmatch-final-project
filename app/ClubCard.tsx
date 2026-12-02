import { ArrowRight, ExternalLink, Heart, Sparkles } from "lucide-react";
import ClubArtwork from "./ClubArtwork";
import type { Club } from "../application-logic/recommendation-ranking";
export type MatchKind = "match" | "similar" | "explore";
export const matchLabel = (kind?: MatchKind) =>
  kind === "similar"
    ? "Related option"
    : kind === "explore"
      ? "Explore another interest"
      : "Potential match";
export default function ClubCard({
  club,
  reason,
  kind,
  featured = false,
  saved,
  onOpen,
  onSave,
  onDismiss,
  onCompare,
  comparing = false,
}: {
  club: Club;
  reason?: string;
  kind?: MatchKind;
  featured?: boolean;
  saved: boolean;
  onOpen: (id: string) => void;
  onSave: (id: string) => void;
  onDismiss?: (id: string) => void;
  onCompare?: (id: string) => void;
  comparing?: boolean;
}) {
  return (
    <article className={`club-card ${featured ? "club-card-featured" : ""}`}>
      <button
        className="club-art"
        type="button"
        onClick={() => onOpen(club.id)}
        aria-label={`View ${club.name}`}
        data-category={club.category.toLowerCase()}
      >
        <ClubArtwork club={club} />
      </button>
      <div className="club-content">
        <div className="card-topline">
          <span className="eyebrow">
            {club.entryType || "Student organization"} · {club.category}
          </span>
          <button
            className={`save-button ${saved ? "is-saved" : ""}`}
            type="button"
            aria-label={`${saved ? "Remove" : "Save"} ${club.name}`}
            aria-pressed={saved}
            onClick={() => onSave(club.id)}
          >
            <Heart size={19} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
        <h3>{club.name}</h3>
        <p className="club-description">{club.description}</p>
        {kind && (
          <span className={`match-kind match-kind-${kind}`}>
            {matchLabel(kind)}
          </span>
        )}
        {reason && (
          <p className="match-reason">
            <Sparkles size={15} aria-hidden="true" />
            {reason}
          </p>
        )}
        <p className="card-contact">
          {club.contactNames?.length
            ? `Contact: ${club.contactNames.slice(0, 2).join(", ")}`
            : club.contactEmail
              ? `Contact: ${club.contactEmail}`
              : "Contact the organization through its official page"}
        </p>
        <div className="card-footer">
          <button
            className="text-link"
            type="button"
            onClick={() => onOpen(club.id)}
          >
            View details <ArrowRight size={16} />
          </button>
          <a
            href={club.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Official listing for ${club.name} (opens in new tab)`}
          >
            <ExternalLink size={17} />
          </a>
        </div>
        {(onDismiss || onCompare) && (
          <div className="card-options">
            {onCompare && (
              <button
                type="button"
                aria-pressed={comparing}
                onClick={() => onCompare(club.id)}
              >
                {comparing ? "✓ Comparing" : "Compare"}
              </button>
            )}
            {onDismiss && (
              <button
                type="button"
                onClick={() => onDismiss(club.id)}
                aria-label={`Not interested in ${club.name}`}
              >
                Not interested
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
