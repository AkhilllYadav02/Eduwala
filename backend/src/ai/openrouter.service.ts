import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpenRouter } from '@openrouter/sdk';

interface CompletionOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
}

interface MessageParam {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

@Injectable()
export class OpenRouterService {
  private client: OpenRouter;
  private logger = new Logger(OpenRouterService.name);
  private defaultModel = 'google/gemini-2.0-flash-001';

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENROUTER_API_KEY');
    if (!apiKey) {
      this.logger.error(
        'OPENROUTER_API_KEY not found in environment variables',
      );
      throw new Error('OPENROUTER_API_KEY is required');
    }

    this.client = new OpenRouter({
      apiKey,
    });

    const configuredModel = this.configService.get<string>('OPENROUTER_MODEL');
    if (configuredModel) {
      this.defaultModel = configuredModel;
    }

    this.logger.log(`[OpenRouter] Default model: ${this.defaultModel}`);
  }

  /**
   * Generate a single text completion
   */
  async generateCompletion(
    prompt: string,
    options: CompletionOptions = {},
  ): Promise<string> {
    try {
      const model = options.model || this.defaultModel;
      this.logger.debug(`[Completion] Using model: ${model}`);

      const response = await this.client.chat.send({
        model,
        messages: [{ role: 'user' as const, content: prompt }],
        temperature: options.temperature || 0.7,
        max_tokens: options.maxTokens || 2048,
        top_p: options.topP || 1,
        frequency_penalty: options.frequencyPenalty || 0,
        presence_penalty: options.presencePenalty || 0,
      } as any);

      // Handle different response formats from OpenRouter SDK
      let textContent: string | null = null;

      if ((response as any).content) {
        textContent = (response as any).content;
      } else if ((response as any).message?.content) {
        textContent = (response as any).message.content;
      } else if ((response as any).choices?.[0]?.message?.content) {
        textContent = (response as any).choices[0].message.content;
      }

      if (!textContent) {
        this.logger.error(`[Completion] Response structure:`, response);
        throw new Error('No content in response - invalid structure');
      }

      return textContent;
    } catch (error) {
      this.logger.error(`[Completion] Error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate JSON-structured output
   */
  async generateJsonCompletion(
    prompt: string,
    schema: any,
    options: CompletionOptions = {},
  ): Promise<any> {
    try {
      const model = options.model || this.defaultModel;
      const systemMessage = `You are a helpful assistant that responds only with valid JSON. 
Respond with a JSON object that matches this structure: ${JSON.stringify(schema)}
Do NOT include any markdown code blocks or explanation, only the JSON object.`;

      const response = await this.client.chat.send({
        model,
        messages: [
          { role: 'system' as const, content: systemMessage },
          { role: 'user' as const, content: prompt },
        ] as any,
        temperature: options.temperature || 0.3,
        max_tokens: options.maxTokens || 4096,
      } as any);

      // Handle different response formats from OpenRouter SDK
      let textContent: string | null = null;

      if ((response as any).content) {
        textContent = (response as any).content;
      } else if ((response as any).message?.content) {
        textContent = (response as any).message.content;
      } else if ((response as any).choices?.[0]?.message?.content) {
        textContent = (response as any).choices[0].message.content;
      }

      if (!textContent) {
        this.logger.error(
          `[JsonCompletion] Response structure:`,
          JSON.stringify(response, null, 2),
        );
        throw new Error('No content in response - invalid structure');
      }

      // Remove markdown code blocks if present
      const cleanedContent = textContent
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      this.logger.debug(
        `[JsonCompletion] Cleaned content: ${cleanedContent.substring(0, 100)}...`,
      );
      const jsonResponse = JSON.parse(cleanedContent);
      return jsonResponse;
    } catch (error) {
      this.logger.error(`[JsonCompletion] JSON Parsing Error:`, error.message);
      this.logger.error(`[JsonCompletion] Full error:`, error);
      throw error;
    }
  }

  /**
   * Chat with conversation history
   */
  async chat(
    messages: MessageParam[],
    options: CompletionOptions = {},
  ): Promise<string> {
    try {
      const model = options.model || this.defaultModel;
      const response = await this.client.chat.send({
        model,
        messages: messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        })) as any,
        temperature: options.temperature || 0.7,
        max_tokens: options.maxTokens || 2048,
      } as any);

      // Handle different response formats from OpenRouter SDK
      let textContent: string | null = null;

      if ((response as any).content) {
        textContent = (response as any).content;
      } else if ((response as any).message?.content) {
        textContent = (response as any).message.content;
      } else if ((response as any).choices?.[0]?.message?.content) {
        textContent = (response as any).choices[0].message.content;
      }

      if (!textContent) {
        throw new Error('No content in response - invalid structure');
      }

      return textContent;
    } catch (error) {
      this.logger.error(`[Chat] Error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get list of available models
   * @deprecated Currently not available in SDK
   */
  async listModels(): Promise<string[]> {
    try {
      // Models API not fully exposed in current SDK version
      return ['google/gemini-2.0-flash-exp', 'anthropic/claude-3.5-sonnet'];
    } catch (error) {
      this.logger.error(`[ListModels] Error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Analyze sentiment of text
   */
  async analyzeSentiment(text: string): Promise<{
    sentiment: 'positive' | 'negative' | 'neutral';
    score: number;
    explanation: string;
  }> {
    try {
      const prompt = `Analyze the sentiment of the following text and respond ONLY with valid JSON in this exact format: {"sentiment": "positive|negative|neutral", "score": number between -1 and 1, "explanation": "brief explanation"}

Text: "${text}"`;

      const result = await this.generateJsonCompletion(prompt, {
        sentiment: 'string',
        score: 'number',
        explanation: 'string',
      });

      return result;
    } catch (error) {
      this.logger.error(`[SentimentAnalysis] Error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Extract key information from text
   */
  async extractKeyInfo(
    text: string,
    keys: string[],
  ): Promise<Record<string, string>> {
    try {
      const prompt = `Extract the following information from the text: ${keys.join(', ')}
Respond ONLY with valid JSON format like: {"key1": "value1", "key2": "value2"}

Text: "${text}"`;

      const schema = Object.fromEntries(keys.map((k) => [k, 'string']));
      const result = await this.generateJsonCompletion(prompt, schema);

      return result;
    } catch (error) {
      this.logger.error(`[ExtractKeyInfo] Error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Summarize text
   */
  async summarize(text: string, maxLength: number = 200): Promise<string> {
    try {
      const prompt = `Summarize the following text in maximum ${maxLength} characters:

${text}`;

      return this.generateCompletion(prompt, {
        maxTokens: Math.ceil(maxLength / 4),
      });
    } catch (error) {
      this.logger.error(`[Summarize] Error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Translate text
   */
  async translate(text: string, targetLanguage: string): Promise<string> {
    try {
      const prompt = `Translate the following text to ${targetLanguage}. Respond with ONLY the translated text, no explanations:

${text}`;

      return this.generateCompletion(prompt, {
        temperature: 0.3,
      });
    } catch (error) {
      this.logger.error(`[Translate] Error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate multiple variations of text
   */
  async generateVariations(text: string, count: number = 3): Promise<string[]> {
    try {
      const prompt = `Generate ${count} different variations/rewrites of the following text. 
Return ONLY the variations separated by numbered lines (1. 2. 3. etc), no explanations:

${text}`;

      const response = await this.generateCompletion(prompt, {
        temperature: 0.9,
      });

      return response
        .split('\n')
        .filter((line) => line.trim())
        .map((line) => line.replace(/^\d+\.\s*/, '').trim())
        .slice(0, count);
    } catch (error) {
      this.logger.error(`[GenerateVariations] Error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Grade/evaluate text response
   */
  async gradeResponse(
    question: string,
    studentResponse: string,
    correctAnswer: string,
    rubric?: string,
  ): Promise<{
    score: number;
    feedback: string;
    strengths: string[];
    improvements: string[];
  }> {
    try {
      const rubricText = rubric
        ? `Grading Rubric: ${rubric}`
        : 'Grade on a scale of 0-100';

      const prompt = `${rubricText}

Question: "${question}"
Correct Answer: "${correctAnswer}"
Student Response: "${studentResponse}"

Respond ONLY with valid JSON: {"score": number 0-100, "feedback": "overall feedback", "strengths": ["strength1", "strength2"], "improvements": ["improvement1", "improvement2"]}`;

      const result = await this.generateJsonCompletion(prompt, {
        score: 'number',
        feedback: 'string',
        strengths: 'array',
        improvements: 'array',
      });

      return result;
    } catch (error) {
      this.logger.error(`[GradeResponse] Error: ${error.message}`);
      throw error;
    }
  }
}
