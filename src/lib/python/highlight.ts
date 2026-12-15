const KEYWORDS = new Set([
	'import',
	'from',
	'as',
	'def',
	'return',
	'for',
	'in',
	'if',
	'elif',
	'else',
	'while',
	'with',
	'try',
	'except',
	'finally',
	'class',
	'lambda',
	'and',
	'or',
	'not',
	'is',
	'None',
	'True',
	'False',
	'pass',
	'break',
	'continue',
	'yield'
]);

const BUILTINS = new Set([
	'print',
	'len',
	'range',
	'sum',
	'min',
	'max',
	'round',
	'abs',
	'list',
	'dict',
	'set',
	'tuple',
	'float',
	'int',
	'str',
	'zip',
	'enumerate'
]);

const LIBRARIES = new Set(['pd', 'np', 'stats', 'scipy', 'pandas', 'numpy', 'df', 'rng']);

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;');
}

/**
 * Lightweight tokenizer for Python syntax highlighting.
 * Zero runtime dependencies, instant SSR/static rendering.
 */
export function highlightPython(code: string): string {
	const tokenRegex =
		/(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|f?"(?:\\.|[^"\\])*"|f?'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

	let result = '';
	let lastIndex = 0;

	for (const match of code.matchAll(tokenRegex)) {
		const index = match.index ?? 0;
		if (index > lastIndex) {
			result += escapeHtml(code.slice(lastIndex, index));
		}

		const [full, comment, str, num, ident] = match;

		if (comment) {
			result += `<span class="text-zinc-500 italic">${escapeHtml(comment)}</span>`;
		} else if (str) {
			result += `<span class="text-emerald-300">${escapeHtml(str)}</span>`;
		} else if (num) {
			result += `<span class="text-amber-300">${escapeHtml(num)}</span>`;
		} else if (ident) {
			const nextChar = code[index + full.length];
			if (KEYWORDS.has(ident)) {
				result += `<span class="text-rose-400 font-medium">${escapeHtml(ident)}</span>`;
			} else if (LIBRARIES.has(ident)) {
				result += `<span class="text-sky-300">${escapeHtml(ident)}</span>`;
			} else if (BUILTINS.has(ident)) {
				result += `<span class="text-violet-300">${escapeHtml(ident)}</span>`;
			} else if (nextChar === '(') {
				result += `<span class="text-teal-300">${escapeHtml(ident)}</span>`;
			} else {
				result += escapeHtml(ident);
			}
		} else {
			result += escapeHtml(full);
		}

		lastIndex = index + full.length;
	}

	if (lastIndex < code.length) {
		result += escapeHtml(code.slice(lastIndex));
	}

	return result;
}
