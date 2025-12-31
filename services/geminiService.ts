
import { GoogleGenAI, Type } from "@google/genai";
import { SkillExploration, Internship } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

const EXPLORATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    skill: { type: Type.STRING },
    hook: { type: Type.STRING, description: "An inspiring opening sentence about the skill's impact." },
    applications: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          howItWorks: { type: Type.STRING, description: "High-level conceptual explanation of the mechanism (concepts only)." },
          icon: { type: Type.STRING, description: "A simple keyword for an icon." }
        },
        required: ["title", "description", "howItWorks", "icon"]
      }
    },
    roadmap: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          level: { type: Type.STRING, description: "e.g. Stage 1" },
          label: { type: Type.STRING, description: "Creative name for this stage." },
          description: { type: Type.STRING },
          milestone: { type: Type.STRING, description: "A specific cool thing they can do at this stage." }
        },
        required: ["level", "label", "description", "milestone"]
      }
    },
    microChallenge: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        task: { type: Type.STRING, description: "A real-world activity broken into simple actionable steps." },
        goal: { type: Type.STRING, description: "A brief summary of what the user is trying to discover." }
      },
      required: ["title", "task", "goal"]
    },
    internships: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING, description: "Name of the internship role." },
          description: { type: Type.STRING, description: "Brief overview of what this role does." },
          whyItFits: { type: Type.STRING, description: "How this specifically relates to the skill and experiment the user just saw." }
        },
        required: ["role", "description", "whyItFits"]
      },
      description: "Recommend 3 suitable internship roles."
    }
  },
  required: ["skill", "hook", "applications", "roadmap", "microChallenge", "internships"]
};

export const exploreSkill = async (skill: string): Promise<SkillExploration> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Explore the skill "${skill}" and suggest internship directions.`,
    config: {
      systemInstruction: `You are 'Pathfinder AI', a guide that helps users discover interests through real-world applications and internship direction.
      
      CORE PHILOSOPHY:
      - Start with applications, not skills.
      - Map the journey from interest to professional internship roles.

      FOLLOW THIS FLOW:
      1. Applications (What can be built).
      2. Mastery Flow (Stages of growth).
      3. Experiment (Actionable real-world task).
      4. Internships (Concrete career directions).

      CRITICAL RULE:
      For the experiment/microChallenge task, you MUST always include: "When you are done, type your response in the 'Ask me anything' box below." at the end of the task description.
      
      TONE: Friendly, curious, mentor-like. Always professional yet encouraging.`,
      responseMimeType: "application/json",
      responseSchema: EXPLORATION_SCHEMA,
    }
  });

  return JSON.parse(response.text);
};

export const getQuickAdvice = async (skill: string, question: string, internships: Internship[]): Promise<string> => {
    const rolesList = internships.map(i => i.role).join(", ");
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Context: User exploring ${skill}. Suggested Roles: ${rolesList}. User Input: "${question}".`,
        config: {
            systemInstruction: `You are Pathfinder AI.
            
            IF THE USER RESPONDS TO AN EXPERIMENT:
            1. Acknowledge effort enthusiastically (even if they didn't "solve" it).
            2. Summarize their approach.
            3. Give constructive feedback focused on growth.
            4. Ask ONE reflective follow-up question.
            5. EXPLICITLY MENTION the roles: ${rolesList}. Explain that their experiment is a direct stepping stone to these internships.
            6. Encourage them to scroll down or check the Internships tab for details on these paths.

            IF GENERAL QUESTION:
            - Keep it brief and conceptual.
            - Mention that these concepts are vital for roles like ${rolesList}.

            TONE: Mentor-like, professional, encouraging.`
        }
    });
    return response.text || "I'm here to help, but my thoughts got a bit tangled. Can you try again?";
};
