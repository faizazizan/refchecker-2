import React, { useState } from 'react';
import { UploadCloud, FileText, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadCardProps {
    onUpload: (file: File) => void;
    isUploading: boolean;
}

export function UploadCard({ onUpload, isUploading }: UploadCardProps) {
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
                "border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center transition-all cursor-pointer bg-white dark:bg-slate-900",
                isDragging ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-slate-300 dark:border-slate-700",
                isUploading && "opacity-50 pointer-events-none"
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

            {isUploading ? (
                <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
            ) : (
                <UploadCloud className={cn("w-12 h-12 mb-4", isDragging ? "text-blue-500" : "text-slate-400")} />
            )}

            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
                {isUploading ? "Analyzing Document..." : "Upload PDF Document"}
            </h3>
            <p className="text-sm text-slate-500 text-center max-w-xs">
                Drag and drop your PDF here, or click to browse. Max 20MB.
            </p>
        </div>
    );
}
