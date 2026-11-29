export type Club = {
  id: string;
  name: string;
  description: string;
  category: string;
  interestTags: string[];
  goalTags: string[];
  activityTags: string[];
  commitmentLevel: string | null;
  officialUrl: string;
  sourceUrl: string;
  lastVerifiedAt: string;
  isVerified: boolean;
  meetingDetails: string | null;
  contactEmail: string | null;
  imagePath?: string | null;
};

export type Preferences = {
  interests: string[];
  goals: string[];
  activity: string | null;
  commitment: string | null;
  written?: string;
};

export type Match = { club: Club; score: number; reason: string };

export function rankClubs(clubs: Club[], preferences: Preferences): Match[] {
  return clubs.map(club => {
    const interests = [...new Set(preferences.interests)].filter(tag => club.interestTags.includes(tag));
    const goals = [...new Set(preferences.goals)].filter(tag => club.goalTags.includes(tag));
    const activity = preferences.activity && club.activityTags.includes(preferences.activity) ? preferences.activity : null;
    const commitment = preferences.commitment && club.commitmentLevel === preferences.commitment ? preferences.commitment : null;
    const score = interests.length * 3 + goals.length * 2 + Number(!!activity) + Number(!!commitment);
    const reasons: string[] = [];
    if (interests.length) reasons.push(`your interest in ${interests.join(' and ')}`);
    if (goals.length) reasons.push(`your goal: ${goals.join(' and ')}`);
    if (activity) reasons.push(`your preferred activity: ${activity}`);
    if (commitment) reasons.push(`your ${commitment} commitment preference`);
    return { club, score, interestCount: interests.length, reason: reasons.length ? `Based on ${reasons.join('; ')}. ${club.description}` : '' };
  }).filter(match => match.score > 0 && (!preferences.interests.length || match.interestCount > 0))
    .sort((a, b) => b.score - a.score || a.club.name.localeCompare(b.club.name) || a.club.id.localeCompare(b.club.id))
    .slice(0, 3);
}
