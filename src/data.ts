import { Briefing } from "./types";

export const AVATARS = {
  sarah: "https://lh3.googleusercontent.com/aida-public/AB6AXuB0udWcRPLoN1GAXpxscrg2Mtj9kQ3hwkKDxyV5BV7lWRZV9otfNo2ocPuh4tE4Vtg2gu1zX9UJvIkTAsmcb_9Q1RPPAib7aXA7ZjR-G222tp3VWriJrHkQ2TfxxOtYysxHBAb3rP7IvYm_Qar0eG1hPPnq3c819GZnl_XQvPo7DKO4fKXa22atzFVqela0u8JJ9a6QSL8NVe-psToRLQZKW2a1OlQVd6OU4BV5pj1v7J78f2vFsABXi-cYn--sablDCYX6VWJISwQ",
  mark: "https://lh3.googleusercontent.com/aida-public/AB6AXuCCgfLm_QxW5Lr4wLJha9gdnChHHRUpL5gT6TGIrH54WKN1TI1erQQdwZ-YbdzJERZGRkjbjShXOf1-ZW5vT-gH_vn5OT6RkiY6gafhwONE_A79HGlCFnr99oJnmmRwROvJYcUByzVwJwm17X3GeGJbPFm5wODZtWFOzHpZyBriggg4_5vProlA07B4EoIQulnCqxMJnG7kA-wAy32mIISICHwFTSx02REb9LapgFX1Gk1aEPXA0XprWQIGWCgdCQYVidVa982pfrI",
  alex: "https://lh3.googleusercontent.com/aida-public/AB6AXuDyKiYGzz2s-P7KOpEDQt829r0k4qAE39QpkGsum0daotr81Lx01i-gLz202VST2aoc9ZjtjULd5heAhBSNN3ffjC394R4olLVZ8mMC0cg1VH3BXdMatztxBu4qHu6HXrVKlmQvTjDsghkme_ce1-DT0vABJZY5vHlrwoO1X0LpBzyAr_NGn8IP0HA_DX7DqyWRCqCHl1tnUOUJe_IhKKk_PijiN5UHJszAoPnfUCrT2Bf31RE4S07IZqzt7UdYOax1AAlIs325TVc",
  you: "https://lh3.googleusercontent.com/aida-public/AB6AXuBmOsCRtUqleHRtGJ46KXajdDgzuUPBUyH7HKCZ1yETb9sIvdFfJZDolyIEgd5k7CTT3ej6DoggNyVedx8lRd8DNCIVaGcKWlWm9ZjnC1msInkXGYlDzJNT-4qOvfGjgotBSMRmCPKkR-w0-ccEkeyRsg0k_z-SOzh16XwCBEBCPuVA-bdd55z0UeSGK2M_UeNzk_au1WShZ_0az_wVxdMGDHD9hkuUsvdFUuMpZsYLcsofkGVqe3HtlSTzmqoFyJdpFT_Ta2NC4xw"
};

export const INITIAL_BRIEFINGS: Briefing[] = [
  {
    id: "pedagogy-team-sync",
    title: "Pedagogy Team Sync: Interactive Module Integration",
    date: "October 24, 2023",
    time: "2:00 PM - 3:30 PM EST",
    coverImageUrl: "https://lh3.googleusercontent.com/aida/ADBb0ui8kJXKUJrJ0elhNe_c8FdUJC4FHRDsbbf0y-vwfOMtUlSfMaMTF7eQ1ULWGwX0YPs72sHS4cfugdKWKS2wpNhs8HuMdktYju6ROAqCAlQIvHnTtRRBxdhn343P9DUhc67Ah4kGCl_AQRRWhB0l3TlswyL--8RUF9RKPCZWsgNXE7DQXFxVNRihG8kWL5hARFtJNyMK3BhHg_fK_nIAAcRapKR1wOn8BRAVC10_eKDeNWFcjfyWogZ0QA",
    overview: "Today's session focuses on finalizing the deployment roadmap for the AI-driven interactive modules within the primary curriculum. We will review student engagement data from the beta group and address technical hurdles in LMS integration before the Phase 2 rollout. High precision is required as we move toward the final approval cycle.",
    talkingPoints: [
      {
        id: "tp-1",
        title: "Student Retention Metrics",
        description: "Discuss the 15% increase in engagement observed during the initial alpha testing of the gamified quiz modules."
      },
      {
        id: "tp-2",
        title: "LMS API Bottlenecks",
        description: "Address the latency issues reported by the engineering team regarding the real-time feedback loop between student inputs and the dashboard."
      },
      {
        id: "tp-3",
        title: "Stakeholder Approval Window",
        description: "Confirm the final sign-off date with the Pedagogy Board to ensure we meet the Q4 production deadline."
      }
    ],
    risks: [
      {
        id: "risk-1",
        title: "Deployment Delays",
        description: "Potential 2-week slip in the module rollout if API stability isn't achieved by Friday.",
        severity: "high"
      },
      {
        id: "risk-2",
        title: "Budget Variance",
        description: "Current cloud compute usage for AI inferences is trending 8% above original projections.",
        severity: "medium"
      },
      {
        id: "risk-3",
        title: "User Privacy Concern",
        description: "Pending legal review of the anonymization protocols for shared student data modules.",
        severity: "low"
      }
    ],
    nextSteps: [
      {
        id: "ns-1",
        title: "Finalize API documentation for LMS integration",
        assignee: "Sarah Chen",
        dueDate: "Tomorrow",
        status: "Pending",
        avatarUrl: AVATARS.sarah
      },
      {
        id: "ns-2",
        title: "Review Q3 student feedback survey results",
        assignee: "Mark Thompson",
        dueDate: "Oct 26",
        status: "Pending",
        avatarUrl: AVATARS.mark
      },
      {
        id: "ns-3",
        title: "Update project roadmap slides for board review",
        assignee: "Alex (You)",
        dueDate: "Completed",
        status: "Completed",
        avatarUrl: AVATARS.you
      }
    ],
    isActive: true
  },
  {
    id: "q3-architecture-refactor",
    title: "Q3 Architecture Alignment: Spanner Database Transition",
    date: "November 12, 2023",
    time: "10:00 AM - 11:30 AM PST",
    coverImageUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=800",
    overview: "This briefing outlines the architectural strategy for migrating key legacy modules to our new high-throughput Cloud Spanner cluster. We aim to achieve global consensus on transaction locks, read scalability, and secondary indexing patterns to prevent latency overhead.",
    talkingPoints: [
      {
        id: "tp-4",
        title: "Spanner Schema Design",
        description: "Review interleaved table structures to ensure parent-child relationships are cluster-localized for optimal lock execution."
      },
      {
        id: "tp-5",
        title: "Read-Only Multi-region Replicas",
        description: "Evaluate stale read configuration (up to 15 seconds lag) to offset multi-regional cross-continental latency."
      },
      {
        id: "tp-6",
        title: "Fallback Storage Engine",
        description: "Maintain temporary local replica synchronization as a rollback strategy during dynamic DNS cutover."
      }
    ],
    risks: [
      {
        id: "risk-4",
        title: "Deadlock on Parent Transactions",
        description: "Concurrent updates during busy batch schedules may cascade locking deadlocks down to student records.",
        severity: "high"
      },
      {
        id: "risk-5",
        title: "Over-Provisioning Storage Cost",
        description: "Spanner nodes scale exponentially. Miscalculating regional overhead could trigger 20% billing surges.",
        severity: "medium"
      }
    ],
    nextSteps: [
      {
        id: "ns-4",
        title: "Synthesize mock traffic benchmarks",
        assignee: "Marcus Thompson",
        dueDate: "Next Monday",
        status: "Pending",
        avatarUrl: AVATARS.mark
      },
      {
        id: "ns-5",
        title: "Verify secondary index bounds",
        assignee: "Sarah Chen",
        dueDate: "Nov 15",
        status: "Completed",
        avatarUrl: AVATARS.sarah
      }
    ]
  },
  {
    id: "marketing-rollout-strategy",
    title: "Marketing Sync: Global Interactive Learning Branding",
    date: "December 02, 2023",
    time: "4:00 PM - 5:00 PM EST",
    coverImageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800",
    overview: "Preparing public launch statements, social validation blueprints, and enterprise customer slides for the visual release of our gamified student dashboards.",
    talkingPoints: [
      {
        id: "tp-7",
        title: "Brand Voice Alignment",
        description: "Consolidate messaging definitions to appeal directly to state education boards and corporate training leads."
      },
      {
        id: "tp-8",
        title: "High-Res Dashboard Animations",
        description: "Build micro-video walkthroughs showing real student interactions to showcase on landing pages."
      },
      {
        id: "tp-9",
        title: "Press Embargo Schedule",
        description: "Coordinate with tech publication partners for simultaneous Q4 feature reveals."
      }
    ],
    risks: [
      {
        id: "risk-6",
        title: "Copy Clearance Delay",
        description: "Awaiting legal compliance signs on trademarked terms, potentially delaying local campaigns by several days.",
        severity: "low"
      }
    ],
    nextSteps: [
      {
        id: "ns-6",
        title: "Finalize high-res render walkthrough video",
        assignee: "Alex (You)",
        dueDate: "Nov 30",
        status: "Pending",
        avatarUrl: AVATARS.you
      }
    ]
  }
];

export const DEMO_TRANSCRIPTS = [
  {
    label: "Demo 1: Pedagogy Sync Transcript",
    text: `Meeting Notes - October 24, 2023 - Project Alpha Sync
Title: Pedagogy Team Sync: Interactive Module Integration
Time: 2:00 PM - 3:30 PM EST
Participants: Sarah Chen, Mark Thompson, Alex, Marcus

OVERVIEW:
Today's session focuses on finalizing the deployment roadmap for the AI-driven interactive modules within the primary curriculum. We will review student engagement data from the beta group and address technical hurdles in LMS integration before the Phase 2 rollout. High precision is required as we move toward the final approval cycle.

DISCUSSION POINTS:
1. Student Retention Metrics: We noticed a massive 15% increase in engagement during the initial alpha testing of our gamified quiz modules. This tells us the interactive approach is definitely working.
2. LMS API Bottlenecks: Major performance concerns were highlighted by Marcus's engineering team regarding the real-time feedback loops between student inputs and the main dashboard. The current API latencies are unacceptable and must be optimised.
3. Stakeholder Approval Window: We need to coordinate the final sign-off date with the Pedagogy Board. Meeting this deadline is absolutely critical to guarantee our Q4 production launch.

IDENTIFIED RISKS:
- Deployment Delays (HIGH): If we can't achieve API stability by Friday, the rollout schedule could slip by at least two weeks. This is our number one threat.
- Budget Variance (MEDIUM): Cloud compute costs for AI inferences are trending 8% higher than our initial estimates. We need to monitor usage trends and optimization strategies.
- User Privacy Concern (LOW): There are pending legal clearances for the anonymization protocols used in shared student modules. We must ensure fully sandboxed compliance.

ACTION ITEMS:
- Finalize API documentation for LMS integration. This goes to Sarah Chen, target is Tomorrow (Pending status).
- Review Q3 student feedback survey results. Let's have Mark Thompson tackle this by October 26th.
- Update project roadmap slides for board review. Alex completed this earlier today (status: Completed).`
  },
  {
    label: "Demo 2: Security & Authentication Design Session",
    text: `Meeting Transcript - Security & Access Review
Title: Enterprise Security Sync: OAuth & Row-Level Filtering
Date: May 24, 2026
Time: 9:00 AM - 10:15 AM EST
Attendees: Sarah, David, Alex

ABSTRACT:
This call focuses on addressing enterprise single sign-on (SSO) vulnerabilities and structuring Firestore security rules to support complex tenant-oriented row-level filtering. 

MAIN KEYNOTES:
1. Multi-Tenant Partitioning: We must separate customer data so that absolute security isolation is guaranteed. Each partner's metadata will live in sub-collections with strict validation constraints.
2. Federated OAuth Integrations: We are shifting to Google authentication exclusively. This minimizes login passwords management overhead and reduces phishing risk profiles.
3. Token Life Span Optimisations: Discussed reducing JWT token lifespans to 15 minutes with rolling refresh tokens to protect active terminal sessions.

POTENTIAL THREATS:
- Token Hijack Vulnerability (HIGH): If refresh tokens aren't safely persisted in HTTP-only HTTP cookies, malicious scripts can capture active user IDs.
- Schema Migration Downtime (MEDIUM): Migrating active records without locking writes could create transient validation failures during live production updates.

DIRECTIVES:
- Audit secure cookie parameters for federation logic. Assigned to Sarah Chen, due Tomorrow.
- Run database stress-tests during token refreshes. Assigned to David, due by May 28.`
  }
];
