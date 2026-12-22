export interface Experience {
  company: string;
  url: string;
  role: string;
  startMonth: string;
  endMonth: string;
  employmentType: 'Full-time' | 'Part-time';
  location: string;
  description: string;
}

export interface AiPractice {
  title: string;
  description: string;
}

export interface WorkSample {
  title: string;
  context: string;
  description: string;
}

export interface SkillCategory {
  title: string;
  skills: string[];
}

export interface Education {
  institution: string;
  degree: string;
}

export interface Language {
  name: string;
  level: string;
}

export interface Reference {
  name: string;
  title: string;
  company: string;
  url: string;
}

export interface ResumeData {
  name: string;
  headline: string;
  summary: string;
  avatarUrl: string;
  experience: Experience[];
  aiPractices: AiPractice[];
  workSamples: WorkSample[];
  education: Education;
  skills: SkillCategory[];
  references: Reference[];
  languages: Language[];
  contact: {
    email: string;
    linkedin: string;
    github: string;
    location: string;
  };
}
