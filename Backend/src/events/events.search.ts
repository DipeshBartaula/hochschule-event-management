import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Event, Prisma } from '@prisma/client';
import * as natural from 'natural';
import * as levenshtein from 'fast-levenshtein';

export interface SearchOptions {
  query: string;
  limit?: number;
  offset?: number;
}

export interface SearchResult {
  events: Event[];
  total: number;
  hasMore: boolean;
}

@Injectable()
export class EventSearchEngine {
  constructor(private prisma: PrismaService) {}

  /* currently only support these:
    1. stemming (finding the root word)
    2. fuzzy search (for some typo in search query using Levenshtein distance)
  */
  async searchByTitle(options: SearchOptions): Promise<SearchResult> {
    const { query, limit = 10, offset = 0 } = options;

    // Return all without query param
    if (!query || typeof query !== 'string' || query.trim() === '') {
      const [events, total] = await Promise.all([
        this.prisma.event.findMany({
          where: { status: 'Approved' },
          orderBy: { event_date: 'asc' },
          take: limit,
          skip: offset,
        }),
        this.prisma.event.count({
          where: { status: 'Approved' },
        }),
      ]);

      return {
        events,
        total,
        hasMore: offset + events.length < total,
      };
    }

    const stemmedQuery = this.stem(query.toLowerCase());
    const queryLower = query.toLowerCase();

    const allEvents = await this.prisma.event.findMany({
      where: { status: 'Approved' },
    });

    const scoredEvents = allEvents
      .map((event) => {
        const titleLower = event.title.toLowerCase();
        const titleWords = titleLower.split(/\s+/);

        // 1. Exact substring match gets highest score
        const exactScore = titleLower.includes(queryLower) ? 100 : 0;

        // 2. whole title matching with levenshtein distance
        const titleDistance = levenshtein.get(titleLower, queryLower);
        const titleMaxLength = Math.max(titleLower.length, queryLower.length);
        const titleFuzzyScore = Math.max(0, 100 - (titleDistance / titleMaxLength) * 100);

        // 3. Word-level fuzzy matching (check each word in title)
        let bestWordScore = 0;
        for (const word of titleWords) {
          const wordDistance = levenshtein.get(word, queryLower);
          const wordMaxLength = Math.max(word.length, queryLower.length);
          const wordScore = Math.max(0, 100 - (wordDistance / wordMaxLength) * 100);
          bestWordScore = Math.max(bestWordScore, wordScore);
        }

        // 4. Stemmed match score
        const stemmedScore = titleLower.includes(stemmedQuery) ? 50 : 0;

        // Combined relevance score
        const relevanceScore = Math.max(exactScore, titleFuzzyScore, bestWordScore) + stemmedScore;

        return {
          ...event,
          relevanceScore,
        };
      })
      .filter((event) => event.relevanceScore > 50); // Only keep reasonably relevant results

    // Sort by relevance and event date
    scoredEvents.sort((a, b) => {
      if (b.relevanceScore !== a.relevanceScore) {
        return b.relevanceScore - a.relevanceScore;
      }
      return new Date(a.event_date).getTime() - new Date(b.event_date).getTime();
    });

    // Apply pagination
    const total = scoredEvents.length;
    const paginatedEvents = scoredEvents.slice(offset, offset + limit);

    return {
      events: paginatedEvents.map(({ relevanceScore, ...event }) => event),
      total,
      hasMore: offset + paginatedEvents.length < total,
    };
  }

  // get root form of the word
  private stem(word: string): string {
    const stemmedWord = natural.PorterStemmer.stem(word);
    console.log(stemmedWord);
    return stemmedWord;
  }
}
