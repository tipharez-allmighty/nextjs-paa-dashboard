import { NextResponse } from 'next/server';
import {GoogleGenAI} from '@google/genai';
import { ApifyClient } from 'apify';

const clientApify = new ApifyClient({ token: process.env.APIFY_API_TOKEN });
const genAI = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});

export async function POST(req) {
  try {
    const { query } = await req.json();

    if (!query || !query.trim()) {
      return NextResponse.json({ success: false, data: [], message: 'Search query is required' }, { status: 400 });
    }
    const input = {

        "queries": query.trim(),

        "resultsPerPage": 10,

        "maxPagesPerQuery": 1,

        "maximumLeadsEnrichmentRecords": 0

    };
    const run = await clientApify.actor('apify/google-search-scraper').call(input);

    if (!run.defaultDatasetId) {
      return NextResponse.json({ success: true, data: [] });
    }

    const { items } = await clientApify.dataset(run.defaultDatasetId).listItems();
    const peopleAlsoAsk = items[0]?.peopleAlsoAsk || [];

    if (!peopleAlsoAsk.length) {
      return NextResponse.json({ success: true, data: [] });
    }

    const answeredPaa = await Promise.all(
      peopleAlsoAsk.map(async (paaItem) => {
        try {
          const result = await genAI.models.generateContent({
          model: 'gemini-2.0-flash-001',
          contents: paaItem.question,
        });
          const answer = result?.text || 'No answer generated';
          return {
            question: paaItem.question,
            answer,
          };
        } catch (err) {
          console.error('Gemini error:', err);
          return {
            question: paaItem.question,
            answer: 'Failed to generate an answer.',
          };
        }
      })
    );

    return NextResponse.json({ success: true, data: answeredPaa });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json({ success: false, data: [], message: 'Failed to process request.' }, { status: 500 });
  }
}
