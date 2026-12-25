export type BookTierId = 'start-here' | 'level-up' | 'go-deeper';

export type BookPillarId =
	| 'visual-intuition'
	| 'spotting-lies'
	| 'biases-causality'
	| 'visual-craft'
	| 'simulation-code';

export interface BookTier {
	id: BookTierId;
	label: string;
	shortLabel: string;
	subtitle: string;
}

export interface BookItem {
	id: string;
	title: string;
	author: string;
	year: number;
	tier: BookTierId;
	pillar: BookPillarId;
	pillarLabel: string;
	freeOnline?: boolean;
	whyRead: string;
	visualTakeaway: string;
	relatedSteps: { label: string; slug?: string; mluSlug?: string }[];
}

export interface LearningStage {
	number: string;
	title: string;
	plainQuestion: string;
	summary: string;
	accent: string;
}

export interface SkepticCheck {
	number: string;
	question: string;
	trap: string;
	fix: string;
}

export const BOOK_TIERS: BookTier[] = [
	{
		id: 'start-here',
		label: 'Start Here · High-School Friendly',
		shortLabel: 'Start Here',
		subtitle: 'Illustrated, funny, plain-English introductions — zero calculus required.'
	},
	{
		id: 'level-up',
		label: 'Level Up · Everyday Critical Thinker',
		shortLabel: 'Level Up',
		subtitle: 'Spotting bad samples, misleading framing, p-hacking, and visual design traps.'
	},
	{
		id: 'go-deeper',
		label: 'Go Deeper · Simulation, Causality & Beyond',
		shortLabel: 'Go Deeper',
		subtitle: 'Python resampling, causal diagrams, graphical integrity, and Bayesian modeling.'
	}
];

export const LEARNING_STAGES: LearningStage[] = [
	{
		number: '01',
		title: 'Look at the Raw Data First',
		plainQuestion: 'What shape does the data actually have?',
		summary:
			'Before computing a single average, plot the dots. A quick dot plot, histogram, or scatterplot immediately exposes clusters, gaps, skew, and weird outliers that summary numbers hide.',
		accent: '#ff9900'
	},
	{
		number: '02',
		title: 'Break It to Understand It',
		plainQuestion: 'What happens if I drag one point or crop the axis?',
		summary:
			'Passive reading fades fast. Drag an outlier to watch the mean chase it while the median stands still; crop a y-axis baseline from 0 to 95% to see how easy it is to manufacture panic.',
		accent: '#df2a5d'
	},
	{
		number: '03',
		title: 'Simulate Before Memorizing Formulas',
		plainQuestion: 'Could this pattern just be random luck?',
		summary:
			'Skip memorizing 15 textbook test recipes. Shuffle the data, draw 1,000 samples visually, and count how often luck produces a result this extreme — then the formula makes instant sense.',
		accent: '#007faa'
	},
	{
		number: '04',
		title: 'Question the Sample & the Arrows',
		plainQuestion: 'Who is missing, and what else is causing both?',
		summary:
			'Even flawless math fails on biased data. Check for missing failures (survivorship bias), tiny sample sizes, hidden confounders, and whether A causes B or C causes both.',
		accent: '#7c5aed'
	},
	{
		number: '05',
		title: 'Verify in Code (Optional Superpower)',
		plainQuestion: 'Can I reproduce every number myself?',
		summary:
			'Every interactive chart in Awesome Stats syncs with clean Python (pandas, NumPy, SciPy) that runs right in your browser or downloads as a Jupyter notebook — turning intuition into a working skill.',
		accent: '#2074d5'
	}
];

export const SKEPTIC_CHECKLIST: SkepticCheck[] = [
	{
		number: 'Q1',
		question: 'Where does the axis start — and is area scaled honestly?',
		trap: 'A bar chart starting at 94% instead of 0% turns a tiny 2% bump into a towering 4× cliff; scaling circle radius instead of area squares the difference.',
		fix: 'Check the baseline zero, compare the visual jump to the actual data jump (Tufte’s Lie Factor), and read the raw numbers.'
	},
	{
		number: 'Q2',
		question: 'Which "average" are they quoting — and how wide is the spread?',
		trap: 'One billionaire walking into a coffee shop skyrockets the mean income while every regular customer stays the same.',
		fix: 'Ask for the median, IQR, or the actual distribution plot whenever data can be skewed (income, prices, wait times, views).'
	},
	{
		number: 'Q3',
		question: 'Who is missing from this dataset?',
		trap: 'Looking only at surviving startups, returning WWII planes, or voluntary online reviews creates dramatic survivorship and selection bias.',
		fix: 'Always sketch the invisible group that dropped out, failed, or never answered the survey.'
	},
	{
		number: 'Q4',
		question: 'Compared to what? (Check the denominator & base rate)',
		trap: '"50% higher risk!" sounds terrifying until you see it means 3 out of 1,000 people instead of 2 out of 1,000.',
		fix: 'Convert percentages and ratios back into natural frequencies ("out of 1,000 people, how many...").'
	},
	{
		number: 'Q5',
		question: 'Could a third variable — or cherry-picked window — explain it?',
		trap: 'Ice cream sales and shark attacks rise together because of summer heat; zooming into 6 noisy months can make any flat trend look like a crash or boom.',
		fix: 'Zoom out on the timeline, split the data by obvious subgroups (checking for Simpson’s Paradox), and sketch the causal arrows.'
	}
];

export const CURATED_BOOKS: BookItem[] = [
	// TIER 1: START HERE (HIGH-SCHOOL FRIENDLY)
	{
		id: 'cartoon-guide-to-statistics',
		title: 'The Cartoon Guide to Statistics',
		author: 'Larry Gonick & Woollcott Smith',
		year: 1993,
		tier: 'start-here',
		pillar: 'visual-intuition',
		pillarLabel: 'Visual Intuition',
		whyRead:
			'Funny, hand-drawn, and genuinely rigorous — arguably the gentlest, most visual bridge from reading your first chart and rolling dice all the way to confidence intervals and linear regression.',
		visualTakeaway:
			'Comic-panel metaphors for probability trees, sampling error, and fitting a line through noisy dots.',
		relatedSteps: [
			{ label: '01 · Reading Charts', slug: 'reading-charts-and-shapes' },
			{ label: '02 · Descriptive Stats', slug: 'descriptive-statistics' },
			{ label: '06 · Central Limit Theorem', slug: 'central-limit-theorem' }
		]
	},
	{
		id: 'manga-guide-to-statistics',
		title: 'The Manga Guide to Statistics',
		author: 'Shin Takahashi',
		year: 2008,
		tier: 'start-here',
		pillar: 'visual-intuition',
		pillarLabel: 'Visual Intuition',
		whyRead:
			'Teaches distributions, standard deviation, correlation, and hypothesis testing through a visual story with zero intimidation — ideal if standard textbooks make your eyes glaze over.',
		visualTakeaway:
			'Everyday concrete tables (ramen shop ratings, test scores) turned step-by-step into visual summaries.',
		relatedSteps: [
			{ label: '01 · Reading Charts', slug: 'reading-charts-and-shapes' },
			{ label: '02 · Descriptive Stats', slug: 'descriptive-statistics' }
		]
	},
	{
		id: 'how-to-lie-with-statistics',
		title: 'How to Lie with Statistics',
		author: 'Darrell Huff',
		year: 1954,
		tier: 'start-here',
		pillar: 'spotting-lies',
		pillarLabel: 'Spotting Lies',
		whyRead:
			'A tiny, witty, illustrated classic you can finish in an afternoon. Introduces the "Gee-Whiz" truncated graph, biased samples, and cherry-picked averages that still dominate headlines today.',
		visualTakeaway:
			'Side-by-side honest vs. cropped-axis graphs and inflated pictogram icons.',
		relatedSteps: [
			{ label: '02 · Descriptive Stats', slug: 'descriptive-statistics' },
			{ label: '03 · How Charts Lie', slug: 'how-charts-lie' },
			{ label: '05 · Biases & Bad Samples (Planned)' }
		]
	},
	{
		id: 'naked-statistics',
		title: 'Naked Statistics: Stripping the Dread from the Data',
		author: 'Charles Wheelan',
		year: 2013,
		tier: 'start-here',
		pillar: 'visual-intuition',
		pillarLabel: 'Core Intuition',
		whyRead:
			'Warm, funny storytelling that builds rock-solid intuition for averages, correlation, probability traps, polling margins of error, the Central Limit Theorem, and regression without heavy notation.',
		visualTakeaway:
			'"Bill Gates walks into a bar" mean vs. median intuition, polling accuracy, and plain-English regression slopes.',
		relatedSteps: [
			{ label: '02 · Descriptive Stats', slug: 'descriptive-statistics' },
			{ label: '06 · Central Limit Theorem', slug: 'central-limit-theorem' },
			{ label: 'MLU · Linear Regression', mluSlug: 'linear-regression' }
		]
	},
	{
		id: 'how-charts-lie',
		title: 'How Charts Lie: Getting Smarter about Visual Information',
		author: 'Alberto Cairo',
		year: 2019,
		tier: 'start-here',
		pillar: 'spotting-lies',
		pillarLabel: 'Spotting Lies',
		whyRead:
			'The modern successor to Huff — packed with real news, election, and social-media graphics showing how baselines, dual axes, cherry-picked date ranges, and maps mislead smart readers.',
		visualTakeaway:
			'Interactive "deceive vs. fix" mechanics: baseline cropping, dual-axis stretching, and zooming out on time series.',
		relatedSteps: [
			{ label: '01 · Reading Charts', slug: 'reading-charts-and-shapes' },
			{ label: '03 · How Charts Lie', slug: 'how-charts-lie' }
		]
	},

	// TIER 2: LEVEL UP (EVERYDAY CRITICAL THINKER)
	{
		id: 'art-of-statistics',
		title: 'The Art of Statistics: How to Learn from Data',
		author: 'David Spiegelhalter',
		year: 2019,
		tier: 'level-up',
		pillar: 'visual-intuition',
		pillarLabel: 'Core Intuition',
		whyRead:
			'Shows how working statisticians actually think from question to conclusion (the PPDAC cycle), emphasizing visual plots and natural-frequency risk communication over dry formulas.',
		visualTakeaway:
			'1,000-person icon arrays that make absolute vs. relative risk and medical test accuracy crystal clear.',
		relatedSteps: [
			{ label: '01 · Reading Charts', slug: 'reading-charts-and-shapes' },
			{ label: '04 · Visual Probability (Planned)' },
			{ label: '07 · Uncertainty & Bootstrap (Planned)' }
		]
	},
	{
		id: 'fundamentals-of-data-visualization',
		title: 'Fundamentals of Data Visualization',
		author: 'Claus O. Wilke',
		year: 2019,
		tier: 'level-up',
		pillar: 'visual-craft',
		pillarLabel: 'Visual Craft',
		freeOnline: true,
		whyRead:
			'A crystal-clear visual encyclopedia of when to use dot plots, histograms, box plots, scatterplots, and uncertainty bands — labeling examples honestly as "Ugly", "Bad", or "Wrong".',
		visualTakeaway:
			'Replacing deceptive bar-plus-error-bar ("dynamite") plots with honest jittered dots and distributions.',
		relatedSteps: [
			{ label: '01 · Reading Charts', slug: 'reading-charts-and-shapes' },
			{ label: '03 · How Charts Lie', slug: 'how-charts-lie' }
		]
	},
	{
		id: 'calling-bullshit',
		title: 'Calling Bullshit: The Art of Skepticism in a Data-Driven World',
		author: 'Carl T. Bergstrom & Jevin D. West',
		year: 2020,
		tier: 'level-up',
		pillar: 'biases-causality',
		pillarLabel: 'Biases & Skepticism',
		whyRead:
			'A lively modern field guide to spotting selection bias, survivorship bias, misleading denominators, Goodhart’s Law, and bogus causal claims in news, business, and AI hype.',
		visualTakeaway:
			'Toggling hidden failures on/off to watch apparent win rates collapse, and auditing fairness metrics.',
		relatedSteps: [
			{ label: '05 · Biases & Bad Samples (Planned)' },
			{ label: '09 · Correlation & Causation (Planned)' },
			{ label: 'MLU · Equality of Odds', mluSlug: 'equality-of-odds' }
		]
	},
	{
		id: 'thinking-fast-and-slow',
		title: 'Thinking, Fast and Slow',
		author: 'Daniel Kahneman',
		year: 2011,
		tier: 'level-up',
		pillar: 'biases-causality',
		pillarLabel: 'Cognitive Biases',
		whyRead:
			'Explains why human intuition reliably misreads randomness — from the Law of Small Numbers (tiny counties topping both best and worst lists) to regression to the mean and base-rate neglect.',
		visualTakeaway:
			'Small-vs-large sample funnels and 2-wave test-score animations showing automatic regression to the mean.',
		relatedSteps: [
			{ label: '04 · Visual Probability (Planned)' },
			{ label: '05 · Biases & Bad Samples (Planned)' },
			{ label: '06 · Central Limit Theorem', slug: 'central-limit-theorem' }
		]
	},
	{
		id: 'statistics-done-wrong',
		title: 'Statistics Done Wrong: The Woefully Complete Guide',
		author: 'Alex Reinhart',
		year: 2015,
		tier: 'level-up',
		pillar: 'biases-causality',
		pillarLabel: 'Inference Pitfalls',
		freeOnline: true,
		whyRead:
			'Sharp, concise tour of the mistakes that break real research and product A/B tests: low statistical power, p-hacking, peeking early at experiments, and misreading p-values.',
		visualTakeaway:
			'Interactive A/B peeking simulator watching false-positive rates inflate from 5% to 30%+ when you stop early.',
		relatedSteps: [
			{ label: '08 · p-Values & p-Hacking (Planned)' },
			{ label: 'MLU · Precision & Recall', mluSlug: 'precision-recall' }
		]
	},

	// TIER 3: GO DEEPER (SIMULATION, CAUSALITY & BEYOND)
	{
		id: 'think-stats',
		title: 'Think Stats: Exploratory Data Analysis in Python',
		author: 'Allen B. Downey',
		year: 2014,
		tier: 'go-deeper',
		pillar: 'simulation-code',
		pillarLabel: 'Simulation & Python',
		freeOnline: true,
		whyRead:
			'Champions code-first, simulation-first statistics ("There Is Only One Test"): instead of memorizing parametric tables, write 10 lines of Python to shuffle, bootstrap, and test hypotheses directly.',
		visualTakeaway:
			'Live permutation shuffle distributions paired directly with runnable pandas & NumPy code.',
		relatedSteps: [
			{ label: '00 · Intro to pandas', slug: 'intro-to-pandas' },
			{ label: '07 · Uncertainty & Bootstrap (Planned)' },
			{ label: '08 · p-Values & p-Hacking (Planned)' }
		]
	},
	{
		id: 'visual-display-quantitative-info',
		title: 'The Visual Display of Quantitative Information',
		author: 'Edward R. Tufte',
		year: 1983,
		tier: 'go-deeper',
		pillar: 'visual-craft',
		pillarLabel: 'Visual Craft',
		whyRead:
			'The foundational masterpiece of graphical integrity — introducing the Lie Factor, data-ink ratio, small multiples, and why honest charts respect the viewer’s eye.',
		visualTakeaway:
			'Live Lie Factor readout (`visual effect % / data effect %`) and clutter-free brutalist chart design.',
		relatedSteps: [
			{ label: '01 · Reading Charts', slug: 'reading-charts-and-shapes' },
			{ label: '03 · How Charts Lie', slug: 'how-charts-lie' }
		]
	},
	{
		id: 'book-of-why',
		title: 'The Book of Why: The New Science of Cause and Effect',
		author: 'Judea Pearl & Dana Mackenzie',
		year: 2018,
		tier: 'go-deeper',
		pillar: 'biases-causality',
		pillarLabel: 'Causal Thinking',
		whyRead:
			'Makes causal diagrams (DAGs) intuitive — showing visually why controlling for a confounder fixes Simpson’s Paradox while conditioning on a collider invents fake correlations (Berkson’s Paradox).',
		visualTakeaway:
			'Interactive causal arrow diagrams and draggable admission-cutoff lines on scatterplots.',
		relatedSteps: [
			{ label: '05 · Biases & Bad Samples (Planned)' },
			{ label: '09 · Correlation & Causation (Planned)' }
		]
	},
	{
		id: 'statistical-rethinking',
		title: 'Statistical Rethinking',
		author: 'Richard McElreath',
		year: 2020,
		tier: 'go-deeper',
		pillar: 'simulation-code',
		pillarLabel: 'Bayesian & Modeling',
		whyRead:
			'The ultimate next step once you master linear regression: teaches statistical modeling as building visual, testable generative stories rather than applying fragile recipe-book tests.',
		visualTakeaway:
			'Live globe-tossing Bayesian belief curves and posterior predictive checks bridging straight into ML.',
		relatedSteps: [
			{ label: '10 · Linear Regression (Planned)' },
			{ label: 'MLU · Bias–Variance Tradeoff', mluSlug: 'bias-variance' }
		]
	}
];
