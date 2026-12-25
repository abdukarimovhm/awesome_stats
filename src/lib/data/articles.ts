export type TrackId = 'foundations' | 'literacy' | 'inference' | 'pandas' | 'resampling' | 'causal';

export type CurriculumActId = 'setup' | 'seeing' | 'chance' | 'inference' | 'relationships';

export interface CurriculumAct {
	id: CurriculumActId;
	actNumber: string;
	title: string;
	subtitle: string;
	accent: string;
}

export interface ArticleMeta {
	slug: string;
	/** Step order in the Zero -> Linear Regression learning path (0 = optional Python bridge, 1..10 = core visual path) */
	stepOrder: number;
	/** Legacy/published badge number shown on published cards */
	lessonNumber: number;
	act: CurriculumActId;
	title: string;
	subtitle: string;
	plainQuestion: string;
	prerequisiteNote: string;
	inspiredBy: string[];
	track: TrackId;
	trackLabel: string;
	status: 'published' | 'planned';
	readingTime: string;
	libraries: string[];
	accent: string;
	previewType:
		| 'pandas-intro'
		| 'charts-intro'
		| 'descriptive'
		| 'chart-lies'
		| 'probability'
		| 'biases'
		| 'clt'
		| 'ci'
		| 'ab-test'
		| 'simpson'
		| 'regression'
		| 'bootstrap';
	notebookPath?: string;
	csvFiles?: string[];
}

export const CURRICULUM_ACTS: CurriculumAct[] = [
	{
		id: 'setup',
		actNumber: 'BRIDGE',
		title: 'Optional Code Bridge: Meet pandas',
		subtitle:
			'Jump in anytime — high-schoolers can learn every concept visually first, or run the matching Python tables alongside.',
		accent: '#2074d5'
	},
	{
		id: 'seeing',
		actNumber: 'ACT 1',
		title: 'Seeing & Reading Data (Before Any Formulas)',
		subtitle:
			'Learn what honest charts look like, how averages and spread summarize shape, and how deceptive graphs trick the eye.',
		accent: '#ff9900'
	},
	{
		id: 'chance',
		actNumber: 'ACT 2',
		title: 'Chance, Intuition & Everyday Traps',
		subtitle:
			'Build visual intuition for probability, medical/spam base rates, survivorship bias, and why small samples fool us.',
		accent: '#df2a5d'
	},
	{
		id: 'inference',
		actNumber: 'ACT 3',
		title: 'From One Sample to Real Decisions',
		subtitle:
			'Use live visual simulations — bell curves, bouncing intervals, and card shuffles — to separate real signal from random noise.',
		accent: '#007faa'
	},
	{
		id: 'relationships',
		actNumber: 'ACT 4',
		title: 'Relationships, Causation & Linear Regression',
		subtitle:
			'Connect two variables on a scatterplot, spot hidden confounders, and turn high-school y = mx + b into predictive regression.',
		accent: '#7c5aed'
	}
];

export const TRACKS: { id: TrackId; label: string; description: string }[] = [
	{
		id: 'foundations',
		label: 'Seeing & Summarizing Data',
		description: 'Reading charts, center, spread, shape, box plots, and outliers with pandas.'
	},
	{
		id: 'literacy',
		label: 'Visual Literacy & Biases',
		description: 'How charts lie, visual probability, base-rate traps, and sampling biases.'
	},
	{
		id: 'inference',
		label: 'Core Inference',
		description: 'Sampling distributions, confidence intervals, p-values, and p-hacking.'
	},
	{
		id: 'resampling',
		label: 'Resampling & Simulation',
		description: 'Bootstrap intervals and permutation tests — simulation before formulas.'
	},
	{
		id: 'causal',
		label: 'Correlation & Causation',
		description: 'Scatterplots, confounders, Simpson’s paradox, and simple causal arrows.'
	},
	{
		id: 'pandas',
		label: 'Applied Pandas & Regression',
		description: 'Real-world DataFrame workflows culminating in OLS Linear Regression.'
	}
];

export const ARTICLES: ArticleMeta[] = [
	{
		slug: 'intro-to-pandas',
		stepOrder: 0,
		lessonNumber: 0,
		act: 'setup',
		title: 'Intro to pandas: From Python Loops to DataFrames',
		subtitle:
			'A visual bridge for Python & stats learners: DataFrame anatomy, boolean masks, vectorized columns, Split–Apply–Combine groupby(), and the NaN trap.',
		plainQuestion: 'How do I inspect and group a real table of data in Python?',
		prerequisiteNote: 'Optional code bridge — jump in before or alongside any lesson',
		inspiredBy: ['Think Stats'],
		track: 'foundations',
		trackLabel: 'Seeing & Summarizing Data',
		status: 'published',
		readingTime: '8 min + interactive lab',
		libraries: ['pandas', 'numpy'],
		accent: '#2074d5',
		previewType: 'pandas-intro',
		notebookPath: 'notebooks/00-intro-to-pandas.ipynb',
		csvFiles: ['data/team_compensation.csv']
	},
	{
		slug: 'reading-charts-and-shapes',
		stepOrder: 1,
		lessonNumber: 1,
		act: 'seeing',
		title: 'Reading Charts & Shapes: Your Visual Toolkit',
		subtitle:
			'Meet dot plots, bar charts, histograms, box plots, and scatterplots — learn which chart matches your question and how to spot skew, gaps, and clusters at a glance.',
		plainQuestion: 'Which chart fits my data, and what story is its shape telling?',
		prerequisiteNote: 'Zero prerequisites — start here if you are new to statistics',
		inspiredBy: ['Fundamentals of Data Visualization', 'The Cartoon Guide to Statistics', 'The Art of Statistics'],
		track: 'foundations',
		trackLabel: 'Seeing & Summarizing Data',
		status: 'published',
		readingTime: '8 min + chart matcher',
		libraries: ['pandas', 'numpy'],
		accent: '#ff9900',
		previewType: 'charts-intro',
		notebookPath: 'notebooks/03-reading-charts-and-shapes.ipynb',
		csvFiles: ['data/cafe_orders.csv', 'data/charts_shapes.csv', 'data/study_hours_scores.csv']
	},
	{
		slug: 'descriptive-statistics',
		stepOrder: 2,
		lessonNumber: 1,
		act: 'seeing',
		title: 'Descriptive Statistics: Center, Spread & Shape',
		subtitle:
			'Drag an outlier and watch Mean, Median, Standard Deviation, IQR, and Tukey fences react in real time — synced with pandas .describe() & .quantile().',
		plainQuestion: 'How do we boil a whole chart down to center and spread without being fooled?',
		prerequisiteNote: 'Basic arithmetic — builds directly on reading distributions',
		inspiredBy: ['Naked Statistics', 'The Cartoon Guide to Statistics', 'How to Lie with Statistics'],
		track: 'foundations',
		trackLabel: 'Seeing & Summarizing Data',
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
		slug: 'how-charts-lie',
		stepOrder: 3,
		lessonNumber: 3,
		act: 'seeing',
		title: 'How Charts Lie (and How to Spot It)',
		subtitle:
			'Play the deceiver: crop a y-axis baseline, scale circles by radius instead of area, stretch dual axes, and cherry-pick time windows while watching Tufte’s Lie Factor spike.',
		plainQuestion: 'How do honest-looking graphs exaggerate or reverse the truth?',
		prerequisiteNote: 'Know basic bar, line, and histogram charts (Steps 01–02)',
		inspiredBy: ['How to Lie with Statistics', 'How Charts Lie', 'The Visual Display of Quantitative Information'],
		track: 'literacy',
		trackLabel: 'Visual Literacy & Biases',
		status: 'published',
		readingTime: '9 min + chart crime lab',
		libraries: ['pandas', 'numpy'],
		accent: '#df2a5d',
		previewType: 'chart-lies',
		notebookPath: 'notebooks/04-how-charts-lie.ipynb',
		csvFiles: [
			'data/quarterly_retention.csv',
			'data/dual_axis_series.csv',
			'data/noisy_metric_36m.csv',
			'data/bimodal_binning.csv'
		]
	},
	{
		slug: 'visual-probability-and-base-rates',
		stepOrder: 4,
		lessonNumber: 4,
		act: 'chance',
		title: 'Visual Probability & Base-Rate Traps',
		subtitle:
			'Skip scary Bayes formulas: count colored dots in a 1,000-person icon array to see why a "99% accurate" test can still be mostly false alarms when a condition is rare.',
		plainQuestion: 'How do we reason about chance and surprising test results visually?',
		prerequisiteNote: 'Everyday fractions and percentages — no probability formulas needed',
		inspiredBy: ['The Cartoon Guide to Statistics', 'The Art of Statistics', 'Naked Statistics'],
		track: 'literacy',
		trackLabel: 'Visual Literacy & Biases',
		status: 'planned',
		readingTime: '8 min + 1,000-dot Bayes grid',
		libraries: ['pandas', 'numpy'],
		accent: '#e11d48',
		previewType: 'probability'
	},
	{
		slug: 'biases-and-bad-samples',
		stepOrder: 5,
		lessonNumber: 5,
		act: 'chance',
		title: 'Biases, Bad Samples & Statistical Traps',
		subtitle:
			'Toggle hidden failures in survivorship bias, watch tiny schools dominate both best & worst lists (Law of Small Numbers), and see extreme scores regress naturally to the mean.',
		plainQuestion: 'Why does how data was collected matter more than fancy math?',
		prerequisiteNote: 'Intuition for averages and percentages (Steps 02 & 04)',
		inspiredBy: ['Calling Bullshit', 'Thinking, Fast and Slow', 'How to Lie with Statistics'],
		track: 'literacy',
		trackLabel: 'Visual Literacy & Biases',
		status: 'planned',
		readingTime: '9 min + bias simulator',
		libraries: ['pandas', 'numpy'],
		accent: '#c2410c',
		previewType: 'biases'
	},
	{
		slug: 'central-limit-theorem',
		stepOrder: 6,
		lessonNumber: 2,
		act: 'inference',
		title: 'The Central Limit Theorem',
		subtitle:
			'Why averages of skewed, messy real-world data converge to a bell curve — and how to verify it step-by-step in pandas & SciPy.',
		plainQuestion: 'Why does the bell curve show up everywhere when we take averages?',
		prerequisiteNote: 'Mean, standard deviation, and basic sampling (Steps 02 & 05)',
		inspiredBy: ['Naked Statistics', 'The Cartoon Guide to Statistics'],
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
		slug: 'confidence-intervals',
		stepOrder: 7,
		lessonNumber: 7,
		act: 'inference',
		title: 'Confidence Intervals, Margins of Error & The Bootstrap',
		subtitle:
			'See what "±3% margin of error" and "95% confident" look like across 100 live samples — then build intervals yourself by resampling data with 10 lines of NumPy.',
		plainQuestion: 'How sure can we be about an estimate from a single sample?',
		prerequisiteNote: 'Sampling distributions & bell curves (Step 06)',
		inspiredBy: ['Think Stats', 'Naked Statistics', 'The Art of Statistics'],
		track: 'resampling',
		trackLabel: 'Resampling & Simulation',
		status: 'planned',
		readingTime: '9 min + resampling lab',
		libraries: ['pandas', 'numpy', 'scipy.stats'],
		accent: '#4338ca',
		previewType: 'ci'
	},
	{
		slug: 'ab-testing-and-p-values',
		stepOrder: 8,
		lessonNumber: 8,
		act: 'inference',
		title: 'Hypothesis Testing, p-Values & p-Hacking',
		subtitle:
			'Shuffle labels visually to test if a difference is just luck ("There Is Only One Test"), then watch peeking early at an A/B test explode false positives.',
		plainQuestion: 'Is this difference real, or could random shuffling explain it?',
		prerequisiteNote: 'Sampling uncertainty & resampling (Steps 06–07)',
		inspiredBy: ['Think Stats', 'Statistics Done Wrong'],
		track: 'inference',
		trackLabel: 'Core Inference',
		status: 'planned',
		readingTime: '10 min + peeking simulator',
		libraries: ['pandas', 'scipy.stats'],
		accent: '#0284c7',
		previewType: 'ab-test'
	},
	{
		slug: 'correlation-causation-simpsons',
		stepOrder: 9,
		lessonNumber: 9,
		act: 'relationships',
		title: 'Correlation, Causation & Simpson’s Paradox',
		subtitle:
			'Guess correlation r on live scatterplots, see why r misses curves, watch a hidden confounder flip an entire trend in pandas groupby(), and draw simple causal arrows.',
		plainQuestion: 'When two numbers move together, how do we avoid fake causal stories?',
		prerequisiteNote: 'Reading scatterplots & grouping data (Steps 01, 02 & 05)',
		inspiredBy: ['The Book of Why', 'Naked Statistics', 'Calling Bullshit'],
		track: 'causal',
		trackLabel: 'Correlation & Causation',
		status: 'planned',
		readingTime: '9 min + causal playground',
		libraries: ['pandas', 'numpy'],
		accent: '#7c3aed',
		previewType: 'simpson'
	},
	{
		slug: 'linear-regression-diagnostics',
		stepOrder: 10,
		lessonNumber: 10,
		act: 'relationships',
		title: 'Linear Regression: From y = mx + b to Residual Diagnostics',
		subtitle:
			'Turn high-school slope-intercept lines into data predictions: drag the line to shrink squared-error boxes, see when R² lies, and diagnose residuals with pandas & statsmodels.',
		plainQuestion: 'How do we fit a line to noisy data and check if we can trust it?',
		prerequisiteNote: 'High-school y = mx + b + correlation & spread (Steps 02 & 09)',
		inspiredBy: ['Naked Statistics', 'The Cartoon Guide to Statistics', 'MLU-Explain Linear Regression'],
		track: 'pandas',
		trackLabel: 'Applied Pandas & Regression',
		status: 'planned',
		readingTime: '11 min + drag-the-line lab',
		libraries: ['pandas', 'numpy', 'statsmodels'],
		accent: '#0d9488',
		previewType: 'regression'
	}
];
