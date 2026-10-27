import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import useIntersectionObserver from '../../../hooks/useIntersectionObserver';
import ProjectSchematic from '../../common/ProjectSchematic/ProjectSchematic';
import Button from '../../common/Button/Button';
import styles from './CurrentFocus.module.css';

const GRAPH_NODES = [
  // Center Core Node
  {
    id: 'nsv-core',
    label: 'Neerudi Sai Vikas',
    sublabel: 'AI Systems & FDE',
    type: 'core',
    x: 450,
    y: 280,
    r: 22,
    color: '#0b1120',
    fill: '#dbeafe',
    description:
      'IIT Indore CSE ’22 alumnus building multi-tenant AI backends, sub-second telephony RAG agents, institutional financial engines, and compressed SLMs from scratch.',
  },

  // 5 Engineering Domain Hubs (Inner Ring)
  {
    id: 'dom-multitenant',
    label: 'Multi-Tenant & Agentic AI',
    sublabel: 'DAGs & Bounded Evals',
    type: 'domain',
    x: 275,
    y: 155,
    r: 16,
    color: '#0284c7',
    fill: 'rgba(147, 197, 253, 0.65)',
    description:
      'Asynchronous multi-tenant SaaS architectures with strict tenant_id isolation, background DAG workers, and bounded LLM-as-a-Judge verification loops.',
  },
  {
    id: 'dom-voice',
    label: 'Real-Time Voice & Telephony',
    sublabel: '<350ms TTFT & Local HUD',
    type: 'domain',
    x: 635,
    y: 155,
    r: 16,
    color: '#059669',
    fill: 'rgba(167, 243, 208, 0.7)',
    description:
      'Cascaded STT → Qdrant RAG → LLM → TTS telephony streaming pipelines, sales call SWR intelligence, and Wayland native voice runtimes.',
  },
  {
    id: 'dom-fintech',
    label: 'Institutional FinTech & Quant',
    sublabel: 'Bitemporal & Monte Carlo',
    type: 'domain',
    x: 675,
    y: 355,
    r: 16,
    color: '#e11d48',
    fill: 'rgba(251, 207, 232, 0.72)',
    description:
      '28-digit Decimal financial engines, bitemporal as_known_at reconciliation, 2,000-trial Monte Carlo liquidity engines, and HMM+PPO regime RL.',
  },
  {
    id: 'dom-slm-rag',
    label: 'First-Principles SLM & RAG',
    sublabel: '21M PyTorch · CSA2 · HNSW',
    type: 'domain',
    x: 450,
    y: 445,
    r: 16,
    color: '#4f46e5',
    fill: 'rgba(199, 210, 254, 0.72)',
    description:
      'From-scratch PyTorch Transformers (BPE, RoPE, KV-cache), Shannon conditional-entropy patching, CSA2 KV reuse, and Qdrant HNSW + BM25 RRF.',
  },
  {
    id: 'dom-cv-sys',
    label: 'Computer Vision & Forensics',
    sublabel: 'Layout Clustering & ELA',
    type: 'domain',
    x: 230,
    y: 355,
    r: 16,
    color: '#d97706',
    fill: 'rgba(253, 230, 138, 0.72)',
    description:
      'Unsupervised document layout clustering, commercial yard vehicle tracking & automated billing, and forensic tamper detection.',
  },

  // 13 Project Nodes (Middle/Outer Ring)
  {
    id: 'autonomous-course-engine',
    projectSlug: 'autonomous-course-engine',
    label: 'Course Engine DAG',
    sublabel: 'Tier-1 · -70% Authoring',
    type: 'project',
    tier: 'TIER_1',
    x: 145,
    y: 82,
    r: 12,
    color: '#0284c7',
    fill: '#e0f2fe',
  },
  {
    id: 'realtime-voice-cx-agent',
    projectSlug: 'realtime-voice-cx-agent',
    label: 'Voice CX Agent',
    sublabel: 'Tier-1 · <350ms TTFT',
    type: 'project',
    tier: 'TIER_1',
    x: 745,
    y: 78,
    r: 12,
    color: '#059669',
    fill: '#d1fae5',
  },
  {
    id: 'reservoir-evergreen-analytics',
    projectSlug: 'reservoir-evergreen-analytics',
    label: 'Reservoir Bitemporal',
    sublabel: 'Tier-1 · 28-Digit Decimal',
    type: 'project',
    tier: 'TIER_1',
    x: 820,
    y: 295,
    r: 12,
    color: '#e11d48',
    fill: '#fce7f3',
  },
  {
    id: 'altium-evergreen-funds',
    projectSlug: 'altium-evergreen-funds',
    label: 'Altium Evergreen',
    sublabel: 'Tier-1 · 2,000 MC Trials',
    type: 'project',
    tier: 'TIER_1',
    x: 815,
    y: 415,
    r: 12,
    color: '#0284c7',
    fill: '#cffafe',
  },
  {
    id: 'first-principles-slm-compression',
    projectSlug: 'first-principles-slm-compression',
    label: '21M PyTorch SLM (CSA2)',
    sublabel: 'Tier-1 · Entropy + KV Reuse',
    type: 'project',
    tier: 'TIER_1',
    x: 345,
    y: 525,
    r: 12,
    color: '#4f46e5',
    fill: '#e0e7ff',
  },
  {
    id: 'hierarchical-rl-quant-engine',
    projectSlug: 'hierarchical-rl-quant-engine',
    label: 'HMM + PPO Quant RL',
    sublabel: 'Tier-1 · Regime RL',
    type: 'project',
    tier: 'TIER_1',
    x: 685,
    y: 505,
    r: 12,
    color: '#d97706',
    fill: '#fef3c7',
  },
  {
    id: 'scholar-hybrid-rag',
    projectSlug: 'scholar-hybrid-rag',
    label: 'Scholar Hybrid RAG',
    sublabel: 'Tier-2 · 0.89 Recall@10',
    type: 'project',
    tier: 'TIER_2',
    x: 545,
    y: 525,
    r: 10,
    color: '#0284c7',
    fill: '#e0f2fe',
  },
  {
    id: 'cairn-private-credit-monitor',
    projectSlug: 'cairn-private-credit-monitor',
    label: 'Cairn Private Credit',
    sublabel: 'Tier-2 · PageIndex Trees',
    type: 'project',
    tier: 'TIER_2',
    x: 790,
    y: 205,
    r: 10,
    color: '#059669',
    fill: '#d1fae5',
  },
  {
    id: 'voiceops-call-intelligence',
    projectSlug: 'voiceops-call-intelligence',
    label: 'VoiceOps Call QA',
    sublabel: 'Tier-2 · 720ms→2ms SWR',
    type: 'project',
    tier: 'TIER_2',
    x: 565,
    y: 62,
    r: 10,
    color: '#ea580c',
    fill: '#ffedd5',
  },
  {
    id: 'invoice-layout-clustering-cv',
    projectSlug: 'invoice-layout-clustering-cv',
    label: 'Invoice Layout CV',
    sublabel: 'Tier-2 · 5 Clusters',
    type: 'project',
    tier: 'TIER_2',
    x: 95,
    y: 445,
    r: 10,
    color: '#7c3aed',
    fill: '#f3e8ff',
  },
  {
    id: 'commercial-truck-parking-cv',
    projectSlug: 'commercial-truck-parking-cv',
    label: 'Truck Yard Billing CV',
    sublabel: 'Tier-2 · SF Logistics',
    type: 'project',
    tier: 'TIER_2',
    x: 85,
    y: 335,
    r: 10,
    color: '#0d9488',
    fill: '#ccfbf1',
  },
  {
    id: 'enterprise-doc-forensics',
    projectSlug: 'enterprise-doc-forensics',
    label: 'Doc Forensics ELA',
    sublabel: 'Tier-2 · Tamper Check',
    type: 'project',
    tier: 'TIER_2',
    x: 95,
    y: 215,
    r: 10,
    color: '#e11d48',
    fill: '#ffe4e6',
  },
  {
    id: 'island-wayland-voice-runtime',
    projectSlug: 'island-wayland-voice-runtime',
    label: 'Island Wayland HUD',
    sublabel: 'Tier-2 · Local STT/TTS',
    type: 'project',
    tier: 'TIER_2',
    x: 720,
    y: 145,
    r: 10,
    color: '#2563eb',
    fill: '#dbeafe',
  },

  // 10 Shared Technology / Skill Nodes (Cross-Linking Projects)
  {
    id: 'tech-fastapi',
    label: 'FastAPI (Async / SSE)',
    sublabel: '9 Production Systems',
    type: 'skill',
    x: 355,
    y: 85,
    r: 9,
    color: '#0f172a',
    fill: '#f1f5f9',
    description:
      'High-concurrency async Python API layer powering streaming SSE telephony tokens, multi-tenant background DAGs, and bitemporal financial snapshots.',
  },
  {
    id: 'tech-qdrant',
    label: 'Qdrant HNSW + BM25',
    sublabel: 'Hybrid Vector Search',
    type: 'skill',
    x: 455,
    y: 125,
    r: 9,
    color: '#0f172a',
    fill: '#f1f5f9',
    description:
      'Sub-50ms collection-level vector retrieval with Reciprocal Rank Fusion (RRF) and out-of-prompt Zero-Trust payload AuthZ.',
  },
  {
    id: 'tech-redis',
    label: 'Redis Context & Queues',
    sublabel: '-40% Token Pruning',
    type: 'skill',
    x: 345,
    y: 225,
    r: 9,
    color: '#0f172a',
    fill: '#f1f5f9',
    description:
      'Sliding-window session context pruning, background job queues, and low-latency state checkpointing.',
  },
  {
    id: 'tech-postgres',
    label: 'PostgreSQL & TimescaleDB',
    sublabel: 'Tenant Schemas & Ledger',
    type: 'skill',
    x: 560,
    y: 245,
    r: 9,
    color: '#0f172a',
    fill: '#f1f5f9',
    description:
      'Relational tenant isolation, bitemporal version lineage, pgvector memory merges, and walk-forward time-series hypertables.',
  },
  {
    id: 'tech-pytorch',
    label: 'PyTorch From-Scratch',
    sublabel: 'SLM · RL · Vision',
    type: 'skill',
    x: 245,
    y: 470,
    r: 9,
    color: '#0f172a',
    fill: '#f1f5f9',
    description:
      'First-principles autoregressive Transformers (21M checkpoint), PPO Actor-Critic networks, and computer vision feature extractors.',
  },
  {
    id: 'tech-csa2',
    label: 'BPE · RoPE · CSA2 KV',
    sublabel: 'Two-Axis Compression',
    type: 'skill',
    x: 445,
    y: 535,
    r: 9,
    color: '#0f172a',
    fill: '#f1f5f9',
    description:
      'O(1) tuple-hashed BPE tokenizer, complex-plane RoPE, Shannon conditional-entropy patching, and Full/Reindex/Reuse KV sharing.',
  },
  {
    id: 'tech-voice',
    label: 'Twilio · Vapi · Deepgram',
    sublabel: 'Telephony & Local Audio',
    type: 'skill',
    x: 615,
    y: 105,
    r: 9,
    color: '#0f172a',
    fill: '#f1f5f9',
    description:
      'Real-time bidirectional telephony streaming, speaker diarization, and local Whisper STT + Kokoro ONNX TTS.',
  },
  {
    id: 'tech-decimal',
    label: '28-Digit Decimal & Lineage',
    sublabel: 'Zero-Float Financial Math',
    type: 'skill',
    x: 745,
    y: 255,
    r: 9,
    color: '#0f172a',
    fill: '#f1f5f9',
    description:
      'Deterministic financial calculation engines rejecting binary floats, with cell/bounding-box provenance and as_known_at cutoffs.',
  },
  {
    id: 'tech-evals',
    label: 'Ragas & Two-Pass Critics',
    sublabel: 'Bounded Verification',
    type: 'skill',
    x: 225,
    y: 72,
    r: 9,
    color: '#0f172a',
    fill: '#f1f5f9',
    description:
      'Deterministic Pydantic validators paired with Ragas faithfulness rubrics and two-pass verbatim quote/numeric critics.',
  },
  {
    id: 'tech-opencv',
    label: 'OpenCV & Layout Trees',
    sublabel: 'Spatial Document & Yard CV',
    type: 'skill',
    x: 145,
    y: 280,
    r: 9,
    color: '#0f172a',
    fill: '#f1f5f9',
    description:
      'Unsupervised bounding-box density clustering, gate crossing state machines, Error Level Analysis (ELA), and PageIndex trees.',
  },
];

const GRAPH_EDGES = [
  // Core to Domains
  ['nsv-core', 'dom-multitenant'],
  ['nsv-core', 'dom-voice'],
  ['nsv-core', 'dom-fintech'],
  ['nsv-core', 'dom-slm-rag'],
  ['nsv-core', 'dom-cv-sys'],

  // Domain -> Projects
  ['dom-multitenant', 'autonomous-course-engine'],
  ['dom-multitenant', 'voiceops-call-intelligence'],
  ['dom-multitenant', 'enterprise-doc-forensics'],

  ['dom-voice', 'realtime-voice-cx-agent'],
  ['dom-voice', 'voiceops-call-intelligence'],
  ['dom-voice', 'island-wayland-voice-runtime'],

  ['dom-fintech', 'reservoir-evergreen-analytics'],
  ['dom-fintech', 'altium-evergreen-funds'],
  ['dom-fintech', 'cairn-private-credit-monitor'],
  ['dom-fintech', 'hierarchical-rl-quant-engine'],

  ['dom-slm-rag', 'first-principles-slm-compression'],
  ['dom-slm-rag', 'scholar-hybrid-rag'],
  ['dom-slm-rag', 'hierarchical-rl-quant-engine'],

  ['dom-cv-sys', 'invoice-layout-clustering-cv'],
  ['dom-cv-sys', 'commercial-truck-parking-cv'],
  ['dom-cv-sys', 'enterprise-doc-forensics'],

  // Project <-> Shared Skill/Technology Edges (The Second-Brain Web)
  ['autonomous-course-engine', 'tech-fastapi'],
  ['autonomous-course-engine', 'tech-qdrant'],
  ['autonomous-course-engine', 'tech-redis'],
  ['autonomous-course-engine', 'tech-postgres'],
  ['autonomous-course-engine', 'tech-evals'],

  ['realtime-voice-cx-agent', 'tech-fastapi'],
  ['realtime-voice-cx-agent', 'tech-qdrant'],
  ['realtime-voice-cx-agent', 'tech-redis'],
  ['realtime-voice-cx-agent', 'tech-voice'],

  ['reservoir-evergreen-analytics', 'tech-fastapi'],
  ['reservoir-evergreen-analytics', 'tech-postgres'],
  ['reservoir-evergreen-analytics', 'tech-decimal'],
  ['reservoir-evergreen-analytics', 'tech-evals'],

  ['altium-evergreen-funds', 'tech-qdrant'],
  ['altium-evergreen-funds', 'tech-postgres'],
  ['altium-evergreen-funds', 'tech-decimal'],
  ['altium-evergreen-funds', 'tech-evals'],

  ['first-principles-slm-compression', 'tech-pytorch'],
  ['first-principles-slm-compression', 'tech-csa2'],
  ['first-principles-slm-compression', 'tech-fastapi'],

  ['hierarchical-rl-quant-engine', 'tech-pytorch'],
  ['hierarchical-rl-quant-engine', 'tech-postgres'],
  ['hierarchical-rl-quant-engine', 'tech-fastapi'],

  ['scholar-hybrid-rag', 'tech-qdrant'],
  ['scholar-hybrid-rag', 'tech-redis'],
  ['scholar-hybrid-rag', 'tech-fastapi'],

  ['cairn-private-credit-monitor', 'tech-fastapi'],
  ['cairn-private-credit-monitor', 'tech-decimal'],
  ['cairn-private-credit-monitor', 'tech-opencv'],
  ['cairn-private-credit-monitor', 'tech-evals'],

  ['voiceops-call-intelligence', 'tech-voice'],
  ['voiceops-call-intelligence', 'tech-postgres'],
  ['voiceops-call-intelligence', 'tech-evals'],

  ['invoice-layout-clustering-cv', 'tech-pytorch'],
  ['invoice-layout-clustering-cv', 'tech-opencv'],
  ['invoice-layout-clustering-cv', 'tech-fastapi'],

  ['commercial-truck-parking-cv', 'tech-pytorch'],
  ['commercial-truck-parking-cv', 'tech-opencv'],
  ['commercial-truck-parking-cv', 'tech-postgres'],
  ['commercial-truck-parking-cv', 'tech-fastapi'],

  ['enterprise-doc-forensics', 'tech-opencv'],
  ['enterprise-doc-forensics', 'tech-fastapi'],
  ['enterprise-doc-forensics', 'tech-evals'],

  ['island-wayland-voice-runtime', 'tech-voice'],
];

const QUICK_PIVOTS = [
  { id: 'nsv-core', label: 'All Connections (Overview)' },
  { id: 'dom-fintech', label: 'FinTech & Quant Engines' },
  { id: 'dom-voice', label: 'Real-Time Voice & Telephony' },
  { id: 'dom-slm-rag', label: 'SLM Compression & Hybrid RAG' },
  { id: 'tech-pytorch', label: 'PyTorch Systems' },
  { id: 'tech-qdrant', label: 'Qdrant HNSW + BM25' },
  { id: 'tech-fastapi', label: 'FastAPI Microservices' },
];

const CurrentFocus = ({ profile, projects }) => {
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('GRAPH'); // 'GRAPH' | 'MATRIX'
  const [selectedNodeId, setSelectedNodeId] = useState('nsv-core');
  const [hoveredNodeId, setHoveredNodeId] = useState(null);

  const { elementRef, isVisible } = useIntersectionObserver({
    threshold: 0.08,
    triggerOnce: true,
  });

  const allProjectsList = useMemo(() => {
    if (!projects) return [];
    return [...(projects.featured || []), ...(projects.tier2Builds || [])];
  }, [projects]);

  const activeFocusId = hoveredNodeId || selectedNodeId;

  // Compute connected neighbor IDs for the currently active node
  const connectedSet = useMemo(() => {
    const set = new Set([activeFocusId]);
    if (activeFocusId === 'nsv-core') {
      GRAPH_NODES.forEach(n => set.add(n.id));
      return set;
    }
    GRAPH_EDGES.forEach(([source, target]) => {
      if (source === activeFocusId) set.add(target);
      if (target === activeFocusId) set.add(source);
    });
    return set;
  }, [activeFocusId]);

  const selectedNode = useMemo(
    () =>
      GRAPH_NODES.find(n => n.id === selectedNodeId) || GRAPH_NODES[0],
    [selectedNodeId]
  );

  const selectedProjectData = useMemo(() => {
    if (selectedNode.type !== 'project') return null;
    return allProjectsList.find(
      p =>
        p.id === selectedNode.projectSlug || p.slug === selectedNode.projectSlug
    );
  }, [selectedNode, allProjectsList]);

  const neighborProjects = useMemo(() => {
    const neighborIds = new Set();
    GRAPH_EDGES.forEach(([u, v]) => {
      if (u === selectedNode.id) neighborIds.add(v);
      if (v === selectedNode.id) neighborIds.add(u);
    });
    return GRAPH_NODES.filter(
      n =>
        n.type === 'project' &&
        (selectedNode.id === 'nsv-core' || neighborIds.has(n.id))
    );
  }, [selectedNode]);

  const neighborSkills = useMemo(() => {
    const neighborIds = new Set();
    GRAPH_EDGES.forEach(([u, v]) => {
      if (u === selectedNode.id) neighborIds.add(v);
      if (v === selectedNode.id) neighborIds.add(u);
    });
    return GRAPH_NODES.filter(
      n =>
        n.type === 'skill' &&
        (selectedNode.id === 'nsv-core' || neighborIds.has(n.id))
    );
  }, [selectedNode]);

  const categories = profile.skillCategories || [];

  return (
    <section
      className={styles.focus}
      id="focus"
      ref={elementRef}
      aria-label="Engineering Knowledge Graph and Technical Skills Matrix"
    >
      <motion.div
        className={styles.container}
        initial={{ opacity: 0, y: 18 }}
        animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={{ duration: 0.5 }}
      >
        <div className={styles.sectionHeader}>
          <div className={styles.headerSplit}>
            <div>
              <span className={styles.eyebrow}>
                02 // SECOND-BRAIN ENGINEERING GRAPH &amp; SKILL TAXONOMY
              </span>
              <h2 className={styles.heading}>
                Systems Architecture Mind Graph &amp; Skill Matrix
              </h2>
              <p className={styles.description}>
                Explore how my 13 production systems, 5 engineering domains, and core technology stack interconnect. Click any node in the graph to inspect connected architectures or switch to the structured 4-pillar backend skill matrix.
              </p>
            </div>

            <div className={styles.viewToggle} role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'GRAPH'}
                className={`${styles.toggleBtn} ${
                  activeView === 'GRAPH' ? styles.toggleBtnActive : ''
                }`}
                onClick={() => setActiveView('GRAPH')}
              >
                ◉ Obsidian Knowledge Graph
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'MATRIX'}
                className={`${styles.toggleBtn} ${
                  activeView === 'MATRIX' ? styles.toggleBtnActive : ''
                }`}
                onClick={() => setActiveView('MATRIX')}
              >
                ▤ Structured Skill Matrix (Backend View)
              </button>
            </div>
          </div>

          {activeView === 'GRAPH' && (
            <div className={styles.pivotBar}>
              <span className={styles.pivotLabel}>QUICK GRAPH PIVOT:</span>
              {QUICK_PIVOTS.map(pivot => (
                <button
                  key={pivot.id}
                  type="button"
                  className={`${styles.pivotChip} ${
                    selectedNodeId === pivot.id ? styles.pivotChipActive : ''
                  }`}
                  onClick={() => setSelectedNodeId(pivot.id)}
                >
                  {pivot.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {activeView === 'GRAPH' ? (
          <div className={styles.graphWorkspace}>
            {/* Left/Main Column: Interactive SVG Obsidian-Style Knowledge Graph */}
            <div className={styles.graphCanvasCard}>
              <div className={styles.canvasToolbar}>
                <span className={styles.canvasCode}>
                  GRAPH_VIEW // 13 PROJECTS × 5 DOMAINS × 10 CORE STACK NODES
                </span>
                <div className={styles.legendRow}>
                  <span className={styles.legendItem}>
                    <i
                      className={styles.legendDot}
                      style={{ background: '#0284c7' }}
                    />
                    Domain Hub
                  </span>
                  <span className={styles.legendItem}>
                    <i
                      className={styles.legendDot}
                      style={{ background: '#059669' }}
                    />
                    Tier-1 / Tier-2 Project
                  </span>
                  <span className={styles.legendItem}>
                    <i
                      className={styles.legendDot}
                      style={{ background: '#0f172a' }}
                    />
                    Shared Technology
                  </span>
                </div>
              </div>

              <div className={styles.svgWrapper}>
                <svg
                  viewBox="0 0 900 580"
                  className={styles.mindGraphSvg}
                  aria-label="Interactive Engineering Knowledge Graph"
                >
                  {/* Subtle concentric orbital construction rings */}
                  <circle
                    cx="450"
                    cy="280"
                    r="165"
                    fill="none"
                    stroke="#cbd5e1"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <circle
                    cx="450"
                    cy="280"
                    r="265"
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />

                  {/* Edges */}
                  {GRAPH_EDGES.map(([sourceId, targetId], idx) => {
                    const source = GRAPH_NODES.find(n => n.id === sourceId);
                    const target = GRAPH_NODES.find(n => n.id === targetId);
                    if (!source || !target) return null;

                    const isHighlighted =
                      activeFocusId === 'nsv-core' ||
                      sourceId === activeFocusId ||
                      targetId === activeFocusId;

                    return (
                      <line
                        key={`${sourceId}-${targetId}-${idx}`}
                        x1={source.x}
                        y1={source.y}
                        x2={target.x}
                        y2={target.y}
                        stroke={isHighlighted ? '#0f172a' : '#cbd5e1'}
                        strokeWidth={
                          sourceId === activeFocusId ||
                          targetId === activeFocusId
                            ? '1.8'
                            : '1'
                        }
                        strokeDasharray={
                          target.type === 'skill' ? '3 3' : undefined
                        }
                        opacity={isHighlighted ? 0.88 : 0.22}
                        className={styles.graphEdge}
                      />
                    );
                  })}

                  {/* Nodes */}
                  {GRAPH_NODES.map(node => {
                    const isConnected = connectedSet.has(node.id);
                    const isSelected = selectedNodeId === node.id;
                    const isHovered = hoveredNodeId === node.id;

                    return (
                      <g
                        key={node.id}
                        transform={`translate(${node.x}, ${node.y})`}
                        className={styles.graphNodeGroup}
                        style={{
                          opacity: isConnected ? 1 : 0.25,
                        }}
                        onClick={() => setSelectedNodeId(node.id)}
                        onMouseEnter={() => setHoveredNodeId(node.id)}
                        onMouseLeave={() => setHoveredNodeId(null)}
                      >
                        {/* Outer Selection/Hover Halo */}
                        {(isSelected || isHovered) && (
                          <circle
                            r={node.r + 7}
                            fill="none"
                            stroke="#0b1120"
                            strokeWidth="1.5"
                            strokeDasharray="3 2"
                          />
                        )}

                        {/* Node Circle */}
                        <circle
                          r={node.r}
                          fill={node.fill}
                          stroke={isSelected ? '#0b1120' : node.color}
                          strokeWidth={isSelected ? '2.4' : '1.5'}
                        />

                        {/* Center Dot */}
                        <circle
                          r={node.type === 'core' ? 5 : 3}
                          fill={node.color}
                        />

                        {/* Node Label Pill */}
                        <g transform={`translate(0, ${node.r + 14})`}>
                          <rect
                            x={-Math.max(node.label.length * 3.4, 42)}
                            y="-10"
                            width={Math.max(node.label.length * 6.8, 84)}
                            height="18"
                            rx="2"
                            fill={isSelected ? '#0b1120' : 'rgba(255,255,255,0.92)'}
                            stroke={isSelected ? '#0b1120' : '#cbd5e1'}
                            strokeWidth="0.9"
                          />
                          <text
                            textAnchor="middle"
                            dy="2"
                            fill={isSelected ? '#ffffff' : '#0b1120'}
                            className={styles.nodeLabelText}
                          >
                            {node.label}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Right Column: Live Node Inspector Panel */}
            <aside className={styles.inspectorCard}>
              <div className={styles.inspectorHeader}>
                <span className={styles.inspectorTypeBadge}>
                  {selectedNode.type === 'project'
                    ? `${selectedNode.tier === 'TIER_1' ? 'TIER-1 FLAGSHIP' : 'TIER-2 BUILD'} NODE`
                    : selectedNode.type === 'domain'
                      ? 'ENGINEERING DOMAIN CLUSTER'
                      : selectedNode.type === 'skill'
                        ? 'SHARED TECHNOLOGY NODE'
                        : 'ROOT ENGINEER GRAPH'}
                </span>
                <h3 className={styles.inspectorTitle}>
                  {selectedProjectData
                    ? selectedProjectData.title
                    : selectedNode.label}
                </h3>
                <p className={styles.inspectorSub}>
                  {selectedProjectData
                    ? selectedProjectData.oneLineHook ||
                      selectedProjectData.description
                    : selectedNode.description}
                </p>
              </div>

              {/* If a Project Node is selected, show its Bespoke Blueprint Schematic & CTAs */}
              {selectedProjectData && (
                <div className={styles.inspectorProjectBox}>
                  <div className={styles.inspectorSchematicWrap}>
                    <ProjectSchematic
                      slug={
                        selectedProjectData.slug || selectedProjectData.id
                      }
                    />
                  </div>
                  <div className={styles.inspectorActions}>
                    <Button
                      variant="primary"
                      size="small"
                      onClick={() =>
                        navigate(
                          `/projects/${
                            selectedProjectData.slug || selectedProjectData.id
                          }`
                        )
                      }
                    >
                      Open Architecture Spec →
                    </Button>
                    <Button
                      variant="secondary"
                      size="small"
                      onClick={() =>
                        navigate(
                          selectedProjectData.redirectRoute ||
                            `/go/${
                              selectedProjectData.slug || selectedProjectData.id
                            }`
                        )
                      }
                    >
                      {selectedProjectData.redirectRoute} ↗
                    </Button>
                  </div>
                </div>
              )}

              {/* Connected Projects List */}
              {neighborProjects.length > 0 && (
                <div className={styles.inspectorGroup}>
                  <span className={styles.inspectorGroupTitle}>
                    CONNECTED PROJECTS ({neighborProjects.length})
                  </span>
                  <div className={styles.inspectorChips}>
                    {neighborProjects.map(projNode => (
                      <button
                        key={projNode.id}
                        type="button"
                        className={styles.connectedProjBtn}
                        onClick={() => setSelectedNodeId(projNode.id)}
                      >
                        <span className={styles.projDot} />
                        <span>{projNode.label}</span>
                        <span className={styles.projSub}>
                          {projNode.sublabel}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Connected Technologies / Skills */}
              {neighborSkills.length > 0 && (
                <div className={styles.inspectorGroup}>
                  <span className={styles.inspectorGroupTitle}>
                    CONNECTED TECH STACK ({neighborSkills.length})
                  </span>
                  <div className={styles.skillChipWrap}>
                    {neighborSkills.map(skillNode => (
                      <button
                        key={skillNode.id}
                        type="button"
                        className={styles.connectedSkillChip}
                        onClick={() => setSelectedNodeId(skillNode.id)}
                      >
                        {skillNode.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className={styles.inspectorFooter}>
                <button
                  type="button"
                  className={styles.switchMatrixLink}
                  onClick={() => setActiveView('MATRIX')}
                >
                  Switch to Full 4-Pillar Backend Skill Matrix →
                </button>
              </div>
            </aside>
          </div>
        ) : (
          /* Structured 4-Pillar Backend Skill Matrix View */
          <div className={styles.matrixGrid}>
            {categories.map((cat, idx) => (
              <div key={cat.id || idx} className={styles.categoryCard}>
                <div className={styles.categoryHeader}>
                  <span className={styles.categoryTag}>
                    0{idx + 1} // {cat.tag || 'ENGINEERING_DOMAIN'}
                  </span>
                  <h3 className={styles.categoryTitle}>{cat.category}</h3>
                  {cat.description && (
                    <p className={styles.categoryDesc}>{cat.description}</p>
                  )}
                </div>

                <div className={styles.skillsPills}>
                  {cat.skills.map((skill, sIdx) => (
                    <span key={sIdx} className={styles.skillPill}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
};

CurrentFocus.propTypes = {
  profile: PropTypes.shape({
    currentFocus: PropTypes.arrayOf(PropTypes.string),
    skillCategories: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string,
        category: PropTypes.string.isRequired,
        tag: PropTypes.string,
        description: PropTypes.string,
        skills: PropTypes.arrayOf(PropTypes.string).isRequired,
      })
    ),
    skills: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
  projects: PropTypes.shape({
    featured: PropTypes.arrayOf(PropTypes.object),
    tier2Builds: PropTypes.arrayOf(PropTypes.object),
  }),
};

export default CurrentFocus;
