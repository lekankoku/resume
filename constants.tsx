import { ResumeData } from './types';

export const RESUME_DATA: ResumeData = {
  name: "Lekan Koku",
  headline: "Lekan Koku takes problems from first question to production, with AI where it helps",
  summary: "Software engineer in Berlin working across product, backend and frontend. Most recently financial-crime tooling at N26, and before that billing and growth at Doodle. German citizen, open to new roles.",
  avatarUrl: "/profile.jpg",
  aiPractices: [
    {
      title: "How I build",
      description: "I use Claude Code for spec-driven development, most recently at N26: the spec comes first, then the code. I also use Cursor in my engineering work."
    }
  ],
  workSamples: [
    {
      title: "Doubling monthly conversions",
      context: "Doodle",
      description: "I delivered about 30 growth experiments across Doodle's React applications and backend services. One of them took monthly conversions from 40k+ to 80k+."
    },
    {
      title: "Redesigning live billing services",
      context: "Doodle",
      description: "Billing had to stay available and keep financial data consistent while it was being redesigned. I led the work from architecture and database migrations to production releases, moving changes out in small steps with partial rollouts. I was also the company-level escalation point for billing incidents."
    },
    {
      title: "Amending closed fraud cases",
      context: "N26",
      description: "For Bank of France reporting, fraud investigators needed to amend cases that were already closed. I designed and shipped an event-driven workflow across several services that lets them requalify a fraud alert after its case is closed."
    }
  ],
  experience: [
    {
      company: "N26",
      url: "/go/n26?s=site",
      role: "Software Engineer",
      startMonth: "2026-06",
      endMonth: "2026-12",
      employmentType: "Full-time",
      location: "Berlin, Germany · Hybrid",
      description: "Worked within the Financial Crime domain, developing distributed backend services supporting fraud investigations, regulatory reporting, and customer communications. Designed and delivered event-driven workflows to meet European banking regulatory requirements, including Bank of France reporting obligations. Collaborated with engineering, security, and operational teams to improve investigation processes, system reliability, and data integrity across regulated banking infrastructure using Kotlin, Java, Spring Boot, and Kafka."
    },
    {
      company: "Doodle",
      url: "/go/doodle?s=site",
      role: "Software Engineer",
      startMonth: "2023-12",
      endMonth: "2026-01",
      employmentType: "Full-time",
      location: "Remote",
      description: "Worked within the Growth team, building and scaling distributed systems serving approximately 2 million daily active users and processing 20 million events per day. Led the redesign of revenue-critical billing services, owned checkout and subscription workflows, and delivered about 30 growth experiments, including one that doubled monthly conversions. Worked extensively with Java, Spring Boot, Kafka, PostgreSQL, MongoDB, React, and TypeScript."
    },
    {
      company: "Notch",
      url: "/go/notch?s=site",
      role: "Software Engineer",
      startMonth: "2022-10",
      endMonth: "2023-10",
      employmentType: "Part-time",
      location: "Berlin, Germany · Remote",
      description: "Contributed to the development of an early-stage B2B SaaS platform, taking technical ownership of core product features, including action plans and reusable workspace templates. Designed and implemented backend services, REST APIs, relational data models, and authentication mechanisms. Worked closely with product and design teams to support early product adoption and product-market fit using Kotlin, Spring Boot, Vue.js, TypeScript, and AWS."
    },
    {
      company: "BXC Security",
      url: "/go/bxc?s=site",
      role: "Software Engineer",
      startMonth: "2021-03",
      endMonth: "2022-10",
      employmentType: "Part-time",
      location: "Berlin, Germany · Remote",
      description: "Designed and developed an enterprise cybersecurity risk-analysis platform from the ground up, taking ownership of system architecture, backend services, frontend development, and deployment infrastructure. Designed a hybrid cloud and on-premises architecture to accommodate enterprise security and data residency requirements. Delivered an MVP evaluated by three large German enterprises using Node.js, TypeScript, React, PostgreSQL, and AWS."
    },
    {
      company: "JustWatch",
      url: "/go/justwatch?s=site",
      role: "Software Engineer",
      startMonth: "2019-05",
      endMonth: "2020-12",
      employmentType: "Part-time",
      location: "Berlin, Germany · Hybrid",
      description: "Worked across content engineering and consumer-facing applications on a global streaming discovery platform serving up to 20 million users. Built and maintained Go-based data ingestion services collecting near-real-time streaming availability and pricing information from approximately 40 providers. Contributed to product experimentation and designed cross-application deep-linking architecture for Android TV, Apple TV, and Xbox using Go, TypeScript, Vue.js, and Ionic."
    }
  ],
  education: {
    institution: "Brandenburg University of Technology Cottbus-Senftenberg",
    degree: "BSc Computer Science"
  },
  skills: [
    {
      title: "Building products",
      skills: ["React", "Next.js", "TypeScript", "Vue.js", "growth experiments", "checkout and billing"]
    },
    {
      title: "AI",
      skills: ["Claude Code", "Cursor", "OpenAI API", "structured outputs", "spec-driven development"]
    },
    {
      title: "Backend",
      skills: ["Kotlin", "Java", "Spring Boot", "Go", "Node.js", "Kafka", "PostgreSQL", "MongoDB"]
    },
    {
      title: "Running in production",
      skills: ["AWS", "Kubernetes", "Docker", "GitHub Actions", "incremental migrations", "incident response"]
    }
  ],
  references: [
    {
      name: "Philip Defner",
      title: "Head of Content Engineering",
      company: "JustWatch",
      url: "/go/ref-philip?s=site"
    },
    {
      name: "Vladan Petrovic",
      title: "Tech Lead",
      company: "Rivian",
      url: "/go/ref-vladan?s=site"
    },
    {
      name: "Damiano Stoffe",
      title: "Technical Lead",
      company: "Gecal Informatica Srl",
      url: "/go/ref-damiano?s=site"
    }
  ],
  languages: [
    { name: "English", level: "Native" },
    { name: "German", level: "C1" }
  ],
  contact: {
    email: "hello@lekankoku.com",
    linkedin: "/go/linkedin?s=site",
    github: "/go/github?s=site",
    location: "Berlin, Germany"
  }
};
