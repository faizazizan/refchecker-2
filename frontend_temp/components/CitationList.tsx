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

    const getBgColor = () => {
        switch (type) {
            case 'success': return 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900/30';
            case 'warning': return 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-900/30';
            case 'danger': return 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30';
        }
    };

    return (
        <div className={`rounded-lg border p-4 mb-4 ${getBgColor()}`}>
            <div className="flex items-center gap-2 mb-3">
                {getIcon()}
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
                <span className="ml-auto text-xs font-medium px-2 py-1 rounded-full bg-white/50 dark:bg-black/20">
                    {citations.length}
                </span>
            </div>
            <div className="space-y-2">
                {citations.map((c, i) => (
                    <div key={i} className="flex items-start justify-between text-sm p-2 rounded bg-white/60 dark:bg-black/20">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                            {c.author} ({c.year})
                        </span>
                        {c.pages && (
                            <span className="text-slate-500 text-xs">
                                Page {c.pages.join(', ')}
                            </span>
                        )}
                        {c.page && (
                            <span className="text-slate-500 text-xs">
                                Page {c.page}
                            </span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
