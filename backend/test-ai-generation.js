#!/usr/bin/env node

/**
 * Test script to verify AI question generation
 * Usage: node test-ai-generation.js
 */

const axios = require('axios');

const API_BASE = process.env.API_URL || 'http://localhost:4000';
const TEST_USER_ID = process.env.TEST_USER_ID || 'test-user-123';

async function testQuestionGeneration() {
  console.log('🧪 Testing AI Question Generation\n');
  console.log(`API Base: ${API_BASE}`);
  console.log(`Test User ID: ${TEST_USER_ID}\n`);

  try {
    // Test 1: Generate Test Questions
    console.log('📝 Test 1: Generate Mock Test Questions');
    console.log('─'.repeat(50));
    
    const generateResponse = await axios.get(
      `${API_BASE}/mock-test/generate`,
      {
        params: {
          userId: TEST_USER_ID,
          topic: 'Mathematics',
          difficulty: 'Medium',
        },
        timeout: 30000,
      }
    );

    console.log(`✓ Status: ${generateResponse.status}`);
    console.log(`✓ Questions Generated: ${generateResponse.data?.questions?.length || 0}`);
    
    if (generateResponse.data?.questions?.length > 0) {
      console.log(`✓ First Question:`, {
        question: generateResponse.data.questions[0].question?.substring(0, 60),
        options: generateResponse.data.questions[0].options?.length,
      });
      console.log('\n✅ AI Question Generation is WORKING!\n');
      return true;
    } else {
      console.log('\n⚠️  No questions generated\n');
      console.log('Response data:', JSON.stringify(generateResponse.data, null, 2));
      return false;
    }
  } catch (error) {
    console.error('\n❌ Error testing AI generation:');
    console.error(`Status: ${error.response?.status}`);
    console.error(`Message: ${error.message}`);
    
    if (error.response?.data) {
      console.error('Response:', JSON.stringify(error.response.data, null, 2));
    }
    
    console.error('\n📋 Diagnostic Information:');
    console.error('- Ensure backend is running (npm run start:dev)');
    console.error('- Check OPENROUTER_API_KEY in .env');
    console.error('- Verify network connectivity to openrouter.ai');
    
    return false;
  }
}

async function main() {
  const success = await testQuestionGeneration();
  process.exit(success ? 0 : 1);
}

main().catch(console.error);
