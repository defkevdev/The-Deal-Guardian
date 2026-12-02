export interface PillarAssessment {
  riskLevel: string;
  summary: string;
}

export interface RedFlagItem {
  title: string;
  clauseReference: string;
  explanation: string;
  impact: string;
}

export interface YellowFlagItem {
  title: string;
  clauseReference: string;
  explanation: string;
}

export interface CounterOfferItem {
  topic: string;
  currentTerm: string;
  recommendedCounter: string;
  rationale: string;
}

export interface ContractAnalysis {
  fairnessScore: number;
  verdictLabel: string;
  verdictSummary: string;
  pillars: {
    ownershipAndRights: PillarAssessment;
    moneyAndDeductions: PillarAssessment;
    controlAndLockIn: PillarAssessment;
  };
  redFlags: RedFlagItem[];
  yellowFlags: YellowFlagItem[];
  counterOfferStrategy: CounterOfferItem[];
  negotiationDraft: {
    subject: string;
    body: string;
  };
}

export interface Collaborator {
  id: string;
  name: string;
  role: string;
  contact: string;
  publishingShare: number;
  masterShare: number;
}

export interface SplitSheetData {
  songTitle: string;
  artistProject: string;
  agreementDate: string;
  isrc: string;
  notes: string;
  collaborators: Collaborator[];
}
