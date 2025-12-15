export enum MessageRole {
  USER = 'user',
  MODEL = 'model'
}

export interface ChartDataPoint {
  name: string;
  value: number;
}

export interface ChartData {
  title: string;
  type: 'bar' | 'pie' | 'line';
  data: ChartDataPoint[];
}

export interface DocAnalysis {
  summary: string;
  keywords: string[];
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  readingTime: string;
}

export interface Source {
  title: string;
  uri: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  isError?: boolean;
  timestamp: number;
  type?: 'text' | 'image' | 'chart' | 'analysis';
  imageData?: string; // Base64
  chartData?: ChartData;
  analysisData?: DocAnalysis;
  sources?: Source[];
}

export type MagicActionType = 'fix_grammar' | 'make_professional' | 'make_shorter' | 'translate_en' | 'summarize_selection';