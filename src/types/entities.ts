export type Seniority = 'JUNIOR' | 'PLENO' | 'SENIOR';
export type ResumeStatus = 'UPLOADING' | 'PROCESSING' | 'PARSED' | 'ERROR';
export type QuestionType = 'TECHNICAL' | 'SYSTEM_DESIGN' | 'BEHAVIORAL';
export type SessionStatus = 'CREATED' | 'IN_PROGRESS' | 'EVALUATING' | 'COMPLETED' | 'ABANDONED';

export interface UserStats {
  totalInterviews: number;
  averageScore: number;
  lastInterviewAt?: string;
}

export interface UserPreferences {
  defaultSeniority: Seniority;
  language: string;
}

export interface User {
  PK: string;
  SK: string;
  entityType: 'USER';
  userId: string;
  email: string;
  name: string;
  cognitoSub: string;
  preferences: UserPreferences;
  stats: UserStats;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  userId: string;
  email: string;
  name: string;
  cognitoSub: string;
}

export interface AuthTokens {
  accessToken: string;
  idToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface Experience {
  company: string;
  role: string;
  startDate: string;
  endDate?: string | null;
  description: string;
  technologies: string[];
}

export interface Education {
  institution: string;
  degree: string;
  startDate: string;
  endDate: string;
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
}

export interface ParsedResumeData {
  name: string;
  email: string | null;
  phone?: string | null;
  summary?: string | null;
  experiences: Experience[];
  education: Education[];
  skills: string[];
  certifications: Certification[];
}

export interface Resume {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  entityType: 'RESUME';
  resumeId: string;
  userId: string;
  fileName: string;
  s3Key: string;
  s3Bucket: string;
  fileSizeBytes: number;
  mimeType: string;
  status: ResumeStatus;
  rawText?: string;
  parsedData?: ParsedResumeData;
  errorMessage?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JobDescription {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  entityType: 'JOB';
  jobId: string;
  userId: string;
  title: string;
  company: string;
  description: string;
  requiredTechnologies: string[];
  seniority: Seniority;
  location?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Analysis {
  PK: string;
  SK: string;
  GSI1PK: string;
  GSI1SK: string;
  entityType: 'ANALYSIS';
  analysisId: string;
  userId: string;
  resumeId: string;
  jobId: string;
  matchScore: number;
  pontosFortes: string[];
  pontosFracos: string[];
  habilidadesAusentes: string[];
  recomendacoes: string[];
  technologiesPresent: string[];
  technologiesMissing: string[];
  createdAt: string;
}

export interface SessionConfig {
  seniority: Seniority;
  questionCount: number;
  types: QuestionType[];
  distribution?: Partial<Record<QuestionType, number>>;
  durationMinutes?: number;
}

export interface SessionProgress {
  totalQuestions: number;
  answeredQuestions: number;
  currentQuestionIndex: number;
}

export interface InterviewSession {
  PK: string;
  SK: string;
  GSI2PK: string;
  GSI2SK: string;
  entityType: 'SESSION';
  sessionId: string;
  userId: string;
  jobId: string;
  resumeId: string;
  analysisId?: string;
  status: SessionStatus;
  config: SessionConfig;
  progress: SessionProgress;
  overallScore?: number;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  PK: string;
  SK: string;
  entityType: 'QUESTION';
  questionId: string;
  sessionId: string;
  order: number;
  type: QuestionType;
  category: string;
  difficulty: Seniority;
  text: string;
  suggestedTimeMinutes: number;
  tags: string[];
  createdAt: string;
}

export interface Answer {
  PK: string;
  SK: string;
  entityType: 'ANSWER';
  answerId: string;
  questionId: string;
  sessionId: string;
  order: number;
  text: string;
  wordCount: number;
  timeSpentSeconds?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CriteriaScores {
  technicalAccuracy: number;
  communicationClarity: number;
  answerDepth: number;
  reasoningOrganization: number;
  demonstratedConfidence: number;
}

export interface QuestionFeedback {
  questionId: string;
  order: number;
  score: number;
  criteriaScores: CriteriaScores;
  positivePoints: string[];
  improvementPoints: string[];
  modelAnswer?: string;
}

export interface Feedback {
  PK: string;
  SK: string;
  entityType: 'FEEDBACK';
  sessionId: string;
  userId: string;
  overallScore: number;
  criteriaScores: CriteriaScores;
  summary: string;
  strengths: string[];
  improvements: string[];
  questionFeedbacks: QuestionFeedback[];
  createdAt: string;
}

export type StudyPlanStatus = 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';
export type StudyResourceType = 'DOCUMENTATION' | 'VIDEO' | 'ARTICLE' | 'COURSE' | 'BOOK';

export interface StudyResource {
  type: StudyResourceType;
  title: string;
  url: string;
}

export interface StudyTopic {
  id: string;
  name: string;
  description: string;
  priority: Priority;
  estimatedHours: number;
  resources: StudyResource[];
  completed: boolean;
}

export interface StudyWeek {
  week: number;
  focus: string;
  topics: StudyTopic[];
}

export interface StudyPlanProgress {
  totalTopics: number;
  completedTopics: number;
  percentComplete: number;
}

export interface StudyPlan {
  PK: string;
  SK: string;
  entityType: 'STUDYPLAN';
  planId: string;
  userId: string;
  analysisId: string;
  jobId: string;
  durationWeeks: number;
  status: StudyPlanStatus;
  weeks: StudyWeek[];
  progress: StudyPlanProgress;
  createdAt: string;
  updatedAt: string;
}
