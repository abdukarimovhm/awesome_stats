export interface ChallengeQuestion {
	id: string;
	prompt: string;
	options: string[];
	correctIndex: number;
	explanation: string;
}

export interface LessonChallenge {
	slug: string;
	title: string;
	subtitle: string;
	questions: ChallengeQuestion[];
}

export const LESSON_CHALLENGES: Record<string, LessonChallenge> = {
	'intro-to-pandas': {
		slug: 'intro-to-pandas',
		title: 'Test Your Eye · pandas Intuition Check',
		subtitle: 'Three quick checks before jumping into charts and statistics.',
		questions: [
			{
				id: 'pd-1',
				prompt:
					'You want rows where dept is "Engineering" AND salary_k is at least 120. Which pandas mask is valid?',
				options: [
					'(df["dept"] == "Engineering") & (df["salary_k"] >= 120)',
					'df["dept"] == "Engineering" and df["salary_k"] >= 120',
					'df["dept"] == "Engineering" && df["salary_k"] >= 120'
				],
				correctIndex: 0,
				explanation:
					'pandas combines element-wise boolean Series using bitwise & (with parentheses around each condition), never Python’s scalar `and` keyword.'
			},
			{
				id: 'pd-2',
				prompt:
					'A column of 12 employee bonuses has 2 missing (NaN) values. What denominator does `df["bonus_k"].mean()` use by default?',
				options: ['12 (treats NaN as 0)', '10 (skips NaN via skipna=True)', 'Raises a ValueError'],
				correctIndex: 1,
				explanation:
					'By default `skipna=True`, so pandas averages only the 10 present values. Using `.fillna(0)` changes the denominator to 12 and lowers the mean!'
			},
			{
				id: 'pd-3',
				prompt:
					'Why should you prefer `df.groupby("dept")["salary_k"].mean()` over averaging the whole company together?',
				options: [
					'It runs slower so it is more careful',
					'Subgroups can have very different centers, and mixing them hides group-level patterns',
					'pandas cannot take the mean of an ungrouped column'
				],
				correctIndex: 1,
				explanation:
					'Split–Apply–Combine reveals separate group behaviors (and later helps you spot Simpson’s Paradox when subgroup trends disagree with the combined average).'
			}
		]
	},
	'reading-charts-and-shapes': {
		slug: 'reading-charts-and-shapes',
		title: 'Test Your Eye · Chart Matcher Check',
		subtitle: 'Pick the right visual instinct for each scenario.',
		questions: [
			{
				id: 'rc-1',
				prompt:
					'You surveyed 150 students on their favorite lunch spot (Tacos, Ramen, Pizza, Salad). Which chart fits best?',
				options: [
					'Scatterplot (needs two numeric columns)',
					'Bar chart starting at 0 (comparing separate categories)',
					'Histogram with 12 touching bins'
				],
				correctIndex: 1,
				explanation:
					'Lunch spots are discrete categories, not continuous numbers on a number line — so a bar chart with an honest zero baseline is the cleanest match.'
			},
			{
				id: 'rc-2',
				prompt:
					'Half your school walks 8–12 minutes and the other half rides the bus 30–38 minutes. What will a 10-bin histogram show?',
				options: [
					'A single smooth bell curve centered at 22 minutes',
					'A bimodal shape with two peaks and an empty gap in the middle',
					'A flat straight line'
				],
				correctIndex: 1,
				explanation:
					'Two separate subpopulations produce two distinct humps (bimodal). A single average (~22 min) describes almost nobody in either group!'
			},
			{
				id: 'rc-3',
				prompt:
					'You want to see whether students who study more hours tend to score higher on an exam — AND spot any sleep-deprived outliers. Which chart reveals both?',
				options: ['Bar chart', 'Box plot of exam scores only', 'Scatterplot of (hours, score)'],
				correctIndex: 2,
				explanation:
					'A scatterplot displays two numbers per student `(x, y)` simultaneously, showing direction, tightness, and 2D outliers immediately.'
			}
		]
	},
	'descriptive-statistics': {
		slug: 'descriptive-statistics',
		title: 'Test Your Eye · Center & Spread Check',
		subtitle: 'Predict how summary numbers react before reaching for a calculator.',
		questions: [
			{
				id: 'ds-1',
				prompt:
					'Nineteen employees earn $72k–$132k and one executive’s salary jumps from $200k to $900k. What happens to the mean vs. the median?',
				options: [
					'Both jump upward by the exact same amount',
					'The mean shoots upward; the median barely moves (or stays identical)',
					'The median shoots upward; the mean stays fixed'
				],
				correctIndex: 1,
				explanation:
					'The mean is the physical balance point (fulcrum), so one huge outlier pulls it hard. The median only cares about rank order in the middle.'
			},
			{
				id: 'ds-2',
				prompt:
					'Why does Standard Deviation blow up so fast when a single extreme outlier enters a dataset?',
				options: [
					'Because variance squares each distance from the mean, giving far-away points huge weight',
					'Because Standard Deviation ignores the middle 50% of points',
					'Because Standard Deviation multiplies by the sample size n'
				],
				correctIndex: 0,
				explanation:
					'A point 10× further from the mean contributes 100× more squared area to variance — which is why IQR is the robust spread companion for skewed data.'
			},
			{
				id: 'ds-3',
				prompt:
					'Two datasets have the EXACT same mean (50) and standard deviation (16). Can they have totally different shapes?',
				options: [
					'No — mean and standard deviation uniquely determine the shape',
					'Yes — one can be bell-shaped, another bimodal, and another driven by a single outlier',
					'Only if they have different sample sizes'
				],
				correctIndex: 1,
				explanation:
					'Just like Anscombe’s Quartet (and our Same-Summary Twins demo), identical summaries can hide completely different distributions. Always plot the data!'
			}
		]
	},
	'how-charts-lie': {
		slug: 'how-charts-lie',
		title: 'Test Your Eye · Spot the Chart Lie',
		subtitle: 'Put your statistical self-defense instincts to the test.',
		questions: [
			{
				id: 'cl-1',
				prompt:
					'A bar chart shows customer retention rising from 94.8% to 97.2% (+2.5% real gain), but the y-axis starts at 93%. Roughly what happens to the visual bar height?',
				options: [
					'The Q4 bar looks only 2.5% taller (honest)',
					'The Q4 bar looks more than twice as tall (huge Tufte Lie Factor!)',
					'The Q4 bar looks shorter than Q1'
				],
				correctIndex: 1,
				explanation:
					'At baseline 93%, Q1 has height 1.8 and Q4 has height 4.2 — visually +133% taller for a +2.5% real change (Lie Factor ≈ 53×!). Always check the baseline.'
			},
			{
				id: 'cl-2',
				prompt:
					'Store B earns 3× as much revenue as Store A. A designer makes Store B’s circle radius 3× wider. How much bigger does Store B look by area?',
				options: ['3× bigger (honest)', '6× bigger', '9× bigger (3² squared distortion)'],
				correctIndex: 2,
				explanation:
					'Circle area scales with r². Scaling radius linearly by 3× inflates area by 3² = 9×! Honest bubble charts scale radius by √value.'
			},
			{
				id: 'cl-3',
				prompt:
					'Someone posts a dramatic 8-month line chart claiming “Metric Crashed 26%!” What is the first question a visual skeptic asks?',
				options: [
					'What font did they use on the title?',
					'What does the full multi-year timeline look like when you zoom out?',
					'Can we add a second unrelated y-axis?'
				],
				correctIndex: 1,
				explanation:
					'Cherry-picking a short noisy window lets anyone spin a flat series as either a crash or a boom. Zooming out immediately exposes the context.'
			}
		]
	},
	'central-limit-theorem': {
		slug: 'central-limit-theorem',
		title: 'Test Your Eye · Central Limit Theorem Check',
		subtitle: 'Verify your sampling-distribution intuition.',
		questions: [
			{
				id: 'clt-1',
				prompt:
					'Customer order values are heavily right-skewed (lots of $10 orders, a few $90 orders). If you repeatedly average n = 40 random orders, what shape do those averages form?',
				options: [
					'The exact same sharp right-skewed spike',
					'A roughly symmetric bell curve centered near the population mean μ',
					'A flat uniform rectangle'
				],
				correctIndex: 1,
				explanation:
					'That’s the magic of the CLT: individual orders stay skewed, but averages of enough independent observations cluster into an approximately Normal bell curve.'
			},
			{
				id: 'clt-2',
				prompt:
					'To cut the Standard Error (σ / √n) of your sample mean in HALF, how much larger must your sample size n be?',
				options: ['2× larger', '4× larger (because of √n)', '10× larger'],
				correctIndex: 1,
				explanation:
					'Standard Error shrinks with √n, not n. Quadrupling n (4×) divides the spread of sample means by √4 = 2.'
			},
			{
				id: 'clt-3',
				prompt:
					'As sample size n increases from 5 to 50, what happens to the center of the sampling distribution of sample means?',
				options: [
					'It stays anchored right at the true population mean μ while the bell gets narrower',
					'It drifts steadily upward toward the maximum value',
					'It shifts to the population median'
				],
				correctIndex: 0,
				explanation:
					'Larger samples don’t shift the center — they tighten the spread around μ, making each individual sample mean a more precise estimate.'
			}
		]
	}
};
