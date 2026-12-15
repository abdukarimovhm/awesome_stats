export const SITE_CONFIG = {
	githubOwner: 'abdukarimovhm',
	githubRepo: 'awesome_stats',
	githubBranch: 'main'
} as const;

export function githubRepoUrl(): string {
	return `https://github.com/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}`;
}

export function githubBlobUrl(repoPath: string): string {
	const clean = repoPath.replace(/^\/+/, '');
	return `https://github.com/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}/blob/${SITE_CONFIG.githubBranch}/${clean}`;
}

export function githubTreeUrl(repoPath: string): string {
	const clean = repoPath.replace(/^\/+/, '');
	return `https://github.com/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}/tree/${SITE_CONFIG.githubBranch}/${clean}`;
}

export function githubRawUrl(repoPath: string): string {
	const clean = repoPath.replace(/^\/+/, '');
	return `https://raw.githubusercontent.com/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}/${SITE_CONFIG.githubBranch}/${clean}`;
}

export function colabUrl(notebookPath: string): string {
	const clean = notebookPath.replace(/^\/+/, '');
	return `https://colab.research.google.com/github/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}/blob/${SITE_CONFIG.githubBranch}/${clean}`;
}
