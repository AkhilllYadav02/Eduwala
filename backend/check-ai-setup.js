#!/usr/bin/env node

/**
 * Comprehensive AI Generation Status Check
 * Validates entire question generation pipeline
 */

const fs = require('fs');
const path = require('path');

const CHECKS = {
  ENV: '✓ Environment Variables',
  SDK: '✓ SDK Installation',
  IMPORTS: '✓ Service Imports',
  CODE: '✓ Code Implementation',
  LOGGING: '✓ Debug Logging',
};

function checkEnvironmentVariables() {
  console.log('\n📋 Checking Environment Variables...');
  const envPath = path.join(__dirname, '.env');
  
  if (!fs.existsSync(envPath)) {
    console.log('❌ .env file not found');
    return false;
  }

  const envContent = fs.readFileSync(envPath, 'utf8');
  const hasOpenRouter = envContent.includes('OPENROUTER_API_KEY');
  const isValid = envContent.includes('sk-or-v1-');

  if (hasOpenRouter && isValid) {
    console.log('✅ OPENROUTER_API_KEY is set');
    return true;
  } else if (hasOpenRouter) {
    console.log('⚠️  OPENROUTER_API_KEY is set but might be invalid');
    return false;
  } else {
    console.log('❌ OPENROUTER_API_KEY not found in .env');
    return false;
  }
}

function checkSDKInstallation() {
  console.log('\n📦 Checking SDK Installation...');
  const modulePath = path.join(__dirname, 'node_modules', '@openrouter', 'sdk');
  
  if (fs.existsSync(modulePath)) {
    console.log('✅ @openrouter/sdk is installed');
    
    // Check version
    const pkgPath = path.join(modulePath, 'package.json');
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      console.log(`   Version: ${pkg.version}`);
    }
    return true;
  } else {
    console.log('❌ @openrouter/sdk not found');
    console.log('   Run: npm install @openrouter/sdk');
    return false;
  }
}

function checkServiceFiles() {
  console.log('\n📄 Checking Service Files...');
  
  const files = {
    'OpenRouter Service': 'src/ai/openrouter.service.ts',
    'AI Service': 'src/ai/ai.service.ts',
    'Mock Test Service': 'src/mock-test/mock-test.service.ts',
  };

  let allExist = true;
  for (const [name, filePath] of Object.entries(files)) {
    const fullPath = path.join(__dirname, filePath);
    if (fs.existsSync(fullPath)) {
      console.log(`✅ ${name}`);
    } else {
      console.log(`❌ ${name} not found at ${filePath}`);
      allExist = false;
    }
  }
  return allExist;
}

function checkImplementation() {
  console.log('\n🔍 Checking Implementation Details...');
  const aiServicePath = path.join(__dirname, 'src/ai/ai.service.ts');
  const openRouterPath = path.join(__dirname, 'src/ai/openrouter.service.ts');

  let checks = {
    hasOpenRouterImport: false,
    hasGenerateMockTest: false,
    hasErrorHandling: false,
    hasLogging: false,
    hasFallback: false,
  };

  // Check AI Service
  if (fs.existsSync(aiServicePath)) {
    const content = fs.readFileSync(aiServicePath, 'utf8');
    checks.hasOpenRouterImport = content.includes('openRouter');
    checks.hasGenerateMockTest = content.includes('generateMockTest');
    checks.hasErrorHandling = content.includes('catch (error)');
    checks.hasFallback = content.includes('FALLBACK_QUESTIONS');
  }

  // Check OpenRouter Service
  if (fs.existsSync(openRouterPath)) {
    const content = fs.readFileSync(openRouterPath, 'utf8');
    checks.hasLogging = content.includes('this.logger');
  }

  for (const [check, value] of Object.entries(checks)) {
    const emoji = value ? '✅' : '⚠️ ';
    console.log(`${emoji} ${check}: ${value ? 'Yes' : 'No'}`);
  }

  return Object.values(checks).every(v => v);
}

function generateReport() {
  console.log('\n' + '═'.repeat(60));
  console.log('🤖 AI Question Generation Status Report');
  console.log('═'.repeat(60));

  const results = {
    env: checkEnvironmentVariables(),
    sdk: checkSDKInstallation(),
    files: checkServiceFiles(),
    impl: checkImplementation(),
  };

  console.log('\n' + '═'.repeat(60));
  console.log('📊 Summary:');
  console.log('═'.repeat(60));

  let allPassed = true;
  for (const [key, value] of Object.entries(results)) {
    const status = value ? '✅ PASS' : '❌ FAIL';
    const label = key.toUpperCase();
    console.log(`${status} - ${label}`);
    if (!value) allPassed = false;
  }

  console.log('\n' + '═'.repeat(60));
  
  if (allPassed) {
    console.log('✨ All checks passed! AI generation should work.');
    console.log('\nNext steps:');
    console.log('1. Start backend: npm run start:dev');
    console.log('2. Test OpenRouter: node test-openrouter-direct.js');
    console.log('3. Test generation: node test-ai-generation.js');
  } else {
    console.log('⚠️  Some checks failed. Please fix issues and retry.');
    console.log('\nCommon fixes:');
    console.log('- OPENROUTER_API_KEY: Check .env file');
    console.log('- SDK not installed: npm install @openrouter/sdk');
    console.log('- Missing files: Verify src/ai/ directory');
  }

  console.log('═'.repeat(60) + '\n');
  return allPassed;
}

// Run checks
const success = generateReport();
process.exit(success ? 0 : 1);
