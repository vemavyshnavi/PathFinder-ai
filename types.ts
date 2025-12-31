
export interface Application {
  title: string;
  description: string;
  howItWorks: string;
  icon: string;
}

export interface MasteryStage {
  level: string;
  label: string;
  description: string;
  milestone: string;
}

export interface Internship {
  role: string;
  description: string;
  whyItFits: string;
}

export interface SkillExploration {
  skill: string;
  hook: string;
  applications: Application[];
  roadmap: MasteryStage[];
  microChallenge: {
    title: string;
    task: string;
    goal: string;
  };
  internships: Internship[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
