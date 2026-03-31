export type StudyDesignType = 
  | 'Parallel' 
  | 'Crossover' 
  | 'SingleGroup' 
  | 'Observational' 
  | 'RWE' 
  | 'Retrospective' 
  | 'Delphi'
  | 'SystematicReview';

export type ArmStyle = 'soft' | 'solid' | 'minimal';

export interface Arm {
  name: string;
  intervention: string; // Used for "Intervention", "Description", "Criteria", or "Round Goal"
  dosage?: string;      // Used for "Dosage", "Data Source", or "Method"
  schedule?: string;    // Used for "Schedule", "Timeframe", or "Consensus Threshold"
  color?: string; // Hex code
  cardStyle?: ArmStyle;
}

export interface StudyObjective {
  primary: string[];
  secondary: string[];
}

export interface StudyEndpoints {
  primary: string[];
  secondary: string[];
}

export interface Randomization {
  method: string; // "Randomized", "Purposive Sampling", "Inclusion Criteria"
  ratio: string;
  blinding: string;
}

export interface ClinicalStudy {
  title: string;
  phase: string; // "Phase III", "N/A", "Retrospective", "Consensus"
  indication: string;
  population: string; // "Patients", "Database", "Expert Panel"
  designType: StudyDesignType;
  sampleSize: number | string;
  objectives: StudyObjective;
  endpoints: StudyEndpoints; // "Endpoints", "Outcome Measures", "Consensus Items"
  arms: Arm[]; // "Arms", "Cohorts", "Rounds"
  randomization: Randomization;
  duration: string;
}

// Default empty state for the editor
export const DEFAULT_STUDY: ClinicalStudy = {
  title: "New Research Study",
  phase: "N/A",
  indication: "General Research",
  population: "Target Population",
  designType: "Parallel",
  sampleSize: "N=100",
  objectives: { primary: ["Primary Objective"], secondary: ["Secondary Objective"] },
  endpoints: { primary: ["Primary Outcome"], secondary: ["Secondary Outcome"] },
  arms: [
    { name: "Group A", intervention: "Description A", dosage: "", schedule: "", color: "#3b82f6", cardStyle: 'soft' },
    { name: "Group B", intervention: "Description B", dosage: "", schedule: "", color: "#64748b", cardStyle: 'soft' }
  ],
  randomization: { method: "Randomization", ratio: "1:1", blinding: "None" },
  duration: "12 Months"
};