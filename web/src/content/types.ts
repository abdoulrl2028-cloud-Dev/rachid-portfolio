export const categories = [
  "backend",
  "frontend",
  "fullstack",
  "unity",
  "unreal",
  "mobile",
  "ai",
  "devops",
  "security",
] as const;

export const statuses = [
  "public",
  "prototype",
  "study",
  "planned",
  "undocumented",
  "in_development",
] as const;

export type Category = (typeof categories)[number];
export type Status = (typeof statuses)[number];
export type Evidence = "practiced" | "study" | "portfolio" | "planned";

export type Localized = {
  en: string;
  pt: string;
  fr: string;
};

export type Project = {
  slug: string;
  title: string;
  category: Category;
  tags: Category[];
  status: Status;
  featured: boolean;
  technologies: string[];
  github: string | null;
  demo: string | null;
  trailer: string | null;
  image: string | null;
  summary: Localized;
  architecture: Localized | null;
  features: Localized | null;
  challenges: Localized | null;
  tests: Localized | null;
  gameplay: Localized | null;
  systems: Localized | null;
  platforms: Localized | null;
  disclaimer: Localized | null;
};

export type SkillItem = {
  name: string;
  evidence: Evidence;
};

export type SkillGroup = {
  id: Category;
  items: SkillItem[];
};

export type ResumeEntry = {
  title: Localized;
  organization: Localized;
  period: Localized;
  details: Localized;
};

export type ResumeContent = {
  name: string;
  location: Localized;
  githubBio: string;
  education: ResumeEntry[];
  certifications: ResumeEntry[];
  experience: ResumeEntry[];
};
