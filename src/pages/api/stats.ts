/**
 * Live repository stats for the home page hero. Falls back to bundled values
 * whenever GitHub or npm are unreachable, so the page always renders.
 */

const FALLBACK = {
  githubStars: 0,
  latestRelease: 'v0.4.1',
  latestReleaseDate: '12/30/2026',
  monthlyDownloads: 'new',
  testsCount: 422,
  typescriptShare: 93,
  runtimeDeps: 1,
};

const GITHUB_API = 'https://api.github.com/repos/fumaly/jango';
const GITHUB_RELEASES = 'https://api.github.com/repos/fumaly/jango/releases?per_page=1';
const NPM_DOWNLOADS = 'https://api.npmjs.org/downloads/point/last-month/jango-web';

export async function GET() {
  const [github, releases, downloads] = await Promise.allSettled([
    fetch(GITHUB_API, {
      headers: { 'User-Agent': 'jango-site' },
      signal: AbortSignal.timeout(4000),
    }).then((r) => r.json()),
    fetch(GITHUB_RELEASES, {
      headers: { 'User-Agent': 'jango-site' },
      signal: AbortSignal.timeout(4000),
    }).then((r) => r.json()),
    fetch(NPM_DOWNLOADS, { signal: AbortSignal.timeout(4000) }).then((r) =>
      r.json(),
    ),
  ]);

  const stats = { ...FALLBACK };

  if (github.status === 'fulfilled' && typeof github.value?.stargazers_count === 'number') {
    stats.githubStars = github.value.stargazers_count;
  }
  if (releases.status === 'fulfilled' && Array.isArray(releases.value) && releases.value[0]) {
    const release = releases.value[0];
    stats.latestRelease = release.tag_name ?? FALLBACK.latestRelease;
    const published = new Date(release.published_at ?? release.created_at);
    if (!Number.isNaN(published.getTime())) {
      stats.latestReleaseDate = `${published.getMonth() + 1}/${published.getDate()}/${published.getFullYear()}`;
    }
  }
  if (downloads.status === 'fulfilled' && typeof downloads.value?.downloads === 'number') {
    stats.monthlyDownloads = downloads.value.downloads.toLocaleString('en-US');
  }

  return Response.json(stats, {
    headers: { 'cache-control': 'public, max-age=300' },
  });
}
