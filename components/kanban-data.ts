export type LeadSource = "instagram" | "voice-ai" | "website";

export interface LeadCard {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  source: LeadSource;
  notes?: string;
  createdAt: string;
  priority: "high" | "medium" | "low";
}

export interface KanbanColumn {
  id: string;
  title: string;
  cards: LeadCard[];
}

export const leadsData: KanbanColumn[] = [
  {
    id: "new-leads",
    title: "New Leads",
    cards: [
      {
        id: "lead-1",
        name: "Sarah Chen",
        email: "sarah.chen@techstart.io",
        phone: "+1 (415) 555-0123",
        company: "TechStart Inc.",
        source: "instagram",
        notes: "Interested in enterprise plan. Saw our ad on Instagram Reels.",
        createdAt: "2025-02-20T09:15:00Z",
        priority: "high",
      },
      {
        id: "lead-2",
        name: "Marcus Johnson",
        email: "marcus.j@voiceflow.ai",
        phone: "+1 (512) 555-0892",
        company: "VoiceFlow AI",
        source: "voice-ai",
        notes: "Called via Voice AI bot. Requested demo for team of 15.",
        createdAt: "2025-02-20T10:42:00Z",
        priority: "high",
      },
      {
        id: "lead-3",
        name: "Elena Rodriguez",
        email: "elena.r@creativestudio.com",
        source: "website",
        notes: "Filled contact form. Interested in creative agency package.",
        createdAt: "2025-02-20T11:28:00Z",
        priority: "medium",
      },
      {
        id: "lead-4",
        name: "David Park",
        email: "david.park@nexuslabs.co",
        phone: "+1 (206) 555-3341",
        company: "Nexus Labs",
        source: "instagram",
        notes: "DM'd from Instagram. Wants to discuss partnership opportunities.",
        createdAt: "2025-02-20T13:05:00Z",
        priority: "medium",
      },
    ],
  },
  {
    id: "followed-up",
    title: "Followed Up",
    cards: [
      {
        id: "lead-5",
        name: "Jennifer Walsh",
        email: "j.walsh@innovate.co",
        phone: "+1 (303) 555-6678",
        company: "Innovate Co.",
        source: "website",
        notes: "Sent follow-up email. Awaiting response on pricing tier.",
        createdAt: "2025-02-19T14:20:00Z",
        priority: "high",
      },
      {
        id: "lead-6",
        name: "Alex Thompson",
        email: "alex.t@startupgrid.io",
        source: "voice-ai",
        notes: "Left voicemail. Interested in API integration.",
        createdAt: "2025-02-19T16:45:00Z",
        priority: "medium",
      },
    ],
  },
  {
    id: "booked",
    title: "Booked",
    cards: [
      {
        id: "lead-7",
        name: "Rachel Kim",
        email: "rachel.kim@scaleup.com",
        phone: "+1 (650) 555-2234",
        company: "ScaleUp Solutions",
        source: "instagram",
        notes: "Demo scheduled for Feb 22, 2:00 PM PST.",
        createdAt: "2025-02-18T09:00:00Z",
        priority: "high",
      },
      {
        id: "lead-8",
        name: "Michael Torres",
        email: "m.torres@cloudnine.dev",
        phone: "+1 (718) 555-9012",
        company: "CloudNine Dev",
        source: "website",
        notes: "Onboarding call booked for Feb 23, 10:00 AM EST.",
        createdAt: "2025-02-18T11:30:00Z",
        priority: "high",
      },
      {
        id: "lead-9",
        name: "Olivia Bennett",
        email: "olivia@designhaus.studio",
        source: "voice-ai",
        notes: "Discovery call confirmed - Feb 24, 3:30 PM CST.",
        createdAt: "2025-02-17T15:20:00Z",
        priority: "medium",
      },
    ],
  },
];
