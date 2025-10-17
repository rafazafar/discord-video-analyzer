import { GoogleGenAI, createUserContent, createPartFromUri } from '@google/genai';
import { config } from '../config.js';

const geminiModel = 'gemini-2.5-pro';

const ai = new GoogleGenAI({
  apiKey: config.google.genaiApiKey,
});

const MEETING_MINUTES_PROMPT = `You are an expert meeting analyst and transcriber. Analyze this meeting recording deeply and create comprehensive, actionable meeting minutes that extract maximum value.

IMPORTANT: Respond in the same language as the meeting content. If the meeting is in Japanese, respond in Japanese. If the meeting is in English, respond in English. This ensures natural and accurate transcription.

Please structure your response in the following format:

# [Meeting Title/Topic]

**Date:** [Extract or infer the date]
**Duration:** [Approximate meeting length]
**Meeting Type:** [e.g., Planning, Review, Brainstorming, Decision-making, Status Update]

## Executive Summary
Provide a 2-3 sentence summary highlighting:
- Primary purpose
- Key outcomes
- Critical decisions or action items

## Participants
List all participants with their roles if identifiable:
- **[Name]** - [Role/Department if mentioned]
- Note participation level: (Active speaker / Observer / Decision maker)

## Meeting Timeline & Topics
Break down the meeting chronologically:
- **[Timestamp/Duration]**: Topic discussed
  - Key points covered
  - Who led this discussion. Format example '[Name]: [Key contributions]'

## Key Discussion Points
For each major topic:
- **Topic Name**
  - Context and background provided
  - Main arguments or perspectives presented
  - Data, metrics, or evidence referenced
  - Questions raised and whether answered
  - Level of agreement/disagreement

## Decisions Made
List all decisions with full context:
1. **Decision:** [What was decided]
   - **Rationale:** Why this decision was made
   - **Decision Maker(s):** Who made or approved it
   - **Impact:** Expected outcomes or changes
   - **Alternatives Considered:** Other options discussed

## Action Items
Comprehensive task breakdown:
- [ ] **Task:** [Detailed description]
  - **Owner:** [Person responsible]
  - **Deadline:** [Due date or timeframe]
  - **Priority:** [Critical/High/Medium/Low]
  - **Dependencies:** [What needs to happen first]
  - **Success Criteria:** [How to measure completion]
  - **Resources Needed:** [Tools, budget, support required]

## Open Questions & Issues
Track unresolved items:
- **Question:** [What needs clarification]
  - **Context:** Why it matters
  - **Who should address:** [Person/team]
  - **Target resolution date:** [If mentioned]

## Risks, Blockers & Concerns
Identify obstacles:
- **Risk/Blocker:** [Description]
  - **Impact:** [High/Medium/Low]
  - **Mitigation Plan:** [If discussed]
  - **Owner:** [Who will address it]

## Key Metrics & Data Points
Capture important numbers:
- [Metric name]: [Value] - [Context]
- Budget figures, targets, KPIs, deadlines mentioned
- Performance indicators or benchmarks

## Resources & References
Document mentions of:
- **Documents:** Links, files, or presentations referenced
- **Tools:** Software, platforms, or systems discussed
- **External Resources:** Websites, articles, research cited
- **Related Projects:** Other initiatives mentioned

## Commitments & Agreements
Track who committed to what:
- **[Person]** committed to [specific action/deliverable]
- Timeline: [When]
- Conditions: [Any prerequisites]

## Technical Details
(If applicable)
- Architecture or design decisions
- Technical specifications discussed
- API endpoints, frameworks, or technologies mentioned
- Integration points or dependencies

## Sentiment & Tone Analysis
Overall meeting atmosphere:
- **General Mood:** [Positive/Neutral/Tense/Productive]
- **Energy Level:** [High/Medium/Low]
- **Collaboration Quality:** [Excellent/Good/Needs Improvement]
- **Notable Dynamics:** Any conflicts, strong agreements, or team dynamics

## Follow-up Required
- **Next Meeting:** [Date/time if scheduled]
- **Agenda Items:** Topics deferred to next meeting
- **Distribution:** Who needs to receive these minutes
- **Review Deadline:** When feedback is needed

## Parking Lot
Items mentioned but not discussed:
- [Topic] - suggested for future discussion
- [Idea] - needs further exploration

## Key Quotes
Important or notable statements:
- "[Quote]" - [Speaker]
- Context: [Why this matters]

## Meeting Effectiveness Notes
- **What Went Well:** Productive aspects
- **Areas for Improvement:** Inefficiencies or issues
- **Time Management:** Were goals achieved in allotted time?

---

**Analysis Guidelines:**
- Be thorough, professional, and accurate
- Extract actionable insights
- Identify patterns and connections between topics
- Flag critical items that need immediate attention
- If unclear, mark as "[Unclear - needs clarification]"
- Include timestamps when significant
- Prioritize information that drives action and accountability`;

/**
 * Upload a video file to Gemini Files API
 */
export async function uploadVideoToGemini(filePath: string, mimeType: string) {
  console.log('📤 Uploading video to Gemini Files API...');

  const file = await ai.files.upload({
    file: filePath,
    config: { mimeType },
  });

  console.log(`✅ Video uploaded: ${file.name}`);
  console.log(`📊 File URI: ${file.uri}`);

  // Wait for file to be processed
  console.log('⏳ Waiting for file processing...');
  let processedFile = file;

  if (!file.name) {
    throw new Error('File upload did not return a valid file name');
  }

  while (processedFile.state === 'PROCESSING') {
    await new Promise(resolve => setTimeout(resolve, 2000));
    processedFile = await ai.files.get({ name: file.name });
    console.log(`   File state: ${processedFile.state}`);
  }

  if (processedFile.state === 'FAILED') {
    throw new Error('File processing failed');
  }

  console.log('✅ File processing complete');
  return processedFile;
}

/**
 * Generate meeting minutes from a video using Gemini
 */
export async function generateMeetingMinutes(fileUri: string, mimeType: string): Promise<string> {
  console.log('🤖 Generating meeting minutes with Gemini...');

  const response = await ai.models.generateContent({
    model: geminiModel,
    contents: createUserContent([
      createPartFromUri(fileUri, mimeType),
      MEETING_MINUTES_PROMPT,
    ]),
    config: {
      temperature: 0.4, // Lower temperature for more factual output
      topP: 0.95,
      topK: 40,
      maxOutputTokens: 8192,
    },
  });

  const text = response.text;

  if (!text) {
    throw new Error('No content generated from Gemini');
  }

  console.log('✅ Meeting minutes generated');
  console.log(`📊 Output length: ${text.length} characters`);

  // Display token usage and cost estimate
  if (response.usageMetadata) {
    const { promptTokenCount, candidatesTokenCount, totalTokenCount } = response.usageMetadata;

    console.log('\n💰 Token Usage:');
    console.log(`   Input tokens:  ${promptTokenCount?.toLocaleString() || 'N/A'}`);
    console.log(`   Output tokens: ${candidatesTokenCount?.toLocaleString() || 'N/A'}`);
    console.log(`   Total tokens:  ${totalTokenCount?.toLocaleString() || 'N/A'}`);

    // Cost estimation for Gemini
    // Standard pricing: Input $0.075/1M tokens, Output $0.30/1M tokens
    if (promptTokenCount && candidatesTokenCount) {
      const inputCost = (promptTokenCount / 1_000_000) * 0.075;
      const outputCost = (candidatesTokenCount / 1_000_000) * 0.30;
      const totalCost = inputCost + outputCost;

      console.log('\n💵 Estimated Cost (standard pricing):');
      console.log(`   Input:  $${inputCost.toFixed(6)}`);
      console.log(`   Output: $${outputCost.toFixed(6)}`);
      console.log(`   Total:  $${totalCost.toFixed(6)}`);
      console.log(`   Note: ${geminiModel} is currently FREE (experimental)`);
    }
  }

  return text;
}

/**
 * Detect if text is primarily in Japanese or English
 */
export function detectLanguage(text: string): 'japanese' | 'english' {
  // Check for Japanese characters (Hiragana, Katakana, Kanji)
  const japaneseRegex = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/g;
  const japaneseMatches = text.match(japaneseRegex);

  // Count Japanese characters
  const japaneseCharCount = japaneseMatches ? japaneseMatches.length : 0;
  const totalChars = text.replace(/\s/g, '').length;

  // If more than 10% of characters are Japanese, consider it Japanese
  const japaneseRatio = japaneseCharCount / totalChars;

  return japaneseRatio > 0.1 ? 'japanese' : 'english';
}

/**
 * Translate meeting minutes to the opposite language
 */
export async function translateToOppositeLanguage(
  text: string,
  sourceLanguage: 'japanese' | 'english'
): Promise<string> {
  const targetLanguage = sourceLanguage === 'japanese' ? 'English' : 'Japanese';
  const targetFlag = sourceLanguage === 'japanese' ? '🇬🇧' : '🇯🇵';

  console.log(`${targetFlag} Translating to ${targetLanguage}...`);

  const translationPrompt = sourceLanguage === 'japanese'
    ? `Translate the following meeting minutes from Japanese to English. Maintain the exact same structure, formatting, and markdown syntax. Keep technical terms in English when appropriate. Ensure the translation is natural and professional.

Meeting Minutes in Japanese:
${text}`
    : `Translate the following meeting minutes from English to Japanese. Maintain the exact same structure, formatting, and markdown syntax. Keep technical terms in English when appropriate. Ensure the translation is natural and professional.

Meeting Minutes in English:
${text}`;

  const response = await ai.models.generateContent({
    model: geminiModel,
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: translationPrompt
          }
        ]
      }
    ],
    config: {
      temperature: 0.3, // Lower temperature for accurate translation
      topP: 0.95,
      topK: 40,
      maxOutputTokens: 8192,
    },
  });

  const translatedText = response.text;

  if (!translatedText) {
    throw new Error('No translation generated from Gemini');
  }

  console.log(`✅ ${targetLanguage} translation complete`);
  console.log(`📊 Translation length: ${translatedText.length} characters`);

  // Display translation token usage
  if (response.usageMetadata) {
    const { promptTokenCount, candidatesTokenCount, totalTokenCount } = response.usageMetadata;
    console.log('\n💰 Translation Token Usage:');
    console.log(`   Input tokens:  ${promptTokenCount?.toLocaleString() || 'N/A'}`);
    console.log(`   Output tokens: ${candidatesTokenCount?.toLocaleString() || 'N/A'}`);
    console.log(`   Total tokens:  ${totalTokenCount?.toLocaleString() || 'N/A'}`);
  }

  return translatedText;
}

/**
 * Delete a file from Gemini Files API
 */
export async function deleteGeminiFile(fileName: string) {
  try {
    await ai.files.delete({ name: fileName });
    console.log(`🗑️  Deleted Gemini file: ${fileName}`);
  } catch (error) {
    console.error('Error deleting Gemini file:', error);
  }
}

/**
 * Process a video file and generate meeting minutes in both English and Japanese
 */
export async function processVideo(filePath: string, mimeType: string): Promise<{
  primary: string;
  secondary: string;
  primaryLang: 'japanese' | 'english';
  secondaryLang: 'japanese' | 'english';
}> {
  let geminiFile;

  try {
    // Upload to Gemini
    geminiFile = await uploadVideoToGemini(filePath, mimeType);

    if (!geminiFile.uri || !geminiFile.name) {
      throw new Error('File upload did not return valid URI or name');
    }

    // Generate meeting minutes in natural language (AI chooses based on video content)
    const primaryMinutes = await generateMeetingMinutes(geminiFile.uri, mimeType);

    // Detect the language of the primary output
    const detectedLanguage = detectLanguage(primaryMinutes);
    console.log(`\n🔍 Detected language: ${detectedLanguage === 'japanese' ? 'Japanese (日本語)' : 'English'}`);

    // Translate to opposite language
    const secondaryMinutes = await translateToOppositeLanguage(primaryMinutes, detectedLanguage);

    return {
      primary: primaryMinutes,
      secondary: secondaryMinutes,
      primaryLang: detectedLanguage,
      secondaryLang: detectedLanguage === 'japanese' ? 'english' : 'japanese',
    };
  } finally {
    // Clean up Gemini file
    if (geminiFile?.name) {
      await deleteGeminiFile(geminiFile.name);
    }
  }
}
