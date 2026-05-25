import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  List,
  AlertTriangle,
  Check,
  ChevronLeft,
  MoreVertical,
  Plus,
  Calendar,
  HelpCircle,
  Video,
  Settings,
  Bell,
  Search,
  Users,
  Trash2,
  Edit2,
  Smartphone,
  Monitor,
  Clock,
  ExternalLink,
  ChevronRight,
  Info,
  CheckCircle2,
  ArrowLeft,
  Upload,
  FileText,
  X
} from "lucide-react";
import { Briefing, NextStep, Risk, TalkingPoint } from "./types";
import { INITIAL_BRIEFINGS, AVATARS, DEMO_TRANSCRIPTS } from "./data";
import { parseTranscriptLocal } from "./parser";
import CreateBriefingModal from "./components/CreateBriefingModal";
import EditSectionModal from "./components/EditSectionModal";

export default function App() {
  // Application Data States
  const [briefings, setBriefings] = useState<Briefing[]>(() => {
    const saved = localStorage.getItem("meeting-prep-assistant-briefings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch (e) {
        console.error("Failed to parse saved briefings from localStorage", e);
      }
    }
    // All fields start out as blank (empty array)
    return [];
  });

  const [activeBriefingId, setActiveBriefingId] = useState<string>(() => {
    return briefings[0]?.id || "";
  });

  // Interface view & layout states
  const [layoutMode, setLayoutMode] = useState<"desktop" | "mobile">("desktop");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"dashboard" | "meetings" | "briefings" | "tasks" | "settings">("dashboard");
  const [newBriefingText, setNewBriefingText] = useState("");
  
  // Direct direct uploader / empty state inputs
  const [tempTranscript, setTempTranscript] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const directFileInputRef = React.useRef<HTMLInputElement>(null);

  // Modals & loading states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [editingMode, setEditingMode] = useState<"overview" | "talkingPoints" | "risks" | "nextSteps" | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Synchronise storage on data updates
  useEffect(() => {
    localStorage.setItem("meeting-prep-assistant-briefings", JSON.stringify(briefings));
  }, [briefings]);

  // Find active briefing safely
  const activeBriefing = briefings.find((b) => b.id === activeBriefingId) || briefings[0];

  const handleToggleTask = (taskId: string) => {
    if (!activeBriefing) return;
    const updatedNextSteps = activeBriefing.nextSteps.map((ns) => {
      if (ns.id === taskId) {
        return {
          ...ns,
          status: ns.status === "Completed" ? ("Pending" as const) : ("Completed" as const)
        };
      }
      return ns;
    });

    setBriefings(
      briefings.map((b) =>
        b.id === activeBriefing.id ? { ...b, nextSteps: updatedNextSteps } : b
      )
    );
  };

  const handleAddNewTask = (taskTitle: string, assignee: string = "Alex (You)") => {
    if (!activeBriefing || !taskTitle.trim()) return;

    let avatarUrl = AVATARS.you;
    const lowerName = assignee.toLowerCase();
    if (lowerName.includes("sarah")) avatarUrl = AVATARS.sarah;
    else if (lowerName.includes("mark")) avatarUrl = AVATARS.mark;
    else if (lowerName.includes("alex")) avatarUrl = AVATARS.alex;

    const newTask: NextStep = {
      id: `ns-manual-${Date.now()}`,
      title: taskTitle.trim(),
      assignee,
      dueDate: "Tomorrow",
      status: "Pending",
      avatarUrl
    };

    setBriefings(
      briefings.map((b) =>
        b.id === activeBriefing.id
          ? { ...b, nextSteps: [...b.nextSteps, newTask] }
          : b
      )
    );
  };

  const handleDirectUploadSubmit = async (text: string) => {
    if (!text.trim()) return;
    try {
      await handleGenerateBriefing(text, false);
      setTempTranscript("");
    } catch (err) {
      console.warn("Direct AI Generation failed, using client fallback", err);
      try {
        await handleGenerateBriefing(text, true);
        setTempTranscript("");
      } catch (innerErr) {
        console.error("Local client fallback also failed", innerErr);
      }
    }
  };

  const handleDragDirect = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDropDirect = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result && typeof event.target.result === "string") {
          setTempTranscript(event.target.result);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleFileChangeDirect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result && typeof event.target.result === "string") {
          setTempTranscript(event.target.result);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleDeleteBriefing = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = briefings.filter((b) => b.id !== id);
    setBriefings(updated);
    if (activeBriefingId === id) {
      setActiveBriefingId(updated[0]?.id || "");
    }
  };

  const handleGenerateBriefing = async (transcriptText: string, useLocalFallback: boolean) => {
    setIsGenerating(true);
    try {
      if (useLocalFallback) {
        // Trigger client-side parser fallback
        const parsed = parseTranscriptLocal(transcriptText);
        setBriefings([parsed, ...briefings]);
        setActiveBriefingId(parsed.id);
        setIsCreateOpen(false);
        return;
      }

      // Try hitting the server endpoint
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: transcriptText })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error ${response.status}`);
      }

      const responseData = await response.json();
      
      // Map returned server schema to application state model
      const newBriefing: Briefing = {
        id: `briefing-${Date.now()}`,
        title: responseData.title || "Untitled Meeting Sync",
        date: responseData.date || "Today",
        time: responseData.time || "TBD",
        coverImageUrl: "https://lh3.googleusercontent.com/aida/ADBb0ui8kJXKUJrJ0elhNe_c8FdUJC4FHRDsbbf0y-vwfOMtUlSfMaMTF7eQ1ULWGwX0YPs72sHS4cfugdKWKS2wpNhs8HuMdktYju6ROAqCAlQIvHnTtRRBxdhn343P9DUhc67Ah4kGCl_AQRRWhB0l3TlswyL--8RUF9RKPCZWsgNXE7DQXFxVNRihG8kWL5hARFtJNyMK3BhHg_fK_nIAAcRapKR1wOn8BRAVC10_eKDeNWFcjfyWogZ0QA",
        overview: responseData.overview || "No overview summary provided.",
        talkingPoints: (responseData.talkingPoints || []).map((tp: any, index: number) => ({
          id: tp.id || `tp-ext-${index}-${Date.now()}`,
          title: tp.title || `Talking Point ${index + 1}`,
          description: tp.description || ""
        })),
        risks: (responseData.risks || []).map((rk: any, index: number) => ({
          id: rk.id || `rk-ext-${index}-${Date.now()}`,
          title: rk.title || "Risk Factor",
          description: rk.description || "",
          severity: (rk.severity?.toLowerCase() === "high" || rk.severity?.toLowerCase() === "medium" || rk.severity?.toLowerCase() === "low") 
            ? rk.severity.toLowerCase() 
            : "medium"
        })),
        nextSteps: (responseData.nextSteps || []).map((ns: any, index: number) => {
          let avatarUrl = AVATARS.you;
          const name = ns.assignee?.toLowerCase() || "";
          if (name.includes("sarah")) avatarUrl = AVATARS.sarah;
          else if (name.includes("mark")) avatarUrl = AVATARS.mark;
          else if (name.includes("alex")) avatarUrl = AVATARS.alex;

          return {
            id: ns.id || `ns-ext-${index}-${Date.now()}`,
            title: ns.title || "Action task",
            assignee: ns.assignee || "Unassigned",
            dueDate: ns.dueDate || "Tomorrow",
            status: ns.status === "Completed" ? "Completed" : "Pending",
            avatarUrl
          };
        })
      };

      setBriefings([newBriefing, ...briefings]);
      setActiveBriefingId(newBriefing.id);
      setIsCreateOpen(false);
    } catch (error: any) {
      console.error("AI Generation error:", error);
      // Re-throw so the modal can handle / display the message with a local fallback button
      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateBriefing = (updated: Briefing) => {
    setBriefings(briefings.map((b) => (b.id === updated.id ? updated : b)));
  };

  const handleQuickAddTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = data.get("taskText") as string;
    const assignee = data.get("taskAssignee") as string;
    if (text && text.trim()) {
      handleAddNewTask(text, assignee);
      e.currentTarget.reset();
    }
  };

  // Filtering list by search bar query
  const filteredBriefings = briefings.filter(
    (b) =>
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.overview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-[#F8FAFC] text-[#0b1c30] min-h-screen font-sans flex flex-col antialiased selection:bg-indigo-100 selection:text-indigo-900">
      {/* Dynamic Design Mockup Switcher Bar */}
      <div className="bg-slate-900 text-white px-5 py-2.5 flex flex-wrap gap-4 items-center justify-between border-b border-slate-800 z-50">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Design Layout Preview Mode
          </span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-800 p-0.5 rounded-lg border border-slate-700">
          <button
            onClick={() => setLayoutMode("desktop")}
            className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all ${
              layoutMode === "desktop"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            <Monitor className="w-3.5 h-3.5" /> Desktop Mockup
          </button>
          <button
            onClick={() => setLayoutMode("mobile")}
            className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all ${
              layoutMode === "mobile"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" /> Mobile Mockup
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* ==================================== */}
        {/* DESKTOP VIEW LAYOUT (MOCKUP 2 STYLE) */}
        {/* ==================================== */}
        {layoutMode === "desktop" && (
          <motion.div
            key="desktop-mode"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col"
          >
            {/* Top Bar Header */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-40 select-none">
              <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <span className="font-display font-extrabold text-base tracking-tight text-slate-900 uppercase">
                    MeetingPrep AI
                  </span>
                  {briefings.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hidden md:inline">
                        Active Sync:
                      </span>
                      <select
                        value={activeBriefingId}
                        onChange={(e) => setActiveBriefingId(e.target.value)}
                        className="bg-slate-50 text-xs font-bold text-slate-800 py-1.5 px-3 rounded-lg border border-slate-200 hover:border-slate-300 transition-all outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 cursor-pointer"
                      >
                        {filteredBriefings.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.title} ({b.date})
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={(e) => handleDeleteBriefing(activeBriefingId, e)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition cursor-pointer"
                        title="Delete current briefing archive"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  {/* Search field */}
                  <div className="relative max-w-xs hidden sm:block">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search briefings..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-100 hover:border-slate-200 focus:bg-white rounded-lg outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all w-48"
                    />
                  </div>

                  {briefings.length > 0 && (
                    <button
                      onClick={() => setIsCreateOpen(true)}
                      className="bg-slate-950 text-white font-semibold text-xs px-3.5 py-2 rounded-lg shadow-xs hover:bg-slate-850 transition-all cursor-pointer"
                    >
                      New Briefing
                    </button>
                  )}
                </div>
              </div>
            </header>

            {/* Main Full Sidebar + Dashboard Grid */}
            <div className="max-w-7xl mx-auto w-full px-6 flex-1 flex flex-col py-6">
              {briefings.length === 0 ? (
                /* Gorgeous Direct Uploader Workspace Box */
                <div className="max-w-2xl mx-auto py-10 w-full space-y-6">
                  <div className="text-center space-y-2 select-none font-sans">
                    <div className="inline-flex p-3 bg-indigo-50 text-indigo-600 rounded-full border border-indigo-100 mb-2">
                      <Sparkles className="w-8 h-8 animate-pulse text-indigo-600 fill-indigo-200" />
                    </div>
                    <h2 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight uppercase">
                      Prepare Your Next Meeting
                    </h2>
                    <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                      Upload a meeting transcript or raw notes. Gemini will instantaneously structure deep-dive formatted summaries, risks, key points, and assign checkable action steps.
                    </p>
                  </div>

                  {/* Drag and Drop / Input Container */}
                  <div
                    onDragEnter={handleDragDirect}
                    onDragOver={handleDragDirect}
                    onDragLeave={handleDragDirect}
                    onDrop={handleDropDirect}
                    className={`bg-white rounded-xl border-2 p-6 space-y-5 transition-all ${
                      dragActive
                        ? "border-indigo-500 bg-indigo-50/20"
                        : "border-slate-200 bg-white shadow-xs"
                    }`}
                  >
                    {/* Paste text area */}
                    <div className="space-y-1.5 font-sans">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                          Paste Raw Transcript or Meeting Notes
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="file"
                            id="direct-file-upload"
                            ref={directFileInputRef}
                            onChange={handleFileChangeDirect}
                            accept=".txt,.doc,.docx,.md,.json"
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => directFileInputRef.current?.click()}
                            className="text-[10px] text-indigo-650 hover:text-indigo-800 font-bold flex items-center gap-1 transition cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" /> Upload Session File
                          </button>
                        </div>
                      </div>
                      <textarea
                        value={tempTranscript}
                        onChange={(e) => setTempTranscript(e.target.value)}
                        placeholder="Type or paste your raw session notes/meeting transcript here... Or select one of the high-fidelity demo scripts below to test immediately."
                        className="w-full h-44 p-3.5 bg-slate-50 hover:bg-slate-50/60 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-lg outline-none text-xs leading-relaxed transition-all resize-none custom-scrollbar font-mono text-slate-800"
                      />
                    </div>

                    {/* Pre-filled demo template dock */}
                    <div className="space-y-2 select-none font-sans">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Quick-Start Demo Templates
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {DEMO_TRANSCRIPTS.map((demo, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setTempTranscript(demo.text)}
                            className="p-3 text-left border border-slate-100 hover:border-indigo-250 hover:bg-indigo-50/25 rounded-lg text-xs transition-all flex items-start gap-2.5 group cursor-pointer"
                          >
                            <FileText className="w-4 h-4 text-slate-400 shrink-0 group-hover:text-indigo-600 mt-0.5 transition" />
                            <div className="overflow-hidden">
                              <p className="font-bold text-slate-800 group-hover:text-indigo-950 transition line-clamp-1">{demo.label}</p>
                              <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">Click to fill notes box</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Submit Area */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between font-sans">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        Powered securely by Google Gemini AI
                      </span>
                      <button
                        onClick={() => handleDirectUploadSubmit(tempTranscript)}
                        disabled={isGenerating || !tempTranscript.trim()}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-75 text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow-sm transition active:scale-95 flex items-center gap-1.5 cursor-pointer"
                      >
                        {isGenerating ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-1.5 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Structuring Notes with Gemini...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                            Generate Executive Briefing
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <main className="w-full space-y-5">
                  {activeBriefing ? (
                    <>
                    {/* Active Briefing Top Banner Card in High-Density Premium Dark Motif */}
                    <section className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-950 p-5 flex flex-col justify-between min-h-[180px]" style={{
                      backgroundImage: `radial-gradient(circle at 1.5px 1.5px, rgba(255, 255, 255, 0.08) 1.2px, transparent 0)`,
                      backgroundSize: '20px 20px'
                    }}>
                      {/* Decorative gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/60 via-slate-950/70 to-slate-950/90 pointer-events-none" />
                      
                      {/* Relative placement card thumbnail on far right */}
                      {activeBriefing.coverImageUrl && (
                        <div className="absolute right-0 top-0 bottom-0 w-1/3 hidden lg:block opacity-35 mix-blend-luminosity overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-slate-950 to-slate-950 z-10" />
                          <img
                            src={activeBriefing.coverImageUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      {/* Content details */}
                      <div className="relative z-10 flex flex-col justify-between h-full space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-extrabold tracking-widest text-[8px] px-2.5 py-0.5 rounded select-none shadow-xs uppercase">
                            Workspace Hub • Active Briefing
                          </span>
                          <div className="flex gap-1.5 text-[10px]">
                            <span className="px-2 py-0.5 bg-white/10 rounded border border-white/20 text-white font-semibold">
                              {activeBriefing.date}
                            </span>
                            <span className="px-2 py-0.5 bg-emerald-500/20 rounded border border-emerald-500/30 text-emerald-300 font-semibold uppercase tracking-wide">
                              Priority Review
                            </span>
                          </div>
                        </div>

                        <div>
                          <h1 className="font-display font-extrabold text-lg lg:text-xl text-white tracking-tight leading-tight uppercase">
                            {activeBriefing.title}
                          </h1>
                          <div className="flex flex-wrap gap-4 items-center mt-2 text-slate-300 text-[11px] font-medium">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                              <span>Session: {activeBriefing.date}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-indigo-400" />
                              <span>Duration: {activeBriefing.time}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Briefing Overview Segment - High Density Padding */}
                    <section className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-5 relative group">
                      <div className="flex items-center justify-between mb-2 pb-2 select-none border-b border-slate-100">
                        <h2 className="font-display font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                          <Info className="w-4 h-4 text-indigo-600" />
                          Briefing Summary Overview
                        </h2>
                        <button
                          onClick={() => {
                            setEditingMode("overview");
                            setIsEditOpen(true);
                          }}
                          className="bg-slate-50 hover:bg-slate-100 text-slate-600 transition px-2 py-1 rounded-md flex items-center gap-1 text-[10px] font-semibold border border-slate-200"
                        >
                          <Edit2 className="w-3 h-3 text-slate-400" /> Edit Summary
                        </button>
                      </div>
                      <p className="text-xs font-semibold leading-relaxed font-sans text-slate-600">
                        {activeBriefing.overview}
                      </p>
                    </section>

                    {/* Three Column Grid reflecting the High Density mockup (col-span-5, col-span-3, col-span-4) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch min-h-[420px]">
                      {/* Column 1: Key Talking Points (col-span-5) */}
                      <section className="lg:col-span-5 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-5 flex flex-col justify-between relative">
                        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2 select-none">
                          <h2 className="font-display font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                            <List className="w-4 h-4 text-indigo-600" />
                            Key Talking Points
                          </h2>
                          <button
                            onClick={() => {
                              setEditingMode("talkingPoints");
                              setIsEditOpen(true);
                            }}
                            className="bg-slate-50 hover:bg-slate-100 text-slate-600 text-[10px] font-semibold px-2 py-1 rounded-md border border-slate-200 transition"
                          >
                            Edit
                          </button>
                        </div>

                        <ul className="space-y-3.5 flex-1 max-h-[360px] overflow-y-auto custom-scrollbar pr-1">
                          {activeBriefing.talkingPoints.map((tp, idx) => (
                            <li key={tp.id} className="flex gap-3 items-start group">
                              <div className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center shrink-0 text-indigo-600 font-bold font-display text-[11px] border border-indigo-100/50">
                                {idx + 1}
                              </div>
                              <div className="overflow-hidden">
                                <h4 className="font-bold text-slate-950 text-xs leading-snug">{tp.title}</h4>
                                <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                                  {tp.description}
                                </p>
                              </div>
                            </li>
                          ))}
                          {activeBriefing.talkingPoints.length === 0 && (
                            <li className="text-slate-400 text-xs py-10 text-center">
                              No talking points specified.
                            </li>
                          )}
                        </ul>
                      </section>

                      {/* Column 2: Identified Risks & Vulns (col-span-3) */}
                      <section className="lg:col-span-3 bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col justify-between">
                        <div className="bg-[#FFFDF5] p-3 border-b border-amber-100/60 flex items-center justify-between select-none">
                          <h2 className="font-display font-bold text-xs uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4 text-amber-500 fill-amber-500" />
                            Identified Risks
                          </h2>
                          <span className="bg-amber-100 text-amber-800 text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
                            Priority
                          </span>
                        </div>

                        <div className="p-4 space-y-3 flex-1 max-h-[300px] overflow-y-auto custom-scrollbar">
                          {activeBriefing.risks.map((risk) => (
                            <div
                              key={risk.id}
                              style={{
                                borderLeftColor:
                                  risk.severity === "high"
                                    ? "#EF4444"
                                    : risk.severity === "medium"
                                    ? "#F59E0B"
                                    : "#3B82F6"
                              }}
                              className="p-2.5 bg-slate-50/50 rounded-r border-l-4 border-slate-200 flex items-start gap-2 transition hover:bg-slate-50"
                            >
                              <div className="shrink-0 mt-0.5">
                                <span
                                  className={`inline-block w-1.5 h-1.5 rounded-full ${
                                    risk.severity === "high"
                                      ? "bg-red-500"
                                      : risk.severity === "medium"
                                      ? "bg-amber-500"
                                      : "bg-blue-500"
                                  }`}
                                />
                              </div>
                              <div className="min-w-0">
                                <h4 className="font-bold text-slate-900 text-[11px] leading-tight truncate">{risk.title}</h4>
                                <p className="text-[10px] text-slate-500 mt-0.5 leading-snug line-clamp-3">
                                  {risk.description}
                                </p>
                              </div>
                            </div>
                          ))}
                          {activeBriefing.risks.length === 0 && (
                            <p className="text-slate-400 text-xs py-10 text-center">
                              No risks identified in this briefing session.
                            </p>
                          )}
                        </div>

                        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/80 flex justify-end">
                          <button
                            onClick={() => {
                              setEditingMode("risks");
                              setIsEditOpen(true);
                            }}
                            className="text-[10px] text-slate-500 hover:text-slate-800 font-semibold"
                          >
                            Edit Risks
                          </button>
                        </div>
                      </section>

                      {/* Column 3: Next Steps & Tasks (col-span-4) */}
                      <section className="lg:col-span-4 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-5 flex flex-col justify-between space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2 select-none">
                          <div className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                            <h2 className="font-display font-bold text-xs uppercase tracking-wider text-slate-500">
                              Next Steps Checklist
                            </h2>
                          </div>
                          <button
                            onClick={() => {
                              setEditingMode("nextSteps");
                              setIsEditOpen(true);
                            }}
                            className="text-[10px] text-indigo-600 hover:underline font-semibold flex items-center gap-0.5"
                          >
                            <Plus className="w-3 h-3" /> Manage
                          </button>
                        </div>

                        {/* Checklist - High Density */}
                        <div className="space-y-1.5 flex-1 max-h-[240px] overflow-y-auto custom-scrollbar pr-1">
                          {activeBriefing.nextSteps.map((ns) => (
                            <div
                              key={ns.id}
                              className="flex items-center justify-between p-2 rounded hover:bg-slate-50 transition border-b border-slate-100/30 last:border-none group cursor-pointer"
                              onClick={() => handleToggleTask(ns.id)}
                            >
                              <div className="flex items-center gap-2 max-w-[65%]">
                                <div
                                  className={`w-4.5 h-4.5 rounded border-2 ${
                                    ns.status === "Completed"
                                      ? "bg-indigo-600 border-indigo-600 text-white"
                                      : "border-slate-300 group-hover:border-indigo-500"
                                  } flex items-center justify-center transition shrink-0`}
                                >
                                  {ns.status === "Completed" && <Check className="w-3 h-3 stroke-[3px]" />}
                                </div>
                                <span
                                  className={`text-[11px] font-semibold leading-none truncate ${
                                    ns.status === "Completed"
                                      ? "line-through text-slate-400 font-medium"
                                      : "text-slate-800"
                                  }`}
                                >
                                  {ns.title}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span
                                  className={`text-[9px] px-1.5 py-0.5 rounded font-extrabold select-none ${
                                    ns.status === "Completed"
                                      ? "bg-green-100 text-green-800 uppercase"
                                      : "bg-slate-100 text-slate-500 font-bold"
                                  }`}
                                >
                                  {ns.status === "Completed" ? "Completed" : ns.dueDate}
                                </span>

                                <div className="flex items-center">
                                  {ns.avatarUrl && (
                                    <img
                                      src={ns.avatarUrl}
                                      alt={ns.assignee}
                                      className="w-5.5 h-5.5 rounded-full object-cover shrink-0 border border-slate-200"
                                      title={ns.assignee}
                                    />
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                          {activeBriefing.nextSteps.length === 0 && (
                            <p className="text-slate-400 text-xs py-10 text-center">
                              No tasks listed in next steps.
                            </p>
                          )}
                        </div>

                        {/* Append new task inline form */}
                        <form
                          onSubmit={handleQuickAddTask}
                          className="flex gap-1.5 pt-2 border-t border-slate-100"
                        >
                          <input
                            name="taskText"
                            type="text"
                            required
                            placeholder="Add action step task..."
                            className="flex-1 bg-slate-50 hover:bg-slate-100/60 focus:bg-white text-[11px] px-2.5 py-1.5 rounded outline-none border border-slate-200 text-slate-800 transition"
                          />
                          <select
                            name="taskAssignee"
                            className="bg-slate-50 text-[10px] font-bold text-slate-700 px-1.5 py-1.5 rounded border border-slate-200 outline-none"
                          >
                            <option value="Alex (You)">You</option>
                            <option value="Sarah Chen">Sarah</option>
                            <option value="Mark Thompson">Mark</option>
                          </select>
                          <button
                            type="submit"
                            className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] px-3 py-1.5 rounded transition"
                          >
                            Add
                          </button>
                        </form>
                      </section>
                    </div>
                  </>
                ) : (
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center text-slate-400 font-medium text-xs py-10 select-none">
                    No briefing selected. Create or select a session to begin.
                  </div>
                )}
              </main>
              )}
            </div>

            {/* Footer */}
            <footer className="bg-white border-t border-slate-200 select-none">
              <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-400 text-xs font-medium">
                <p>© 2026 Prep Assistant AI. All rights reserved.</p>
                <div className="flex gap-4">
                  <a href="#" className="hover:text-slate-700">Privacy Policy</a>
                  <a href="#" className="hover:text-slate-700">Terms of Service</a>
                  <a href="#" className="hover:text-slate-700">Contact Support</a>
                </div>
              </div>
            </footer>
          </motion.div>
        )}

        {/* ================================== */}
        {/* MOBILE VIEW LAYOUT (MOCKUP 1 STYLE) */}
        {/* ================================== */}
        {layoutMode === "mobile" && (
          <motion.div
            key="mobile-mode"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 max-w-[430px] mx-auto w-full bg-[#F8FAFC] border-x border-slate-200 shadow-2xl relative min-h-screen flex flex-col pb-32"
          >
            {/* Top Toolbar */}
            <header className="fixed top-0 max-w-[430px] mx-auto w-full z-50 flex items-center justify-between px-4 h-16 bg-white/95 border-b border-slate-200 shadow-xs backdrop-blur-md select-none">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    if (briefings.length === 0) return;
                    const idx = briefings.findIndex((b) => b.id === activeBriefingId);
                    const nextIdx = (idx - 1 + briefings.length) % briefings.length;
                    setActiveBriefingId(briefings[nextIdx]?.id || "");
                  }}
                  className="p-1.5 text-slate-700 hover:bg-slate-100 rounded-full transition active:scale-95 cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <span className="font-display font-extrabold text-xs tracking-wider uppercase text-slate-900">
                  MeetingPrep AI
                </span>
              </div>
              <button
                onClick={() => setIsCreateOpen(true)}
                className="p-1.5 text-slate-700 hover:bg-slate-100 rounded-full transition active:scale-95"
              >
                <Plus className="w-5 h-5" />
              </button>
            </header>

            {/* Scrollable Container Body */}
            <div className="pt-16 px-4 space-y-5 flex-1 max-h-[85vh] overflow-y-auto custom-scrollbar">
              {activeBriefing ? (
                <>
                  {/* Banner Area */}
                  <section className="relative w-full h-44 rounded-xl overflow-hidden shadow-sm mt-3">
                    <img
                      src={activeBriefing.coverImageUrl || "https://lh3.googleusercontent.com/aida/ADBb0ui8kJXKUJrJ0elhNe_c8FdUJC4FHRDsbbf0y-vwfOMtUlSfMaMTF7eQ1ULWGwX0YPs72sHS4cfugdKWKS2wpNhs8HuMdktYju6ROAqCAlQIvHnTtRRBxdhn343P9DUhc67Ah4kGCl_AQRRWhB0l3TlswyL--8RUF9RKPCZWsgNXE7DQXFxVNRihG8kWL5hARFtJNyMK3BhHg_fK_nIAAcRapKR1wOn8BRAVC10_eKDeNWFcjfyWogZ0QA"}
                      alt=""
                      className="w-full h-full object-cover object-center filter brightness-90 saturate-[1.1]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent" />
                    <div className="absolute bottom-0 left-0 p-4 w-full">
                      <span className="bg-indigo-600 text-white px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wide inline-block mb-1">
                        Upcoming Sync
                      </span>
                      <h2 className="font-display font-extrabold text-sm text-white tracking-tight leading-tight uppercase">
                        {activeBriefing.title}
                      </h2>
                      <div className="flex items-center gap-1 text-slate-300 text-[10px] mt-1 font-semibold">
                        <Calendar className="w-3.5 h-3.5 inline shrink-0 text-indigo-400" />
                        <span>{activeBriefing.date}</span>
                      </div>
                    </div>
                  </section>

                  {/* Meeting Summary Overview Card */}
                  <article className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-2xs relative">
                    <div className="flex items-center gap-2 mb-1.5 text-indigo-600 select-none">
                      <Sparkles className="w-3.5 h-3.5" />
                      <h2 className="font-display font-bold text-[9px] uppercase tracking-widest text-[#1e1b4b]">
                        Meeting Overview
                      </h2>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600 font-semibold">
                      {activeBriefing.overview}
                    </p>
                  </article>

                  {/* Bullet Listing Section (Talking points) */}
                  <article className="bg-white border border-slate-200/90 rounded-xl shadow-2xs overflow-hidden">
                    <div className="bg-slate-50 px-3.5 py-2 border-b border-slate-200/90 flex justify-between items-center select-none">
                      <div className="flex items-center gap-1.5 text-slate-800">
                        <List className="w-3.5 h-3.5 text-slate-500" />
                        <h3 className="font-display font-bold text-xs uppercase text-slate-600">
                          Key Talking Points
                        </h3>
                      </div>
                      <button
                        onClick={() => {
                          setEditingMode("talkingPoints");
                          setIsEditOpen(true);
                        }}
                        className="text-[10px] text-indigo-600 font-semibold"
                      >
                        Edit
                      </button>
                    </div>

                    <div className="p-3 space-y-2">
                      {activeBriefing.talkingPoints.map((tp, index) => (
                        <div
                          key={tp.id}
                          className="flex gap-2.5 p-2 bg-slate-50/50 rounded border border-slate-100"
                        >
                          <span className="text-[10px] font-extrabold text-indigo-600 shrink-0 mt-0.5">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <div>
                            <p className="text-[11px] font-bold text-slate-900">{tp.title}</p>
                            <p className="text-[10px] text-slate-500 leading-normal mt-0.5">{tp.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </article>

                  {/* Identified Risks Widget */}
                  <article className="bg-[#FFFDF5] border border-amber-200/40 rounded-xl shadow-2xs overflow-hidden">
                    <div className="bg-amber-100/40 px-3.5 py-2 border-b border-amber-200/50 flex justify-between items-center select-none">
                      <div className="flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        <h3 className="font-display font-bold text-xs uppercase text-yellow-904">
                          Identified Risks
                        </h3>
                      </div>
                      <button
                        onClick={() => {
                          setEditingMode("risks");
                          setIsEditOpen(true);
                        }}
                        className="text-[10px] text-amber-700 font-semibold"
                      >
                        Edit
                      </button>
                    </div>

                    <div className="p-3 space-y-2">
                      {activeBriefing.risks.map((risk) => (
                        <div
                          key={risk.id}
                          style={{
                            borderLeftColor:
                              risk.severity === "high"
                                ? "#EF4444"
                                : risk.severity === "medium"
                                ? "#F59E0B"
                                : "#3B82F6"
                          }}
                          className="p-2.5 bg-white border-l-4 rounded-r shadow-3xs"
                        >
                          <p className="text-[11px] font-bold text-slate-900 leading-tight">
                            {risk.title}
                          </p>
                          <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">
                            {risk.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </article>

                  {/* Tasks list */}
                  <article className="bg-white border border-slate-200/90 rounded-xl shadow-2xs overflow-hidden">
                    <div className="px-3.5 py-2.5 border-b border-slate-200 flex justify-between items-center select-none">
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-slate-805" />
                        <h3 className="font-display font-bold text-xs uppercase text-slate-600">Next Steps</h3>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {activeBriefing.nextSteps.length} Tasks
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {activeBriefing.nextSteps.map((ns) => (
                        <div
                          key={ns.id}
                          onClick={() => handleToggleTask(ns.id)}
                          className="flex items-center justify-between p-3 bg-white hover:bg-slate-50 transition cursor-pointer group"
                        >
                          <div className="flex items-center gap-2 max-w-[70%]">
                            <div
                              className={`w-4.5 h-4.5 rounded border-2 ${
                                ns.status === "Completed"
                                  ? "bg-indigo-600 border-indigo-600 text-white"
                                  : "border-slate-300"
                              } flex items-center justify-center`}
                            >
                              {ns.status === "Completed" && <Check className="w-3 h-3 text-white stroke-[3px]" />}
                            </div>
                            <div className="min-w-0">
                              <p
                                className={`text-[11px] font-semibold truncate ${
                                  ns.status === "Completed" ? "line-through text-slate-400" : "text-slate-800"
                                }`}
                              >
                                {ns.title}
                              </p>
                              <span className="text-[9px] text-slate-400">
                                Assigned: {ns.assignee}
                              </span>
                            </div>
                          </div>

                          {ns.avatarUrl && (
                            <img
                              src={ns.avatarUrl}
                              alt={ns.assignee}
                              className="w-[22px] h-[22px] rounded-full object-cover shrink-0 border border-slate-100 shadow-3xs"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </article>
                </>
              ) : (
                <div className="py-6 space-y-5">
                  <div className="text-center space-y-1.5 select-none px-4">
                    <div className="inline-flex p-2.5 bg-indigo-50 text-indigo-600 rounded-full border border-indigo-100">
                      <Sparkles className="w-6 h-6 animate-pulse" />
                    </div>
                    <h3 className="font-display font-bold text-base text-slate-900 uppercase">
                      New Executive Sync
                    </h3>
                    <p className="text-[11px] text-slate-400 leading-normal max-w-xs mx-auto">
                      Provide raw team minutes or discussion texts to automatically extract priority deep-dives and action step checklists.
                    </p>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4 shadow-3xs">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Pasted Transcript
                      </label>
                      <textarea
                        value={tempTranscript}
                        onChange={(e) => setTempTranscript(e.target.value)}
                        placeholder="Paste or write meeting transcript notes here..."
                        className="w-full h-32 p-3 bg-slate-50 rounded-lg border border-slate-200 max-h-48 text-xs leading-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition custom-scrollbar font-mono text-slate-800"
                      />
                    </div>

                    {/* Quick Demo Selector for Mobile */}
                    <div className="space-y-1.5 select-none animate-none">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-350">
                        Demo Templates
                      </span>
                      <div className="flex overflow-x-auto gap-2 pb-1.5 custom-scrollbar scroll-smooth">
                        {DEMO_TRANSCRIPTS.map((demo, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setTempTranscript(demo.text)}
                            className="shrink-0 p-2 text-left border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/20 rounded-lg text-[10px] bg-slate-50/50 transition cursor-pointer max-w-[150px] truncate font-semibold"
                          >
                            {demo.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 animate-none">
                      <button
                        onClick={() => handleDirectUploadSubmit(tempTranscript)}
                        disabled={isGenerating || !tempTranscript.trim()}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                      >
                        {isGenerating ? (
                          <>
                            <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Extracting notes...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-indigo-250 fill-indigo-200" />
                            Generate Sync Details
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Bottom Screen Navigation */}
            <nav className="fixed bottom-0 max-w-[430px] mx-auto w-full z-50 bg-white/95 border-t border-slate-200 shadow-lg select-none">
              <div className="flex justify-around items-center h-16 pb-safe px-2">
                <button
                  onClick={() => {
                    if (briefings.length === 0) return;
                    const idx = briefings.findIndex((b) => b.id === activeBriefingId);
                    const nextIdx = (idx + 1) % briefings.length;
                    setActiveBriefingId(briefings[nextIdx]?.id || "");
                  }}
                  className="flex flex-col items-center justify-center p-1.5 text-xs text-indigo-600 cursor-pointer"
                >
                  <Calendar className="w-5 h-5" />
                  <span className="text-[10px] font-bold mt-0.5">Meetings</span>
                </button>
                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="flex flex-col items-center justify-center p-1.5 text-xs text-slate-500 hover:text-slate-800"
                >
                  <Sparkles className="w-5 h-5" />
                  <span className="text-[10px] font-bold mt-0.5">Briefings</span>
                </button>
                <button
                  onClick={() => {
                    setEditingMode("nextSteps");
                    setIsEditOpen(true);
                  }}
                  className="flex flex-col items-center justify-center p-1.5 text-xs text-slate-500 hover:text-slate-800"
                >
                  <List className="w-5 h-5" />
                  <span className="text-[10px] font-bold mt-0.5">Tasks</span>
                </button>
              </div>
            </nav>

            {/* Floating primary action button */}
            <button
               onClick={() => setIsCreateOpen(true)}
               className="fixed right-6 bottom-24 bg-slate-950 text-white w-12 h-12 rounded-full flex items-center justify-center shadow-xl hover:bg-slate-850 transition-all z-40"
            >
              <Plus className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Structured briefings create modal */}
      <CreateBriefingModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onGenerate={handleGenerateBriefing}
        isGenerating={isGenerating}
      />

      {/* Widget block modal edits */}
      {activeBriefing && (
        <EditSectionModal
          isOpen={isEditOpen}
          onClose={() => {
            setIsEditOpen(false);
            setEditingMode(null);
          }}
          briefing={activeBriefing}
          mode={editingMode}
          onSave={handleUpdateBriefing}
        />
      )}
    </div>
  );
}
