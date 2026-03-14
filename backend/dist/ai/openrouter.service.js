"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var OpenRouterService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenRouterService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const sdk_1 = require("@openrouter/sdk");
let OpenRouterService = OpenRouterService_1 = class OpenRouterService {
    configService;
    client;
    logger = new common_1.Logger(OpenRouterService_1.name);
    defaultModel = 'google/gemini-2.0-flash-001';
    constructor(configService) {
        this.configService = configService;
        const apiKey = this.configService.get('OPENROUTER_API_KEY');
        if (!apiKey) {
            this.logger.error('OPENROUTER_API_KEY not found in environment variables');
            throw new Error('OPENROUTER_API_KEY is required');
        }
        this.client = new sdk_1.OpenRouter({
            apiKey,
        });
        const configuredModel = this.configService.get('OPENROUTER_MODEL');
        if (configuredModel) {
            this.defaultModel = configuredModel;
        }
        this.logger.log(`[OpenRouter] Default model: ${this.defaultModel}`);
    }
    async generateCompletion(prompt, options = {}) {
        try {
            const model = options.model || this.defaultModel;
            this.logger.debug(`[Completion] Using model: ${model}`);
            const response = await this.client.chat.send({
                model,
                messages: [{ role: 'user', content: prompt }],
                temperature: options.temperature || 0.7,
                max_tokens: options.maxTokens || 2048,
                top_p: options.topP || 1,
                frequency_penalty: options.frequencyPenalty || 0,
                presence_penalty: options.presencePenalty || 0,
            });
            let textContent = null;
            if (response.content) {
                textContent = response.content;
            }
            else if (response.message?.content) {
                textContent = response.message.content;
            }
            else if (response.choices?.[0]?.message?.content) {
                textContent = response.choices[0].message.content;
            }
            if (!textContent) {
                this.logger.error(`[Completion] Response structure:`, response);
                throw new Error('No content in response - invalid structure');
            }
            return textContent;
        }
        catch (error) {
            this.logger.error(`[Completion] Error: ${error.message}`);
            throw error;
        }
    }
    async generateJsonCompletion(prompt, schema, options = {}) {
        try {
            const model = options.model || this.defaultModel;
            const systemMessage = `You are a helpful assistant that responds only with valid JSON. 
Respond with a JSON object that matches this structure: ${JSON.stringify(schema)}
Do NOT include any markdown code blocks or explanation, only the JSON object.`;
            const response = await this.client.chat.send({
                model,
                messages: [
                    { role: 'system', content: systemMessage },
                    { role: 'user', content: prompt },
                ],
                temperature: options.temperature || 0.3,
                max_tokens: options.maxTokens || 4096,
            });
            let textContent = null;
            if (response.content) {
                textContent = response.content;
            }
            else if (response.message?.content) {
                textContent = response.message.content;
            }
            else if (response.choices?.[0]?.message?.content) {
                textContent = response.choices[0].message.content;
            }
            if (!textContent) {
                this.logger.error(`[JsonCompletion] Response structure:`, JSON.stringify(response, null, 2));
                throw new Error('No content in response - invalid structure');
            }
            const cleanedContent = textContent
                .replace(/```json\n?/g, '')
                .replace(/```\n?/g, '')
                .trim();
            this.logger.debug(`[JsonCompletion] Cleaned content: ${cleanedContent.substring(0, 100)}...`);
            const jsonResponse = JSON.parse(cleanedContent);
            return jsonResponse;
        }
        catch (error) {
            this.logger.error(`[JsonCompletion] Error: ${error.message}`);
            throw error;
        }
    }
    async chat(messages, options = {}) {
        try {
            const model = options.model || this.defaultModel;
            const response = await this.client.chat.send({
                model,
                messages: messages.map((msg) => ({
                    role: msg.role,
                    content: msg.content,
                })),
                temperature: options.temperature || 0.7,
                max_tokens: options.maxTokens || 2048,
            });
            let textContent = null;
            if (response.content) {
                textContent = response.content;
            }
            else if (response.message?.content) {
                textContent = response.message.content;
            }
            else if (response.choices?.[0]?.message?.content) {
                textContent = response.choices[0].message.content;
            }
            if (!textContent) {
                throw new Error('No content in response - invalid structure');
            }
            return textContent;
        }
        catch (error) {
            this.logger.error(`[Chat] Error: ${error.message}`);
            throw error;
        }
    }
    async listModels() {
        try {
            return ['google/gemini-2.0-flash-exp', 'anthropic/claude-3.5-sonnet'];
        }
        catch (error) {
            this.logger.error(`[ListModels] Error: ${error.message}`);
            throw error;
        }
    }
    async analyzeSentiment(text) {
        try {
            const prompt = `Analyze the sentiment of the following text and respond ONLY with valid JSON in this exact format: {"sentiment": "positive|negative|neutral", "score": number between -1 and 1, "explanation": "brief explanation"}

Text: "${text}"`;
            const result = await this.generateJsonCompletion(prompt, {
                sentiment: 'string',
                score: 'number',
                explanation: 'string',
            });
            return result;
        }
        catch (error) {
            this.logger.error(`[SentimentAnalysis] Error: ${error.message}`);
            throw error;
        }
    }
    async extractKeyInfo(text, keys) {
        try {
            const prompt = `Extract the following information from the text: ${keys.join(', ')}
Respond ONLY with valid JSON format like: {"key1": "value1", "key2": "value2"}

Text: "${text}"`;
            const schema = Object.fromEntries(keys.map((k) => [k, 'string']));
            const result = await this.generateJsonCompletion(prompt, schema);
            return result;
        }
        catch (error) {
            this.logger.error(`[ExtractKeyInfo] Error: ${error.message}`);
            throw error;
        }
    }
    async summarize(text, maxLength = 200) {
        try {
            const prompt = `Summarize the following text in maximum ${maxLength} characters:

${text}`;
            return this.generateCompletion(prompt, {
                maxTokens: Math.ceil(maxLength / 4),
            });
        }
        catch (error) {
            this.logger.error(`[Summarize] Error: ${error.message}`);
            throw error;
        }
    }
    async translate(text, targetLanguage) {
        try {
            const prompt = `Translate the following text to ${targetLanguage}. Respond with ONLY the translated text, no explanations:

${text}`;
            return this.generateCompletion(prompt, {
                temperature: 0.3,
            });
        }
        catch (error) {
            this.logger.error(`[Translate] Error: ${error.message}`);
            throw error;
        }
    }
    async generateVariations(text, count = 3) {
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
        }
        catch (error) {
            this.logger.error(`[GenerateVariations] Error: ${error.message}`);
            throw error;
        }
    }
    async gradeResponse(question, studentResponse, correctAnswer, rubric) {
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
        }
        catch (error) {
            this.logger.error(`[GradeResponse] Error: ${error.message}`);
            throw error;
        }
    }
};
exports.OpenRouterService = OpenRouterService;
exports.OpenRouterService = OpenRouterService = OpenRouterService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], OpenRouterService);
//# sourceMappingURL=openrouter.service.js.map