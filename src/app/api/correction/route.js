import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req) {
  try {
    const { question, feedback } = await req.json();

    if (!question || !question.trim()) {
      return NextResponse.json(
        { success: false, answer: '', message: 'Question is required' },
        { status: 400 }
      );
    }

    if (!feedback || !feedback.trim()) {
      return NextResponse.json(
        { success: false, answer: '', message: 'Feedback is required' },
        { status: 400 }
      );
    }

    const prompt = `The user gave the following question and wants the previous answer improved:\n\nQuestion: ${question}\nFeedback: ${feedback}\n\nGenerate a clear, complete, and improved answer based on this feedback.`;

    const result = await genAI.models.generateContent({
      model: 'gemini-2.0-flash-001',
      contents: prompt,
    });

    const answer = result?.text || 'No answer generated';

    return NextResponse.json({ success: true, answer });
  } catch (error) {
    console.error('Regenerate API error:', error);
    return NextResponse.json(
      { success: false, answer: '', message: 'Failed to regenerate answer.' },
      { status: 500 }
    );
  }
}
