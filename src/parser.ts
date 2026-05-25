import { Briefing, TalkingPoint, Risk, NextStep } from "./types";
import { AVATARS } from "./data";

export function parseTranscriptLocal(text: string): Briefing {
  const lines = text.split("\n").map(l => l.trim());
  
  let title = "Extracted Team Sync Briefing";
  let date = "May 25, 2026";
  let time = "11:15 AM EST";
  let overview = "";
  
  const talkingPoints: TalkingPoint[] = [];
  const risks: Risk[] = [];
  const nextSteps: NextStep[] = [];
  
  let currentSection = "";
  let overviewLines: string[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    
    // Check headers
    if (line.toLowerCase().startsWith("title:")) {
      title = line.substring(6).trim();
      continue;
    }
    if (line.toLowerCase().startsWith("date:")) {
      date = line.substring(5).trim();
      continue;
    }
    if (line.toLowerCase().startsWith("time:")) {
      time = line.substring(5).trim();
      continue;
    }
    
    // Check section markers
    if (/overview:|summary:|abstract:/i.test(line)) {
      currentSection = "overview";
      const rest = line.replace(/overview:|summary:|abstract:/i, "").trim();
      if (rest) overviewLines.push(rest);
      continue;
    }
    if (/discussion|points|talking|agenda/i.test(line) && line.endsWith(":")) {
      currentSection = "talkingPoints";
      continue;
    }
    if (/risks|threats|vulnerabilities/i.test(line) && line.endsWith(":")) {
      currentSection = "risks";
      continue;
    }
    if (/action|steps|directives|todo/i.test(line) && line.endsWith(":")) {
      currentSection = "nextSteps";
      continue;
    }
    
    // Parse based on active section
    if (currentSection === "overview") {
      if (line.endsWith(":")) {
        // Section might have ended
        currentSection = "";
      } else {
        overviewLines.push(line);
      }
    }
    
    // Bullet / points patterns
    if (currentSection === "talkingPoints") {
      const match = line.match(/^(\d+)\.\s*(.*?)(?::\s*(.*))?$/);
      if (match) {
        talkingPoints.push({
          id: `tp-ext-${Date.now()}-${indexGenerator()}`,
          title: match[2].trim(),
          description: match[3]?.trim() || "Discussed key parameters and team feedback loops."
        });
      } else if (line.startsWith("-") || line.startsWith("*")) {
        talkingPoints.push({
          id: `tp-ext-${Date.now()}-${indexGenerator()}`,
          title: line.replace(/^[\s-*]+/, "").trim(),
          description: "Details discussed in the project sync review session."
        });
      }
    }
    
    if (currentSection === "risks") {
      if (line.startsWith("-") || line.startsWith("*")) {
        const cleanLine = line.replace(/^[\s-*]+/, "");
        const parts = cleanLine.split(":");
        const isHigh = cleanLine.toLowerCase().includes("high");
        risks.push({
          id: `risk-ext-${Date.now()}-${indexGenerator()}`,
          title: parts[0].trim(),
          description: parts[1]?.trim() || "Requires prioritised review to prevent team bottlenecks.",
          severity: isHigh ? "high" : "medium"
        });
      }
    }
    
    if (currentSection === "nextSteps") {
      if (line.startsWith("-") || line.startsWith("*")) {
        const cleanLine = line.replace(/^[\s-*]+/, "");
        const parts = cleanLine.split(".");
        const taskText = parts[0].trim();
        let assignee = "Alex (You)";
        let avatarUrl = AVATARS.you;
        
        if (cleanLine.toLowerCase().includes("sarah")) {
          assignee = "Sarah Chen";
          avatarUrl = AVATARS.sarah;
        } else if (cleanLine.toLowerCase().includes("mark")) {
          assignee = "Mark Thompson";
          avatarUrl = AVATARS.mark;
        }
        
        nextSteps.push({
          id: `ns-ext-${Date.now()}-${indexGenerator()}`,
          title: taskText,
          assignee,
          dueDate: "Tomorrow",
          status: "Pending",
          avatarUrl
        });
      }
    }
  }
  
  // Clean fallback values if things aren't fully extracted
  if (overviewLines.length > 0) {
    overview = overviewLines.join(" ");
  } else {
    overview = "Summary of sync discussions focussing on architecture, student feedback, or critical requirements milestones.";
  }
  
  if (talkingPoints.length === 0) {
    talkingPoints.push(
      { id: "tp-f1", title: "Key Agenda Assessment", description: "Aligned team objectives with core product milestones." },
      { id: "tp-f2", title: "Resource Alignment", description: "Assessed developer workloads and integration bottlenecks." },
      { id: "tp-f3", title: "Target Rollout Schedule", description: "Determined next milestone timeline for compliance review." }
    );
  }
  
  if (risks.length === 0) {
    risks.push({
      id: "risk-f1",
      title: "Integration Latency Overhead",
      description: "Potential slips in response bounds if cloud configurations are misaligned.",
      severity: "high"
    });
  }
  
  if (nextSteps.length === 0) {
    nextSteps.push({
      id: "ns-f1",
      title: "Consolidate sync notes and review board timeline",
      assignee: "Alex (You)",
      dueDate: "Tomorrow",
      status: "Pending",
      avatarUrl: AVATARS.you
    });
  }
  
  // Random banner selection
  const randNum = Math.floor(Math.random() * 3) + 1;
  const covers = [
    "https://lh3.googleusercontent.com/aida/ADBb0ui8kJXKUJrJ0elhNe_c8FdUJC4FHRDsbbf0y-vwfOMtUlSfMaMTF7eQ1ULWGwX0YPs72sHS4cfugdKWKS2wpNhs8HuMdktYju6ROAqCAlQIvHnTtRRBxdhn343P9DUhc67Ah4kGCl_AQRRWhB0l3TlswyL--8RUF9RKPCZWsgNXE7DQXFxVNRihG8kWL5hARFtJNyMK3BhHg_fK_nIAAcRapKR1wOn8BRAVC10_eKDeNWFcjfyWogZ0QA",
    "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800"
  ];
  
  return {
    id: `extracted-${Date.now()}`,
    title,
    date,
    time,
    overview,
    talkingPoints,
    risks,
    nextSteps,
    coverImageUrl: covers[randNum - 1]
  };
}

let seed = 0;
function indexGenerator() {
  return seed++;
}
