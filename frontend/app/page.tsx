'use client';

import { useState } from 'react';
import { UploadCard } from '@/components/UploadCard';
import { Sidebar } from '@/components/Sidebar';
import { ChevronDown, ChevronUp, Download, Copy, Check } from 'lucide-react';
import { API_URL } from '@/lib/api';

interface Citation {
    author: string;
    year: string;
    pages: number[];
}

interface AnalysisResult {
    citations_found: Citation[];
    missing_from_references: Citation[];
    references_not_cited: Citation[];
    single_appearance: Citation[];
}

export default function Home() {
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [expandedSections, setExpandedSections] = useState({
        missing: true,
        uncited: true
    });
    const [copiedSection, setCopiedSection] = useState<string | null>(null);

    const handleUpload = async (file: File) => {
        setLoading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(`${API_URL}/upload`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) throw new Error('Upload failed');

            const data = await response.json();
            setResult(data);
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to analyze PDF. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const toggleSection = (section: 'missing' | 'uncited') => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    const formatCitationText = (citations: Citation[]) => {
        return citations.map(c =>
            `${c.author} (${c.year}) — Page${c.pages.length > 1 ? 's' : ''}: ${c.pages.join(', ')}`
        ).join('\n');
    };

    const exportToCSV = (citations: Citation[], filename: string) => {
        const headers = ['Author', 'Year', 'Pages'];
        const rows = citations.map(c => [
            c.author,
            c.year,
            c.pages.join('; ')
        ]);

        const csv = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const copyToClipboard = async (text: string, section: string) => {
        await navigator.clipboard.writeText(text);
        setCopiedSection(section);
        setTimeout(() => setCopiedSection(null), 2000);
    };

    const renderCollapsibleSection = (
        title: string,
        citations: Citation[],
        sectionKey: 'missing' | 'uncited',
        color: 'red' | 'amber'
    ) => {
        const isExpanded = expandedSections[sectionKey];
        const colorClasses = {
            red: {
                bg: 'bg-red-50 dark:bg-red-900/10',
                border: 'border-red-200 dark:border-red-900/30',
                text: 'text-red-700 dark:text-red-300',
                hover: 'hover:bg-red-100 dark:hover:bg-red-900/20'
            },
            amber: {
                bg: 'bg-amber-50 dark:bg-amber-900/10',
                border: 'border-amber-200 dark:border-amber-900/30',
                text: 'text-amber-700 dark:text-amber-300',
                hover: 'hover:bg-amber-100 dark:hover:bg-amber-900/20'
            }
        };

        const colors = colorClasses[color];

        return (
            <div className={`${colors.bg} border-2 ${colors.border} rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300`}>
                <button
                    onClick={() => toggleSection(sectionKey)}
                    className={`w-full px-8 py-6 flex items-center justify-between ${colors.hover} transition-all duration-200`}
                >
                    <div className="flex items-center gap-4">
                        <h2 className={`font-bold text-2xl ${colors.text}`}>{title}</h2>
                        <span className="px-4 py-1.5 rounded-full bg-white dark:bg-slate-800 text-sm font-bold shadow-sm">
                            {citations.length}
                        </span>
                    </div>
                    {isExpanded ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                </button>

                {isExpanded && citations.length > 0 && (
                    <div className="px-8 pb-6">
                        <div className="flex gap-3 mb-6 pt-2">
                            <button
                                onClick={() => exportToCSV(citations, `${sectionKey}_references.csv`)}
                                className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-400 dark:hover:border-slate-500 transition-all duration-200 text-sm font-semibold shadow-sm hover:shadow-md"
                            >
                                <Download className="w-4 h-4" />
                                Export CSV
                            </button>
                            <button
                                onClick={() => copyToClipboard(formatCitationText(citations), sectionKey)}
                                className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-400 dark:hover:border-slate-500 transition-all duration-200 text-sm font-semibold shadow-sm hover:shadow-md"
                            >
                                {copiedSection === sectionKey ? (
                                    <>
                                        <Check className="w-4 h-4 text-green-500" />
                                        Copied!
                                    </>
                                ) : (
                                    <>
                                        <Copy className="w-4 h-4" />
                                        Copy All
                                    </>
                                )}
                            </button>
                        </div>

                        <div className="space-y-3">
                            {citations.map((c, i) => (
                                <div
                                    key={i}
                                    className="p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-200 shadow-sm hover:shadow-md"
                                >
                                    <div className="flex items-center justify-between gap-4">
                                        <span className="font-semibold text-base text-slate-800 dark:text-slate-200">
                                            {c.author} <span className="text-slate-500 font-normal">({c.year})</span>
                                        </span>
                                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-4 py-2 rounded-lg whitespace-nowrap">
                                            {c.pages.length === 1 ? `Page: ${c.pages[0]}` : `Pages: ${c.pages.join(', ')}`}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
            <div className="container mx-auto px-6 py-12 max-w-7xl">
                <header className="text-center mb-12">
                    <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">
                        Citation Checker
                    </h1>
                    <p className="text-base text-slate-600 dark:text-slate-400">
                        AI-powered academic citation validation with advanced NLP filtering
                    </p>
                </header>

                {!result ? (
                    <div className="max-w-2xl mx-auto">
                        <UploadCard onUpload={handleUpload} loading={loading} />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        <div className="lg:col-span-3 space-y-6">
                            {renderCollapsibleSection(
                                'Missing References',
                                result.missing_from_references,
                                'missing',
                                'red'
                            )}

                            {renderCollapsibleSection(
                                'Uncited References',
                                result.references_not_cited,
                                'uncited',
                                'amber'
                            )}
                        </div>

                        <div className="lg:col-span-1">
                            <Sidebar result={result} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
