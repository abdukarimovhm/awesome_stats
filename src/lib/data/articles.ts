export type TrackId = 'foundations' | 'inference' | 'pandas' | 'resampling' | 'causal';

export interface ArticleMeta {
	slug: string;
	lessonNumber: number;
	title: string;
	subtitle: string;
	track: TrackId;
	trackLabel: string;
	status: 'published' | 'planned';
	readingTime: string;
	libraries: string[];
	accent: string;
	previewType:
		| 'pandas-intro'
		| 'descriptive'
		| 'clt'
		| 'ab-test'
		| 'ci'
		| 'bootstrap'
		| 'simpson'
		| 'regression';
	notebookPath?: string;
	csvFiles?: string[];
}

export const TRACKS: { id: TrackId; label: string; description: string }[] = [
	{
		id: 'foundations',
		label: 'Descriptive Foundations',
		description: 'Center, spread, shape, box plots, and outliers with pandas.'
	},
	{
		id: 'inference',
		label: 'Core Inference',
		description: 'Sampling distributions, p-values, and interval estimation.'
	},
	{
		id: 'pandas',
		label: 'Applied Pandas & Testing',
		description: 'Real-world DataFrame workflows for A/B tests, power, and regression.'
	},
	{
		id: 'resampling',
		label: 'Resampling & Bayesian',
		description: 'Bootstrap, permutation tests, and updating beliefs with data.'
	},
	{
		id: 'causal',
		label: 'Causal Thinking',
		description: 'Confounders, Simpson’s paradox, and observational bias.'
	}
];

export const ARTICLES: ArticleMeta[] = [
	{
		slug: 'intro-to-pandas',
		lessonNumber: 0,
		title: 'Intro to pandas: From Python Loops to DataFrames',
		subtitle:
			'A visual bridge for Python & stats learners: DataFrame anatomy, boolean masks, vectorized columns, Split–Apply–Combine groupby(), and the NaN trap.',
		track: 'foundations',
		trackLabel: 'Descriptive Foundations',
		status: 'published',
		readingTime: '8 min + interactive lab',
		libraries: ['pandas', 'numpy'],
		accent: '#2074d5',
		previewType: 'pandas-intro',
		notebookPath: 'notebooks/00-intro-to-pandas.ipynb',
		csvFiles: ['data/team_compensation.csv']
	},
	{
		slug: 'descriptive-statistics',
		lessonNumber: 1,
		title: 'Descriptive Statistics: Center, Spread & Shape',
		subtitle:
			'Drag an outlier and watch Mean, Median, Standard Deviation, IQR, and Tukey fences react in real time — synced with pandas .describe() & .quantile().',
		track: 'foundations',
		trackLabel: 'Descriptive Foundations',
		status: 'published',
		readingTime: '9 min + draggable lab',
		libraries: ['pandas', 'numpy'],
		accent: '#d97706',
		previewType: 'descriptive',
		notebookPath: 'notebooks/01-descriptive-statistics.ipynb',
		csvFiles: [
			'data/startup_salaries.csv',
			'data/espresso_shots.csv',
			'data/support_tickets.csv',
			'data/bootcamp_exams.csv',
			'data/same_summary_twins.csv'
		]
	},
	{
		slug: 'central-limit-theorem',
		lessonNumber: 2,
		title: 'The Central Limit Theorem',
		subtitle:
			'Why averages of skewed, messy real-world data converge to a bell curve — and how to verify it step-by-step in pandas & SciPy.',
		track: 'inference',
		trackLabel: 'Core Inference',
		status: 'published',
		readingTime: '8 min + playground',
		libraries: ['pandas', 'numpy', 'scipy.stats'],
		accent: '#0f766e',
		previewType: 'clt',
		notebookPath: 'notebooks/02-central-limit-theorem.ipynb',
		csvFiles: ['data/ecommerce_orders.csv']
	},
	{
		slug: 'ab-testing-and-p-values',
		lessonNumber: 3,
		title: 'A/B Testing, p-Values & Power',
		subtitle:
			'Simulate peeking errors, type I/II tradeoffs, and conversion lifts side-by-side with df.groupby() and scipy.stats.',
		track: 'pandas',
		trackLabel: 'Applied Pandas & Testing',
		status: 'planned',
		readingTime: '10 min',
		libraries: ['pandas', 'scipy.stats', 'statsmodels'],
		accent: '#0284c7',
		previewType: 'ab-test'
	},
	{
		slug: 'confidence-intervals',
		lessonNumber: 4,
		title: 'Confidence Intervals Explained',
		subtitle:
			'What “95% confident” actually means when you repeatedly sample, plus exact vs. bootstrap intervals in Python.',
		track: 'inference',
		trackLabel: 'Core Inference',
		status: 'planned',
		readingTime: '7 min',
		libraries: ['pandas', 'numpy', 'scipy.stats'],
		accent: '#4338ca',
		previewType: 'ci'
	},
	{
		slug: 'bootstrap-resampling',
		lessonNumber: 5,
		title: 'The Bootstrap & Permutation Tests',
		subtitle:
			'Replace fragile textbook formulas with 10 lines of vectorized NumPy & pandas resampling.',
		track: 'resampling',
		trackLabel: 'Resampling & Bayesian',
		status: 'planned',
		readingTime: '9 min',
		libraries: ['pandas', 'numpy'],
		accent: '#e11d48',
		previewType: 'bootstrap'
	},
	{
		slug: 'regression-diagnostics',
		lessonNumber: 6,
		title: 'OLS Regression & Residual Diagnostics',
		subtitle:
			'Drag leverage points, watch R² lie, and diagnose heteroscedasticity with pandas and statsmodels.',
		track: 'pandas',
		trackLabel: 'Applied Pandas & Testing',
		status: 'planned',
		readingTime: '11 min',
		libraries: ['pandas', 'statsmodels'],
		accent: '#0d9488',
		previewType: 'regression'
	},
	{
		slug: 'simpsons-paradox',
		lessonNumber: 7,
		title: 'Simpson’s Paradox & Confounding',
		subtitle:
			'How aggregating a pandas DataFrame can completely reverse a real trend — and how to spot confounders early.',
		track: 'causal',
		trackLabel: 'Causal Thinking',
		status: 'planned',
		readingTime: '8 min',
		libraries: ['pandas', 'numpy'],
		accent: '#7c3aed',
		previewType: 'simpson'
	}
];
