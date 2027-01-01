import {
  filterPublicHrefs,
  isDemoPublic,
  isModulePublic,
} from "@/config/site-visibility";

import type {
  CarouselSlide,
  CompanyStat,
  HubCard,
  LifecycleStage,
  PipelineStep,
  Workspace,
} from "./types";

export const COMPANY_STATS: CompanyStat[] = [
  {
    value: 10,
    suffix: "+",
    label: "Years trusted by Critical Operations",
    icon: "calendar",
  },
  {
    value: 4,
    label: "Regional offices across ASEAN & Middle East",
    icon: "building",
  },
  {
    value: 4,
    label: "Domains – automation, IoT, physical security & cyber security",
    icon: "layers",
  },
];

export const PLATFORM_INTRO = {
  eyebrow: "INTRO",
  title: "Unified Operations Platform",
  subtitle: "For AI Security & Control",
};

export const INCIDENT_LIFECYCLE: LifecycleStage[] = [
  {
    step: "01",
    label: "Detect",
    description: "Approved sensor, AI or operator event enters the platform.",
    outcome: "Fewer missed signals — triage starts in one place.",
    modules: [
      { label: "Alarm policies", href: "/platform/automation" },
      { label: "Connector flows", href: "/demo/connectors" },
      { label: "Operations workspace", href: "/platform/operations" },
    ],
  },
  {
    step: "02",
    label: "Understand",
    description: "Policy, maps, video and twin context shape the picture.",
    outcome: "Full site context before anyone moves.",
    modules: [
      { label: "Assets & video", href: "/platform/assets-video" },
      { label: "Floor Plan Studio", href: "/demo/floor-plan" },
      { label: "Aura assistant", href: "/demo/aura" },
    ],
  },
  {
    step: "03",
    label: "Respond",
    description: "Operators and field teams follow controlled procedures.",
    outcome: "Clear handoffs — SOPs without custom development.",
    modules: [
      { label: "SOS response", href: "/demo/sos" },
      { label: "Response policy", href: "/demo/sos-settings" },
      { label: "Guided Response", href: "/demo/guided-response" },
      { label: "Field operations", href: "/platform/field" },
    ],
  },
  {
    step: "04",
    label: "Prove",
    description: "Evidence, reports and closure land in the record.",
    outcome: "Audit-ready closure with a durable trail.",
    modules: [
      { label: "Intelligence & evidence", href: "/platform/intelligence" },
      { label: "Communications", href: "/demo/communications" },
      { label: "Administration", href: "/platform/administration" },
    ],
  },
];

export const OPERATING_STEPS: PipelineStep[] = INCIDENT_LIFECYCLE.map(
  ({ step, label, description }) => ({ step, label, description }),
);

export const OPERATING_SUPPORT = [
  {
    title: "People",
    description: "Control room, field responder, supervisor",
  },
  {
    title: "Context",
    description: "Location, camera, incident and current state",
  },
  {
    title: "Governance",
    description: "Permissions, revisions and durable records",
  },
] as const;

export const WORKSPACES: Workspace[] = [
  {
    name: "Operations",
    capabilities:
      "Dashboard, Incidents, Response Operations, threat posture",
    slug: "operations",
    summary: "Start the shift with what needs attention.",
    outcome: "One queue — every operator knows what needs attention next.",
  },
  {
    name: "Assets & video",
    capabilities:
      "Digital Twins, Camera Wall, Object Wizard, AI Appliances, VMS",
    slug: "assets-video",
    summary: "Give every asset an operational address.",
    outcome: "Full site context before anyone moves.",
  },
  {
    name: "Automation",
    capabilities:
      "Alarm Policies, SOPs, Guided Response, Connector Flows, Scheduler",
    slug: "automation",
    summary: "Turn approved events into controlled procedures.",
    outcome: "Fewer false positives — SOPs without custom development.",
  },
  {
    name: "Intelligence & evidence",
    capabilities:
      "Alarm Analytics, Aura, Cases & Evidence, protected files",
    slug: "intelligence",
    summary: "Ask questions and keep the investigation connected.",
    outcome: "Investigations stay tied to the incident record.",
  },
  {
    name: "Field operations",
    capabilities:
      "Patrols, tasks, briefings, communications, SOS and handover",
    slug: "field",
    summary: "A field workspace built around the shift.",
    outcome: "Control room and field share one operational picture.",
  },
  {
    name: "Administration & assurance",
    capabilities:
      "Identities, access, readiness, audit, branding and deployment",
    slug: "administration",
    summary: "Make readiness and review part of the operation.",
    outcome: "Readiness and audit evidence by default.",
  },
];

export const SOS_CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    step: "01",
    title: "Request help",
    description:
      "A field officer opens SOS, describes the situation and chooses the nearby building.",
    image: "/platform/carousel/sos-01-request.webp",
    alt: "SOS request form with location and situation description",
  },
  {
    step: "02",
    title: "Control room review",
    description:
      "The operator reviews the requestor, building, message and acknowledgement target.",
    image: "/platform/carousel/sos-02-control-room.webp",
    alt: "Control room SOS acknowledgement workspace",
  },
  {
    step: "03",
    title: "Dispatch responders",
    description:
      "Review the nearby roster, select responders and send the offer with clear intent.",
    image: "/platform/carousel/sos-03-dispatch.webp",
    alt: "SOS dispatch roster and responder selection",
  },
  {
    step: "04",
    title: "Responder decision",
    description:
      "The responder inspects location context and accepts or declines the emergency offer.",
    image: "/platform/carousel/sos-04-responder.webp",
    alt: "Mobile responder SOS acceptance screen",
  },
  {
    step: "05",
    title: "Team visibility",
    description:
      "The console map displays the requestor and accepted responder in shared context.",
    image: "/platform/carousel/sos-05-team-map.webp",
    alt: "Console map showing SOS team locations",
  },
  {
    step: "06",
    title: "Field report & closure",
    description:
      "Record actions, observations and requestor condition — then review the shared timeline.",
    image: "/platform/carousel/sos-06-report.webp",
    alt: "SOS field report and response timeline",
  },
];

export const PILOT_STEPS = [
  {
    step: "01",
    title: "Choose one area",
    description: "A meaningful industrial pilot",
  },
  {
    step: "02",
    title: "Choose three events",
    description: "A focused, qualified integration scope",
  },
  {
    step: "03",
    title: "Agree the proof",
    description: "Observed response and measured effort",
  },
] as const;

export const HUB_EXPERIENCE_CARDS: HubCard[] = [
  {
    slug: "floor-plan",
    number: "01",
    title: "Floor Plan Studio",
    description:
      "Build 2D plans, see 3D geometry, and place devices in one spatial view.",
    outcome: "Every device placed with spatial context operators can trust.",
    href: "/demo/floor-plan",
  },
  {
    slug: "sos",
    number: "02",
    title: "SOS response",
    description:
      "From field request through dispatch, arrival and recorded closure.",
    outcome: "Field request to accountable closure — one thread.",
    href: "/demo/sos",
  },
  {
    slug: "sos-settings",
    number: "03",
    title: "Response policy",
    description:
      "Visual planner, coverage presets, timing limits and revision history.",
    outcome: "Coverage rules operators can defend in review.",
    href: "/demo/sos-settings",
  },
  {
    slug: "guided-response",
    number: "04",
    title: "Guided Response",
    description:
      "Branching field guides with evidence requirements and publish review.",
    outcome: "Branching SOPs with evidence — not paper checklists.",
    href: "/demo/guided-response",
  },
  {
    slug: "connectors",
    number: "05",
    title: "Connector workflows",
    description:
      "MQTT, device mapping and integration paths for industrial telemetry.",
    outcome: "Telemetry into governed workflows — not another silo.",
    href: "/demo/connectors",
  },
  {
    slug: "aura",
    number: "06",
    title: "Aura assistant",
    description:
      "Ask operational questions, inspect grounded sources and governed knowledge.",
    outcome: "Answers grounded in sources your organization approves.",
    href: "/demo/aura",
  },
  {
    slug: "communications",
    number: "07",
    title: "Communications",
    description:
      "Direct and group messages, video calls and field continuity when connectivity changes.",
    outcome: "Context preserved when connectivity changes.",
    href: "/demo/communications",
  },
];

export const HUB_SOLUTION_CARDS: HubCard[] = [
  {
    slug: "perimeter-intrusion",
    number: "01",
    title: "Perimeter intrusion",
    description: "Fence alarm during a night shift — verify, respond, record.",
    href: "/solutions/perimeter-intrusion",
  },
  {
    slug: "responder-sos",
    number: "02",
    title: "Responder SOS",
    description: "Field worker requests urgent help with full team visibility.",
    href: "/solutions/responder-sos",
  },
  {
    slug: "restricted-area",
    number: "03",
    title: "Restricted area",
    description: "Door event near a sensitive asset needs a quick decision.",
    href: "/solutions/restricted-area",
  },
  {
    slug: "field-offline",
    number: "04",
    title: "Field offline",
    description:
      "Temporary network interruption — retain work, sync and confirm.",
    href: "/solutions/field-offline",
  },
];

export const HUB_PLATFORM_LINKS: HubCard[] = WORKSPACES.map(
  ({ slug, name, capabilities, outcome }, index) => ({
    slug,
    number: String(index + 1).padStart(2, "0"),
    title: name,
    description: capabilities,
    outcome,
    href: `/platform/${slug}`,
  }),
);

export function getPublicHubExperienceCards(): HubCard[] {
  return HUB_EXPERIENCE_CARDS.filter((card) => isDemoPublic(card.slug));
}

export function getPublicHubPlatformLinks(): HubCard[] {
  return HUB_PLATFORM_LINKS.filter((card) => isModulePublic(card.slug));
}

export function getPublicIncidentLifecycle(): LifecycleStage[] {
  return INCIDENT_LIFECYCLE.map((stage) => ({
    ...stage,
    modules: filterPublicHrefs(stage.modules),
  }));
}
