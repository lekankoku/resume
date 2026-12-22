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

export interface SkillCategory {
  title: string;
  skills: string[];
}

export interface Education {
  institution: string;
  degree: string;
  startMonth: string;
  endMonth: string;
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
  education: Education;
  skills: SkillCategory[];
  references: Reference[];
  languages: string[];
  contact: {
    email: string;
    linkedin: string;
    github: string;
    location: string;
  };
}
