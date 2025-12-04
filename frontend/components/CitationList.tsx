import React from 'react';
import { Citation } from '@/types';
import { CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';

interface CitationListProps {
    citations: Citation[];
    title: string;
    type: 'success' | 'warning' | 'danger';
}

export function CitationList({ citations, title, type }: CitationListProps) {
    if (citations.length === 0) return null;

    const getIcon = () => {
        switch (type) {
            case 'success': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
            case 'warning': return <HelpCircle className="w-5 h-5 text-amber-500" />;
            case 'danger': return <AlertCircle className="w-5 h-5 text-red-500" />;
        }
    };

    const getHeaderColor = () => {
        switch (type) {
            case 'success': return 'text-green-700 dark:text-green-300';
            case 'warning': return 'text-amber-700 dark:text-amber-300';
            case 'danger': return 'text-red-700 dark:text-red-300';
        }
    };

    const getCardBorder = () => {
        switch (type) {
            case 'success': return 'border-green-200 dark:border-green-900/30 hover:border-green-300 dark:hover:border-green-900/50';
            case 'warning': return 'border-amber-200 dark:border-amber-900/30 hover:border-amber-300 dark:hover:border-amber-900/50';
            case 'danger': return 'border-red-200 dark:border-red-900/30 hover:border-red-300 dark:hover:border-red-900/50';
        }
    };

    return (
        <div className="mb-8">
            <div className={`flex items-center gap-2 mb-4 ${getHeaderColor()}`}>
                {getIcon()}
                <h3 className="font-bold text-lg uppercase tracking-wide">{title}</h3>
                <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {citations.length}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-3">
                {citations.map((c, i) => (
                    <div
                        key={i}
                        className={`p-4 rounded-lg border bg-white dark:bg-slate-900 shadow-sm transition-all ${getCardBorder()}`}
                    >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <span className="font-semibold text-slate-800 dark:text-slate-200 text-base">
                                {c.author} <span className="text-slate-500 font-normal">({c.year})</span>
                            </span>

                            <div className="flex items-center gap-2">
                                {c.pages && c.pages.length > 0 ? (
                                    <span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                                        {c.pages.length === 1 ? `Page: ${c.pages[0]}` : `Pages: ${c.pages.join(', ')}`}
                                    </span>
                                ) : c.page ? (
                                    <span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                                        Page: {c.page}
                                    </span>
                                ) : null}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
