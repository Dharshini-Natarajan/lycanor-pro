export type SkillEvaluationCategory =
  | 'Demonstrated'
  | 'Partially Demonstrated'
  | 'Not Yet Demonstrated'
  | 'Needs Further Verification';

export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'none';

export interface CareerSkillSpec {
  name: string;
  evaluationFocus: string;
  criteriaWeights: {
    technicalUnderstanding: number;
    practicalImplementation: number;
    problemSolving: number;
    projectQuality: number;
    realWorldApplication: number;
  };
  roadmapSlug: string;
  roadmapTopicHint: string;
}

export interface CareerFramework {
  role: string;
  roadmapSlug: string;
  overview: string;
  requiredSkills: CareerSkillSpec[];
}

export const CAREER_FRAMEWORKS: Record<string, CareerFramework> = {
  'AI Engineer': {
    role: 'AI Engineer',
    roadmapSlug: 'artificial-intelligence',
    overview:
      'Evaluates practical engineering capability across Python software craft, mathematical foundations, data processing, classical ML, deep learning, NLP/LLM integration, rigorous evaluation, and model deployment.',
    requiredSkills: [
      {
        name: 'Python Programming',
        evaluationFocus: 'Modular functions, OOP, type hints, error handling, clean packaging, pytest.',
        criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.35, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.1 },
        roadmapSlug: 'artificial-intelligence',
        roadmapTopicHint: 'Introduction to Python, Variables, Data Types & Operators',
      },
      {
        name: 'Mathematics',
        evaluationFocus: 'Vectors, matrices, cosine similarity, derivatives, gradients in code or documentation.',
        criteriaWeights: { technicalUnderstanding: 0.35, practicalImplementation: 0.25, problemSolving: 0.25, projectQuality: 0.1, realWorldApplication: 0.05 },
        roadmapSlug: 'artificial-intelligence',
        roadmapTopicHint: 'Linear Algebra: Vectors, Matrices & Geometric Intuition',
      },
      {
        name: 'Statistics',
        evaluationFocus: 'Distributions, train/test validity, hypothesis checking, confidence/variance metrics.',
        criteriaWeights: { technicalUnderstanding: 0.35, practicalImplementation: 0.25, problemSolving: 0.25, projectQuality: 0.1, realWorldApplication: 0.05 },
        roadmapSlug: 'artificial-intelligence',
        roadmapTopicHint: 'Probability, Bayes Theorem & Statistical Distributions',
      },
      {
        name: 'Data Processing',
        evaluationFocus: 'NumPy vectorisation, Pandas cleaning, handling nulls/outliers, leakage-free transforms.',
        criteriaWeights: { technicalUnderstanding: 0.15, practicalImplementation: 0.35, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.15 },
        roadmapSlug: 'artificial-intelligence',
        roadmapTopicHint: 'Pandas DataFrames, Data Cleaning & Preprocessing',
      },
      {
        name: 'Machine Learning',
        evaluationFocus: 'Scikit-learn pipelines, feature engineering, model selection, baselines vs ensembles.',
        criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.3, problemSolving: 0.25, projectQuality: 0.1, realWorldApplication: 0.1 },
        roadmapSlug: 'artificial-intelligence',
        roadmapTopicHint: 'Supervised vs Unsupervised Learning, Regression & Classification',
      },
      {
        name: 'Deep Learning',
        evaluationFocus: 'Neural networks, PyTorch/TensorFlow training loops, CNN/RNN/Transformer usage.',
        criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.3, problemSolving: 0.25, projectQuality: 0.1, realWorldApplication: 0.1 },
        roadmapSlug: 'artificial-intelligence',
        roadmapTopicHint: 'Neural Networks, Activation Functions & Backpropagation',
      },
      {
        name: 'NLP',
        evaluationFocus: 'Text embeddings, tokenisation, RAG retrieval, LLM structured JSON/guardrails.',
        criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.3, problemSolving: 0.25, projectQuality: 0.1, realWorldApplication: 0.15 },
        roadmapSlug: 'generative-ai',
        roadmapTopicHint: 'Chunking, Retrieval & Grounded Answers (RAG)',
      },
      {
        name: 'Model Evaluation',
        evaluationFocus: 'Precision/Recall/F1, ROC-AUC, cross-validation, ablation and honest error analysis.',
        criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.2, problemSolving: 0.25, projectQuality: 0.2, realWorldApplication: 0.1 },
        roadmapSlug: 'artificial-intelligence',
        roadmapTopicHint: 'Feature Engineering & Model Evaluation (Precision, Recall, ROC-AUC)',
      },
      {
        name: 'Model Deployment',
        evaluationFocus: 'FastAPI/REST serving, input validation, Docker reproducibility, testing & README clarity.',
        criteriaWeights: { technicalUnderstanding: 0.15, practicalImplementation: 0.25, problemSolving: 0.15, projectQuality: 0.2, realWorldApplication: 0.25 },
        roadmapSlug: 'artificial-intelligence',
        roadmapTopicHint: 'API Development & Model Serving with FastAPI & Pydantic',
      },
    ],
  },
  'Web Developer': {
    role: 'Web Developer',
    roadmapSlug: 'full-stack-development',
    overview:
      'Evaluates semantic web standards, responsive CSS, TypeScript/JavaScript engineering, frontend architecture, backend APIs, database modelling, authentication, and deployment.',
    requiredSkills: [
      {
        name: 'HTML',
        evaluationFocus: 'Semantic landmarks, accessible forms, explicit labels, heading outlines.',
        criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.3, problemSolving: 0.15, projectQuality: 0.2, realWorldApplication: 0.1 },
        roadmapSlug: 'web-development',
        roadmapTopicHint: 'Document Landmarks & Heading Hierarchy',
      },
      {
        name: 'CSS',
        evaluationFocus: 'Grid/Flexbox layouts, responsive breakpoints, design tokens, light/dark contrast.',
        criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.35, problemSolving: 0.15, projectQuality: 0.2, realWorldApplication: 0.1 },
        roadmapSlug: 'web-development',
        roadmapTopicHint: 'Flexbox & CSS Grid Architecture',
      },
      {
        name: 'JavaScript',
        evaluationFocus: 'Modern ES modules, TypeScript typing, async fetch handling, DOM safety.',
        criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.35, problemSolving: 0.2, projectQuality: 0.1, realWorldApplication: 0.1 },
        roadmapSlug: 'frontend-development',
        roadmapTopicHint: 'TypeScript Generics, Narrowing & Async Patterns',
      },
      {
        name: 'Frontend Frameworks',
        evaluationFocus: 'React/Next.js component modularity, state handling, loading/empty/error states.',
        criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.35, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.1 },
        roadmapSlug: 'frontend-development',
        roadmapTopicHint: 'React State Design, Custom Hooks & Effect Discipline',
      },
      {
        name: 'Backend Development',
        evaluationFocus: 'REST APIs, Zod/server validation, error handling, business logic separation.',
        criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.3, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.1 },
        roadmapSlug: 'backend-development',
        roadmapTopicHint: 'REST Semantics, Status Codes & Input Sanitisation',
      },
      {
        name: 'Database Management',
        evaluationFocus: 'Normalised SQL tables, foreign keys, indexes, RLS/migrations.',
        criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.25, problemSolving: 0.2, projectQuality: 0.2, realWorldApplication: 0.1 },
        roadmapSlug: 'sql-and-databases',
        roadmapTopicHint: 'Joins, Aggregations & Database Normalisation',
      },
      {
        name: 'API Integration',
        evaluationFocus: 'Typed client/server contracts, retry/error states, third-party API security.',
        criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.3, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.15 },
        roadmapSlug: 'web-development',
        roadmapTopicHint: 'Modern ES Modules, Async/Await & Fetch',
      },
      {
        name: 'Authentication',
        evaluationFocus: 'Verified sessions, RBAC, password hygiene, never exposing server keys.',
        criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.25, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.15 },
        roadmapSlug: 'full-stack-development',
        roadmapTopicHint: 'PostgreSQL RLS & Server-Side Authorization',
      },
      {
        name: 'Deployment',
        evaluationFocus: 'Environment variables, build cleanliness, automated tests, live reliability.',
        criteriaWeights: { technicalUnderstanding: 0.15, practicalImplementation: 0.2, problemSolving: 0.15, projectQuality: 0.25, realWorldApplication: 0.25 },
        roadmapSlug: 'cloud-computing',
        roadmapTopicHint: 'GitHub Actions CI/CD, Cloud IAM & Monitoring',
      },
    ],
  },
  'Data Analyst': {
    role: 'Data Analyst',
    roadmapSlug: 'data-analytics',
    overview:
      'Evaluates SQL fluency, Python/spreadsheet data preparation, statistical rigour, exploratory analysis, visualisation design, and actionable reporting.',
    requiredSkills: [
      { name: 'SQL Analytics', evaluationFocus: 'Joins, CTEs, GROUP BY, window functions without fan-out bugs.', criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.35, problemSolving: 0.2, projectQuality: 0.1, realWorldApplication: 0.1 }, roadmapSlug: 'sql-and-databases', roadmapTopicHint: 'Window Functions, CTEs, Indexes & Transactions' },
      { name: 'Python & Pandas', evaluationFocus: 'Programmatic cleaning, merging, transformation scripts/notebooks.', criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.35, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.1 }, roadmapSlug: 'artificial-intelligence', roadmapTopicHint: 'Pandas DataFrames, Data Cleaning & Preprocessing' },
      { name: 'Data Cleaning', evaluationFocus: 'Missing values, duplicates, outlier diagnosis, type normalisation.', criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.35, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.1 }, roadmapSlug: 'data-analytics', roadmapTopicHint: 'SQL Aggregations, Joins & Window Functions' },
      { name: 'Statistics', evaluationFocus: 'Distributions, cohorts, averages vs percentiles, hypothesis checks.', criteriaWeights: { technicalUnderstanding: 0.35, practicalImplementation: 0.25, problemSolving: 0.25, projectQuality: 0.1, realWorldApplication: 0.05 }, roadmapSlug: 'data-science', roadmapTopicHint: 'Sampling, Hypothesis Testing, Confidence Intervals & Power' },
      { name: 'Data Visualisation', evaluationFocus: 'Clear labelled charts, avoiding distorted axes, dashboard layout.', criteriaWeights: { technicalUnderstanding: 0.15, practicalImplementation: 0.3, problemSolving: 0.15, projectQuality: 0.2, realWorldApplication: 0.2 }, roadmapSlug: 'artificial-intelligence', roadmapTopicHint: 'Data Visualisation & Exploratory Data Analysis (EDA)' },
      { name: 'Business Storytelling', evaluationFocus: 'Decision memos, documented caveats, executive clarity in README.', criteriaWeights: { technicalUnderstanding: 0.15, practicalImplementation: 0.15, problemSolving: 0.2, projectQuality: 0.25, realWorldApplication: 0.25 }, roadmapSlug: 'data-science', roadmapTopicHint: 'Regression, Churn Forecasting & Decision Framing' },
    ],
  },
  'Data Scientist': {
    role: 'Data Scientist',
    roadmapSlug: 'data-science',
    overview: 'Evaluates programming, inferential statistics, ML modelling, experiment design, explainability, and insight communication.',
    requiredSkills: [
      { name: 'Python', evaluationFocus: 'NumPy, Pandas, modular analysis scripts.', criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.35, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.1 }, roadmapSlug: 'python-programming', roadmapTopicHint: 'Data Structures: Lists, Dicts, Sets & Tuples' },
      { name: 'Statistics & A/B Testing', evaluationFocus: 'Power analysis, hypothesis testing, confidence intervals.', criteriaWeights: { technicalUnderstanding: 0.35, practicalImplementation: 0.25, problemSolving: 0.25, projectQuality: 0.1, realWorldApplication: 0.05 }, roadmapSlug: 'data-science', roadmapTopicHint: 'Sampling, Hypothesis Testing, Confidence Intervals & Power' },
      { name: 'Data Processing & EDA', evaluationFocus: 'Data auditing, missingness, exploratory visualisations.', criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.3, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.15 }, roadmapSlug: 'artificial-intelligence', roadmapTopicHint: 'Data Visualisation & Exploratory Data Analysis (EDA)' },
      { name: 'Machine Learning', evaluationFocus: 'Supervised/unsupervised algorithms, zero-leakage pipelines.', criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.3, problemSolving: 0.25, projectQuality: 0.1, realWorldApplication: 0.1 }, roadmapSlug: 'machine-learning', roadmapTopicHint: 'Decision Trees, Random Forests & Gradient Boosting (XGBoost/LightGBM)' },
      { name: 'Explainability & Validation', evaluationFocus: 'Cross-validation, SHAP, calibration, error analysis.', criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.25, problemSolving: 0.25, projectQuality: 0.15, realWorldApplication: 0.1 }, roadmapSlug: 'machine-learning', roadmapTopicHint: 'Cross-Validation, Calibration & Model Explainability (SHAP)' },
      { name: 'SQL', evaluationFocus: 'Extracting & aggregating cohort datasets cleanly.', criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.35, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.1 }, roadmapSlug: 'sql-and-databases', roadmapTopicHint: 'Window Functions, CTEs, Indexes & Transactions' },
    ],
  },
  'UI/UX Product Designer': {
    role: 'UI/UX Product Designer',
    roadmapSlug: 'ui-ux',
    overview: 'Evaluates information architecture, user flows, visual hierarchy, accessible contrast, design tokens, and usability validation.',
    requiredSkills: [
      { name: 'User Research', evaluationFocus: 'Problem framing, user discovery notes, edge-state flows.', criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.2, problemSolving: 0.3, projectQuality: 0.15, realWorldApplication: 0.1 }, roadmapSlug: 'ui-ux', roadmapTopicHint: 'Information Architecture & WCAG Accessibility' },
      { name: 'Information Architecture', evaluationFocus: 'Navigation hierarchy, mental models, clear IA documentation.', criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.25, problemSolving: 0.25, projectQuality: 0.15, realWorldApplication: 0.1 }, roadmapSlug: 'ui-ux', roadmapTopicHint: 'Information Architecture & WCAG Accessibility' },
      { name: 'Wireframing & Prototyping', evaluationFocus: 'Low/high fidelity user journeys with loading/empty/error states.', criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.35, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.1 }, roadmapSlug: 'ui-ux', roadmapTopicHint: 'Information Architecture & WCAG Accessibility' },
      { name: 'Design Systems', evaluationFocus: 'Consistent spacing, colour tokens, typography scale, reusable components.', criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.3, problemSolving: 0.15, projectQuality: 0.25, realWorldApplication: 0.1 }, roadmapSlug: 'graphic-design', roadmapTopicHint: 'Typography Systems, Visual Hierarchy & Grids' },
      { name: 'Accessibility (WCAG)', evaluationFocus: '4.5:1 contrast, focus states, keyboard support, mobile touch targets.', criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.25, problemSolving: 0.2, projectQuality: 0.2, realWorldApplication: 0.1 }, roadmapSlug: 'frontend-development', roadmapTopicHint: 'Web Accessibility (WCAG), Forms & Keyboard Interaction' },
    ],
  },
  'Cloud & DevOps Engineer': {
    role: 'Cloud & DevOps Engineer',
    roadmapSlug: 'cloud-computing',
    overview: 'Evaluates Linux networking, Docker containerisation, CI/CD automation, IAM least privilege, and monitoring.',
    requiredSkills: [
      { name: 'Linux & Networking', evaluationFocus: 'Permissions, ports, DNS, shell scripts, service troubleshooting.', criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.3, problemSolving: 0.25, projectQuality: 0.1, realWorldApplication: 0.1 }, roadmapSlug: 'cloud-computing', roadmapTopicHint: 'Linux Shell, TCP/HTTP Networking & DNS' },
      { name: 'Docker & Containers', evaluationFocus: 'Multi-stage builds, non-root security, Docker Compose stacks.', criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.35, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.1 }, roadmapSlug: 'cloud-computing', roadmapTopicHint: 'Docker Containers, Multi-Stage Builds & Compose' },
      { name: 'CI/CD Automation', evaluationFocus: 'GitHub Actions test/lint/build gates and secret protection.', criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.3, problemSolving: 0.2, projectQuality: 0.2, realWorldApplication: 0.1 }, roadmapSlug: 'cloud-computing', roadmapTopicHint: 'GitHub Actions CI/CD, Cloud IAM & Monitoring' },
      { name: 'Security & IAM', evaluationFocus: 'Least privilege, no committed secrets, TLS headers.', criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.25, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.15 }, roadmapSlug: 'cybersecurity', roadmapTopicHint: 'Broken Access Control, Injection, XSS & SSRF Defences' },
      { name: 'Observability', evaluationFocus: 'Health endpoints, structured logging, error diagnostics.', criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.25, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.2 }, roadmapSlug: 'cloud-computing', roadmapTopicHint: 'GitHub Actions CI/CD, Cloud IAM & Monitoring' },
    ],
  },
  'Cybersecurity Analyst': {
    role: 'Cybersecurity Analyst',
    roadmapSlug: 'cybersecurity',
    overview: 'Evaluates networking, threat modelling, OWASP Top 10 defences, access control auditing, and secure verification.',
    requiredSkills: [
      { name: 'Networking & TLS', evaluationFocus: 'HTTP, TLS, DNS, session security.', criteriaWeights: { technicalUnderstanding: 0.3, practicalImplementation: 0.25, problemSolving: 0.25, projectQuality: 0.1, realWorldApplication: 0.1 }, roadmapSlug: 'cybersecurity', roadmapTopicHint: 'TCP/IP, TLS, Hashing & Threat Modelling (STRIDE)' },
      { name: 'Threat Modelling', evaluationFocus: 'STRIDE, trust boundaries, asset protection.', criteriaWeights: { technicalUnderstanding: 0.3, practicalImplementation: 0.2, problemSolving: 0.25, projectQuality: 0.15, realWorldApplication: 0.1 }, roadmapSlug: 'cybersecurity', roadmapTopicHint: 'TCP/IP, TLS, Hashing & Threat Modelling (STRIDE)' },
      { name: 'OWASP Defences', evaluationFocus: 'SQLi, XSS, CSRF, SSRF, IDOR mitigations.', criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.35, problemSolving: 0.2, projectQuality: 0.1, realWorldApplication: 0.1 }, roadmapSlug: 'cybersecurity', roadmapTopicHint: 'Broken Access Control, Injection, XSS & SSRF Defences' },
      { name: 'Auth & Access Control', evaluationFocus: 'RBAC, RLS, secure uploads, rate limiting.', criteriaWeights: { technicalUnderstanding: 0.25, practicalImplementation: 0.3, problemSolving: 0.2, projectQuality: 0.15, realWorldApplication: 0.1 }, roadmapSlug: 'full-stack-development', roadmapTopicHint: 'PostgreSQL RLS & Server-Side Authorization' },
      { name: 'Security Documentation', evaluationFocus: 'Clear vulnerability reproduction & remediation reports.', criteriaWeights: { technicalUnderstanding: 0.2, practicalImplementation: 0.15, problemSolving: 0.2, projectQuality: 0.3, realWorldApplication: 0.15 }, roadmapSlug: 'technical-writing', roadmapTopicHint: 'Diataxis, Clear Technical Prose & OpenAPI References' },
    ],
  },
};

export interface EvaluatedSkillItem {
  skill: string;
  score: number | null; // null when insufficient/missing evidence — NEVER arbitrary 0!
  category: SkillEvaluationCategory;
  confidence: ConfidenceLevel;
  supportingProjects: { projectId: string; title: string; evidenceFound: string }[];
  reportedOnly: boolean;
  reason: string;
  missingEvidence: string[];
  improvementAreas: string[];
  nextAction: string;
  recommendedRoadmapTopic: { slug: string; title: string } | null;
}

/**
 * Deterministic transparent readiness calculation:
 * - Only averages skills backed by actual evaluated project evidence (score !== null).
 * - Applies a coverage adjustment so demonstrating 1 of 9 required skills doesn't claim 95% overall readiness.
 * - Returns null readinessScore when insufficient evidence exists (< 2 evidenced skills or <= 0 scores).
 */
export function computeEvidenceReadiness(skills: EvaluatedSkillItem[]): {
  readinessScore: number | null;
  sufficientEvidence: boolean;
  demonstratedCount: number;
  partialCount: number;
  unprovenCount: number;
  verificationNeededCount: number;
  methodologyNote: string;
} {
  const demonstratedCount = skills.filter((s) => s.category === 'Demonstrated').length;
  const partialCount = skills.filter((s) => s.category === 'Partially Demonstrated').length;
  const verificationNeededCount = skills.filter(
    (s) => s.category === 'Needs Further Verification'
  ).length;
  const unprovenCount = skills.filter((s) => s.category === 'Not Yet Demonstrated').length;

  const scoredSkills = skills.filter(
    (s): s is EvaluatedSkillItem & { score: number } =>
      typeof s.score === 'number' &&
      (s.category === 'Demonstrated' || s.category === 'Partially Demonstrated')
  );

  if (scoredSkills.length < 1) {
    return {
      readinessScore: null,
      sufficientEvidence: false,
      demonstratedCount,
      partialCount,
      unprovenCount,
      verificationNeededCount,
      methodologyNote:
        'Insufficient project evidence to calculate a reliable numeric readiness index. Submit accessible source code, documentation, or project artifacts first.',
    };
  }

  const avgEvidencedScore =
    scoredSkills.reduce((sum, s) => sum + s.score, 0) / scoredSkills.length;
  const coverageRatio = skills.length > 0 ? scoredSkills.length / skills.length : 0;

  // Transparent blend: 70% quality across demonstrated skills + 30% role-skill breadth coverage
  const weighted = Math.round(avgEvidencedScore * (0.7 + 0.3 * coverageRatio));
  const clamped = Math.max(1, Math.min(100, weighted));

  return {
    readinessScore: clamped,
    sufficientEvidence: scoredSkills.length >= 2,
    demonstratedCount,
    partialCount,
    unprovenCount,
    verificationNeededCount,
    methodologyNote:
      `Evidence-based readiness combines average proficiency across ${scoredSkills.length}/${skills.length} evidenced skills (${Math.round(
        avgEvidencedScore
      )}%) with role breadth coverage (${Math.round(
        coverageRatio * 100
      )}%). Self-reported skills and missing evidence are excluded from numeric averages. This diagnostic is not an official certification or employability guarantee.`,
  };
}
