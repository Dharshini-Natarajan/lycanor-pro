import mammoth from 'mammoth';

export interface RepoInspectionResult {
  status: 'accessible' | 'private_or_not_found' | 'rate_limited' | 'inaccessible' | 'not_provided';
  checkedAt: string;
  repoFullName?: string;
  defaultBranch?: string;
  description?: string | null;
  primaryLanguage?: string | null;
  languages?: Record<string, number>;
  topics?: string[];
  fileTreeSample?: string[];
  totalFilesDetected?: number;
  hasTests?: boolean;
  testFilesFound?: string[];
  dependencyFilesFound?: string[];
  readmeExcerpt?: string;
  sampledFiles?: { path: string; excerpt: string }[];
  failureReason?: string;
}

export interface LiveUrlCheckResult {
  status: 'reachable' | 'unreachable' | 'blocked_or_invalid' | 'not_provided';
  checkedAt: string;
  url?: string;
  httpStatus?: number;
  pageTitle?: string;
  failureReason?: string;
}

const GITHUB_URL_RE =
  /^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git|\/(?:tree|blob)\/.*|\/?)$/i;

export function parseGitHubOwnerRepo(url: string): { owner: string; repo: string } | null {
  const m = url.trim().match(GITHUB_URL_RE);
  if (!m) return null;
  const owner = m[1];
  const repo = m[2].replace(/\.git$/i, '');
  if (!owner || !repo) return null;
  return { owner, repo };
}

export function isSafePublicHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host === '::1' ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

const CODE_PRIORITY_PATTERNS = [
  /^package\.json$/i,
  /^requirements\.txt$/i,
  /^pyproject\.toml$/i,
  /^dockerfile$/i,
  /^cargo\.toml$/i,
  /^go\.mod$/i,
  /(?:^|\/)(?:main|app|index|server|train|model|pipeline|routes?)\.(?:py|ts|tsx|js|jsx|go|java)$/i,
  /(?:test|spec).*\.(?:py|ts|tsx|js|jsx)$/i,
];

export async function inspectGitHubRepository(
  githubUrl: string | null | undefined
): Promise<RepoInspectionResult> {
  const checkedAt = new Date().toISOString();
  if (!githubUrl || !githubUrl.trim()) {
    return { status: 'not_provided', checkedAt };
  }

  const parsed = parseGitHubOwnerRepo(githubUrl);
  if (!parsed) {
    return {
      status: 'inaccessible',
      checkedAt,
      failureReason:
        'URL is not a valid standard GitHub repository URL (expected https://github.com/<owner>/<repo>).',
    };
  }

  const { owner, repo } = parsed;
  const fullName = `${owner}/${repo}`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'LYCANOR-Project-Evaluator/1.0',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const metaRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers,
      signal: AbortSignal.timeout(7000),
    });

    if (metaRes.status === 404) {
      return {
        status: 'private_or_not_found',
        checkedAt,
        repoFullName: fullName,
        failureReason: `GitHub returned HTTP 404 for ${fullName}. The repository is either private or does not exist. Private repositories cannot be read automatically—please upload source files or documentation directly.`,
      };
    }

    if (metaRes.status === 403 || metaRes.status === 429) {
      return {
        status: 'rate_limited',
        checkedAt,
        repoFullName: fullName,
        failureReason: `GitHub API returned HTTP ${metaRes.status} (rate limit or access restriction). Upload key project files or README directly for full inspection.`,
      };
    }

    if (!metaRes.ok) {
      return {
        status: 'inaccessible',
        checkedAt,
        repoFullName: fullName,
        failureReason: `GitHub API returned HTTP ${metaRes.status}.`,
      };
    }

    const meta = (await metaRes.json()) as {
      full_name?: string;
      default_branch?: string;
      description?: string | null;
      language?: string | null;
      topics?: string[];
    };
    const defaultBranch = meta.default_branch || 'main';

    const [langRes, readmeRes, treeRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${owner}/${repo}/languages`, {
        headers,
        signal: AbortSignal.timeout(6000),
      }).catch(() => null),
      fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, {
        headers: { ...headers, Accept: 'application/vnd.github.raw+json' },
        signal: AbortSignal.timeout(6000),
      }).catch(() => null),
      fetch(
        `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(
          defaultBranch
        )}?recursive=1`,
        { headers, signal: AbortSignal.timeout(7000) }
      ).catch(() => null),
    ]);

    const languages =
      langRes && langRes.ok ? ((await langRes.json()) as Record<string, number>) : {};
    const readmeRaw = readmeRes && readmeRes.ok ? await readmeRes.text() : '';
    const readmeExcerpt = readmeRaw.slice(0, 4500);

    let allPaths: string[] = [];
    if (treeRes && treeRes.ok) {
      const treeJson = (await treeRes.json()) as {
        tree?: { path?: string; type?: string; size?: number }[];
      };
      allPaths = (treeJson.tree ?? [])
        .filter((n) => n.type === 'blob' && typeof n.path === 'string')
        .map((n) => n.path as string);
    }

    const dependencyFilesFound = allPaths.filter((p) =>
      /(?:^|\/)(package\.json|requirements\.txt|pyproject\.toml|dockerfile|cargo\.toml|go\.mod)$/i.test(
        p
      )
    );
    const testFilesFound = allPaths.filter((p) =>
      /(?:^|\/)(?:tests?|__tests__|specs?)\/|(?:test|spec)\.[a-z0-9]+$/i.test(p)
    );

    const candidateSamplePaths = Array.from(
      new Set([
        ...dependencyFilesFound.slice(0, 2),
        ...testFilesFound.slice(0, 1),
        ...allPaths.filter((p) => CODE_PRIORITY_PATTERNS.some((re) => re.test(p))),
        ...allPaths.filter((p) => /\.(py|ts|tsx|js|jsx|sql|go|java|html|css)$/i.test(p)),
      ])
    ).slice(0, 5);

    const sampledFiles: { path: string; excerpt: string }[] = [];
    for (const filePath of candidateSamplePaths) {
      try {
        const rawRes = await fetch(
          `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(
            defaultBranch
          )}/${filePath.split('/').map(encodeURIComponent).join('/')}`,
          { signal: AbortSignal.timeout(5000) }
        );
        if (rawRes.ok) {
          const txt = await rawRes.text();
          sampledFiles.push({ path: filePath, excerpt: txt.slice(0, 2200) });
        }
      } catch {
        // skip single file read timeout cleanly
      }
    }

    return {
      status: 'accessible',
      checkedAt,
      repoFullName: meta.full_name || fullName,
      defaultBranch,
      description: meta.description ?? null,
      primaryLanguage: meta.language ?? null,
      languages,
      topics: meta.topics ?? [],
      fileTreeSample: allPaths.slice(0, 120),
      totalFilesDetected: allPaths.length,
      hasTests: testFilesFound.length > 0,
      testFilesFound: testFilesFound.slice(0, 20),
      dependencyFilesFound,
      readmeExcerpt,
      sampledFiles,
    };
  } catch (err) {
    return {
      status: 'inaccessible',
      checkedAt,
      repoFullName: fullName,
      failureReason:
        err instanceof Error
          ? `Could not connect to GitHub API (${err.message}). Upload source files or README directly to supply verifiable evidence.`
          : 'Network unavailable while inspecting GitHub repository.',
    };
  }
}

export async function checkLiveDeploymentUrl(
  liveUrl: string | null | undefined
): Promise<LiveUrlCheckResult> {
  const checkedAt = new Date().toISOString();
  if (!liveUrl || !liveUrl.trim()) return { status: 'not_provided', checkedAt };
  if (!isSafePublicHttpUrl(liveUrl)) {
    return {
      status: 'blocked_or_invalid',
      checkedAt,
      url: liveUrl,
      failureReason: 'Live URL must be a valid public http(s) URL.',
    };
  }

  try {
    const res = await fetch(liveUrl.trim(), {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(5000),
    });
    const html = (await res.text().catch(() => '')).slice(0, 16000);
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const pageTitle = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim().slice(0, 140) : undefined;
    return {
      status: res.ok ? 'reachable' : 'unreachable',
      checkedAt,
      url: liveUrl.trim(),
      httpStatus: res.status,
      pageTitle,
      ...(res.ok ? {} : { failureReason: `Live URL returned HTTP ${res.status}.` }),
    };
  } catch (err) {
    return {
      status: 'unreachable',
      checkedAt,
      url: liveUrl.trim(),
      failureReason: err instanceof Error ? err.message : 'Live URL could not be reached.',
    };
  }
}

const TEXT_CODE_EXT_RE =
  /\.(txt|md|json|py|ts|tsx|js|jsx|html|css|sql|yml|yaml|csv|java|c|cpp|h|go|rs)$/i;

export async function extractUploadedEvidenceText(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): Promise<string | null> {
  if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    const res = await mammoth.extractRawText({ buffer }).catch(() => null);
    return res?.value ? res.value.slice(0, 12000) : null;
  }
  if (mimeType === 'application/pdf') {
    const raw = buffer.toString('latin1');
    const matches = raw.match(/\(([^()\\]{3,200})\)/g) ?? [];
    const cleaned = matches
      .map((m) => m.slice(1, -1).replace(/[^\x20-\x7E]/g, ' '))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned ? cleaned.slice(0, 12000) : null;
  }
  if (mimeType.startsWith('text/') || mimeType === 'application/json' || TEXT_CODE_EXT_RE.test(fileName)) {
    const txt = buffer.toString('utf8');
    if (txt.includes('\u0000')) return null;
    return txt.slice(0, 12000);
  }
  return null;
}
