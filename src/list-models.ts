import { GoogleGenAI } from '@google/genai';
import { config } from './config.js';

async function listModels() {
  console.log('📋 Testing available Gemini models...\n');

  const ai = new GoogleGenAI({
    apiKey: config.google.genaiApiKey,
  });

  // Try different model names that might work
  const modelsToTry = [
    'gemini-2.5-flash-lite',
  ];

  console.log('Testing model names...');
  console.log('─'.repeat(80));

  for (const modelName of modelsToTry) {
    try {
      console.log(`\nTrying: ${modelName} ... `, );
      const response = await ai.models.generateContent({
        model: modelName,
        contents: [{ role: 'user', parts: [{ text: 'Say hello' }] }],
      });

      if (response.text) {
        console.log('✅ WORKS!');
      }
    } catch (error: any) {
      if (error.status === 404) {
        console.log('❌ Not found');
      } else {
        console.log('❌ Error:', error.message);
      }
    }
  }

  console.log('\n' + '─'.repeat(80));
}

listModels();
