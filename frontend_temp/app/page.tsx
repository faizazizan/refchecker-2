"use client";

import React, { useState } from 'react';
import { UploadCard } from '@/components/UploadCard';
import { CitationList } from '@/components/CitationList';
import { Sidebar } from '@/components/Sidebar';
import { AnalysisResult } from '@/types';
import { BookOpen } from 'lucide-react';

export default function Home() {
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleUpload = async (file: File) => {
        setIsUploading(true);
        setError(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('http://localhost:8000/upload', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('Failed to analyze PDF');
            }

            const data = await response.json();
            setResult(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="flex items-center gap-3 mb-8 border-b border-slate-200 dark:border-slate-800 pb-6">
                    <div className="p-3 bg-blue-600 rounded-lg text-white shadow-lg shadow-blue-600/20">
                        <BookOpen className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Academic Citation Checker</h1>
                        <p className="text-slate-500 dark:text-slate-400">Verify your references and citations automatically</p>
                    </div>
                </header>

                {!result ? (
                    <div className="max-w-xl mx-auto mt-20">
                        <UploadCard onUpload={handleUpload} isUploading={isUploading} />
                        {error && (
                            <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-lg text-center border border-red-100">
                                {error}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-col lg:flex-row gap-8">
                        <div className="flex-1 space-y-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold">Analysis Results</h2>
                                <button
                                    onClick={() => setResult(null)}
                                    className="text-sm text-blue-600 hover:underline"
                                >
                                    Analyze another file
                                </button>
                            </div>

                            <CitationList
                                title="Missing from References"
                                citations={result.missing_from_references}
                                type="danger"
                            />

                            <CitationList
                                title="References Not Cited"
                                citations={result.references_not_cited}
                                type="warning"
                            />

                            <CitationList
                                title="Single Appearance (Suspicious)"
                                citations={result.single_appearance}
                                type="warning"
                            />

                            <CitationList
                                title="Valid Citations Found"
                                citations={result.citations_found}
                                type="success"
                            />
                        </div>

                        <Sidebar result={result} />
                    </div>
                )}
            </div>
        </main>
    );
}
