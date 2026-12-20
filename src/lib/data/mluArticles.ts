export interface MluArticleMeta {
	slug: string;
	title: string;
	category: string;
	authors: string;
	description: string;
	thumbnail: string;
	thumbnailAlt: string;
	originalUrl: string;
}

export const MLU_ARTICLES: MluArticleMeta[] = [
	{
		slug: 'neural-networks',
		title: 'Neural Networks',
		category: 'Deep Learning',
		authors: 'Jared Wilber',
		description:
			'Learn about neural networks, the backbone of many popular modern algorithms, through interactive forward-pass and backpropagation visuals.',
		thumbnail: 'mlu/thumbnails/thumbnail-neural-networks.jpg',
		thumbnailAlt: 'Neural Networks computational graph preview',
		originalUrl: 'https://mlu-explain.github.io/neural-networks/'
	},
	{
		slug: 'equality-of-odds',
		title: 'Equality of Odds',
		category: 'Fairness & Ethics',
		authors: 'Jared Wilber & Mia Mayer',
		description:
			'Explore equality of odds, a metric used to quantify unfairness and reduce bias across groups in machine learning models.',
		thumbnail: 'mlu/thumbnails/thumbnail-equality-of-odds.jpg',
		thumbnailAlt: 'Equality of Odds decision boundary and stacked column chart preview',
		originalUrl: 'https://mlu-explain.github.io/equality-of-odds/'
	},
	{
		slug: 'logistic-regression',
		title: 'Logistic Regression',
		category: 'Classification',
		authors: 'Erin Bugbee & Jared Wilber',
		description:
			'Learn how logistic regression models probabilities with the sigmoid curve for binary classification through an interactive example.',
		thumbnail: 'mlu/thumbnails/thumbnail-logistic-regression.jpg',
		thumbnailAlt: 'Logistic Regression sigmoid probability curve preview',
		originalUrl: 'https://mlu-explain.github.io/logistic-regression/'
	},
	{
		slug: 'linear-regression',
		title: 'Linear Regression',
		category: 'Supervised Learning',
		authors: 'Jared Wilber',
		description:
			'Interactively learn about linear regression models, ordinary least squares, R², and gradient descent as used in machine learning.',
		thumbnail: 'mlu/thumbnails/thumbnail-linear-regression.jpg',
		thumbnailAlt: 'Linear Regression scatterplot and normal equation preview',
		originalUrl: 'https://mlu-explain.github.io/linear-regression/'
	},
	{
		slug: 'reinforcement-learning',
		title: 'Reinforcement Learning',
		category: 'Sequential Decision Making',
		authors: 'Jared Wilber',
		description:
			'Learn about Reinforcement Learning (RL), Markov Decision Processes, and the exploration–exploitation dilemma interactively.',
		thumbnail: 'mlu/thumbnails/thumbnail-reinforcement-learning.jpg',
		thumbnailAlt: 'Reinforcement Learning gridworld preview',
		originalUrl: 'https://mlu-explain.github.io/reinforcement-learning/'
	},
	{
		slug: 'roc-auc',
		title: 'ROC & AUC',
		category: 'Model Evaluation',
		authors: 'Jared Wilber',
		description:
			'A visual explanation of the Receiver Operating Characteristic (ROC) curve, classification thresholds, and Area Under the Curve (AUC).',
		thumbnail: 'mlu/thumbnails/thumbnail-roc-auc.jpg',
		thumbnailAlt: 'ROC and AUC curves comparison preview',
		originalUrl: 'https://mlu-explain.github.io/roc-auc/'
	},
	{
		slug: 'cross-validation',
		title: 'Cross-Validation',
		category: 'Resampling & Evaluation',
		authors: 'Jared Wilber',
		description:
			'K-Fold Cross-Validation: a resampling technique to produce more reliable estimates of test error rates than a single validation split.',
		thumbnail: 'mlu/thumbnails/thumbnail-cross-validation.jpg',
		thumbnailAlt: 'K-Fold Cross-Validation preview',
		originalUrl: 'https://mlu-explain.github.io/cross-validation/'
	},
	{
		slug: 'train-test-validation',
		title: 'Train, Test, and Validation Sets',
		category: 'Model Evaluation',
		authors: 'Jared Wilber & Brent Werness',
		description:
			'Learn why splitting data into training, validation, and testing sets is essential and explore each split with a live model.',
		thumbnail: 'mlu/thumbnails/thumbnail-train-test-validation.jpg',
		thumbnailAlt: 'Train, Test, and Validation dataset split preview',
		originalUrl: 'https://mlu-explain.github.io/train-test-validation/'
	},
	{
		slug: 'precision-recall',
		title: 'Precision & Recall',
		category: 'Model Evaluation',
		authors: 'Jared Wilber',
		description:
			'When accuracy misleads on imbalanced classes, explore Precision, Recall, F1-score, and Confusion Matrices interactively.',
		thumbnail: 'mlu/thumbnails/thumbnail-precision-recall.jpg',
		thumbnailAlt: 'Precision and Recall beeswarm plot preview',
		originalUrl: 'https://mlu-explain.github.io/precision-recall/'
	},
	{
		slug: 'random-forest',
		title: 'Random Forest',
		category: 'Ensemble Methods',
		authors: 'Jenny Yeon & Jared Wilber',
		description:
			'Learn how bagging, majority voting, and well-placed randomness extend decision trees into the Random Forest algorithm.',
		thumbnail: 'mlu/thumbnails/thumbnail-random-forest.jpg',
		thumbnailAlt: 'Random Forest ensemble trees preview',
		originalUrl: 'https://mlu-explain.github.io/random-forest/'
	},
	{
		slug: 'decision-tree',
		title: 'Decision Trees',
		category: 'Supervised Learning',
		authors: 'Jared Wilber & Lucía Santamaría',
		description:
			'Explore how Decision Trees partition feature space using Entropy and Information Gain, and why unpruned trees overfit.',
		thumbnail: 'mlu/thumbnails/thumbnail-decision-tree.jpg',
		thumbnailAlt: 'Decision Trees feature space splits preview',
		originalUrl: 'https://mlu-explain.github.io/decision-tree/'
	},
	{
		slug: 'bias-variance',
		title: 'The Bias–Variance Tradeoff',
		category: 'Statistical Learning Theory',
		authors: 'Jared Wilber & Brent Werness',
		description:
			'Understand underfitting vs. overfitting through bias and variance, with interactive LOESS and k-Nearest Neighbors simulations.',
		thumbnail: 'mlu/thumbnails/thumbnail-bias-variance.jpg',
		thumbnailAlt: 'Bias Variance Tradeoff curve preview',
		originalUrl: 'https://mlu-explain.github.io/bias-variance/'
	},
	{
		slug: 'double-descent',
		title: 'Double Descent: A Visual Introduction',
		category: 'Statistical Learning Theory',
		authors: 'Jared Wilber & Brent Werness',
		description:
			'Meet the double descent phenomenon in modern ML: how it relates to bias–variance, the interpolation threshold, and why it happens.',
		thumbnail: 'mlu/thumbnails/thumbnail-double-descent.jpg',
		thumbnailAlt: 'Double Descent visual introduction preview',
		originalUrl: 'https://mlu-explain.github.io/double-descent/'
	},
	{
		slug: 'double-descent2',
		title: 'Double Descent: A Mathematical Explanation',
		category: 'Statistical Learning Theory',
		authors: 'Brent Werness & Jared Wilber',
		description:
			'Deepen your understanding of double descent by building on the cubic spline example with clear mathematical intuition.',
		thumbnail: 'mlu/thumbnails/thumbnail-double-descent2.jpg',
		thumbnailAlt: 'Double Descent mathematical explanation preview',
		originalUrl: 'https://mlu-explain.github.io/double-descent2/'
	}
];
