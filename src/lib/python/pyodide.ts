export type PyodideStatus =
	| 'idle'
	| 'loading-runtime'
	| 'loading-packages'
	| 'ready'
	| 'running'
	| 'error';

export interface PyodideRunResult {
	stdout: string;
	stderr: string;
	htmlTable: string | null;
	durationMs: number;
	error: string | null;
}

interface PyodideInstance {
	loadPackage: (packages: string | string[]) => Promise<void>;
	runPythonAsync: (code: string) => Promise<unknown>;
	globals: {
		set: (name: string, value: unknown) => void;
		get: (name: string) => unknown;
	};
}

declare global {
	interface Window {
		loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInstance>;
	}
}

const PYODIDE_VERSION = '0.27.4';
const PYODIDE_CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let pyodidePromise: Promise<PyodideInstance> | null = null;
const loadedPackages = new Set<string>();

function loadScript(src: string): Promise<void> {
	return new Promise((resolve, reject) => {
		const existing = document.querySelector(`script[src="${src}"]`);
		if (existing) {
			if (window.loadPyodide) {
				resolve();
				return;
			}
			existing.addEventListener('load', () => resolve(), { once: true });
			existing.addEventListener('error', () => reject(new Error('Failed to load Pyodide script')), {
				once: true
			});
			return;
		}
		const script = document.createElement('script');
		script.src = src;
		script.async = true;
		script.onload = () => resolve();
		script.onerror = () => reject(new Error('Failed to load Pyodide from jsDelivr CDN'));
		document.head.appendChild(script);
	});
}

async function ensurePyodide(
	packages: string[],
	onStatus?: (status: PyodideStatus, message: string) => void
): Promise<PyodideInstance> {
	if (!pyodidePromise) {
		onStatus?.('loading-runtime', `Downloading Pyodide v${PYODIDE_VERSION} (WebAssembly)...`);
		pyodidePromise = (async () => {
			await loadScript(`${PYODIDE_CDN}pyodide.js`);
			if (!window.loadPyodide) {
				throw new Error('Pyodide loader not found on window');
			}
			return await window.loadPyodide({ indexURL: PYODIDE_CDN });
		})();
	}

	const pyodide = await pyodidePromise;

	const missing = packages.filter((pkg) => !loadedPackages.has(pkg));
	if (missing.length > 0) {
		onStatus?.('loading-packages', `Loading Python packages: ${missing.join(', ')}...`);
		await pyodide.loadPackage(missing);
		for (const pkg of missing) loadedPackages.add(pkg);
	}

	onStatus?.('ready', 'Python environment ready');
	return pyodide;
}

/**
 * Execute Python code in Pyodide, capturing stdout/stderr and auto-rendering
 * a trailing pandas DataFrame or Series as an HTML table.
 */
export async function runPythonInBrowser(
	code: string,
	packages: string[] = ['numpy', 'pandas', 'scipy'],
	onStatus?: (status: PyodideStatus, message: string) => void
): Promise<PyodideRunResult> {
	const start = performance.now();
	try {
		const pyodide = await ensurePyodide(packages, onStatus);
		onStatus?.('running', 'Executing Python...');

		pyodide.globals.set('__user_code__', code);

		const runner = `
import ast, io, json, sys, traceback

_stdout = io.StringIO()
_stderr = io.StringIO()
_html_table = None
_error = None
_ns = {}

_orig_out, _orig_err = sys.stdout, sys.stderr
sys.stdout, sys.stderr = _stdout, _stderr

try:
    _tree = ast.parse(__user_code__, mode="exec")
    if _tree.body and isinstance(_tree.body[-1], ast.Expr):
        _last = _tree.body.pop()
        exec(compile(_tree, "<sandbox>", "exec"), _ns)
        _val = eval(compile(ast.Expression(_last.value), "<sandbox>", "eval"), _ns)
        if _val is not None:
            if hasattr(_val, "to_html"):
                _html_table = _val.to_html(classes="df-table", border=0, max_rows=12)
            elif hasattr(_val, "to_frame"):
                _html_table = _val.to_frame().to_html(classes="df-table", border=0, max_rows=12)
            else:
                print(repr(_val))
    else:
        exec(compile(_tree, "<sandbox>", "exec"), _ns)
except Exception:
    _error = traceback.format_exc()
finally:
    sys.stdout, sys.stderr = _orig_out, _orig_err

json.dumps({
    "stdout": _stdout.getvalue(),
    "stderr": _stderr.getvalue(),
    "htmlTable": _html_table,
    "error": _error
})
`;

		const raw = (await pyodide.runPythonAsync(runner)) as string;
		const parsed = JSON.parse(raw) as {
			stdout: string;
			stderr: string;
			htmlTable: string | null;
			error: string | null;
		};

		onStatus?.('ready', 'Done');
		return {
			...parsed,
			durationMs: Math.round(performance.now() - start)
		};
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		onStatus?.('error', message);
		return {
			stdout: '',
			stderr: '',
			htmlTable: null,
			durationMs: Math.round(performance.now() - start),
			error: message
		};
	}
}
