export type PageId =
  | 'beranda'
  | 'petunjuk'
  | 'tujuan'
  | 'tes'
  | 'materi'
  | 'latihan'
  | 'stem'
  | 'refleksi'
  | 'profil';

export type LearningStyle = 'visual' | 'auditori' | 'kinestetik';

export type MatrixOpId = 'penjumlahan' | 'pengurangan' | 'skalar' | 'perkalian';

export interface NavItem {
  id: PageId;
  label: string;
}

export interface VakOption {
  key: 'A' | 'B' | 'C';
  style: LearningStyle;
  text: string;
}

export interface VakQuestion {
  id: number;
  question: string;
  options: VakOption[];
}

export interface VakScores {
  visual: number;
  auditori: number;
  kinestetik: number;
}

export interface VakResult {
  scores: VakScores;
  dominantStyles: LearningStyle[];
  completed: boolean;
}

export interface StudentIdentity {
  nama: string;
  kelas: string;
  noAbsen: string;
}

export interface ExerciseHint {
  level: 1 | 2 | 3;
  label: string;
  text: string;
  visualData?: {
    caption: string;
    leftMatrix?: (string | number)[][];
    operator?: string;
    rightMatrix?: (string | number)[][];
    resultMatrix?: (string | number)[][];
    highlightNote?: string;
  };
  auditoryScript?: string;
  kinestheticPrompt?: {
    instruction: string;
    targetLabel: string;
    choices: string[];
    correctChoice: string;
  };
}

export interface ExerciseChoice {
  key: 'a' | 'b' | 'c' | 'd';
  label: string;
}

export interface ExerciseVisualMatrix {
  title: string;
  colLabels?: string[];
  rowLabels?: string[];
  rows: (string | number)[][];
  badgeText?: string;
}

export interface ExerciseQuestion {
  id: number;
  contextLabel: string;
  title: string;
  operation: MatrixOpId;
  story: string;
  contextTable?: {
    headers: string[];
    rows: (string | number)[][];
  };
  visualMatrices?: ExerciseVisualMatrix[];
  questionPrompt: string;
  inputType: 'matrix' | 'number' | 'multiple-choice';
  expectedMatrix?: number[][];
  expectedNumber?: number;
  options?: ExerciseChoice[];
  correctOption?: 'a' | 'b' | 'c' | 'd';
  recheckPrompt?: string;
  unitLabel?: string;
  rowLabels?: string[];
  colLabels?: string[];
  hints: [ExerciseHint, ExerciseHint, ExerciseHint];
  explanation: string;
}
