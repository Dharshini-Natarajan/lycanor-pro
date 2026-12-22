import {
  ytSearchUrl,
  type LearningPathCatalogItem,
  type RoadmapModule,
  type RoadmapTopic,
} from '../lib/learning/roadmap-types.ts';
import {
  COMPACT_CURATED_MODULES,
  EXTRA_CURATED_PATH_SPECS,
  type ModuleBlueprint,
  type PathSpecEntry,
  type TopicBlueprint,
} from './rich-roadmaps-spec.ts';

export type { LearningPathCatalogItem, RoadmapModule, RoadmapTopic };

export const LEARNING_CATEGORIES: string[] = [
  'Web development',
  'Frontend development',
  'Backend development',
  'Full-stack development',
  'Python programming',
  'Java programming',
  'C programming',
  'C++ programming',
  'Data analytics',
  'Data science',
  'Artificial intelligence',
  'Machine learning',
  'Deep learning',
  'Generative AI',
  'SQL and databases',
  'Cloud computing',
  'Cybersecurity',
  'UI/UX',
  'Graphic design',
  'Video editing',
  'Content creation',
  'Digital marketing',
  'Software testing',
  'Technical writing',
];

function hydrateTopics(slug: string, mIdx: number, topics: TopicBlueprint[], objectives: string[]): RoadmapTopic[] {
  return topics.map((t, tIdx) => {
    const ytLinks =
      t.youtube && t.youtube.length > 0
        ? t.youtube.map((y) => ({
            title: y.title,
            channel: y.channel,
            url: ytSearchUrl(y.query),
          }))
        : [
            {
              title: `${t.title} — Guided Video Walkthrough`,
              channel: 'Curated YouTube Search',
              url: ytSearchUrl(`${t.title} tutorial`),
            },
          ];

    return {
      id: `${slug}-m${mIdx + 1}-t${tIdx + 1}`,
      title: t.title,
      summary: t.summary,
      explanation: t.explanation || `${t.summary} Focus on ${t.example}`,
      subtopics:
        t.subtopics && t.subtopics.length > 0
          ? t.subtopics
          : [t.summary, t.example, t.exercise],
      learningObjectives:
        t.learningObjectives && t.learningObjectives.length > 0
          ? t.learningObjectives
          : objectives.slice(0, 2),
      depthLevel: t.depth,
      studyMethods: [
        'Read official reference docs and summarise core rules in 5 bullet points',
        'Recreate the practical example independently from scratch',
        'Complete the hands-on exercise and test failure/edge cases',
      ],
      practicalExamples: t.example,
      practiceExercises: t.exercise,
      miniProjectSuggestion: t.miniProject || `Build a focused mini-project applying ${t.title}`,
      estimatedMinutes: t.estimatedMinutes ?? 55,
      youtubeLinks: ytLinks,
      resources: [
        { title: t.docTitle, type: 'documentation', url: t.docUrl },
        ...ytLinks.slice(0, 1).map((y) => ({
          title: `YouTube: ${y.title}`,
          type: 'video' as const,
          url: y.url,
        })),
        {
          title: `${t.title} — Study Studio Notes Prompt`,
          type: 'exercise',
          url: '/study-studio',
        },
      ],
    };
  });
}

function buildStructuredPath(
  slug: string,
  title: string,
  category: string,
  description: string,
  prerequisites: string[],
  estimatedHours: number,
  moduleSpecs: ModuleBlueprint[],
  miniProjects: string[],
  finalTitle: string,
  finalDesc: string
): LearningPathCatalogItem {
  return {
    slug,
    title,
    category,
    description,
    introduction: `${description} This LYCANOR roadmap guides you level-by-level from foundations to real deliverables—explaining what to learn, subtopics to cover, practical exercises, and projects to build.`,
    prerequisites,
    estimatedHours,
    difficulty: 'Beginner to Practical Readiness',
    miniProjects,
    finalProjectBrief: {
      title: finalTitle,
      description: finalDesc,
      deliverables: [
        'Public or shareable GitHub repository / portfolio artifact',
        'Screenshots or exported visual evidence',
        'Short demonstration video (up to 3 minutes)',
        'Written technical & problem-solving reflection',
      ],
    },
    modules: moduleSpecs.map((m, mIdx) => ({
      id: `${slug}-m${mIdx + 1}`,
      title: m.title,
      description: m.desc,
      learningObjectives: m.objectives,
      depthNotes: m.depth,
      assignmentTitle: m.assignment,
      assignmentInstructions: m.assignmentInstructions,
      evaluationCriteria: [
        'Technical accuracy & conceptual clarity',
        'Working functionality & edge-case handling',
        'Code / design cleanliness & structure',
        'Documentation & explanation quality',
      ],
      topics: hydrateTopics(slug, mIdx, m.topics, m.objectives),
    })),
  };
}

function fromSpec(spec: PathSpecEntry): LearningPathCatalogItem {
  return buildStructuredPath(
    spec.slug,
    spec.title,
    spec.category,
    spec.description,
    spec.prerequisites,
    spec.estimatedHours,
    spec.modules,
    spec.miniProjects,
    spec.finalTitle,
    spec.finalDesc
  );
}

const CORE_DETAILED_PATHS: LearningPathCatalogItem[] = [
  buildStructuredPath(
    'web-development',
    'Web Development Foundations to Production',
    'Web development',
    'Master semantic HTML, modern responsive CSS, JavaScript fundamentals, accessibility, and connecting real APIs from scratch.',
    ['Basic computer literacy', 'Curiosity to build and debug step-by-step'],
    64,
    [
      {
        title: 'Module 1: Semantic HTML & Accessible Structure',
        desc: 'Learn how browsers and screen readers interpret web documents cleanly.',
        objectives: [
          'Author valid semantic landmarks (header, nav, main, footer)',
          'Build accessible forms with explicit labels and validation',
        ],
        depth: 'Must be able to structure a multi-section webpage from memory without div-soup.',
        assignment: 'Build a Semantic Portfolio & Enquiry Page',
        assignmentInstructions:
          'Create a responsive personal showcase page with semantic landmarks, an accessible contact form, and proper heading hierarchy.',
        topics: [
          {
            title: 'Document Landmarks & Heading Hierarchy',
            summary: 'Understand semantic tags, ARIA landmarks, and outline structure.',
            subtopics: ['header / nav / main / article / footer landmarks', 'Sequential h1–h6 outlines', 'Buttons vs links semantics'],
            depth: 'Practical Mastery — zero non-semantic clickable divs.',
            example: 'Refactor a div-based landing page into header, nav, main, section, and footer.',
            exercise: 'Audit your own page headings and fix any skipped heading levels.',
            miniProject: 'Semantic One-Page Profile Site',
            docTitle: 'MDN: HTML Elements Reference',
            docUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element',
            youtube: [{ title: 'HTML Semantic Structure Full Guide', channel: 'freeCodeCamp', query: 'MDN semantic HTML accessibility tutorial' }],
          },
          {
            title: 'Accessible Forms & Native Validation',
            summary: 'Use label/for, autocomplete, required, and accessible error states.',
            subtopics: ['Explicit labels & fieldsets', 'HTML5 constraints & aria-describedby hints', 'Keyboard Tab order'],
            depth: 'Practical Mastery — test keyboard navigation with Tab only.',
            example: 'Build a registration form with name, email, DOB, and password reveal toggle.',
            exercise: 'Add clear validation hints linked with aria-describedby.',
            miniProject: 'Accessible Multi-Section Contact & Intake Form',
            docTitle: 'web.dev: Learn Forms',
            docUrl: 'https://web.dev/learn/forms/',
            youtube: [{ title: 'Modern Accessible Web Forms', channel: 'Kevin Powell', query: 'Accessible HTML forms validation tutorial' }],
          },
        ],
      },
      {
        title: 'Module 2: Responsive CSS Layout Systems',
        desc: 'Master Flexbox, CSS Grid, fluid typography, and mobile-first breakpoints.',
        objectives: [
          'Build complex 2D layouts with CSS Grid and 1D alignment with Flexbox',
          'Design deliberately for mobile, tablet, and desktop viewports',
        ],
        depth: 'Confident building layouts without CSS frameworks before using Tailwind.',
        assignment: 'Build a Responsive Services Directory Layout',
        assignmentInstructions:
          'Implement a 3-column desktop / 2-column tablet / 1-column mobile card grid with a collapsible mobile navigation drawer.',
        topics: [
          {
            title: 'Flexbox & CSS Grid Architecture',
            summary: 'Combine Grid for page shells with Flexbox for component internals.',
            subtopics: ['1D Flexbox axis & wrapping', '2D CSS Grid tracks & minmax()', 'Gap spacing & responsive containers'],
            depth: 'Practical Mastery.',
            example: 'Create a responsive dashboard shell with sticky header and sidebar.',
            exercise: 'Convert a fixed-width layout into an intrinsic auto-fit Grid.',
            miniProject: '3-Breakpoint Responsive Card Directory',
            docTitle: 'MDN: CSS Grid Layout',
            docUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout',
            youtube: [{ title: 'CSS Grid & Flexbox Complete Guide', channel: 'Kevin Powell', query: 'Kevin Powell CSS Grid Flexbox' }],
          },
          {
            title: 'Mobile-First Breakpoints & Design Tokens',
            summary: 'Maintain consistent colour, spacing, and typography tokens.',
            subtopics: ['CSS Custom Properties (:root)', 'Dark/light theme surface tokens', 'Eliminating horizontal scrollbars'],
            depth: 'Applied Fluency.',
            example: 'Define CSS custom properties for surfaces, text contrast, and spacing.',
            exercise: 'Verify zero horizontal overflow at 360px viewport width.',
            miniProject: 'Themeable Design Token Stylesheet',
            docTitle: 'web.dev: Responsive Design',
            docUrl: 'https://web.dev/learn/design/',
          },
        ],
      },
      {
        title: 'Module 3: JavaScript & API Integration',
        desc: 'Write clean asynchronous JavaScript, handle DOM events, and connect REST APIs.',
        objectives: [
          'Manipulate DOM state safely without XSS vulnerabilities',
          'Fetch JSON APIs with proper loading, empty, and error states',
        ],
        depth: 'Able to build interactive multi-state web tools independently.',
        assignment: 'Connect a Live API Search & Filter App',
        assignmentInstructions:
          'Build an interactive directory that fetches JSON data, filters in real time, persists bookmarks, and handles network failures gracefully.',
        topics: [
          {
            title: 'Modern ES Modules, Async/Await & Fetch',
            summary: 'Handle promises, HTTP status codes, and structured error handling.',
            subtopics: ['Event delegation & textContent safety (XSS prevention)', 'fetch + res.ok + try/catch', 'Loading, empty & error UI states'],
            depth: 'Practical Mastery.',
            example: 'Fetch public repository data and render cards with loading skeletons.',
            exercise: 'Add retry handling and explicit user error feedback when offline.',
            miniProject: 'Interactive Live Search & Bookmark App',
            docTitle: 'MDN: Using the Fetch API',
            docUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch',
            youtube: [{ title: 'JavaScript Async Await & Fetch API', channel: 'Traversy Media', query: 'JavaScript Fetch API Async Await Tutorial' }],
          },
        ],
      },
    ],
    ['Responsive Community Card Component', 'Interactive Study Timer Web Widget'],
    'Production-Ready Multi-Page Organisation Website',
    'Design and deploy a responsive, accessible multi-page website for a real-world community or local business with form validation, dynamic search, and API integration.'
  ),
  buildStructuredPath(
    'python-programming',
    'Python Programming for Real-World Problem Solving',
    'Python programming',
    'Go from Python basics to clean object-oriented design, file handling, data processing, and CLI/automation utilities.',
    ['No prior programming experience required'],
    50,
    [
      {
        title: 'Module 1: Core Syntax, Control Flow & Functions',
        desc: 'Develop strong algorithmic thinking with variables, loops, functions, and clean error handling.',
        objectives: [
          'Write modular functions with type hints and docstrings',
          'Handle exceptions cleanly instead of crashing on bad input',
        ],
        depth: 'Write clean functions from scratch without relying on memorised snippets.',
        assignment: 'Build a Robust CLI Scientific & Expense Calculator',
        assignmentInstructions:
          'Create a menu-driven Python calculator supporting history logging, unit conversion, and input validation.',
        topics: [
          {
            title: 'Data Structures: Lists, Dicts, Sets & Tuples',
            summary: 'Choose the right data structure based on lookup speed and mutability.',
            subtopics: ['List mutability & slicing', 'Set deduplication & O(1) lookup', 'Dict indexing & defaultdict'],
            depth: 'Practical Mastery.',
            example: 'Index student records by ID in a dictionary for O(1) lookup.',
            exercise: 'Deduplicate and group CSV rows using collections.defaultdict.',
            miniProject: 'CLI Student Roster & Analytics Tool',
            docTitle: 'Python Official Tutorial',
            docUrl: 'https://docs.python.org/3/tutorial/datastructures.html',
            youtube: [{ title: 'Python Data Structures Deep Dive', channel: 'Corey Schafer', query: 'Corey Schafer Python Lists Sets Dicts' }],
          },
          {
            title: 'File Handling, CSV/JSON & Pathlib',
            summary: 'Read, validate, transform, and safely write structured files.',
            subtopics: ['pathlib.Path cross-platform paths', 'Context managers (`with open`)', 'JSON & CSV validation'],
            depth: 'Practical Mastery.',
            example: 'Parse a messy JSON export and generate a clean summary report.',
            exercise: 'Build a script that validates missing columns in a CSV file.',
            miniProject: 'Automated File Organiser & Report Exporter',
            docTitle: 'Python pathlib & json Docs',
            docUrl: 'https://docs.python.org/3/library/pathlib.html',
          },
        ],
      },
      {
        title: 'Module 2: Modularity, Testing & Automation',
        desc: 'Structure multi-file Python packages, write unit tests, and automate repetitive tasks.',
        objectives: [
          'Write pytest unit tests covering normal and edge cases',
          'Organise reusable modules inside virtual environments',
        ],
        depth: 'Ready to contribute to real Python backend or data scripts.',
        assignment: 'Build a Dataset Cleaner & Automated Report Generator',
        assignmentInstructions:
          'Write a Python tool that ingests raw CSV files, cleans whitespace/dates, computes summary metrics, and passes a pytest suite.',
        topics: [
          {
            title: 'Unit Testing with pytest & Virtual Environments',
            summary: 'Isolate dependencies and verify correctness automatically.',
            subtopics: ['venv & requirements.txt isolation', 'pytest fixtures & parametrize', 'Testing failure paths cleanly'],
            depth: 'Applied Fluency.',
            example: 'Write parameterised tests for date normalisers and currency parsers.',
            exercise: 'Achieve 100% pass across 8 edge-case tests you author.',
            miniProject: 'Tested CSV Data Normalisation Package',
            docTitle: 'pytest Documentation',
            docUrl: 'https://docs.pytest.org/en/stable/',
            youtube: [{ title: 'pytest Tutorial for Python Developers', channel: 'Corey Schafer', query: 'Corey Schafer pytest unit testing Python' }],
          },
        ],
      },
    ],
    ['CLI Study Flashcard Engine', 'Automated Folder & Log Organiser'],
    'End-to-End Python Data Processing & Automation CLI',
    'Build a documented, tested Python application that ingests multi-format records, validates anomalies, exports formatted reports, and logs execution diagnostics.'
  ),
  buildStructuredPath(
    'full-stack-development',
    'Full-Stack TypeScript, Next.js & PostgreSQL Engineering',
    'Full-stack development',
    'Architect secure full-stack applications with React, Next.js App Router, REST/Server Actions, PostgreSQL, and role-based access control.',
    ['HTML/CSS/JS fundamentals', 'Basic SQL familiarity helpful'],
    85,
    [
      {
        title: 'Module 1: Modern React & TypeScript Architecture',
        desc: 'Design reusable typed UI components, accessible dialogs, and predictable client state.',
        objectives: [
          'Model domain entities with strict TypeScript interfaces and Zod schemas',
          'Build accessible forms and server-backed mutations',
        ],
        depth: 'Zero `any` types; clean separation of UI and domain logic.',
        assignment: 'Build a Typed CRUD Workspace Module',
        assignmentInstructions:
          'Create a responsive task-board module in Next.js + TypeScript with Zod validation and optimistic error recovery.',
        topics: [
          {
            title: 'Type-Safe Forms, Zod Validation & API Contracts',
            summary: 'Share validation schemas cleanly between client UX and server security.',
            subtopics: ['TypeScript strict domain types', 'Zod discriminated unions & field errors', 'Next.js App Router Server vs Client boundaries'],
            depth: 'Production Standard.',
            example: 'Validate a multi-field enquiry payload on both form blur and API route.',
            exercise: 'Add field-level error focus routing on invalid submit.',
            miniProject: 'Validated Multi-Step Enquiry Wizard',
            docTitle: 'Next.js Documentation',
            docUrl: 'https://nextjs.org/docs',
            youtube: [{ title: 'Next.js App Router & TypeScript Full Guide', channel: 'Lee Robinson / Vercel', query: 'Next.js App Router TypeScript Forms Validation' }],
          },
        ],
      },
      {
        title: 'Module 2: Relational Databases, Auth & Row-Level Security',
        desc: 'Model relational schemas in PostgreSQL and enforce backend permissions.',
        objectives: [
          'Design normalised tables with foreign keys and indexes',
          'Write PostgreSQL Row-Level Security policies to prevent data leaks',
        ],
        depth: 'Security-first mindset — never rely solely on UI hiding.',
        assignment: 'Design & Secure a Multi-Role Backend Endpoint',
        assignmentInstructions:
          'Implement an authenticated API route with role verification, input sanitisation, and audit logging.',
        topics: [
          {
            title: 'PostgreSQL RLS & Server-Side Authorization',
            summary: 'Enforce strict tenant and role isolation at the database layer.',
            subtopics: ['Session-based auth vs service-role safety', 'Row-Level Security helper functions', 'Never trusting client user_id'],
            depth: 'Production Standard.',
            example: 'Verify that a company role cannot query another company or private learner rows.',
            exercise: 'Write access-control tests asserting 403 Forbidden for unauthorised roles.',
            miniProject: 'Role-Isolated Workspace Backend Module',
            docTitle: 'Supabase Row Level Security Guide',
            docUrl: 'https://supabase.com/docs/guides/database/postgres/row-level-security',
            youtube: [{ title: 'PostgreSQL Row Level Security Explained', channel: 'Supabase', query: 'Supabase Row Level Security PostgreSQL tutorial' }],
          },
        ],
      },
    ],
    ['Role-Based Notes API', 'Accessible Modal & Table Design System'],
    'Production Full-Stack Client & Project Tracking System',
    'Build and document a full-stack Next.js + PostgreSQL application with authentication, role isolation, file uploads, and automated verification tests.'
  ),
  buildStructuredPath(
    'data-analytics',
    'Data Analytics: SQL, Python & Decision Dashboards',
    'Data analytics',
    'Turn raw, messy datasets into trustworthy analyses, KPI dashboards, and clear stakeholder recommendations.',
    ['Basic spreadsheet comfort'],
    55,
    [
      {
        title: 'Module 1: Data Cleaning & Exploratory Analysis',
        desc: 'Diagnose missing values, duplicates, outliers, and schema inconsistencies.',
        objectives: [
          'Clean multi-table datasets reproducibly in SQL and Python (pandas)',
          'Compute cohort, retention, and variance metrics accurately',
        ],
        depth: 'Never trust raw averages without checking distributions and nulls.',
        assignment: 'Clean & Analyse an E-Commerce Operations Dataset',
        assignmentInstructions:
          'Produce a documented cleaning log, summary tables, and 4 meaningful visualisations answering business questions.',
        topics: [
          {
            title: 'SQL Aggregations, Joins & Window Functions',
            summary: 'Use GROUP BY, CTEs, ROW_NUMBER, and running totals for real reporting.',
            subtopics: ['Multi-table joins without fan-out', 'CTEs for readable multi-step queries', 'RANK, LAG/LEAD & rolling averages'],
            depth: 'Practical Mastery.',
            example: 'Calculate monthly active learner retention using SQL CTEs.',
            exercise: 'Write a query identifying top 3 skills per region without sub-select bugs.',
            miniProject: 'SQL Monthly Cohort & KPI Report',
            docTitle: 'PostgreSQL Window Functions',
            docUrl: 'https://www.postgresql.org/docs/current/tutorial-window.html',
            youtube: [{ title: 'SQL for Data Analytics Full Course', channel: 'Alex The Analyst', query: 'Alex The Analyst SQL Data Analytics Tutorial' }],
          },
        ],
      },
    ],
    ['Sales Funnel Cleaning Notebook', 'KPI Executive Summary Deck'],
    'End-to-End Business Intelligence & Insight Report',
    'Clean a real dataset, build interactive KPI visualisations, validate statistical findings, and record a 3-minute executive walkthrough.'
  ),
  buildStructuredPath(
    'generative-ai',
    'Generative AI, Prompt Engineering & RAG Systems',
    'Generative AI',
    'Design reliable LLM applications, retrieval-augmented generation (RAG) pipelines, structured outputs, and safety guardrails.',
    ['Python or JavaScript basics', 'Understanding of HTTP APIs'],
    60,
    [
      {
        title: 'Module 1: Structured Prompting & Server-Side AI Integration',
        desc: 'Build deterministic JSON outputs, system guardrails, and usage metering.',
        objectives: [
          'Separate system instructions from untrusted user documents',
          'Handle rate limits, token budgets, and fallback states gracefully',
        ],
        depth: 'Production engineering over prompt tricks.',
        assignment: 'Build a Document Summariser & Flashcard Extractor',
        assignmentInstructions:
          'Create a server-side endpoint that accepts study notes, validates file length, extracts key concepts + quiz questions, and handles unconfigured keys safely.',
        topics: [
          {
            title: 'Chunking, Retrieval & Grounded Answers (RAG)',
            summary: 'Reduce hallucinations by citing retrieved source passages.',
            subtopics: ['Semantic + keyword hybrid retrieval', 'Chunk size & overlap tuning', 'Strict JSON schema validation on LLM output', 'Prompt injection resistance'],
            depth: 'Practical Mastery.',
            example: 'Chunk uploaded lecture notes into overlapping segments and cite matching paragraphs.',
            exercise: 'Evaluate 5 edge-case questions where the answer is NOT in the document.',
            miniProject: 'Cited Study Notes RAG Engine',
            docTitle: 'Google Gemini API Docs',
            docUrl: 'https://ai.google.dev/gemini-api/docs',
            youtube: [{ title: 'Build Production RAG Systems Step by Step', channel: 'freeCodeCamp', query: 'RAG Retrieval Augmented Generation Tutorial Python' }],
          },
        ],
      },
    ],
    ['Grounded Q&A Assistant', 'AI Rubric Feedback Evaluator'],
    'Domain-Grounded AI Study & Documentation Copilot',
    'Design, test, and document an AI assistant with strict server-side key handling, usage quotas, structured JSON outputs, and clear citation grounding.'
  ),
  buildStructuredPath(
    'ui-ux',
    'UI/UX Product Design & Design Systems',
    'UI/UX',
    'Learn user research, information architecture, wireframing, accessible UI systems, and interactive prototyping.',
    ['Visual curiosity and empathy for users'],
    50,
    [
      {
        title: 'Module 1: User Flows, Wireframes & Visual Hierarchy',
        desc: 'Solve real usability problems before choosing colours or fonts.',
        objectives: [
          'Map clear user journeys and edge states (empty, error, loading)',
          'Design accessible contrast, spacing, and mobile touch targets',
        ],
        depth: 'Every screen decision must trace back to a user task.',
        assignment: 'Design Wireframes & High-Fidelity Landing + Dashboard Flow',
        assignmentInstructions:
          'Deliver low-fidelity wireframes, a reusable colour/type token sheet, and an interactive mobile + desktop prototype.',
        topics: [
          {
            title: 'Information Architecture & WCAG Accessibility',
            summary: 'Design legible interfaces with 4.5:1 text contrast and 48px mobile tap targets.',
            subtopics: ['Task flows & edge states (empty/error/loading)', 'WCAG contrast & focus indicators', 'Component tokens & Figma Auto-Layout'],
            depth: 'Practical Mastery.',
            example: 'Audit an onboarding form for cognitive load and error clarity.',
            exercise: 'Redesign a cluttered dashboard into 3 clear priority zones.',
            miniProject: 'Mobile Onboarding Wireframe & Token Kit',
            docTitle: 'WCAG Quick Reference',
            docUrl: 'https://www.w3.org/WAI/WCAG22/quickref/',
            youtube: [{ title: 'UI/UX Design Full Course & Figma Tokens', channel: 'Flux Academy / freeCodeCamp', query: 'UI UX Design Systems Accessibility Figma Tutorial' }],
          },
        ],
      },
    ],
    ['Mobile Onboarding Wireframe Flow', 'Accessible Component Token Kit'],
    'Complete Product UX Case Study & Interactive Prototype',
    'Conduct user discovery, map flows, design responsive desktop/mobile screens with a cohesive design system, and document usability testing insights.'
  ),
  ...EXTRA_CURATED_PATH_SPECS.map(fromSpec),
];

function slugifyCategory(category: string): string {
  return category
    .toLowerCase()
    .replace(/\+/g, 'plus')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const DETAILED_BY_CATEGORY = new Map(
  CORE_DETAILED_PATHS.map((p) => [p.category.toLowerCase(), p])
);

export const LEARNING_PATHS_CATALOG: LearningPathCatalogItem[] = LEARNING_CATEGORIES.map(
  (category) => {
    const existing = DETAILED_BY_CATEGORY.get(category.toLowerCase());
    if (existing) return existing;

    const slug = slugifyCategory(category);
    const compact = COMPACT_CURATED_MODULES[slug];

    if (compact) {
      return buildStructuredPath(
        slug,
        `${category} — Structured Practical Roadmap`,
        category,
        `Curated, hands-on ${category} curriculum taking you from foundational fluency to verified real-world projects.`,
        ['Consistent daily study commitment', 'Willingness to practise through real exercises'],
        compact.hours,
        compact.modules,
        compact.miniProjects,
        compact.finalTitle,
        compact.finalDesc
      );
    }

    return buildStructuredPath(
      slug,
      `${category} — Structured Practical Roadmap`,
      category,
      `Structured, hands-on ${category} pathway taking you from foundational concepts to verifiable real-world deliverables.`,
      ['Consistent daily study commitment', 'Willingness to practise through real exercises'],
      45,
      [
        {
          title: `Module 1: Core Foundations of ${category}`,
          desc: `Establish mental models, terminology, tooling, and disciplined habits in ${category}.`,
          objectives: [
            `Understand core principles and standard workflows in ${category}`,
            `Complete foundational exercises without copying blindly`,
          ],
          depth: 'Concept clarity + independent small-scale execution.',
          assignment: `${category} Foundation Practical Task`,
          assignmentInstructions: `Apply Module 1 concepts in ${category} to produce a clean, documented starter artifact and explain your choices.`,
          topics: [
            {
              title: `Core Concepts & Tooling Setup in ${category}`,
              summary: `Set up your workspace, learn essential vocabulary, and explore real industry outputs.`,
              subtopics: ['Environment setup & tools', 'Core mental models', 'Reading quality examples'],
              depth: 'Foundational Fluency.',
              example: `Walk through a complete starter example in ${category} step by step.`,
              exercise: `Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.`,
              docTitle: `${category} Reference Overview`,
              docUrl: 'https://developer.mozilla.org/',
            },
          ],
        },
      ],
      [`${category} Starter Artifact`],
      `${category} Capstone Final Project`,
      `Synthesise everything learned in ${category} into an original, documented capstone project demonstrating practical competence.`
    );
  }
);
