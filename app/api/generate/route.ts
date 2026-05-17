import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { topic } = await request.json();

    if (!topic?.trim()) {
      return NextResponse.json({ error: "Please enter a topic" }, { status: 400 });
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are an expert LinkedIn and Twitter ghostwriter. Create engaging, natural, and high-value posts."
          },
          {
            role: "user",
            content: `Create 3 different high-engagement posts for LinkedIn & Twitter about this topic:\n\n${topic}\n\nUse natural tone, emojis where suitable, and add 4-6 relevant hashtags at the end.`
          }
        ],
        temperature: 0.85,
        max_tokens: 1600,
      }),
    });

    if (!response.ok) {
      throw new Error("OpenAI API error");
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    const posts = content
      .split(/\n\n\d+\.\s*|\n\n(?=\d\.|\*\*)/)
      .filter((p: string) => p.trim().length > 30);

    return NextResponse.json({ posts });

  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Something went wrong" }, { status: 500 });
  }
}