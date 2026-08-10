const fs = require('fs');
const path = require('path');

const htmlFile = 'd:\\eduwala-full\\online-courses.html';
const outFile = 'd:\\eduwala-full\\Eduwala\\frontend\\app\\online-courses\\page.tsx';

let html = fs.readFileSync(htmlFile, 'utf8');

// Extract body
const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
if (!bodyMatch) {
    console.error("No body found");
    process.exit(1);
}
let bodyHTML = bodyMatch[1];

// Extract styles
const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/i);
let styleCSS = styleMatch ? styleMatch[1] : '';

// Convert HTML to JSX
let jsx = bodyHTML;

// 1. class -> className
jsx = jsx.replace(/class=/g, 'className=');
jsx = jsx.replace(/for=/g, 'htmlFor=');

// 2. Self closing tags
const selfClosingTags = ['img', 'br', 'hr', 'input', 'meta', 'link'];
selfClosingTags.forEach(tag => {
    const regex = new RegExp(`<${tag}([^>]*?)(?<!/)>`, 'gi');
    jsx = jsx.replace(regex, `<${tag}$1 />`);
});

// 3. SVG attributes
jsx = jsx.replace(/stroke-width=/g, 'strokeWidth=');
jsx = jsx.replace(/stroke-linecap=/g, 'strokeLinecap=');
jsx = jsx.replace(/stroke-linejoin=/g, 'strokeLinejoin=');
jsx = jsx.replace(/clip-rule=/g, 'clipRule=');
jsx = jsx.replace(/fill-rule=/g, 'fillRule=');
jsx = jsx.replace(/xmlns:xlink=/g, 'xmlnsXlink=');
jsx = jsx.replace(/viewbox=/gi, 'viewBox=');

// 4. Inline styles conversion (basic)
jsx = jsx.replace(/style="([^"]+)"/g, (match, p1) => {
    const rules = p1.split(';').filter(Boolean);
    const styleObj = {};
    rules.forEach(rule => {
        const [key, value] = rule.split(':').map(s => s.trim());
        if (key && value) {
            const camelKey = key.replace(/-([a-z])/g, g => g[1].toUpperCase());
            styleObj[camelKey] = value;
        }
    });
    return `style={${JSON.stringify(styleObj)}}`;
});

// 5. Remove scripts
jsx = jsx.replace(/<script[\s\S]*?<\/script>/gi, '');

// 6. Convert HTML comments to JSX comments
jsx = jsx.replace(/<!--([\s\S]*?)-->/g, '{/*$1*/}');

// 7. Handle boolean attributes that are invalid in JSX (like checked="true" instead of just checked)
// In HTML, `checked` or `required` might be used. JSX accepts them as is if they are present.
// But some tags like <path fill="none"> is fine.

const component = `
"use client";
import React, { useEffect } from "react";
// Exact layout ported from online-courses.html

export default function OnlineCoursesPage() {
    useEffect(() => {
        // Any required logic for modals or sliders can be added here
    }, []);

    return (
        <div className="vanilla-theme-wrapper">
            <style dangerouslySetInnerHTML={{ __html: \`
                .vanilla-theme-wrapper {
                    ${styleCSS}
                }
                .vanilla-theme-wrapper {
                    font-family: var(--font-body);
                    color: var(--ink);
                    background: var(--paper);
                    -webkit-font-smoothing: antialiased;
                    min-height: 100vh;
                }
                .vanilla-theme-wrapper img, .vanilla-theme-wrapper svg {
                    display: block;
                    max-width: 100%;
                }
                .vanilla-theme-wrapper a {
                    color: inherit;
                    text-decoration: none;
                }
                .vanilla-theme-wrapper ul {
                    margin: 0;
                    padding: 0;
                    list-style: none;
                }
                .vanilla-theme-wrapper button {
                    font-family: inherit;
                    cursor: pointer;
                }
                .vanilla-theme-wrapper h1, .vanilla-theme-wrapper h2, .vanilla-theme-wrapper h3, .vanilla-theme-wrapper h4 {
                    font-family: var(--font-display);
                    margin: 0;
                    line-height: 1.12;
                }
                .vanilla-theme-wrapper p {
                    margin: 0;
                }
            \` }} />
            
            {/* HTML Body */}
            ${jsx}
        </div>
    );
}
`;

fs.writeFileSync(outFile, component);
console.log("Successfully converted to page.tsx");
