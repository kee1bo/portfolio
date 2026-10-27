import React from 'react';
import styles from './ProjectSchematic.module.css';

const SCHEMATIC_META = {
  'autonomous-course-engine': {
    fig: 'FIG. 01 // DAG-SCORM',
    spec: 'TENANT_ISO · RAGAS',
    accentBg: 'rgba(219, 234, 254, 0.22)'
  },
  'realtime-voice-cx-agent': {
    fig: 'FIG. 02 // VOICE-CX',
    spec: 'TTFT < 350MS · ZERO-TRUST',
    accentBg: 'rgba(209, 250, 229, 0.22)'
  },
  'reservoir-evergreen-analytics': {
    fig: 'FIG. 03 // RESERVOIR',
    spec: 'AS_KNOWN_AT · BITEMPORAL',
    accentBg: 'rgba(252, 231, 243, 0.22)'
  },
  'altium-evergreen-funds': {
    fig: 'FIG. 04 // ALTIUM-FUND',
    spec: '2,000 MC TRIALS · WATERFALL',
    accentBg: 'rgba(207, 250, 254, 0.24)'
  },
  'first-principles-slm-compression': {
    fig: 'FIG. 05 // SLM-CSA2',
    spec: '21M BPE · H(X_T) PATCH',
    accentBg: 'rgba(224, 231, 255, 0.24)'
  },
  'hierarchical-rl-quant-engine': {
    fig: 'FIG. 06 // HMM-PPO',
    spec: '3-REGIME · CVAR GUARD',
    accentBg: 'rgba(254, 243, 199, 0.24)'
  },
  'scholar-hybrid-rag': {
    fig: 'FIG. 07 // HYBRID-RRF',
    spec: 'HNSW + BM25 · K=60',
    accentBg: 'rgba(224, 242, 254, 0.22)'
  },
  'cairn-private-credit-monitor': {
    fig: 'FIG. 08 // CAIRN-CREDIT',
    spec: '9-DIM COVENANT · EDGAR',
    accentBg: 'rgba(209, 250, 229, 0.22)'
  },
  'voiceops-call-intelligence': {
    fig: 'FIG. 09 // VOICEOPS-QA',
    spec: 'DIARIZED RUBRIC · SSE',
    accentBg: 'rgba(255, 237, 213, 0.24)'
  },
  'invoice-layout-clustering-cv': {
    fig: 'FIG. 10 // LAYOUT-HDBSCAN',
    spec: '89% ACC · HUNGARIAN',
    accentBg: 'rgba(243, 232, 255, 0.24)'
  },
  'commercial-truck-parking-cv': {
    fig: 'FIG. 11 // YARD-VISION',
    spec: 'STALL FSM · AUTO-LEDGER',
    accentBg: 'rgba(204, 251, 241, 0.22)'
  },
  'enterprise-doc-forensics': {
    fig: 'FIG. 12 // DOC-FORENSICS',
    spec: 'ELA + EXIF · XREF TREE',
    accentBg: 'rgba(255, 228, 230, 0.22)'
  },
  'island-wayland-voice-runtime': {
    fig: 'FIG. 13 // WAYLAND-ISLAND',
    spec: '60FPS · 6-WORKER POOL',
    accentBg: 'rgba(219, 234, 254, 0.24)'
  }
};

const renderSchematicGeometry = (slug) => {
  switch (slug) {
    /* 1. Autonomous Course Generation & Pedagogical Eval Engine:
       Isometric Multi-Stage DAG planes + Ragas Pedagogical Eval Rings (Soft Sky Blue) */
    case 'autonomous-course-engine':
      return (
        <g>
          {/* Outer dashed pedagogical rubric orbit */}
          <circle
            cx="120"
            cy="100"
            r="72"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3.5 3.5"
            className={styles.orbitLine}
          />
          {/* Translucent Sky-Blue Isometric Curriculum Plane */}
          <polygon
            points="52,112 120,74 188,112 120,150"
            fill="rgba(147, 197, 253, 0.52)"
            stroke="#0f172a"
            strokeWidth="1.2"
            className={styles.accentShape}
          />
          {/* Upper Stage Plane (Outline -> Slides -> SCORM) */}
          <polygon
            points="64,86 120,54 176,86 120,118"
            fill="rgba(186, 230, 253, 0.42)"
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          {/* Vertical Tenant Isolation Pillar Axis */}
          <line x1="120" y1="22" x2="120" y2="178" stroke="#0f172a" strokeWidth="1.1" />
          <line x1="52" y1="112" x2="52" y2="62" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="188" y1="112" x2="188" y2="62" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          {/* Inner Ragas Verification Ring */}
          <ellipse
            cx="120"
            cy="86"
            rx="34"
            ry="18"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1.15"
          />
          {/* DAG Checkpoint Nodes */}
          <circle cx="120" cy="54" r="3.5" fill="#0f172a" />
          <circle cx="64" cy="86" r="3.2" fill="#0f172a" />
          <circle cx="176" cy="86" r="3.2" fill="#0f172a" />
          <circle cx="120" cy="118" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="150" r="3.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.4" />
          <circle cx="120" cy="86" r="4" fill="#0284c7" />
        </g>
      );

    /* 2. Low-Latency Cascaded Telephony CX Agent:
       Inspired by Screenshot 1 Top-Right: Concentric acoustic wave rings + Mint Green Zero-Trust Qdrant Filter Lens */
    case 'realtime-voice-cx-agent':
      return (
        <g>
          {/* Concentric Acoustic Propagation Rings */}
          <circle
            cx="120"
            cy="100"
            r="74"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3 3"
            className={styles.orbitLine}
          />
          <circle
            cx="120"
            cy="100"
            r="54"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1.1"
          />
          {/* Mint Green Zero-Trust Qdrant Retrieval Core */}
          <circle
            cx="120"
            cy="100"
            r="34"
            fill="rgba(167, 243, 208, 0.62)"
            stroke="#0f172a"
            strokeWidth="1.2"
            className={styles.accentShape}
          />
          {/* Horizontal & Vertical Streaming Axes */}
          <line x1="28" y1="100" x2="212" y2="100" stroke="#0f172a" strokeWidth="1" />
          <line x1="120" y1="18" x2="120" y2="182" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          {/* Acoustic Harmonic Wave Curve */}
          <path
            d="M 46 100 Q 65 66, 84 100 T 120 100 T 156 100 T 194 100"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1.35"
          />
          {/* Cascaded Stage Anchor Nodes (STT -> RAG -> LLM -> TTS) */}
          <circle cx="46" cy="100" r="3.5" fill="#0f172a" />
          <circle cx="86" cy="100" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="100" r="4" fill="#059669" />
          <circle cx="154" cy="100" r="3.5" fill="#0f172a" />
          <circle cx="194" cy="100" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="46" r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.3" />
          <circle cx="120" cy="154" r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.3" />
        </g>
      );

    /* 3. Reservoir — Institutional Evergreen Fund Performance & Bitemporal Reconciliation:
       Inspired directly by Screenshot 2 Top Card: Rose-Pink Bitemporal Cylinder + Equilibrium Axis + Orbit */
    case 'reservoir-evergreen-analytics':
      return (
        <g>
          {/* Outer Bitemporal Audit Orbit */}
          <circle
            cx="120"
            cy="100"
            r="68"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3.5 3.5"
            className={styles.orbitLine}
          />
          {/* Bitemporal Ledger Cylinder Body (Rose Pastel) */}
          <path
            d="M 78 78 L 78 124 A 42 15 0 0 0 162 124 L 162 78 Z"
            fill="rgba(251, 207, 232, 0.62)"
            stroke="#0f172a"
            strokeWidth="1.2"
            className={styles.accentShape}
          />
          {/* Cylinder Top Ellipse (as_known_at Cutoff Plane) */}
          <ellipse
            cx="120"
            cy="78"
            rx="42"
            ry="15"
            fill="rgba(252, 231, 243, 0.85)"
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          {/* Cylinder Bottom Dashed Hidden Arc */}
          <ellipse
            cx="120"
            cy="124"
            rx="42"
            ry="15"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {/* Vertical Reconciliation Equilibrium Axis */}
          <line x1="120" y1="22" x2="120" y2="178" stroke="#0f172a" strokeWidth="1.2" />
          {/* Horizontal Tolerance Chord */}
          <line x1="42" y1="102" x2="198" y2="102" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          {/* Anchor Nodes */}
          <circle cx="120" cy="32" r="4" fill="#0f172a" />
          <circle cx="120" cy="78" r="3.5" fill="#e11d48" />
          <circle cx="120" cy="139" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="168" r="3.5" fill="#0f172a" />
          <circle cx="78" cy="102" r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.3" />
          <circle cx="162" cy="102" r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.3" />
        </g>
      );

    /* 4. Altium — Dual-Workspace Evergreen Fund Pacing & Monte Carlo Liquidity Engine:
       Inspired directly by Screenshot 2 Second Card: Isometric Cube inside Hexagonal Liquidity Boundary (Ice Cyan/Blue) */
    case 'altium-evergreen-funds':
      return (
        <g>
          {/* Outer Monte Carlo Confidence Ring */}
          <circle
            cx="120"
            cy="100"
            r="72"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3.5 3.5"
            className={styles.orbitLine}
          />
          {/* Translucent Ice-Blue Isometric Liquidity Cube Top & Left/Right Faces */}
          <polygon
            points="120,44 168,72 120,100 72,72"
            fill="rgba(165, 243, 252, 0.65)"
            stroke="#0f172a"
            strokeWidth="1.2"
            className={styles.accentShape}
          />
          <polygon
            points="72,72 120,100 120,156 72,128"
            fill="rgba(147, 197, 253, 0.42)"
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          <polygon
            points="168,72 120,100 120,156 168,128"
            fill="rgba(224, 242, 254, 0.55)"
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          {/* Internal Dashed Dual-Workspace Diagonal Vectors */}
          <line x1="72" y1="128" x2="168" y2="72" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="72" y1="72" x2="168" y2="128" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="120" y1="24" x2="120" y2="176" stroke="#0f172a" strokeWidth="1" />
          {/* Vertex Anchor Nodes */}
          <circle cx="120" cy="44" r="3.5" fill="#0f172a" />
          <circle cx="168" cy="72" r="3.5" fill="#0f172a" />
          <circle cx="72" cy="72" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="100" r="4" fill="#0284c7" />
          <circle cx="72" cy="128" r="3.5" fill="#0f172a" />
          <circle cx="168" cy="128" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="156" r="3.5" fill="#0f172a" />
        </g>
      );

    /* 5. First-Principles 21M PyTorch Transformer & SLM Compression (BPE vs Entropy Patching + CSA2):
       Inspired by Screenshot 1 Left Featured Card: Cascaded CSA2 KV-Sharing Planes (Full -> Reindex -> Reuse) in Lavender */
    case 'first-principles-slm-compression':
      return (
        <g>
          {/* Outer Attention Context Ring */}
          <circle
            cx="120"
            cy="100"
            r="74"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3.5 3.5"
            className={styles.orbitLine}
          />
          {/* Layer 1: Full KV Producer Plane (Lavender Fill) */}
          <polygon
            points="54,74 114,44 154,68 94,98"
            fill="rgba(199, 210, 254, 0.68)"
            stroke="#0f172a"
            strokeWidth="1.2"
            className={styles.accentShape}
          />
          {/* Layer 2: Reindex Projection Plane */}
          <polygon
            points="68,102 128,72 168,96 108,126"
            fill="rgba(224, 231, 255, 0.55)"
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          {/* Layer 3: Direct KV-Reuse Plane */}
          <polygon
            points="82,130 142,100 182,124 122,154"
            fill="rgba(165, 180, 252, 0.38)"
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          {/* Cross-Layer KV Pointer Vectors */}
          <line x1="104" y1="71" x2="132" y2="127" stroke="#0f172a" strokeWidth="1.2" />
          <line x1="54" y1="74" x2="82" y2="130" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="154" y1="68" x2="182" y2="124" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          {/* Entropy Spike Nodes */}
          <circle cx="104" cy="71" r="4" fill="#4f46e5" />
          <circle cx="118" cy="99" r="3.5" fill="#0f172a" />
          <circle cx="132" cy="127" r="3.5" fill="#0f172a" />
          <circle cx="54" cy="74" r="3" fill="#0f172a" />
          <circle cx="182" cy="124" r="3" fill="#0f172a" />
        </g>
      );

    /* 6. Hierarchical Regime-Switching RL Quantitative Engine (HMM + PPO):
       3-State Markov Regime Simplex Triangle + PPO Policy Trajectory & Warm Amber Fill */
    case 'hierarchical-rl-quant-engine':
      return (
        <g>
          {/* Outer Markov State-Space Circle */}
          <circle
            cx="120"
            cy="102"
            r="70"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3.5 3.5"
            className={styles.orbitLine}
          />
          {/* 3-Regime Probability Simplex (Warm Amber Fill) */}
          <polygon
            points="120,36 180,140 60,140"
            fill="rgba(253, 230, 138, 0.56)"
            stroke="#0f172a"
            strokeWidth="1.25"
            className={styles.accentShape}
          />
          {/* Inner Equilibrium Inscribed Circle */}
          <circle
            cx="120"
            cy="105"
            r="34"
            fill="rgba(254, 243, 199, 0.5)"
            stroke="#0f172a"
            strokeWidth="1.1"
          />
          {/* Centroid & Regime Transition Lines */}
          <line x1="120" y1="36" x2="120" y2="140" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="60" y1="140" x2="150" y2="88" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="180" y1="140" x2="90" y2="88" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          {/* PPO Policy Trajectory Curve */}
          <path
            d="M 48 124 C 88 124, 102 72, 120 105 C 138 138, 158 68, 192 68"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1.4"
          />
          {/* Regime Vertex Nodes (Bull, Bear, Sideways) */}
          <circle cx="120" cy="36" r="4" fill="#0f172a" />
          <circle cx="180" cy="140" r="4" fill="#0f172a" />
          <circle cx="60" cy="140" r="4" fill="#0f172a" />
          <circle cx="120" cy="105" r="4" fill="#d97706" />
        </g>
      );

    /* 7. Scholar: Hybrid Dense-Sparse RAG (Qdrant HNSW + BM25 + RRF):
       Dual Intersecting Retrieval Spheres + Central Reciprocal Rank Fusion Lens */
    case 'scholar-hybrid-rag':
      return (
        <g>
          {/* Dense HNSW Sphere */}
          <circle
            cx="96"
            cy="100"
            r="48"
            fill="rgba(186, 230, 253, 0.48)"
            stroke="#0f172a"
            strokeWidth="1.2"
            className={styles.accentShape}
          />
          {/* Sparse BM25 Sphere */}
          <circle
            cx="144"
            cy="100"
            r="48"
            fill="rgba(199, 210, 254, 0.45)"
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          {/* Outer Bounding Synthesis Orbit */}
          <circle
            cx="120"
            cy="100"
            r="74"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {/* RRF Convergence Axis */}
          <line x1="120" y1="26" x2="120" y2="174" stroke="#0f172a" strokeWidth="1.15" />
          <line x1="36" y1="100" x2="204" y2="100" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          {/* Nodes */}
          <circle cx="96" cy="100" r="3.5" fill="#0f172a" />
          <circle cx="144" cy="100" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="60" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="140" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="100" r="4.5" fill="#0284c7" />
        </g>
      );

    /* 8. Cairn — Private Credit Portfolio Monitoring & SEC EDGAR Covenant Risk Engine:
       Multi-Axis Covenant Radar Polygon & Concentric Threshold Rings (Mint Emerald) */
    case 'cairn-private-credit-monitor':
      return (
        <g>
          <circle
            cx="120"
            cy="100"
            r="70"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3.5 3.5"
            className={styles.orbitLine}
          />
          <circle
            cx="120"
            cy="100"
            r="46"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
          />
          {/* Covenant Risk Polygon */}
          <polygon
            points="120,38 168,66 158,128 120,154 74,124 78,68"
            fill="rgba(167, 243, 208, 0.55)"
            stroke="#0f172a"
            strokeWidth="1.25"
            className={styles.accentShape}
          />
          {/* Radial Stress Axes */}
          <line x1="120" y1="30" x2="120" y2="170" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="58" y1="64" x2="182" y2="136" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="182" y1="64" x2="58" y2="136" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          {/* Covenant Breach / Safe Nodes */}
          <circle cx="120" cy="38" r="3.5" fill="#0f172a" />
          <circle cx="168" cy="66" r="3.5" fill="#0f172a" />
          <circle cx="158" cy="128" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="154" r="3.5" fill="#0f172a" />
          <circle cx="74" cy="124" r="3.5" fill="#0f172a" />
          <circle cx="78" cy="68" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="100" r="4" fill="#059669" />
        </g>
      );

    /* 9. VoiceOps — Post-Call QA & Coaching Intelligence:
       Dual Speaker Diarization Planes + Evaluation Rubric Diamond (Soft Peach/Amber) */
    case 'voiceops-call-intelligence':
      return (
        <g>
          <circle
            cx="120"
            cy="100"
            r="68"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3.5 3.5"
          />
          <polygon
            points="120,40 180,100 120,160 60,100"
            fill="rgba(254, 215, 170, 0.58)"
            stroke="#0f172a"
            strokeWidth="1.2"
            className={styles.accentShape}
          />
          <rect
            x="88"
            y="68"
            width="64"
            height="64"
            fill="rgba(255, 255, 255, 0.65)"
            stroke="#0f172a"
            strokeWidth="1.15"
          />
          <line x1="40" y1="100" x2="200" y2="100" stroke="#0f172a" strokeWidth="1" />
          <line x1="120" y1="30" x2="120" y2="170" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx="120" cy="40" r="3.5" fill="#0f172a" />
          <circle cx="180" cy="100" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="160" r="3.5" fill="#0f172a" />
          <circle cx="60" cy="100" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="100" r="4" fill="#ea580c" />
        </g>
      );

    /* 10. Unsupervised Invoice Layout Clustering & Multi-Modal Extraction:
       Document Spatial Bounding Boxes + HDBSCAN Density Manifold (Soft Violet) */
    case 'invoice-layout-clustering-cv':
      return (
        <g>
          {/* Document Page Frame */}
          <rect
            x="64"
            y="36"
            width="112"
            height="128"
            fill="rgba(233, 213, 255, 0.45)"
            stroke="#0f172a"
            strokeWidth="1.2"
            className={styles.accentShape}
          />
          {/* Structural Layout Regions */}
          <rect x="76" y="48" width="48" height="22" fill="#ffffff" stroke="#0f172a" strokeWidth="1.1" />
          <rect x="76" y="80" width="88" height="36" fill="rgba(199, 210, 254, 0.55)" stroke="#0f172a" strokeWidth="1.1" />
          <rect x="116" y="126" width="48" height="24" fill="#ffffff" stroke="#0f172a" strokeWidth="1.1" />
          {/* HDBSCAN Centroid Projection Orbit */}
          <circle
            cx="120"
            cy="100"
            r="72"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3.5 3.5"
          />
          {/* Bipartite Graph Edges */}
          <line x1="100" y1="59" x2="120" y2="98" stroke="#0f172a" strokeWidth="1.1" />
          <line x1="120" y1="98" x2="140" y2="138" stroke="#0f172a" strokeWidth="1.1" />
          <circle cx="100" cy="59" r="3.5" fill="#0f172a" />
          <circle cx="120" cy="98" r="4" fill="#7c3aed" />
          <circle cx="140" cy="138" r="3.5" fill="#0f172a" />
        </g>
      );

    /* 11. Commercial Truck Parking CV & Automated Yard Billing:
       Isometric Yard Stall Grid + Camera Frustum Projection Cone (Teal Cyan) */
    case 'commercial-truck-parking-cv':
      return (
        <g>
          {/* Isometric Yard Plane */}
          <polygon
            points="44,126 120,86 196,126 120,166"
            fill="rgba(153, 246, 228, 0.55)"
            stroke="#0f172a"
            strokeWidth="1.2"
            className={styles.accentShape}
          />
          {/* Stall Partition Lines */}
          <line x1="70" y1="112" x2="146" y2="152" stroke="#0f172a" strokeWidth="1" />
          <line x1="96" y1="99" x2="172" y2="139" stroke="#0f172a" strokeWidth="1" />
          {/* Camera Frustum Projection Rays from Top Sensor Node */}
          <line x1="120" y1="34" x2="44" y2="126" stroke="#0f172a" strokeWidth="1" strokeDasharray="3.5 3.5" />
          <line x1="120" y1="34" x2="196" y2="126" stroke="#0f172a" strokeWidth="1" strokeDasharray="3.5 3.5" />
          <line x1="120" y1="34" x2="120" y2="166" stroke="#0f172a" strokeWidth="1.1" />
          <circle cx="120" cy="34" r="4.5" fill="#0f172a" />
          <circle cx="120" cy="126" r="4" fill="#0d9488" />
          <circle cx="82" cy="126" r="3" fill="#0f172a" />
          <circle cx="158" cy="126" r="3" fill="#0f172a" />
        </g>
      );

    /* 12. Enterprise Document Forensics & Tamper-Detection Pipeline:
       Error Level Analysis (ELA) Inspection Lens + PDF XRef Tree (Soft Rose) */
    case 'enterprise-doc-forensics':
      return (
        <g>
          <circle
            cx="120"
            cy="100"
            r="68"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3.5 3.5"
            className={styles.orbitLine}
          />
          <rect
            x="72"
            y="52"
            width="96"
            height="96"
            fill="rgba(254, 205, 211, 0.52)"
            stroke="#0f172a"
            strokeWidth="1.2"
            className={styles.accentShape}
          />
          <circle
            cx="120"
            cy="100"
            r="34"
            fill="rgba(255, 255, 255, 0.78)"
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          <line x1="72" y1="52" x2="168" y2="148" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="168" y1="52" x2="72" y2="148" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="120" y1="24" x2="120" y2="176" stroke="#0f172a" strokeWidth="1" />
          <circle cx="120" cy="100" r="4" fill="#e11d48" />
          <circle cx="72" cy="52" r="3" fill="#0f172a" />
          <circle cx="168" cy="52" r="3" fill="#0f172a" />
          <circle cx="72" cy="148" r="3" fill="#0f172a" />
          <circle cx="168" cy="148" r="3" fill="#0f172a" />
        </g>
      );

    /* 13. Island — GNOME Wayland Compositor HUD & Concurrent Voice-AI Runtime:
       Dynamic Island Capsule Geometry + 6-Worker Radial Audio Ring (Soft Sky-Slate) */
    case 'island-wayland-voice-runtime':
    default:
      return (
        <g>
          <circle
            cx="120"
            cy="100"
            r="70"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="3.5 3.5"
            className={styles.orbitLine}
          />
          {/* Dynamic Island Pill Capsule */}
          <rect
            x="56"
            y="76"
            width="128"
            height="48"
            rx="24"
            ry="24"
            fill="rgba(191, 219, 254, 0.62)"
            stroke="#0f172a"
            strokeWidth="1.25"
            className={styles.accentShape}
          />
          <circle
            cx="84"
            cy="100"
            r="12"
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          <line x1="112" y1="100" x2="164" y2="100" stroke="#0f172a" strokeWidth="1.2" />
          <line x1="120" y1="24" x2="120" y2="176" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx="84" cy="100" r="4" fill="#0284c7" />
          <circle cx="138" cy="100" r="3.5" fill="#0f172a" />
          <circle cx="164" cy="100" r="3.5" fill="#0f172a" />
        </g>
      );
  }
};

const ProjectSchematic = ({ slug, variant = 'default', className = '' }) => {
  const meta = SCHEMATIC_META[slug] || {
    fig: 'FIG. 00 // ARCH-SPEC',
    spec: 'PRODUCTION SYSTEM',
    accentBg: 'rgba(219, 234, 254, 0.2)'
  };

  const frameClass = [
    styles.schematicFrame,
    variant === 'large' ? styles.schematicFrameLarge : '',
    variant === 'hero' ? styles.schematicFrameHero : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={frameClass}
      style={{
        backgroundColor: '#ffffff'
      }}
      aria-hidden="true"
    >
      <span className={styles.metaTopLeft}>{meta.fig}</span>
      <span className={`${styles.cornerTick} ${styles.tickTR}`}>+</span>
      <span className={`${styles.cornerTick} ${styles.tickBL}`}>+</span>
      <svg
        viewBox="0 0 240 200"
        className={styles.svgCanvas}
        xmlns="http://www.w3.org/2000/svg"
      >
        {renderSchematicGeometry(slug)}
      </svg>
      <span className={styles.metaBottomRight}>{meta.spec}</span>
    </div>
  );
};

export default ProjectSchematic;
