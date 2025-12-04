export interface Citation {
    author: string;
    year: string;
    pages?: number[];
    page?: number;
}

export interface AnalysisResult {
    citations_found: Citation[];
    missing_from_references: Citation[];
    references_not_cited: Citation[];
    single_appearance: Citation[];
}
