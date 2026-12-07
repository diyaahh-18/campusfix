import { DuplicateMatch, Issue, IssueCategory } from '../types/campusfix';

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'have',
  'has',
  'been',
  'near',
  'room',
  'floor',
  'block',
  'very',
  'not',
  'are',
  'was',
  'into',
  'around',
  'there',
  'issue',
  'problem',
  'campus',
]);

export function tokenizeText(text: string): Set<string> {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));
  return new Set(tokens);
}

export interface DuplicateCandidateInput {
  title: string;
  description: string;
  category: IssueCategory;
  location: string;
}

/**
 * Lightweight duplicate & recurring issue detector.
 * Compares candidate submission against unresolved issues using category,
 * campus building/location, and keyword overlap. Returns warnings without auto-merging.
 */
export function detectPotentialDuplicates(
  candidate: DuplicateCandidateInput,
  existingIssues: Issue[],
  threshold = 55
): DuplicateMatch[] {
  const unresolved = existingIssues.filter(
    (issue) => issue.status !== 'Resolved' && issue.status !== 'Rejected'
  );

  const candidateTokens = tokenizeText(`${candidate.title} ${candidate.description}`);
  if (!candidate.title.trim() && !candidate.description.trim()) {
    return [];
  }

  const matches: DuplicateMatch[] = [];

  for (const existing of unresolved) {
    let score = 0;
    const reasons: string[] = [];

    if (existing.category === candidate.category) {
      score += 35;
      reasons.push(`Same category (${existing.category})`);
    }

    if (existing.location === candidate.location) {
      score += 35;
      reasons.push(`Same location (${existing.location})`);
    }

    const existingTokens = tokenizeText(`${existing.title} ${existing.description}`);
    const sharedKeywords: string[] = [];
    candidateTokens.forEach((token) => {
      if (existingTokens.has(token)) {
        sharedKeywords.push(token);
      }
    });

    const unionSize = new Set([...candidateTokens, ...existingTokens]).size;
    if (unionSize > 0 && sharedKeywords.length > 0) {
      const jaccard = sharedKeywords.length / unionSize;
      const textScore = Math.min(30, Math.round(jaccard * 60 + sharedKeywords.length * 4));
      score += textScore;
      reasons.push(`Similar terms: ${sharedKeywords.slice(0, 3).join(', ')}`);
    }

    const cappedScore = Math.min(100, score);
    if (cappedScore >= threshold && reasons.length >= 2) {
      matches.push({
        issue: existing,
        similarityScore: cappedScore,
        reasons,
      });
    }
  }

  return matches.sort((a, b) => b.similarityScore - a.similarityScore).slice(0, 3);
}
