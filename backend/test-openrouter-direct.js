#!/usr/bin/env node

/**
 * Direct OpenRouter API test
 * Tests the OpenRouter SDK connection and response format
 */

const { OpenRouter } = require('@openrouter/sdk');

async function testOpenRouterConnection() {
  console.log('🔌 Testing OpenRouter SDK Connection\n');
  
  const apiKey = process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    console.error('❌ OPENROUTER_API_KEY not found in environment variables');
    console.error('Set it in .env file');
    return false;
  }

  console.log(`✓ API Key found (starts with: ${apiKey.substring(0, 10)}...)`);
  console.log(`✓ Using model: google/gemini-2.0-flash-001\n`);

  try {
    const client = new OpenRouter({ apiKey });

    console.log('📡 Sending test request to OpenRouter...');
    
    const startTime = Date.now();
    const response = await client.chat.send({
      model: 'google/gemini-2.0-flash-001',
      messages: [
        {
          role: 'user',
          content: 'Generate 2 simple multiple choice math questions in JSON format. Return ONLY valid JSON with no markdown.',
        },
      ],
      temperature: 0.3,
      max_tokens: 2048,
    });
    
    const duration = Date.now() - startTime;
    console.log(`⏱️  Response time: ${duration}ms\n`);

    console.log('📋 Response Structure:');
    console.log(JSON.stringify(
      {
        type: typeof response,
        keys: response ? Object.keys(response).slice(0, 5) : 'null',
        hasContent: !!(response?.content),
        hasMessage: !!(response?.message),
        hasChoices: !!(response?.choices),
      },
      null,
      2
    ));

    // Try to extract content
    let content = null;
    if (response?.content) {
      content = response.content;
      console.log('\n✓ Found content via: response.content');
    } else if (response?.message?.content) {
      content = response.message.content;
      console.log('\n✓ Found content via: response.message.content');
    } else if (response?.choices?.[0]?.message?.content) {
      content = response.choices[0].message.content;
      console.log('\n✓ Found content via: response.choices[0].message.content');
    } else {
      console.log('\n⚠️  Content not found in expected locations');
      console.log('Full response:', JSON.stringify(response, null, 2));
      return false;
    }

    console.log('\n📝 Response Content (first 200 chars):');
    console.log(content?.substring(0, 200));

    if (content?.includes('{') || content?.includes('[')) {
      console.log('\n✅ Response contains JSON!');
      try {
        const cleanedContent = content
          .replace(/```json\n?/gi, '')
          .replace(/```\n?/g, '')
          .trim();
        const jsonData = JSON.parse(cleanedContent);
        console.log('✅ Valid JSON parsed successfully');
        console.log('Sample:', JSON.stringify(jsonData, null, 2).substring(0, 300));
        return true;
      } catch (e) {
        console.log('⚠️  JSON parsing failed:', e.message);
        return false;
      }
    }

    return !!content;
  } catch (error) {
    console.error('\n❌ OpenRouter Error:');
    console.error(`Message: ${error.message}`);
    
    if (error.response?.status) {
      console.error(`Status: ${error.response.status}`);
      console.error(`Data: ${JSON.stringify(error.response.data)}`);
    }

    console.error('\n🔍 Troubleshooting:');
    console.error('1. Verify OPENROUTER_API_KEY is valid');
    console.error('2. Check internet connection');
    console.error('3. Visit https://openrouter.ai to check API status');
    console.error('4. Ensure account has available credits');
    
    return false;
  }
}

async function main() {
  const success = await testOpenRouterConnection();
  if (success) {
    console.log('\n✅ OpenRouter connection is working!\n');
  } else {
    console.log('\n❌ OpenRouter connection failed\n');
  }
  process.exit(success ? 0 : 1);
}

main().catch(console.error);
