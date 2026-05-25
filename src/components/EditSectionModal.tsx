import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Save, AlertTriangle, List, Shield, HelpCircle, CheckCircle, Plus, Trash } from "lucide-react";
import { Briefing, TalkingPoint, Risk, NextStep } from "../types";
import { AVATARS } from "../data";

interface EditSectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  briefing: Briefing;
  mode: "overview" | "talkingPoints" | "risks" | "nextSteps" | null;
  onSave: (updatedBriefing: Briefing) => void;
}

export default function EditSectionModal({
  isOpen,
  onClose,
  briefing,
  mode,
  onSave
}: EditSectionModalProps) {
  // Local states for edit properties
  const [overview, setOverview] = useState("");
  const [talkingPoints, setTalkingPoints] = useState<TalkingPoint[]>([]);
  const [risks, setRisks] = useState<Risk[]>([]);
  const [nextSteps, setNextSteps] = useState<NextStep[]>([]);

  // Synchronise state when briefing or modal mode updates
  useEffect(() => {
    if (briefing) {
      setOverview(briefing.overview);
      setTalkingPoints([...briefing.talkingPoints]);
      setRisks([...briefing.risks]);
      setNextSteps([...briefing.nextSteps]);
    }
  }, [briefing, isOpen]);

  if (!isOpen || !mode) return null;

  const handleSave = () => {
    const updated: Briefing = {
      ...briefing,
      overview,
      talkingPoints,
      risks,
      nextSteps
    };
    onSave(updated);
    onClose();
  };

  // Helper additions / subtractions
  const addTalkingPoint = () => {
    const newPt: TalkingPoint = {
      id: `tp-${Date.now()}`,
      title: "New Talking Point",
      description: "Describe what was discussed or decided."
    };
    setTalkingPoints([...talkingPoints, newPt]);
  };

  const removeTalkingPoint = (id: string) => {
    setTalkingPoints(talkingPoints.filter((tp) => tp.id !== id));
  };

  const updateTalkingPoint = (id: string, field: "title" | "description", val: string) => {
    setTalkingPoints(
      talkingPoints.map((tp) => (tp.id === id ? { ...tp, [field]: val } : tp))
    );
  };

  const addRisk = () => {
    const newRisk: Risk = {
      id: `risk-${Date.now()}`,
      title: "New Risk Identified",
      description: "Explain this risk and why priority is required.",
      severity: "medium"
    };
    setRisks([...risks, newRisk]);
  };

  const removeRisk = (id: string) => {
    setRisks(risks.filter((r) => r.id !== id));
  };

  const updateRisk = (id: string, field: keyof Risk, val: any) => {
    setRisks(
      risks.map((r) => (r.id === id ? { ...r, [field]: val } : r))
    );
  };

  const addNextStep = () => {
    const newStep: NextStep = {
      id: `ns-${Date.now()}`,
      title: "New Action Step",
      assignee: "Sarah Chen",
      dueDate: "Tomorrow",
      status: "Pending",
      avatarUrl: AVATARS.sarah
    };
    setNextSteps([...nextSteps, newStep]);
  };

  const removeNextStep = (id: string) => {
    setNextSteps(nextSteps.filter((ns) => ns.id !== id));
  };

  const updateNextStep = (id: string, field: keyof NextStep, val: any) => {
    let extra = {};
    if (field === "assignee") {
      const name = val.toLowerCase();
      if (name.includes("sarah")) extra = { avatarUrl: AVATARS.sarah };
      else if (name.includes("mark")) extra = { avatarUrl: AVATARS.mark };
      else if (name.includes("alex")) extra = { avatarUrl: AVATARS.alex };
      else extra = { avatarUrl: AVATARS.you };
    }
    setNextSteps(
      nextSteps.map((ns) => (ns.id === id ? { ...ns, [field]: val, ...extra } : ns))
    );
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 shadow-lg backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white rounded-xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[85vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 bg-slate-950 text-white select-none">
            <h3 className="font-display font-semibold text-base capitalize flex items-center gap-2">
              {mode === "overview" && <HelpCircle className="w-5 h-5 text-blue-400" />}
              {mode === "talkingPoints" && <List className="w-5 h-5 text-indigo-400" />}
              {mode === "risks" && <AlertTriangle className="w-5 h-5 text-amber-500" />}
              {mode === "nextSteps" && <CheckCircle className="w-5 h-5 text-emerald-400" />}
              Edit Briefing {mode}
            </h3>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 active:scale-95 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto space-y-4 flex-1 custom-scrollbar bg-slate-50">
            {/* Overview Mode */}
            {mode === "overview" && (
              <div className="space-y-2 bg-white p-4 rounded-lg border border-slate-100">
                <label className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                  Briefing Overview Summary
                </label>
                <textarea
                  value={overview}
                  onChange={(e) => setOverview(e.target.value)}
                  className="w-full h-48 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-secondary outline-none text-sm transition-all custom-scrollbar resize-none font-sans"
                  placeholder="Summarize the core meeting outputs..."
                />
              </div>
            )}

            {/* Talking Points Mode */}
            {mode === "talkingPoints" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-white p-3 rounded-lg border border-slate-100">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    Manage Talking Points ({talkingPoints.length})
                  </span>
                  <button
                    onClick={addTalkingPoint}
                    className="flex items-center gap-1 text-xs bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded font-semibold text-slate-700 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Point
                  </button>
                </div>

                <div className="space-y-3">
                  {talkingPoints.map((tp, index) => (
                    <div
                      key={tp.id}
                      className="p-4 bg-white rounded-lg border border-slate-100 relative shadow-xs flex flex-col gap-2 group hover:border-slate-300 transition-colors"
                    >
                      <button
                        onClick={() => removeTalkingPoint(tp.id)}
                        className="absolute top-3 right-3 text-slate-400 hover:text-red-600 p-1 rounded-full hover:bg-slate-50 transition opacity-0 group-hover:opacity-100"
                        title="Delete talking point"
                      >
                        <Trash className="w-4 h-4" />
                      </button>

                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-400 shrink-0">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <input
                          type="text"
                          value={tp.title}
                          onChange={(e) => updateTalkingPoint(tp.id, "title", e.target.value)}
                          placeholder="Talking Point Session Title"
                          className="font-bold text-slate-800 text-sm w-full bg-slate-50 hover:bg-slate-100 focus:bg-white px-2 py-1 rounded border-none outline-none focus:ring-1 focus:ring-secondary/20"
                        />
                      </div>

                      <textarea
                        value={tp.description}
                        onChange={(e) => updateTalkingPoint(tp.id, "description", e.target.value)}
                        placeholder="Detailed details of what was achieved and determined."
                        className="text-xs text-slate-600 bg-slate-50 hover:bg-slate-100 focus:bg-white p-2 rounded border-none outline-none focus:ring-1 focus:ring-secondary/20 h-20 resize-none font-sans custom-scrollbar"
                      />
                    </div>
                  ))}
                  {talkingPoints.length === 0 && (
                    <div className="p-8 text-center bg-white rounded-lg border border-slate-100 text-slate-400 text-xs">
                      No talking points defined yet. Click 'Add Point' above.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Risks Mode */}
            {mode === "risks" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-white p-3 rounded-lg border border-slate-100">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    Manage Identified Risks ({risks.length})
                  </span>
                  <button
                    onClick={addRisk}
                    className="flex items-center gap-1 text-xs bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded font-semibold text-slate-700 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Risk
                  </button>
                </div>

                <div className="space-y-3">
                  {risks.map((risk) => (
                    <div
                      key={risk.id}
                      className="p-4 bg-white rounded-lg border border-slate-100 relative shadow-xs flex flex-col gap-2 group hover:border-slate-300 transition-colors"
                    >
                      <button
                        onClick={() => removeRisk(risk.id)}
                        className="absolute top-3 right-3 text-slate-400 hover:text-red-600 p-1 rounded-full hover:bg-slate-50 transition opacity-0 group-hover:opacity-100"
                        title="Delete risk"
                      >
                        <Trash className="w-4 h-4" />
                      </button>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Title</label>
                          <input
                            type="text"
                            value={risk.title}
                            onChange={(e) => updateRisk(risk.id, "title", e.target.value)}
                            placeholder="Risk Hazard Headline"
                            className="font-semibold text-slate-800 text-xs w-full bg-slate-50 px-2 py-1 rounded border-none outline-none focus:ring-1 focus:ring-secondary/20"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Severity</label>
                          <select
                            value={risk.severity}
                            onChange={(e) => updateRisk(risk.id, "severity", e.target.value)}
                            className="bg-slate-50 text-xs font-medium text-slate-700 px-2 py-1 rounded w-full border-none outline-none focus:ring-1 focus:ring-secondary/20"
                          >
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Description</label>
                        <textarea
                          value={risk.description}
                          onChange={(e) => updateRisk(risk.id, "description", e.target.value)}
                          placeholder="Brief explanation of why prioritize this action."
                          className="text-xs text-slate-600 bg-slate-50 p-2 rounded border-none outline-none focus:ring-1 focus:ring-secondary/20 h-16 resize-none w-full font-sans custom-scrollbar"
                        />
                      </div>
                    </div>
                  ))}
                  {risks.length === 0 && (
                    <div className="p-8 text-center bg-white rounded-lg border border-slate-100 text-slate-400 text-xs">
                      No risks identified in this session. All clear!
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Next Steps Mode */}
            {mode === "nextSteps" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-white p-3 rounded-lg border border-slate-100">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    Manage Tasks &amp; Next Steps ({nextSteps.length})
                  </span>
                  <button
                    onClick={addNextStep}
                    className="flex items-center gap-1 text-xs bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded font-semibold text-slate-700 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Task
                  </button>
                </div>

                <div className="space-y-3">
                  {nextSteps.map((ns) => (
                    <div
                      key={ns.id}
                      className="p-4 bg-white rounded-lg border border-slate-100 relative shadow-xs flex flex-col gap-2.5 group hover:border-slate-300 transition-colors"
                    >
                      <button
                        onClick={() => removeNextStep(ns.id)}
                        className="absolute top-2.5 right-2.5 text-slate-400 hover:text-red-600 p-1 rounded-full hover:bg-slate-50 transition opacity-0 group-hover:opacity-100"
                        title="Delete task"
                      >
                        <Trash className="w-4 h-4" />
                      </button>

                      <div>
                        <input
                          type="text"
                          value={ns.title}
                          onChange={(e) => updateNextStep(ns.id, "title", e.target.value)}
                          placeholder="Task Description"
                          className="font-medium text-slate-800 text-xs w-[90%] bg-slate-50 px-2 py-1.5 rounded border-none outline-none focus:ring-1 focus:ring-secondary/20 block"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Assignee</label>
                          <input
                            type="text"
                            value={ns.assignee}
                            onChange={(e) => updateNextStep(ns.id, "assignee", e.target.value)}
                            placeholder="Sarah Chen..."
                            className="bg-slate-50 text-xs px-2 py-1 rounded border-none w-full outline-none focus:ring-1 focus:ring-secondary/20"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Due Date</label>
                          <input
                            type="text"
                            value={ns.dueDate}
                            onChange={(e) => updateNextStep(ns.id, "dueDate", e.target.value)}
                            placeholder="Tomorrow"
                            className="bg-slate-50 text-xs px-2 py-1 rounded border-none w-full outline-none focus:ring-1 focus:ring-secondary/20"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Status</label>
                          <select
                            value={ns.status}
                            onChange={(e) => updateNextStep(ns.id, "status", e.target.value)}
                            className="bg-slate-50 text-xs px-1.5 py-1 rounded border-none w-full outline-none focus:ring-1 focus:ring-secondary/20"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                  {nextSteps.length === 0 && (
                    <div className="p-8 text-center bg-white rounded-lg border border-slate-100 text-slate-400 text-xs">
                      No action items specified yet. All caught up!
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Controls */}
          <div className="border-t border-slate-100 px-6 py-4 bg-slate-50 flex justify-end gap-2 text-sm select-none">
            <button
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 font-semibold text-white bg-slate-900 rounded-lg shadow-sm hover:bg-slate-800 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <Save className="w-4 h-4 text-slate-300" /> Save Modifications
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
