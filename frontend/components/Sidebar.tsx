import React from 'react';
import { AlertCircle, HelpCircle } from 'lucide-react';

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

interface SidebarProps {
    result: AnalysisResult;
}

export function Sidebar({ result }: SidebarProps) {
    const stats = [
        {
            label: 'Missing References',
            count: result.missing_from_references.length,
            icon: AlertCircle,
            color: 'text-red-600 dark:text-red-400',
            bg: 'bg-red-50 dark:bg-red-900/20'
        },
        {
            label: 'Uncited References',
            count: result.references_not_cited.length,
            icon: HelpCircle,
            color: 'text-amber-600 dark:text-amber-400',
            bg: 'bg-amber-50 dark:bg-amber-900/20'
        }
    ];

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 sticky top-8 border border-slate-200 dark:border-slate-800">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
                Summary
            </h3>

            <div className="space-y-4">
                {stats.map((stat, index) => (
                    <div
                        key={index}
                        className={`${stat.bg} rounded-xl p-5 border-2 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-200 shadow-sm hover:shadow-md`}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                    {stat.label}
                                </span>
                            </div>
                            <span className={`text-3xl font-bold ${stat.color}`}>
                                {stat.count}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 p-5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong className="font-semibold">Missing References:</strong> Citations in text but not in reference list.
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                    <strong className="font-semibold">Uncited References:</strong> References listed but never cited in text.
                </p>
            </div>
        </div>
    );
}
