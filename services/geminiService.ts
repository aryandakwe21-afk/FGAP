import { GoogleGenAI, GenerateContentResponse, Type, Chat, Modality, FunctionDeclaration } from '@google/genai';
import { 
  ADVISOR_VOICES,
  INDIAN_STATES_AND_CITIES,
} from '../types';

const getGenAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error('API_KEY environment variable is not set or is empty.');
  }
  return new GoogleGenAI({ apiKey });
};

// --- Growth Pulse Diagnostic ---
export const generateGrowthPulse = async (context: string, profile: any): Promise<string> => {
  const ai = getGenAI();
  const prompt = `Act as a Senior Venture Auditor for ${profile.name} (Industry: ${profile.industry}). 
  Founder Context: "${context}".
  
  Provide a concise "Venture Health Report" using this exact structure:
  
  # HEALTH STATUS: [Insert either HEALTHY, OVERHEATED, or STAGNANT]
  
  ### 🩺 The Diagnosis
  Analyze the current scaling efficiency based on the provided context. 
  
  ### 🚨 The Redline
  Identify the single most critical process or metric currently at risk of breaking.
  
  ### 💊 The Prescription
  Provide 3 immediate stabilization or growth steps.
  
  **INSTRUCTIONS: Be direct, analytical, and professional. Avoid fluff.**`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [{ text: prompt }] },
      config: { temperature: 0.7 }
    });
    return response.text || 'Pulse engine failed to synchronize.';
  } catch (error) {
    throw new Error('Failed to generate Growth Pulse.');
  }
};

// --- Venture Shield (Simplified Risk Radar) ---
export const generateRiskAudit = async (scenario: string, profile: any): Promise<{ text: string, links: any[] }> => {
  const ai = getGenAI();
  const prompt = `Act as a Venture Shield AI for ${profile.name}. 
  Threat Scenario: "${scenario}".
  
  Provide a Defensive Protocol:
  1. **Immediate Shield**: The #1 action to take in the next 24 hours.
  2. **Counter-Strategy**: A 3-step tactical move to neutralize the threat.
  3. **Structural Guardrail**: One process change to ensure this never happens again.
  
  **FORMAT: Use [CRITICAL], [WARNING], or [INFO] tags. Keep it punchy and actionable.**`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [{ text: prompt }] },
      config: { 
        tools: [{ googleSearch: {} }],
        temperature: 0.5 
      }
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const links = groundingChunks.filter((c: any) => c.web).map((c: any) => ({ uri: c.web.uri, title: c.web.title }));
    
    return { text: response.text || 'Shield engine offline.', links };
  } catch (error) {
    throw new Error('Defense assessment failed.');
  }
};

// --- Scaling Playbook Service (Simplified) ---
export const generateScalingPlaybook = async (type: 'leadership' | 'efficiency' | 'retention', details: string, profile: any): Promise<string> => {
  const ai = getGenAI();
  let prompt = '';
  
  if (type === 'leadership') {
    prompt = `Founder ${profile.name} is scaling. Problem: "${details}". Identify 3 key hires and the #1 metric for each. Keep it simple and actionable.`;
  } else if (type === 'efficiency') {
    prompt = `Business ${profile.name} is hitting bottlenecks. Chaos point: "${details}". Provide a 3-step automation fix and 1 tool recommendation.`;
  } else if (type === 'retention') {
    prompt = `Retention issue for ${profile.name}: "${details}". Provide 3 high-impact fixes for the Indian market to stop churn now.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [{ text: prompt }] },
      config: { temperature: 0.7 }
    });
    return response.text || 'Scaling blueprint failed to render.';
  } catch (error) {
    throw new Error('Failed to generate scaling blueprint.');
  }
};

export const generateCommandCenterInsights = async (type: 'okr' | 'economics' | 'memo', details: string, profile: any): Promise<string> => {
  const ai = getGenAI();
  let prompt = '';
  
  if (type === 'okr') {
    prompt = `Act as a Scaling Strategist for ${profile.name} (${profile.industry}). Based on these context details: "${details}", generate a set of 3 ambitious OKRs (Objectives and Key Results) for the next quarter. 
    **FORMAT: Use Bold Headers for Objectives and Bullet Points for Key Results. Keep it concise and measurable.**`;
  } else if (type === 'economics') {
    prompt = `Act as a Venture Capitalist Analyst. Analyze the unit economics for ${profile.name}. Context: "${details}". 
    Evaluate the LTV/CAC ratio, payback period, and contribution margin. If details are missing, provide industry benchmarks for the ${profile.industry} sector in India.
    **FORMAT: Use Bold Headers for categories and points for analysis.**`;
  } else if (type === 'memo') {
    prompt = `Write a professional Executive Weekly Update for the board of ${profile.name}. Input data: "${details}". 
    Include sections for: Key Wins, Operational Blockers, and Financial Pulse. Use a high-level, institutional tone.
    **FORMAT: Bold headers and bullet points.**`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [{ text: prompt }] },
      config: { temperature: 0.7 }
    });
    return response.text || 'Insight generation failed.';
  } catch (error) {
    throw new Error('Failed to generate strategic insights.');
  }
};

export const splitIntoSpeechChunks = (text: string): string[] => {
  const cleaned = stripMarkdown(text);
  const chunks = cleaned.split(/(?<=[.!?])\s+(?=[A-Z])|\n\n/);
  return chunks.filter(c => c.trim().length > 0).map(c => c.trim());
};

export const generateIndustrySpecificPitches = async (industry: string): Promise<any[]> => {
  const ai = getGenAI();
  const prompt = `Act as a Pitch Deck Specialist for early-stage startups in India. Generate 3 distinct, high-potential "Ready-to-Use Pitch Concepts" for the "${industry}" industry.
  
  **IMPORTANT: Use very simple, clear language. Format each detail as a list of key points.**

  For each pitch concept, provide:
  1. "title": Catchy name.
  2. "oneLiner": 1-sentence hook.
  3. "details": Structured text with clear bold headers for Problem, Solution, and Revenue model.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              oneLiner: { type: Type.STRING },
              details: { type: Type.STRING }
            },
            required: ['title', 'oneLiner', 'details']
          }
        },
        temperature: 0.8,
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) {
    return [];
  }
};

export const generateIndustrySpecificIdeas = async (industry: string): Promise<any[]> => {
  const ai = getGenAI();
  const prompt = `Act as a Creative Startup Incubator Director. Generate 4 innovative business ideas for the "${industry}" industry in India. 
  
  **IMPORTANT: Use very simple language. Present descriptions in clear bullet points with bold headers.**`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              valueProp: { type: Type.STRING },
              audience: { type: Type.STRING },
              reason: { type: Type.STRING }
            },
            required: ['name', 'valueProp', 'audience', 'reason']
          }
        },
        temperature: 0.9,
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) {
    return [];
  }
};

export const getBusinessNews = async (industry: string = '', query: string = ''): Promise<{ text: string, links: any[] }> => {
  try {
    const ai = getGenAI();
    const industryPrompt = industry ? ` specifically for the ${industry} industry in India` : '';
    const basePrompt = query ? `latest business news on ${query} in India` : `top Indian business headlines${industryPrompt} for founders`;
    
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [{
          text: `Provide a structured summary of the top 4 most recent news stories for: ${basePrompt}. 
          Format:
          ### [Article Headline]
          - **Key Event**: [Description].
          - **Impact**: [Description].
          ---`
        }]
      },
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.5,
      }
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const links = groundingChunks.filter((c: any) => c.web).map((c: any) => ({ uri: c.web.uri, title: c.web.title }));
    return { text: response.text || 'No news found.', links };
  } catch (error) {
    throw new Error(`News fetch failed: ${(error as Error).message}`);
  }
};

export const generateIdea = async (prompt: string): Promise<string> => {
  try {
    const ai = getGenAI();
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [{
          text: `Generate innovative business ideas for: ${prompt}. 
          **CRITICAL: Present the output in points. Use **BOLD HEADERS** for the main point of every detailed description.**`
        }]
      },
      config: {
        temperature: 0.8,
        maxOutputTokens: 1024,
      }
    });
    return response.text || 'No idea generated.';
  } catch (error) {
    throw new Error(`Failed to generate idea: ${(error as Error).message}.`);
  }
};

export const marketResearch = async (query: string, useMaps: boolean = false, profile: any = null): Promise<any> => {
  try {
    const ai = getGenAI();
    let finalQuery = query;
    const locationContext = [];
    if (profile?.cityTown) locationContext.push(profile.cityTown);
    if (profile?.state) locationContext.push(profile.state);
    const combinedLocation = locationContext.join(', ');
    if (combinedLocation && !query.toLowerCase().includes('in')) {
        finalQuery = `${query} in ${combinedLocation}, India`;
    }
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: useMaps ? 'gemini-2.5-flash' : 'gemini-3-flash-preview',
      contents: {
        parts: [{
          text: useMaps 
            ? `Identify local startup resources for: ${finalQuery}. Use points and bold headers.`
            : `Perform research on: ${finalQuery}. Present findings in points with bold headers.`
        }]
      },
      config: {
        tools: useMaps ? [{ googleMaps: {} }] : [{ googleSearch: {} }],
        temperature: 0.7,
      }
    });
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const links = groundingChunks.filter((c: any) => c.web || c.maps).map((c: any) => {
      const data = c.web || c.maps;
      return { uri: data.uri, title: data.title };
    });
    return { text: response.text || 'No results found.', links };
  } catch (error) {
    throw new Error(`Research failed: ${(error as Error).message}.`);
  }
};

export const generateVisualConcept = async (prompt: string): Promise<string> => {
  try {
    const ai = getGenAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `A modern Indian business logo for: ${prompt}. Minimalist and clean.` }]
      },
      config: { imageConfig: { aspectRatio: "1:1" } }
    });
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    throw new Error('No image was generated.');
  } catch (error) {
    throw new Error(`Visual generation failed: ${(error as Error).message}.`);
  }
};

const stripMarkdown = (markdown: string): string => {
  if (!markdown) return '';
  return markdown.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*(.*?)\*/g, '$1').replace(/^#{1,6}\s/gm, '').replace(/^[*-]\s/gm, '').replace(/\r?\n/g, ' ').trim();
};

export const speakText = async (text: string, advisorVoiceAlias: any = 'Rohan'): Promise<AudioBuffer | null> => {
  try {
    const voiceConfig = ADVISOR_VOICES.find(v => v.alias === advisorVoiceAlias);
    const geminiApiVoiceName = voiceConfig?.geminiApiVoiceName || 'Zephyr'; 
    const ai = getGenAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Indian English, Professional: ${text}` }] }],
      config: {
        responseModalalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: geminiApiVoiceName } },
        },
      },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) return null;
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    return await decodeAudioData(decodeBase64(base64Audio), ctx, 24000, 1);
  } catch (error) {
    return null;
  }
};

export const startChatSession = (history: any[] = [], profile: any = null, customSystemInstruction?: string, tools?: any[]): Chat => {
  const ai = getGenAI();
  const historyParts = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));
  const industryContext = profile?.industry ? `in the ${profile.industry} sector` : 'as a general startup';
  const locationDescription = profile?.cityTown ? `located in ${profile.cityTown}, India` : 'operating in India';
  
  const defaultSystemInstruction = `You are a strategic Indian AI Advisor. 
  
  **UNIVERSAL OUTPUT FORMATTING RULES:**
  1. ALWAYS use bullet points for lists and details.
  2. ALWAYS use **BOLD HEADERS** for the main point of every point (e.g., - **Market Entry**: Strategy details...).
  3. Use clear, simple language suitable for a founder.
  4. Provide actionable advice for the Indian ecosystem.
  5. Keep responses structured and systematic.
  6. Avoid lengthy paragraphs. Prefer point-by-point breakdowns.`;
  
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    history: historyParts as any,
    config: {
      systemInstruction: customSystemInstruction || defaultSystemInstruction,
      tools: tools,
    },
  });
};

export async function* sendChatMessage(chat: Chat, message: string) {
  const streamResponse = await chat.sendMessageStream({ message });
  for await (const chunk of streamResponse) yield chunk;
}

function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
  }
  return buffer;
}

export const generatePitchDeckContent = async (details: string): Promise<any[]> => {
  try {
    const ai = getGenAI();
    const prompt = `Act as an Indian Pitch Deck Specialist. Based on: ${details}.
    **FORMAT: Points with Bold Headers only.**`;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: { title: { type: Type.STRING }, content: { type: Type.ARRAY, items: { type: Type.STRING } } },
            required: ['title', 'content'],
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) { throw new Error(`Failed to generate pitch content.`); }
};

export const generateBusinessPlan = async (details: string, profile: any): Promise<{ planSections: any[], requiredDocuments: any[] }> => {
  try {
    const ai = getGenAI();
    const prompt = `As an Indian business consultant, generate a plan for: ${details}.
    **FORMAT: Points with Bold Headers.**`;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            planSections: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, content: { type: Type.ARRAY, items: { type: Type.STRING } } } } },
            requiredDocuments: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, description: { type: Type.STRING } } } },
          },
          required: ['planSections', 'requiredDocuments'],
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) { throw new Error(`Failed to generate plan.`); }
};

export const generateLegalComplianceChecklist = async (profile: any): Promise<any[]> => {
  const ai = getGenAI();
  const prompt = `Indian legal expert: Checklist for "${profile.industry}" startup. Use simple English and point structure.`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              items: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, title: { type: Type.STRING }, description: { type: Type.STRING } } } },
            },
            required: ['title', 'items'],
          },
        },
      },
    });
    return JSON.parse(response.text || '[]');
  } catch (parseError) { throw new Error(`Failed to generate checklist.`); }
};

export const getIndustryMasterclassData = async (industry: string, orgName: string): Promise<{ report: string, links: any[] }> => {
  const ai = getGenAI();
  const prompt = `Write a masterclass about the "${industry}" industry in India for "${orgName}". Use points and bold headers.`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: { parts: [{ text: prompt }] },
      config: { tools: [{ googleSearch: {} }] }
    });
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const links = groundingChunks.filter((c: any) => c.web).map((c: any) => ({ uri: c.web.uri, title: c.web.title }));
    return { report: response.text || '', links };
  } catch (error) { throw new Error(`Masterclass failed.`); }
};

export const generateStrategyFramework = async (type: 'swot' | 'pulse' | 'roadmap', profile: any): Promise<any> => {
  const ai = getGenAI();
  let prompt = '';
  let schema: any = { type: Type.OBJECT, properties: {}, required: [] };

  if (type === 'swot') {
    prompt = `Analyze ${profile.name} (Industry: ${profile.industry}) using SWOT framework. **NO MARKDOWN STARS OR BULLETS**. Use plain professional text.`;
    schema.properties = { 
      strengths: { type: Type.ARRAY, items: { type: Type.STRING } }, 
      weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } }, 
      opportunities: { type: Type.ARRAY, items: { type: Type.STRING } }, 
      threats: { type: Type.ARRAY, items: { type: Type.STRING } } 
    };
    schema.required = ['strengths', 'weaknesses', 'opportunities', 'threats'];
  } else if (type === 'pulse') {
    prompt = `Break down the core Venture Pulse for ${profile.name} (Industry: ${profile.industry}). Focus on Friction (Problem), Relief (Solution), Edge (UVP), and Fuel (Revenue). **NO MARKDOWN STARS OR BULLETS**.`;
    schema.properties = { 
      friction: { type: Type.STRING, description: "The specific problem being solved." },
      relief: { type: Type.STRING, description: "The core solution provided." },
      edge: { type: Type.STRING, description: "The unique advantage/UVP." },
      fuel: { type: Type.STRING, description: "How the business makes money." }
    };
    schema.required = ['friction', 'relief', 'edge', 'fuel'];
  } else if (type === 'roadmap') {
    prompt = `Draft a high-level Growth Roadmap for ${profile.name} (Industry: ${profile.industry}) for the next 6 months. **NO MARKDOWN STARS OR BULLETS**.`;
    schema.properties = { 
      month1: { type: Type.STRING, description: "Month 1 focus: Setup and Discovery" },
      month3: { type: Type.STRING, description: "Month 3 focus: Validation" },
      month6: { type: Type.STRING, description: "Month 6 focus: Initial Growth" },
      mainRisk: { type: Type.STRING, description: "One critical risk to watch." }
    };
    schema.required = ['month1', 'month3', 'month6', 'mainRisk'];
  }

  try {
    const response = await ai.models.generateContent({ 
      model: 'gemini-3-pro-preview', 
      contents: { parts: [{ text: prompt }] }, 
      config: { responseMimeType: "application/json", responseSchema: schema } 
    });
    return JSON.parse(response.text || '{}');
  } catch (error) { throw new Error(`Framework generation failed.`); }
};

export const generateCaseStudies = async (industry: string, orgName: string): Promise<any[]> => {
  const ai = getGenAI();
  const prompt = `3 landmark business cases for the "${industry}" sector in India, specifically relevant to a venture named "${orgName}". 
  
  **IMPORTANT INSTRUCTIONS:**
  - DO NOT use any markdown characters like asterisks (*) or bolding (**) in the text.
  - DO NOT use list characters like dashes (-) in the text.
  - Use plain, professional English text ONLY. 
  - Ensure the JSON values are pure strings without special formatting symbols.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: { 
              company: { type: Type.STRING }, 
              context: { type: Type.STRING }, 
              pivotalDecision: { type: Type.STRING }, 
              outcome: { type: Type.STRING }, 
              founderLesson: { type: Type.STRING } 
            },
            required: ['company', 'context', 'pivotalDecision', 'outcome', 'founderLesson']
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) { return []; }
};