// app/api/chat/route.ts
import { OpenAI } from 'openai';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const { messages, model } = await req.json();

    const modelMap: { [key: string]: string } = {
      'gpt-4o-mini': 'gpt-4o-mini',
    };

    const openaiModel = modelMap[model] || 'gpt-4o-mini';

    // Add system message to format responses properly
    const systemMessage = {
      role: 'system',
      content: 'You are a helpful AI assistant. Format your responses using proper markdown syntax. Use:\n- **bold** for emphasis\n- Bullet points with - or *\n- Numbered lists with 1. 2. 3.\n- Code blocks with ```\n- Headers with # ## ###\nMake your responses well-organized and easy to read.'
    };

    const completion = await openai.chat.completions.create({
      model: openaiModel,
      messages: [systemMessage, ...messages],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const responseMessage = completion.choices[0]?.message?.content || 'No response generated';

    return NextResponse.json({ content: responseMessage });
  } catch (error) {
    console.error('OpenAI API Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate response' },
      { status: 500 }
    );
  }
}