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

export type MissionDifficulty = 'menengah' | 'hots';

export type MissionContextId =
  | 'kantin'
  | 'perpustakaan'
  | 'koperasi'
  | 'bank_sampah'
  | 'ekstrakurikuler'
  | 'pentas_seni';

export type ExerciseStageId = 1 | 2 | 3 | 4;

export type StorySentenceRole = 'intro' | 'fact' | 'distractor' | 'question';

export interface StorySentence {
  id: string;
  text: string;
  role: StorySentenceRole;
  factSummary?: string;
}

export interface MissionQuestionOption {
  key: 'a' | 'b' | 'c' | 'd';
  label: string;
}

export interface Stage1Config {
  sentences: StorySentence[];
  ditanyaKeywordGroups: string[][];
  exampleDitanya: string;
  feedbackWrongGeneral: string;
  feedbackWrongHintLastSentence: string;
  feedbackCorrect: string;
  commonMistake: string;
  reviewDiketahui: string[];
  reviewDitanya: string;
}

export interface MatrixTargetSpec {
  id: 'm1' | 'm2' | 'm3';
  label: string;
  expectedRows: number;
  expectedCols: number;
  values: number[][];
  rowLabels: string[];
  colLabels: string[];
}

export type Stage2ExpectedMode =
  | 'same_shape'
  | 'single_scalar'
  | 'matmul_pair'
  | 'matmul_compare';

export interface Stage2Config {
  requiresSequence: boolean;
  expectedOperations: MatrixOpId[];
  expectedScalar?: number;
  expectedMode: Stage2ExpectedMode;
  targetMatrices: MatrixTargetSpec[];
  errorTypeOptions?: MissionQuestionOption[];
  correctErrorTypeKey?: 'a' | 'b' | 'c' | 'd';
  feedbackWrongOp: string;
  feedbackWrongScalar?: string;
  feedbackWrongMatrix: string;
  feedbackWrongErrorType?: string;
  feedbackCorrect: string;
  commonMistake: string;
  reviewOperationLabel: string;
  reviewReason: string;
}

export interface ExecutionMatrixSpec {
  id: 'main' | 'optA' | 'optB';
  title: string;
  unitLabel?: string;
  rowLabels: string[];
  colLabels: string[];
  expectedMatrix: number[][];
}

export interface Stage3EquationReview {
  label?: string;
  scalarPrefix?: string;
  leftMatrix: number[][];
  leftRowLabels?: string[];
  leftColLabels?: string[];
  operator: string;
  rightMatrix?: number[][];
  rightRowLabels?: string[];
  rightColLabels?: string[];
  secondOperator?: string;
  thirdMatrix?: number[][];
  resultMatrix: number[][];
  resultRowLabels?: string[];
  resultColLabels?: string[];
}

export interface Stage3Config {
  instructionNote: string;
  matrices: ExecutionMatrixSpec[];
  feedbackWrong: string;
  feedbackCorrect: string;
  commonMistake: string;
  reviewEquations: Stage3EquationReview[];
  reviewElementBreakdown: string;
}

export interface Stage4Config {
  checkPrompt: string;
  checkOptions: MissionQuestionOption[];
  correctCheckKey: 'a' | 'b' | 'c' | 'd';
  conclusionPrompt: string;
  conclusionOptions: MissionQuestionOption[];
  correctConclusionKey: 'a' | 'b' | 'c' | 'd';
  economicalOptions?: MissionQuestionOption[];
  correctEconomicalKey?: 'a' | 'b' | 'c' | 'd';
  summaryExplanation: string;
  feedbackWrong: string;
  feedbackCorrect: string;
  commonMistake: string;
  reviewConclusion: string;
  reviewReasonableness: string;
}

export interface GeneratedMission {
  missionNumber: 1 | 2 | 3 | 4 | 5;
  templateId: string;
  contextId: MissionContextId;
  contextLabel: string;
  difficulty: MissionDifficulty;
  weightPerStage: number;
  title: string;
  stage1: Stage1Config;
  stage2: Stage2Config;
  stage3: Stage3Config;
  stage4: Stage4Config;
  stageHints: Record<ExerciseStageId, [ExerciseHint, ExerciseHint, ExerciseHint]>;
}

export type StageOutcomeStatus = 'pending' | 'correct' | 'revealed';

export interface StudentBuiltMatrix {
  rows: number | null;
  cols: number | null;
  cells: string[][];
}

export interface StageAnswerSnapshot {
  lines: string[];
  matrices?: {
    title: string;
    rowLabels?: string[];
    colLabels?: string[];
    values: (string | number)[][];
  }[];
}

export interface MissionProgressState {
  activeStage: ExerciseStageId;
  unlockedStage: ExerciseStageId;
  // Tahap 1
  selectedSentenceIds: string[];
  ditanyaText: string;
  // Tahap 2
  selectedOps: MatrixOpId[];
  scalarInput: string;
  builtMatrices: StudentBuiltMatrix[];
  errorTypeChoice: 'a' | 'b' | 'c' | 'd' | null;
  resolvedStage2Operands?: MatrixTargetSpec[] | null;
  resolvedStage3Matrices: ExecutionMatrixSpec[] | null;
  // Tahap 3
  matrixInputs: Record<string, string[][]>;
  // Tahap 4
  checkChoice: 'a' | 'b' | 'c' | 'd' | null;
  economicalChoice: 'a' | 'b' | 'c' | 'd' | null;
  conclusionChoice: 'a' | 'b' | 'c' | 'd' | null;
  // Per-stage tracking & scoring
  stageStatus: Record<ExerciseStageId, StageOutcomeStatus>;
  stageAttempts: Record<ExerciseStageId, number>;
  stageChecked: Record<ExerciseStageId, boolean>;
  stageEverWrong: Record<ExerciseStageId, boolean>;
  stageWrongSnapshot: Partial<Record<ExerciseStageId, StageAnswerSnapshot>>;
  stageFinalSnapshot: Partial<Record<ExerciseStageId, StageAnswerSnapshot>>;
  stageFeedbackText: Record<ExerciseStageId, string>;
  stageHintsRevealed: Record<ExerciseStageId, number>;
  stageMaxHintsUsed: Record<ExerciseStageId, number>;
  stageScore: Record<ExerciseStageId, number>;
}


