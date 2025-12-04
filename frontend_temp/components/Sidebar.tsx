import React from 'react';
import { AnalysisResult } from '@/types';
import { AlertTriangle, FileWarning, CheckCheck } from 'lucide-react';

interface SidebarProps {
    result: AnalysisResult;
}

export function Sidebar({ result }: SidebarProps) {
    const missingCount = result.missing_from_references.length;
    const uncitedCount = result.references_not_cited.length;
    const singleCount = result.single_appearance.length;

    return (
        <div className="w-full lg:w-80 shrink-0 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Analysis Summary</h2>

                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300">
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="w-5 h-5" />
                            <span className="font-medium">Missing Refs</span>
                        </div>
                        <span className="text-xl font-bold">{missingCount}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300">
                        <div className="flex items-center gap-3">
                            <FileWarning className="w-5 h-5" />
                            <span className="font-medium">Uncited Refs</span>
                        </div>
                        <span className="text-xl font-bold">{uncitedCount}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300">
                        <div className="flex items-center gap-3">
                            <CheckCheck className="w-5 h-5" />
                            <span className="font-medium">Single Use</span>
                        </div>
                        <span className="text-xl font-bold">{singleCount}</span>
                    </div>
                </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-6 text-sm text-slate-600 dark:text-slate-400">
                <h3 className="font-semibold text-slate-900 dark:text-slate-200 mb-2">How it works</h3>
                <ul className="list-disc pl-4 space-y-1">
                    <li>Checks in-text citations against bibliography.</li>
                    <li>Flags authors mentioned but not listed.</li>
                    <li>Flags references listed but never used.</li>
                    <li>Warns about citations appearing only once.</li>
                </ul>
            </div>
        </div>
    );
}
