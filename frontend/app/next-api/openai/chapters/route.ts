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

    const isCompetitive = className === "NEET 2026";
    
    if (isCompetitive) {
      // Load static syllabus
      try {
        const path = require('path');
        const fs = require('fs');
        
        // Try multiple possible paths to be safe
        const possiblePaths = [
          path.join(process.cwd(), 'constants/syllabus.json'),
          path.join(process.cwd(), 'frontend/constants/syllabus.json'),
          path.join(process.cwd(), 'app/next-api/openai/chapters/../../../../constants/syllabus.json')
        ];
        
        let syllabusPath = possiblePaths.find(p => fs.existsSync(p));
        
        if (syllabusPath) {
          const syllabusData = JSON.parse(fs.readFileSync(syllabusPath, 'utf8'));
          
          let chapters: string[] = [];
          if (subject === "Physics") {
            chapters = Object.keys(syllabusData.Physics);
          } else if (subject === "Mathematics") {
            chapters = Object.keys(syllabusData.Mathematics || {});
          } else if (subject === "Physical Chemistry") {
            chapters = Object.keys(syllabusData.Chemistry["Physical Chemistry"] || {});
          } else if (subject === "Organic Chemistry") {
            chapters = Object.keys(syllabusData.Chemistry["Organic Chemistry"] || {});
          } else if (subject === "Inorganic Chemistry") {
            chapters = Object.keys(syllabusData.Chemistry["Inorganic Chemistry"] || {});
          } else if (subject === "Chemistry") {
            const chem = syllabusData.Chemistry;
            chapters = [
              ...Object.keys(chem["Physical Chemistry"] || {}),
              ...Object.keys(chem["Inorganic Chemistry"] || {}),
              ...Object.keys(chem["Organic Chemistry"] || {})
            ];
          } else if (subject === "Biology") {
            chapters = Object.keys(syllabusData.Biology || {});
          }

          if (chapters.length > 0) {
            return NextResponse.json({ chapters });
          }
        }
      } catch (err) {
        console.error("Error reading syllabus.json:", err);
      }
    }
    
    let prompt = "";
    if (isCompetitive) {
      const examName = className.split(" ")[0];
      prompt = `You are an academic content engine. 
      
STAGE 1: Fetch the official syllabus for Physics, Chemistry, and Mathematics of the Joint Entrance Examination from the National Testing Agency.
Rules: Do NOT divide into Class 11 or 12. Merge into a unified subject-wise structure.
For Chemistry, divide strictly into 3 categories: Physical Chemistry, Organic Chemistry, and Inorganic Chemistry.

STAGE 2: Based on the selected subject/category "${subject}", return ONLY the relevant chapters.
Format them as a clean JSON array of strings for UI checkbox rendering.

Return ONLY the JSON array. Example: ["Some Basic Concepts of Chemistry", "Structure of Atom"]`;
    } else {
      prompt = `get the ${board} board class ${className} , ${subject} chapters. Return ONLY a JSON array of strings representing the chapter names. Do not include any other text or formatting like markdown blocks. Example: ["Number System", "Triangles", "Algebra"]`;
    }

    const apiKey = process.env.OPENROUTER_API_KEY || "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";

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a helpful assistant that strictly returns valid JSON arrays of strings." },
          { role: "user", content: prompt }
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenAI API Error:", errorText);
      return NextResponse.json({ error: "Failed to fetch chapters from AI." }, { status: 500 });
    }

    const data = await response.json();
    let chaptersText = data.choices[0].message.content.trim();
    
    if (chaptersText.startsWith('```')) {
      chaptersText = chaptersText.replace(/^```(json)?/, '').replace(/```$/, '').trim();
    }

    try {
      const chapters = JSON.parse(chaptersText);
      // If AI returns an object like { chapters: [...] }, extract it
      const finalChapters = Array.isArray(chapters) ? chapters : (chapters.chapters || []);
      return NextResponse.json({ chapters: finalChapters });
    } catch (e) {
      console.error("JSON Parse Error:", chaptersText);
      throw e;
    }
  } catch (error) {
    console.error("Error generating chapters:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching chapters." },
      { status: 500 }
    );
  }
}
