/**
 * Centralized Deployment & Demo Redirect Registry for saivikas.work
 *
 * Updating `liveDemoUrl` for any entry in this registry immediately routes all
 * project cards, case-study CTAs, and `/go/:slug` redirect endpoints to the
 * live microservice container or subdomain without touching component code.
 */

export type DeploymentStatusBadge =
  | 'LIVE_DEMO'
  | 'SANDBOX_READY'
  | 'REPO_CHECKPOINT'
  | 'PRIVATE_NDA';

export interface DeploymentEntry {
  id: string;
  projectSlug: string;
  redirectSlug: string;
  redirectPath: string;
  tier: 'TIER_1_FLAGSHIP' | 'TIER_2_BUILD';
  title: string;
  status: DeploymentStatusBadge;
  badgeLabel: string;
  badgeSubtext?: string;
  liveDemoUrl: string;
  githubUrl: string;
  caseStudyPath: string;
  ctaLabel: string;
  secondaryCtaLabel?: string;
  containerService?: string;
  defaultPort?: number;
}

export const DEPLOYMENT_REGISTRY: Record<string, DeploymentEntry> = {
  'autonomous-course-engine': {
    id: 'autonomous-course-engine',
    projectSlug: 'autonomous-course-engine',
    redirectSlug: 'course-engine',
    redirectPath: '/go/course-engine',
    tier: 'TIER_1_FLAGSHIP',
    title: 'Multi-Tenant Autonomous Course Generation & Pedagogical Eval Engine',
    status: 'SANDBOX_READY',
    badgeLabel: 'PRODUCTION_ARCHITECTURE',
    badgeSubtext: 'NDA-Safe Interactive Sandbox Coming Soon',
    liveDemoUrl: '', // Populate with live container URL (e.g., https://course-engine.saivikas.work)
    githubUrl: 'https://github.com/kee1bo',
    caseStudyPath: '/projects/autonomous-course-engine',
    ctaLabel: 'View Architecture & Demo →',
    secondaryCtaLabel: 'System Specification',
    containerService: 'course-engine-orchestrator',
    defaultPort: 8001,
  },
  'realtime-voice-cx-agent': {
    id: 'realtime-voice-cx-agent',
    projectSlug: 'realtime-voice-cx-agent',
    redirectSlug: 'voice-cx',
    redirectPath: '/go/voice-cx',
    tier: 'TIER_1_FLAGSHIP',
    title: 'Low-Latency Cascaded Telephony CX Agent (STT → RAG → LLM → TTS)',
    status: 'LIVE_DEMO',
    badgeLabel: 'LIVE_ARCHITECTURE_DEMO',
    badgeSubtext: '<350ms TTFT Streaming Pipeline',
    liveDemoUrl: '', // Populate with live WebSocket/SSE demo URL (e.g., https://voice-cx.saivikas.work)
    githubUrl: 'https://github.com/kee1bo',
    caseStudyPath: '/projects/realtime-voice-cx-agent',
    ctaLabel: 'Launch Live Deployment →',
    secondaryCtaLabel: 'System Specification',
    containerService: 'voice-cx-gateway',
    defaultPort: 8002,
  },
  'reservoir-evergreen-analytics': {
    id: 'reservoir-evergreen-analytics',
    projectSlug: 'reservoir-evergreen-analytics',
    redirectSlug: 'reservoir',
    redirectPath: '/go/reservoir',
    tier: 'TIER_1_FLAGSHIP',
    title:
      'Reservoir: Agentic Financial Reconciliation & Evergreen-Fund Analytical Engine',
    status: 'SANDBOX_READY',
    badgeLabel: 'PRODUCTION_ARCHITECTURE',
    badgeSubtext: 'Bitemporal Cutoff + 28-Digit Decimal Engine',
    liveDemoUrl: '', // Populate with live container URL (e.g., https://reservoir.saivikas.work)
    githubUrl: 'https://github.com/kee1bo',
    caseStudyPath: '/projects/reservoir-evergreen-analytics',
    ctaLabel: 'Launch Live Deployment →',
    secondaryCtaLabel: 'System Specification',
    containerService: 'reservoir-api-worker',
    defaultPort: 8070,
  },
  'altium-evergreen-funds': {
    id: 'altium-evergreen-funds',
    projectSlug: 'altium-evergreen-funds',
    redirectSlug: 'evergreen-funds',
    redirectPath: '/go/evergreen-funds',
    tier: 'TIER_1_FLAGSHIP',
    title:
      'Altium: Dual-Sided Evergreen Fund Research, Playbook & Tender-Offer Network',
    status: 'LIVE_DEMO',
    badgeLabel: 'LIVE_ARCHITECTURE_DEMO',
    badgeSubtext: 'Advisor & Fund Dual-Workspace Network',
    liveDemoUrl: '', // Populate with live container URL (e.g., https://altium.saivikas.work)
    githubUrl: 'https://github.com/kee1bo',
    caseStudyPath: '/projects/altium-evergreen-funds',
    ctaLabel: 'Launch Live Deployment →',
    secondaryCtaLabel: 'System Specification',
    containerService: 'altium-evergreen-server',
    defaultPort: 4310,
  },
  'first-principles-slm-compression': {
    id: 'first-principles-slm-compression',
    projectSlug: 'first-principles-slm-compression',
    redirectSlug: 'slm-csa2',
    redirectPath: '/go/slm-csa2',
    tier: 'TIER_1_FLAGSHIP',
    title:
      'First-Principles 21M PyTorch Transformer & SLM Compression R&D (BPE vs. Entropy Patching + KV-Cache Reuse)',
    status: 'REPO_CHECKPOINT',
    badgeLabel: 'CHECKPOINTED_REPO_AND_DEMO',
    badgeSubtext: '21M BPE Baseline Shipped • KV Reuse + Entropy R&D',
    liveDemoUrl: '', // Populate with FastAPI inference container URL (e.g., https://slm.saivikas.work)
    githubUrl: 'https://github.com/kee1bo',
    caseStudyPath: '/projects/first-principles-slm-compression',
    ctaLabel: 'Launch Live Deployment →',
    secondaryCtaLabel: 'Architecture & Checkpoints',
    containerService: 'slm-csa2-inference',
    defaultPort: 8003,
  },
  'hierarchical-rl-quant-engine': {
    id: 'hierarchical-rl-quant-engine',
    projectSlug: 'hierarchical-rl-quant-engine',
    redirectSlug: 'quant-rl',
    redirectPath: '/go/quant-rl',
    tier: 'TIER_1_FLAGSHIP',
    title:
      'Hierarchical Reinforcement Learning Quantitative Trading Engine (HMM + PPO)',
    status: 'SANDBOX_READY',
    badgeLabel: 'ARCHITECTURE_AND_BACKTEST',
    badgeSubtext: 'HMM Regime Inference + PPO Policy Engine',
    liveDemoUrl: '', // Populate with TimescaleDB backtest dashboard URL (e.g., https://quant-rl.saivikas.work)
    githubUrl: 'https://github.com/kee1bo',
    caseStudyPath: '/projects/hierarchical-rl-quant-engine',
    ctaLabel: 'View Architecture & Demo →',
    secondaryCtaLabel: 'Backtest Specification',
    containerService: 'quant-rl-engine',
    defaultPort: 8004,
  },
  'scholar-hybrid-rag': {
    id: 'scholar-hybrid-rag',
    projectSlug: 'scholar-hybrid-rag',
    redirectSlug: 'scholar-rag',
    redirectPath: '/go/scholar-rag',
    tier: 'TIER_2_BUILD',
    title: 'Scholarly Literature Hybrid RAG & Redis Context Assistant',
    status: 'REPO_CHECKPOINT',
    badgeLabel: 'REPO_CHECKPOINT',
    badgeSubtext: 'Recall@10: 0.62 → 0.89',
    liveDemoUrl: '',
    githubUrl: 'https://github.com/kee1bo',
    caseStudyPath: '/projects/scholar-hybrid-rag',
    ctaLabel: 'View Architecture & Demo →',
    containerService: 'scholar-rag-api',
    defaultPort: 8005,
  },
  'cairn-private-credit-monitor': {
    id: 'cairn-private-credit-monitor',
    projectSlug: 'cairn-private-credit-monitor',
    redirectSlug: 'private-credit',
    redirectPath: '/go/private-credit',
    tier: 'TIER_2_BUILD',
    title: 'Cairn: Private Credit Monitoring & PageIndex Tree Extraction Engine',
    status: 'SANDBOX_READY',
    badgeLabel: 'SANDBOX_READY',
    badgeSubtext: 'PageIndex Flash Tree + Lease Fencing',
    liveDemoUrl: '',
    githubUrl: 'https://github.com/kee1bo',
    caseStudyPath: '/projects/cairn-private-credit-monitor',
    ctaLabel: 'View Architecture & Demo →',
    containerService: 'cairn-credit-monitor',
    defaultPort: 8000,
  },
  'voiceops-call-intelligence': {
    id: 'voiceops-call-intelligence',
    projectSlug: 'voiceops-call-intelligence',
    redirectSlug: 'voiceops',
    redirectPath: '/go/voiceops',
    tier: 'TIER_2_BUILD',
    title: 'VoiceOps: Multi-Tenant Sales Call Intelligence & SWR Memory Pipeline',
    status: 'LIVE_DEMO',
    badgeLabel: 'LIVE_DEMO',
    badgeSubtext: '720ms → 2ms SWR Cache • 46s → 11s Turn',
    liveDemoUrl: '',
    githubUrl: 'https://github.com/kee1bo',
    caseStudyPath: '/projects/voiceops-call-intelligence',
    ctaLabel: 'Launch Live Deployment →',
    containerService: 'voiceops-api',
    defaultPort: 4000,
  },
  'invoice-layout-clustering-cv': {
    id: 'invoice-layout-clustering-cv',
    projectSlug: 'invoice-layout-clustering-cv',
    redirectSlug: 'invoice-cv',
    redirectPath: '/go/invoice-cv',
    tier: 'TIER_2_BUILD',
    title: 'Unsupervised Invoice Layout Clustering & CV Extraction Pipeline',
    status: 'REPO_CHECKPOINT',
    badgeLabel: 'REPO_CHECKPOINT',
    badgeSubtext: '5 Canonical Layout Clusters',
    liveDemoUrl: '',
    githubUrl: 'https://github.com/kee1bo',
    caseStudyPath: '/projects/invoice-layout-clustering-cv',
    ctaLabel: 'View Architecture & Demo →',
    containerService: 'invoice-cv-pipeline',
    defaultPort: 8006,
  },
  'commercial-truck-parking-cv': {
    id: 'commercial-truck-parking-cv',
    projectSlug: 'commercial-truck-parking-cv',
    redirectSlug: 'truck-billing',
    redirectPath: '/go/truck-billing',
    tier: 'TIER_2_BUILD',
    title: 'Automated Commercial Truck Parking CV & Billing Engine',
    status: 'PRIVATE_NDA',
    badgeLabel: 'PRIVATE_NDA',
    badgeSubtext: 'SF Logistics Operator MVP',
    liveDemoUrl: '',
    githubUrl: '',
    caseStudyPath: '/projects/commercial-truck-parking-cv',
    ctaLabel: 'View Architecture & Demo →',
    containerService: 'truck-cv-billing',
    defaultPort: 8007,
  },
  'enterprise-doc-forensics': {
    id: 'enterprise-doc-forensics',
    projectSlug: 'enterprise-doc-forensics',
    redirectSlug: 'doc-forensics',
    redirectPath: '/go/doc-forensics',
    tier: 'TIER_2_BUILD',
    title: 'Enterprise Document Forensics & Verification Pipeline',
    status: 'PRIVATE_NDA',
    badgeLabel: 'PRIVATE_NDA',
    badgeSubtext: 'Regulated Onboarding Verification',
    liveDemoUrl: '',
    githubUrl: '',
    caseStudyPath: '/projects/enterprise-doc-forensics',
    ctaLabel: 'View Architecture & Demo →',
    containerService: 'doc-forensics-verifier',
    defaultPort: 8008,
  },
  'island-wayland-voice-runtime': {
    id: 'island-wayland-voice-runtime',
    projectSlug: 'island-wayland-voice-runtime',
    redirectSlug: 'island-gnome',
    redirectPath: '/go/island-gnome',
    tier: 'TIER_2_BUILD',
    title:
      'Island: Native Wayland/GNOME Dynamic Island & Local Voice-to-Agent Runtime',
    status: 'REPO_CHECKPOINT',
    badgeLabel: 'REPO_CHECKPOINT',
    badgeSubtext: 'Whisper Local STT + <0.6s Kokoro ONNX TTS',
    liveDemoUrl: '',
    githubUrl: 'https://github.com/kee1bo',
    caseStudyPath: '/projects/island-wayland-voice-runtime',
    ctaLabel: 'View Architecture & Demo →',
    containerService: 'island-dbus-daemon',
    defaultPort: 8009,
  },
};

/**
 * Lookup deployment entry by project ID/slug or by `/go/:redirectSlug`
 */
export function getDeploymentByProject(
  projectIdOrSlug: string
): DeploymentEntry | null {
  if (!projectIdOrSlug) return null;
  if (DEPLOYMENT_REGISTRY[projectIdOrSlug]) {
    return DEPLOYMENT_REGISTRY[projectIdOrSlug];
  }
  const normalized = projectIdOrSlug.replace(/^\/go\//, '');
  return (
    Object.values(DEPLOYMENT_REGISTRY).find(
      entry =>
        entry.redirectSlug === normalized ||
        entry.projectSlug === normalized ||
        entry.redirectPath === projectIdOrSlug
    ) || null
  );
}

/**
 * Resolves the primary destination URL for a project CTA.
 * If a live external container URL is configured in `liveDemoUrl`, returns that URL;
 * otherwise routes through the internal `/go/:redirectSlug` deployment gateway.
 */
export function resolvePrimaryDeploymentHref(projectIdOrSlug: string): {
  href: string;
  isExternal: boolean;
  entry: DeploymentEntry | null;
} {
  const entry = getDeploymentByProject(projectIdOrSlug);
  if (!entry) {
    return { href: '/projects', isExternal: false, entry: null };
  }
  if (entry.liveDemoUrl && /^https?:\/\//i.test(entry.liveDemoUrl)) {
    return { href: entry.liveDemoUrl, isExternal: true, entry };
  }
  return { href: entry.redirectPath, isExternal: false, entry };
}

export default DEPLOYMENT_REGISTRY;
