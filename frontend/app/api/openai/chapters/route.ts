import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { board, className, subject } = await request.json();

    if (!board || !className || !subject) {
      return NextResponse.json(
        { error: "Board, class, and subject are required." },
        { status: 400 }
      );
    }

    const prompt = `get the ${board} board class ${className} , ${subject} chapters. Return ONLY a JSON array of strings representing the chapter names. Do not include any other text or formatting like markdown blocks. Example: ["Number System", "Triangles", "Algebra"]`;

    const apiKey = process.env.OPENROUTER_API_KEY || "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";

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini", // fallback to a fast model on openrouter if not specified, or standard openai model
        messages: [
          { role: "system", content: "You are a helpful assistant that strictly returns valid JSON arrays of strings." },
          { role: "user", content: prompt }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenAI API Error:", errorText);
      return NextResponse.json({ error: "Failed to fetch chapters from AI." }, { status: 500 });
    }

    const data = await response.json();
    let chaptersText = data.choices[0].message.content.trim();
    
    // Strip markdown code block formatting if the AI still included it
    if (chaptersText.startsWith('```')) {
      chaptersText = chaptersText.replace(/^```(json)?/, '').replace(/```$/, '').trim();
    }

    const chapters = JSON.parse(chaptersText);

    return NextResponse.json({ chapters });
  } catch (error) {
    console.error("Error generating chapters:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching chapters." },
      { status: 500 }
    );
  }
}
