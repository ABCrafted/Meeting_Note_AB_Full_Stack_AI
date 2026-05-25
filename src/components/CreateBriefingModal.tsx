import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Sparkles, AlertCircle, FileText, Upload, Copy, Play } from "lucide-react";
import { DEMO_TRANSCRIPTS } from "../data";

interface CreateBriefingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (transcriptText: string, useLocalFallback: boolean) => Promise<void>;
  isGenerating: boolean;
}

export default function CreateBriefingModal({
  isOpen,
  onClose,
  onGenerate,
  isGenerating
}: CreateBriefingModalProps) {
  const [transcript, setTranscript] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleSelectDemo = (text: string) => {
    setTranscript(text);
    setErrorMsg(null);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result && typeof event.target.result === "string") {
          setTranscript(event.target.result);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result && typeof event.target.result === "string") {
          setTranscript(event.target.result);
        }
      };
      reader.readAsText(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (useFallback: boolean = false) => {
    if (!transcript.trim()) {
      setErrorMsg("Please offer a valid transcript or choose a demo below to get started.");
      return;
    }
    setErrorMsg(null);
    try {
      await onGenerate(transcript, useFallback);
      setTranscript("");
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An error occurred during briefing creation.");
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400 fill-amber-400" />
              <h2 className="font-display font-semibold text-lg">Generate New Meeting Briefing</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-white/10 active:scale-95 transition-all text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto space-y-5 flex-1 custom-scrollbar">
            {errorMsg && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">Analysis Failed</p>
                  <p className="text-xs opacity-90 mt-0.5">{errorMsg}</p>
                  <div className="mt-2.5 flex gap-2">
                    <button
                      onClick={() => handleSubmit(true)}
                      className="px-2.5 py-1 text-xs font-semibold bg-red-100 hover:bg-red-200 text-red-800 rounded transition-colors"
                    >
                      Process with Local Parser
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Drag & Drop Area */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-5 transition-all flex flex-col items-center justify-center ${
                dragActive
                  ? "border-secondary bg-blue-50 text-secondary"
                  : "border-slate-200 hover:border-slate-300 text-slate-500"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".txt,.md,.doc,.docx"
                onChange={handleFileChange}
              />
              <Upload className="w-8 h-8 mb-2 text-slate-300" />
              <p className="text-sm text-slate-700 font-medium">
                Pasted transcript is structured below, or drag &amp; drop file here
              </p>
              <button
                type="button"
                onClick={triggerFileInput}
                className="text-xs text-secondary hover:underline mt-1 font-semibold"
              >
                Browse local files (.txt or .md)
              </button>
            </div>

            {/* Textarea */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Meeting Transcript, Raw Notes or Presentation Abstract
              </label>
              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Paste your raw transcript here or choose a demo below to test-drive..."
                className="w-full h-44 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-secondary outline-none text-sm transition-all custom-scrollbar resize-none font-sans"
              />
            </div>

            {/* Quick Demo Docks */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Click to Auto-Populate Demo Content
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DEMO_TRANSCRIPTS.map((demo, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectDemo(demo.text)}
                    className="p-3 text-left border border-slate-200 hover:border-blue-200 hover:bg-slate-50 rounded-lg text-xs transition-all flex items-start gap-2.5 group"
                  >
                    <FileText className="w-4 h-4 text-slate-400 shrink-0 group-hover:text-secondary mt-0.5" />
                    <div className="overflow-hidden">
                      <p className="font-semibold text-slate-800 line-clamp-1">{demo.label}</p>
                      <p className="text-slate-400 line-clamp-1 mt-0.5">Click to fill transcript box</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Controls */}
          <div className="border-t border-slate-100 px-6 py-4 bg-slate-50 flex items-center justify-between">
            <span className="text-xs text-slate-400">Powered by Gemini 3.5 Flash</span>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                disabled={isGenerating}
                className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={() => handleSubmit(false)}
                disabled={isGenerating || !transcript.trim()}
                className="px-5 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg shadow-sm hover:bg-slate-800 active:scale-95 disabled:opacity-50 transition-all flex items-center gap-1.5"
              >
                {isGenerating ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-1.5 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Analyzing Transcript...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    Run AI Multi-Modal Prompt
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
