/**
 * Demo links. Fill in `liveDemoUrl` for a project and both its page and its
 * /go/<slug> address send people straight there. While it is empty, /go/<slug>
 * explains that there is no public demo yet and points to the project page.
 */
const demo = (projectSlug, redirectSlug, liveDemoUrl = '') => ({ projectSlug, redirectSlug, liveDemoUrl });

export const DEPLOYMENTS = [
  demo('autonomous-course-engine', 'course-engine'),
  demo('realtime-voice-cx-agent', 'voice-cx'),
  demo('reservoir-evergreen-analytics', 'reservoir'),
  demo('altium-evergreen-funds', 'evergreen-funds'),
  demo('first-principles-slm-compression', 'slm-csa2'),
  demo('hierarchical-rl-quant-engine', 'quant-rl'),
  demo('scholar-hybrid-rag', 'scholar-rag'),
  demo('cairn-private-credit-monitor', 'private-credit'),
  demo('voiceops-call-intelligence', 'voiceops'),
  demo('invoice-layout-clustering-cv', 'invoice-cv'),
  demo('commercial-truck-parking-cv', 'truck-billing'),
  demo('enterprise-doc-forensics', 'doc-forensics'),
  demo('island-wayland-voice-runtime', 'island-gnome'),
];

const isUrl = url => /^https?:\/\//i.test(url || '');

export const findDeployment = slug => DEPLOYMENTS.find(d => d.redirectSlug === slug || d.projectSlug === slug) || null;

export const liveUrl = slug => {
  const d = findDeployment(slug);
  return d && isUrl(d.liveDemoUrl) ? d.liveDemoUrl : null;
};
