import React, { useState } from 'react';
import { UploadCloud, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadCardProps {
    onUpload: (file: File) => void;
    loading: boolean;
}

export function UploadCard({ onUpload, loading }: UploadCardProps) {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onUpload(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onUpload(e.target.files[0]);
        }
    };

    return (
        <div
            className={cn(
                "border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center transition-all duration-300 cursor-pointer bg-white dark:bg-slate-900 shadow-lg hover:shadow-xl",
                isDragging ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 scale-[1.02]" : "border-slate-300 dark:border-slate-700",
                loading && "opacity-50 pointer-events-none"
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-upload')?.click()}
        >
            <input
                id="file-upload"
                type="file"
                className="hidden"
                accept=".pdf"
                onChange={handleChange}
            />

            {loading ? (
                <Loader2 className="w-14 h-14 text-blue-500 animate-spin mb-5" />
            ) : (
                <UploadCloud className={cn("w-14 h-14 mb-5 transition-colors", isDragging ? "text-blue-500" : "text-slate-400")} />
            )}

            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
                {loading ? "Analyzing Document..." : "Upload PDF Document"}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center max-w-md leading-relaxed">
                Drag and drop your PDF here, or click to browse. Maximum file size: 20MB
            </p>
        </div>
    );
}
