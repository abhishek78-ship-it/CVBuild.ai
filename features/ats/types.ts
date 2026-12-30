export interface AtsScores {
  keywordMatch: number;
  skillsMatch: number;
  structure: number;
  formatting: number;
  jdMatch: number;
  overallQuality: number;
}

export interface AtsAnalysisResult {
  scores: AtsScores;
  matchedKeywords: string[];
  missingKeywords: string[];
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
  wordCount: number;
}

export interface AtsReportItem {
  reportId: string;
  resumeTitle: string;
  jobTitle: string;
  overallScore: number;
  analysisData: AtsAnalysisResult;
  createdAt: string;
}

export interface ExtractedResumeInfo {
  text: string;
  fileName: string;
  name: string;
  jobTitle: string;
  email: string;
  phone: string;
  skills: string[];
}
