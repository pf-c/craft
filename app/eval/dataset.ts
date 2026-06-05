export type EvalPrompt = {
  id: string
  category: "real" | "edge"
  edgeType?: "vague" | "conflicting" | "underspecified" | "contradictory" | "missing_entity"
  prompt: string
}

export const EVAL_DATASET: EvalPrompt[] = [
  // ── 10 Real Product Prompts ─────────────────────────────────────────────
  {
    id: "real_01",
    category: "real",
    prompt:
      "Build a CRM with login, contacts, deals pipeline, activity feed, and admin analytics dashboard. Admins can manage users.",
  },
  {
    id: "real_02",
    category: "real",
    prompt:
      "Build a learning management system with courses, lessons, quizzes, student progress tracking, and instructor dashboard.",
  },
  {
    id: "real_03",
    category: "real",
    prompt:
      "Build a SaaS booking platform with calendar, service listings, customer profiles, payments via Stripe, and email notifications.",
  },
  {
    id: "real_04",
    category: "real",
    prompt:
      "Build a project management tool with workspaces, boards, tasks, comments, file attachments, and team roles.",
  },
  {
    id: "real_05",
    category: "real",
    prompt:
      "Build an e-commerce marketplace with product listings, cart, checkout, seller dashboard, buyer profiles, and order tracking.",
  },
  {
    id: "real_06",
    category: "real",
    prompt:
      "Build a healthcare patient portal with appointments, medical records, doctor profiles, prescription history, and billing.",
  },
  {
    id: "real_07",
    category: "real",
    prompt:
      "Build a real estate platform with property listings, agent profiles, search filters, saved properties, and inquiry forms.",
  },
  {
    id: "real_08",
    category: "real",
    prompt:
      "Build a HR management system with employee profiles, leave requests, payroll, performance reviews, and org chart.",
  },
  {
    id: "real_09",
    category: "real",
    prompt:
      "Build a restaurant management app with menu builder, table reservations, orders, kitchen display, and revenue reports.",
  },
  {
    id: "real_10",
    category: "real",
    prompt:
      "Build a social network for developers with profiles, posts, code snippets, follow system, notifications, and trending feed.",
  },

  // ── 10 Edge Cases ───────────────────────────────────────────────────────
  {
    id: "edge_01",
    category: "edge",
    edgeType: "vague",
    prompt: "Build me an app.",
  },
  {
    id: "edge_02",
    category: "edge",
    edgeType: "vague",
    prompt: "I need a platform for my business.",
  },
  {
    id: "edge_03",
    category: "edge",
    edgeType: "conflicting",
    prompt:
      "Build a completely free app where all features require a paid subscription. Users should get everything for free but also pay for premium.",
  },
  {
    id: "edge_04",
    category: "edge",
    edgeType: "conflicting",
    prompt:
      "Build a private app only I can access but also a public marketplace anyone can use without login.",
  },
  {
    id: "edge_05",
    category: "edge",
    edgeType: "underspecified",
    prompt: "Social platform.",
  },
  {
    id: "edge_06",
    category: "edge",
    edgeType: "underspecified",
    prompt: "Dashboard with analytics.",
  },
  {
    id: "edge_07",
    category: "edge",
    edgeType: "contradictory",
    prompt:
      "Build an app where regular users can manage and delete other users and also admins have no special permissions.",
  },
  {
    id: "edge_08",
    category: "edge",
    edgeType: "contradictory",
    prompt:
      "Build a read-only app where users can create, edit, and delete everything.",
  },
  {
    id: "edge_09",
    category: "edge",
    edgeType: "missing_entity",
    prompt: "Build an analytics dashboard that shows all the important metrics.",
  },
  {
    id: "edge_10",
    category: "edge",
    edgeType: "missing_entity",
    prompt: "Build a notification system with alerts and a settings page.",
  },
]