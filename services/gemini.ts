import { GoogleGenAI, Type } from "@google/genai";
import { ClinicalStudy, DEFAULT_STUDY } from "../types";

const parseJsonClean = (text: string) => {
  try {
    // Remove markdown code blocks if present
    if (!text) return {};
    const clean = text.replace(/```json\n|\n```/g, "").trim();
    return JSON.parse(clean);
  } catch (e) {
    console.error("Failed to parse JSON", e);
    // Return empty object so sanitization can fill defaults
    return {};
  }
};

const ensureString = (val: any): string => {
  if (val === null || val === undefined) return "";
  if (typeof val === 'string') return val;
  if (typeof val === 'number') return String(val);
  if (Array.isArray(val)) return val.map(v => ensureString(v)).join(', ');
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
};

const sanitizeStudy = (data: any): ClinicalStudy => {
  if (!data || typeof data !== 'object') return DEFAULT_STUDY;

  return {
    ...DEFAULT_STUDY,
    ...data,
    title: ensureString(data.title) || DEFAULT_STUDY.title,
    phase: ensureString(data.phase) || "N/A",
    indication: ensureString(data.indication) || "General Research",
    population: ensureString(data.population) || "Target Population",
    sampleSize: ensureString(data.sampleSize) || "N/A",
    duration: ensureString(data.duration) || "TBD",
    designType: (['Parallel', 'Crossover', 'SingleGroup', 'Observational', 'RWE', 'Retrospective', 'Delphi', 'SystematicReview'].includes(data.designType) ? data.designType : 'Parallel') as any,
    objectives: {
      primary: Array.isArray(data.objectives?.primary) ? data.objectives.primary.map(ensureString) : ["Primary Objective Undefined"],
      secondary: Array.isArray(data.objectives?.secondary) ? data.objectives.secondary.map(ensureString) : []
    },
    endpoints: {
      primary: Array.isArray(data.endpoints?.primary) ? data.endpoints.primary.map(ensureString) : ["Primary Endpoint Undefined"],
      secondary: Array.isArray(data.endpoints?.secondary) ? data.endpoints.secondary.map(ensureString) : []
    },
    arms: Array.isArray(data.arms) ? data.arms.map((arm: any, index: number) => ({
      name: ensureString(arm.name) || `Group ${index + 1}`,
      intervention: ensureString(arm.intervention) || "Standard Intervention",
      dosage: ensureString(arm.dosage),
      schedule: ensureString(arm.schedule),
      color: ensureString(arm.color) || "#64748b", // Default slate color
      cardStyle: (['soft', 'solid', 'minimal'].includes(arm.cardStyle) ? arm.cardStyle : 'soft') as any
    })) : DEFAULT_STUDY.arms,
    randomization: {
        method: ensureString(data.randomization?.method) || "Randomized",
        ratio: ensureString(data.randomization?.ratio) || "1:1",
        blinding: ensureString(data.randomization?.blinding) || "None"
    }
  };
};

const TIMEOUT_MS = 60000; // 60 seconds timeout

export const extractStudySchema = async (
  inputText: string, 
  fileBase64?: string, 
  mimeType?: string
): Promise<ClinicalStudy> => {
  
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are an expert Research Methodologist.
    Analyze the provided study description, protocol, or abstract.
    Extract the key study design elements into a structured JSON format.
    
    The system supports various research types: Clinical Trials, Observational, RWE (Real World Evidence), Delphi Consensus, and Retrospective Reviews.
    
    Map the concepts as follows based on the Design Type:
    
    1. **Clinical Trial**: Arms = Intervention Groups.
    2. **RWE / Retrospective / Observational**: 
       - 'Arms' = Cohorts (e.g., "Exposed" vs "Unexposed").
       - 'Intervention' = Cohort Description or Inclusion Criteria.
       - 'Population' = Data Source (e.g., "Claims Database", "EMR").
       - 'Randomization' = Cohort Selection Method (e.g., "Propensity Score Matching").
    3. **Delphi Consensus**: 
       - 'Arms' = Rounds (e.g., "Round 1", "Round 2").
       - 'Intervention' = Activities in that round (e.g., "Survey generation").
       - 'Population' = Expert Panel details.
       - 'Endpoints' = Consensus Criteria.
    
    **Specific Field Instructions:**
    - **designType**: Choose from [Parallel, Crossover, SingleGroup, Observational, RWE, Retrospective, Delphi, SystematicReview].
    - **phase**: If not a clinical trial, use "N/A" or the study nature (e.g., "Retrospective").
    - **arms**: 
       - For Delphi: Create an 'arm' for each Round.
       - For Single Arm/Group: Create 1 arm.
       - For RWE: Create arms for each Cohort.
       - Ensure every arm has a name and intervention description.
    - **intervention**: The main description of what happens in that group/round.
    - **dosage**: Use this field for "Data Source", "Matching Criteria", or "Voting Method" if applicable.
    - **schedule**: Timeframe or specific conditions.

    If information is missing, infer reasonable placeholders based on the context or mark as "TBD".
  `;

  const contents = [];
  
  if (fileBase64 && mimeType) {
    contents.push({
      inlineData: {
        mimeType: mimeType,
        data: fileBase64
      }
    });
  }
  
  // Always add the text prompt, potentially with the user's typed description
  contents.push({
    text: `${prompt}\n\nUser Input Description:\n${inputText}`
  });

  try {
    const responsePromise = ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: contents }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            phase: { type: Type.STRING },
            indication: { type: Type.STRING },
            population: { type: Type.STRING },
            designType: { 
              type: Type.STRING, 
              enum: ["Parallel", "Crossover", "SingleGroup", "Observational", "RWE", "Retrospective", "Delphi", "SystematicReview"] 
            },
            sampleSize: { type: Type.STRING },
            duration: { type: Type.STRING },
            objectives: {
              type: Type.OBJECT,
              properties: {
                primary: { type: Type.ARRAY, items: { type: Type.STRING } },
                secondary: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            },
            endpoints: {
              type: Type.OBJECT,
              properties: {
                primary: { type: Type.ARRAY, items: { type: Type.STRING } },
                secondary: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            },
            randomization: {
              type: Type.OBJECT,
              properties: {
                method: { type: Type.STRING },
                ratio: { type: Type.STRING },
                blinding: { type: Type.STRING }
              }
            },
            arms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  intervention: { type: Type.STRING },
                  dosage: { type: Type.STRING },
                  schedule: { type: Type.STRING }
                }
              }
            }
          },
          required: ["title", "phase", "population", "designType", "arms", "randomization", "objectives", "endpoints"]
        }
      }
    });

    // Race against timeout
    const response = await Promise.race([
      responsePromise,
      new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error("Request timed out. The document might be too complex or the service is busy.")), TIMEOUT_MS)
      )
    ]);

    if (!response.text) {
      throw new Error("No response from AI");
    }

    const rawData = parseJsonClean(response.text);
    return sanitizeStudy(rawData);

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to analyze protocol. Please try again.");
  }
};