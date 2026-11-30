"use client";
import { useEffect, useState } from "react";
import type { Club } from "../lib/ranking";

export default function ClubArtwork({ club }: { club: Club }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [club.imagePath]);
  const hasImage = !!club.imagePath && !failed;
  return (
    <>
      {hasImage ? (
        <img
          src={club.imagePath!}
          alt={`AI-generated illustration of ${club.interestTags.join(", ")} activities`}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <>
          <span className="art-orbit orbit-one" />
          <span className="art-orbit orbit-two" />
          <span className="art-monogram" aria-hidden="true">
            {club.name.slice(0, 1)}
          </span>
        </>
      )}
      <span className="art-label">
        {hasImage ? "AI-generated illustration" : "Illustration unavailable"}
      </span>
    </>
  );
}
