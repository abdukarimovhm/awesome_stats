import katex from 'katex';

/**
 * Renders LaTeX math into static HTML using KaTeX (same helper pattern as aws-mlu-explain).
 */
export default function katexify(math: string, displayMode = false): string {
	return katex.renderToString(math, {
		displayMode,
		throwOnError: false
	});
}
