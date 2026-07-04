
import React from 'react';

export type Role = 'user' | 'model' | 'system';

export type MessageType = 'text' | 'image' | 'analysis' | 'layout_options';

export interface AnalysisData {
  literaryCritique: string;
  commercialPotential: string;
  score: number;
}

export interface LayoutOption {
  id: string;
  name: string;
  description: string;
  cssStyle: React.CSSProperties;
}

export interface Message {
  id: string;
  role: Role;
  type: MessageType;
  content: string; 
  imageData?: string; 
  analysisData?: AnalysisData;
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  lastModified: number;
}

export type AppView = 'EDITOR' | 'REWRITE' | 'DIRECTOR' | 'CREATIVE' | 'ART' | 'LAYOUT' | 'TRANSLATE' | 'AUDIO' | 'AUTONOMOUS' | 'HISTORY' | 'DOCS';

export interface Illustration {
  id: string;
  prompt: string;
  imageBase64: string;
  styleId: string;
  createdAt: number;
}

export interface IllustrationStyle {
  id: string;
  name: string;
  description: string;
  previewColor: string;
  visualPrompt: string;
}

export interface KDPPlan {
  seoTitle: string;
  seoSubtitle: string;
  keywords: string[];
  recommendedCategories: string[];
  pricingStrategy: string;
  salesDescription: string;
  competitiveEdge: string;
  launchRoadmap: string[];
  analyzedAt: string;
}

export interface TranslationJob {
  id: string;
  sourceText: string;
  translatedText: string;
  language: string;
  registerType: string;
  createdAt: number;
}

export interface ArtDossier {
  recommendedStyle: string;
  styleRationale: string;
  colorPalette: { name: string; hex: string }[];
  visualDirectives: string;
  cohesivePrompts: { sceneName: string; promptText: string }[];
  analyzedAt: string;
}

export interface JobHistoryItem {
  id: string;
  manuscriptId: string;
  manuscriptTitle: string;
  type: 'EDITORIAL_ANALYSIS' | 'KDP_MARKET_PLAN' | 'TRANSLATION' | 'ART_DOSSIER';
  title: string;
  summary: string;
  data: any; // Dynamic storage depending on type
  createdAt: number;
}

export interface Manuscript {
  id: string;
  title: string;
  content: string;
  lastModified: number;
  illustrations?: Illustration[];
  selectedLayoutId?: string;
  customFontFamily?: string;
  customFontSize?: string;
  customLineHeight?: string;
  customMargins?: string;
  customBleed?: boolean;
  customGutter?: string;
  artDossier?: ArtDossier;
  kdpPlan?: KDPPlan;
  translations?: TranslationJob[];
}

export interface AnalysisResult {
  overallScore: number;
  literaryCritique: string;
  layoutAdvice: string;
  illustrationSuggestions: string;
  commercialPotential: string;
  analyzedAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface LayoutConfig {
  id: string;
  name: string;
  fontFamily: string;
  fontSize: string;
  lineHeight: string;
  margins: string;
  usage: string;
}

export interface Contest {
  title: string;
  organizer: string;
  matchScore: number;
  prize: string;
  deadline: string;
  url: string;
}
