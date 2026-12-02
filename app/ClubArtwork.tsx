"use client";
import { useEffect, useState } from "react";
import type { Club } from "../application-logic/recommendation-ranking";

export function artState(
  imagePath: string | null | undefined,
  failed: boolean,
) {
  const showImage = Boolean(imagePath) && !failed;
  return {
    showImage,
    label: showImage ? "AI-generated illustration" : "Artwork placeholder",
  };
}

export default function ClubArtwork({ club }: { club: Club }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [club.imagePath]);
  const { showImage: hasImage, label } = artState(club.imagePath, failed);
  return (
    <>
      {hasImage ? (
        <img
          src={club.imagePath!}
          alt={
            club.imageTopic
              ? `AI-generated topic illustration: ${club.imageTopic.replaceAll("-", " ")}`
              : `AI-generated illustration of ${club.interestTags.join(", ")} activities`
          }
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
        {hasImage && club.imageTopic
          ? "AI-generated topic illustration"
          : label}
      </span>
    </>
  );
}
