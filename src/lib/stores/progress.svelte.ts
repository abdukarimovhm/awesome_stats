export interface LessonProgressEntry {
	completedAt: string;
	score?: number;
	total?: number;
}

type ProgressMap = Record<string, LessonProgressEntry>;

const STORAGE_KEY = 'awesome_stats_progress_v1';

class ProgressStore {
	entries = $state<ProgressMap>({});
	hydrated = $state(false);

	hydrate() {
		if (this.hydrated || typeof window === 'undefined') return;
		try {
			const raw = window.localStorage.getItem(STORAGE_KEY);
			if (raw) {
				const parsed = JSON.parse(raw);
				if (parsed && typeof parsed === 'object') {
					this.entries = parsed as ProgressMap;
				}
			}
		} catch {
			// Ignore storage access errors (private browsing, etc.)
		}
		this.hydrated = true;
	}

	private persist() {
		if (typeof window === 'undefined') return;
		try {
			window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.entries));
		} catch {
			// Ignore storage write errors
		}
	}

	markCompleted(slug: string, score?: number, total?: number) {
		this.hydrate();
		this.entries = {
			...this.entries,
			[slug]: {
				completedAt: new Date().toISOString(),
				...(score !== undefined ? { score } : {}),
				...(total !== undefined ? { total } : {})
			}
		};
		this.persist();
	}

	unmark(slug: string) {
		this.hydrate();
		const next = { ...this.entries };
		delete next[slug];
		this.entries = next;
		this.persist();
	}

	isCompleted(slug: string): boolean {
		return Boolean(this.entries[slug]);
	}

	getEntry(slug: string): LessonProgressEntry | undefined {
		return this.entries[slug];
	}

	completedCount(slugs: string[]): number {
		return slugs.filter((s) => Boolean(this.entries[s])).length;
	}
}

export const progressStore = new ProgressStore();
