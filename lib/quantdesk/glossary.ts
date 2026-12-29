import { moduleInfo } from "./curriculum.ts";

export type Term = {
  id: string;
  term: string;
  /** Extra phrases that identify the concept in a title or note. */
  aliases?: string[];
  /** Tracker subject. */
  area: string;
  meaning: string;
  formula?: string;
  /** The mistake to watch for. */
  watch?: string;
  modules: string[];
};

export const glossary: Term[] = [
  { id: "conditional", term: "Conditional probability", aliases: ["conditioning"], area: "Probability", modules: ["s0-probability"], meaning: "The chance of A once you know B happened.", formula: "P(A|B) = P(A and B) / P(B)", watch: "P(A|B) and P(B|A) are usually different." },
  { id: "bayes", term: "Bayes’ rule", aliases: ["bayes", "base rate"], area: "Probability", modules: ["s0-probability"], meaning: "Updates a belief using new evidence.", formula: "P(A|B) = P(B|A) · P(A) / P(B)", watch: "A rare event stays unlikely even after a fairly good signal." },
  { id: "independence", term: "Independence", aliases: ["independent"], area: "Probability", modules: ["s0-probability"], meaning: "Knowing one outcome tells you nothing about the other.", formula: "P(A and B) = P(A) · P(B)", watch: "Zero correlation does not prove independence." },
  { id: "counting", term: "Combinations", aliases: ["counting", "sample space", "permutation", "arrangement"], area: "Probability", modules: ["s0-probability"], meaning: "The number of ways to choose k items from n when order does not matter.", formula: "C(n, k) = n! / (k! · (n − k)!)", watch: "Decide whether order matters before counting." },
  { id: "monte-carlo", term: "Monte Carlo simulation", aliases: ["monte carlo", "simulation", "simulate"], area: "Probability", modules: ["s0-probability", "s1-numpy"], meaning: "Estimates a quantity by averaging many random trials.", formula: "error ≈ σ / √N", watch: "Four times the trials only halves the error." },
  { id: "expectation", term: "Expected value", aliases: ["expectation", "expected"], area: "Probability", modules: ["s0-expectation"], meaning: "The probability-weighted average outcome.", formula: "E[X] = Σ p(x) · x", watch: "A positive average can still hide ruinous paths." },
  { id: "variance", term: "Variance and standard deviation", aliases: ["variance", "standard deviation"], area: "Probability", modules: ["s0-expectation"], meaning: "How widely outcomes spread around their mean.", formula: "Var(X) = E[X²] − E[X]²,  σ = √Var(X)" },
  { id: "correlation", term: "Covariance and correlation", aliases: ["covariance", "correlation"], area: "Statistics", modules: ["s0-expectation", "s1-linear-algebra"], meaning: "Whether two quantities move together in a straight-line way.", formula: "ρ = Cov(X, Y) / (σx · σy)", watch: "Correlations often rise in a market crash." },
  { id: "distribution", term: "Probability density", aliases: ["distribution", "density", "integration"], area: "Probability", modules: ["s0-expectation"], meaning: "For a continuous variable, area under the curve gives probability.", formula: "P(a ≤ X ≤ b) = ∫ f(x) dx from a to b", watch: "A density can exceed 1. A probability cannot." },
  { id: "returns", term: "Simple and log returns", aliases: ["returns", "log return", "compounding", "cash flow"], area: "Finance", modules: ["s0-expectation", "s0-python"], meaning: "Simple returns combine across holdings. Log returns add across time.", formula: "r = P₁ / P₀ − 1,  ℓ = ln(P₁ / P₀)", watch: "Do not add simple returns over time." },
  { id: "drag", term: "Volatility drag", area: "Finance", modules: ["s0-expectation", "s4-sizing"], meaning: "Swings lower compound growth below the average return.", formula: "growth ≈ μ − σ² / 2" },
  { id: "derivative", term: "Derivative", aliases: ["derivatives and optimisation", "gradient", "gradient descent", "optimisation", "slope"], area: "Mathematics", modules: ["s1-linear-algebra"], meaning: "The rate at which an output changes with its input. Setting it to zero finds candidate minima and maxima.", formula: "f′(x) ≈ (f(x + h) − f(x − h)) / 2h", watch: "In finance, “derivative” also means a contract such as an option." },
  { id: "dot", term: "Dot product", aliases: ["vector"], area: "Mathematics", modules: ["s1-linear-algebra"], meaning: "Multiplies matching entries and adds them. Weights dotted with returns give portfolio return.", formula: "a · b = Σ aᵢ bᵢ" },
  { id: "matrix", term: "Matrix multiplication", aliases: ["matrix", "matrices", "linear algebra", "linear system"], area: "Mathematics", modules: ["s1-linear-algebra"], meaning: "Each output entry is the dot product of a row and a column.", formula: "(AB)ᵢⱼ = Σₖ Aᵢₖ Bₖⱼ", watch: "Order matters: AB and BA usually differ." },
  { id: "projection", term: "Projection", aliases: ["orthogonal", "orthogonality", "least squares"], area: "Mathematics", modules: ["s1-linear-algebra", "s1-regression"], meaning: "The part of one vector that lies along another. Regression is a projection.", formula: "proj = ((v · u) / (u · u)) · u" },
  { id: "eigen", term: "Eigenvectors and PCA", aliases: ["eigenvector", "eigenvalue", "principal component", "pca"], area: "Mathematics", modules: ["s1-linear-algebra"], meaning: "Directions a matrix only stretches. For a covariance matrix they are the main sources of joint variation.", formula: "Σv = λv" },
  { id: "portfolio-risk", term: "Portfolio variance", aliases: ["portfolio risk", "portfolio"], area: "Finance", modules: ["s1-linear-algebra"], meaning: "Total risk after allowing for how holdings move together.", formula: "σ² = wᵀΣw", watch: "Covariance estimates are noisy with short histories." },
  { id: "standard-error", term: "Standard error", aliases: ["estimation", "uncertainty", "sampling"], area: "Statistics", modules: ["s1-inference"], meaning: "How much an estimate would vary between samples.", formula: "SE = s / √n", watch: "Overlapping or autocorrelated data has fewer effective observations." },
  { id: "confidence", term: "Confidence interval", aliases: ["interval coverage"], area: "Statistics", modules: ["s1-inference"], meaning: "A range built by a method that captures the true value at the stated rate over repeated samples.", formula: "estimate ± 1.96 · SE  (about 95%)" },
  { id: "p-value", term: "p-value", aliases: ["hypothesis test", "hypothesis testing", "null hypothesis", "significance"], area: "Statistics", modules: ["s1-inference"], meaning: "How often data at least this extreme would appear if the null hypothesis were true.", formula: "t = estimate / SE", watch: "It is not the probability that the null is true." },
  { id: "bootstrap", term: "Bootstrap", aliases: ["resample"], area: "Statistics", modules: ["s1-inference"], meaning: "Resamples your data with replacement to measure uncertainty.", watch: "Use blocks for time series so short-term dependence is kept." },
  { id: "regression", term: "Linear regression", aliases: ["regression", "ols"], area: "Statistics", modules: ["s1-regression"], meaning: "Fits the line that minimises squared errors.", formula: "β = Cov(x, y) / Var(x)", watch: "Two unrelated trends can look strongly related." },
  { id: "alpha-beta", term: "Alpha and beta", aliases: ["alpha", "beta", "factor exposure", "factor"], area: "Finance", modules: ["s1-regression"], meaning: "Beta is sensitivity to a factor. Alpha is the average return left over.", formula: "rᵢ = α + β · r_factor + ε", watch: "A missing factor can look like alpha." },
  { id: "regularisation", term: "Regularisation", aliases: ["ridge", "lasso", "classification"], area: "Statistics", modules: ["s1-regression", "s3-overfitting"], meaning: "Penalises large coefficients to reduce overfitting.", formula: "min Σ(y − Xβ)² + λ Σβ²  (ridge)" },
  { id: "broadcasting", term: "Broadcasting", aliases: ["numpy", "vectorised", "array"], area: "Programming", modules: ["s1-numpy"], meaning: "NumPy stretches size-1 dimensions so arrays of different shapes can combine.", formula: "(1000, 5) · (5,) → (1000, 5)", watch: "(n,) with (n, 1) silently gives (n, n)." },
  { id: "rolling", term: "Rolling window", aliases: ["rolling", "pandas", "resample prices"], area: "Programming", modules: ["s1-pandas"], meaning: "Recomputes a statistic over the most recent k rows.", formula: "σ_annual = σ_daily · √252", watch: "A centred window uses future rows. Crypto trades about 365 days a year." },
  { id: "python-basics", term: "Function", aliases: ["python", "loops", "script"], area: "Programming", modules: ["s0-python"], meaning: "A named block of code that takes inputs and returns an output.", formula: "def ret(p0, p1): return p1 / p0 − 1", watch: "Type a normal hyphen for minus in real code." },
  { id: "complexity", term: "Time complexity", aliases: ["complexity", "algorithm", "big o"], area: "DSA", modules: ["s0-python"], meaning: "How running time grows with input size.", formula: "O(1) < O(log n) < O(n) < O(n log n) < O(n²)" },
  { id: "binary-search", term: "Binary search", aliases: ["lower bound", "sorting"], area: "DSA", modules: ["s0-python"], meaning: "Halves a sorted range at each step.", formula: "steps ≈ log₂ n", watch: "The data must be sorted first." },
  { id: "adjusted", term: "Adjusted price", aliases: ["split", "dividend", "corporate action"], area: "Finance", modules: ["s2-data-quality"], meaning: "A past price restated for splits and often dividends, so returns are comparable.", watch: "Adjusted prices were not tradable prices. Do not size orders with them." },
  { id: "lookahead", term: "Lookahead bias", aliases: ["lookahead", "leakage", "leak", "point in time"], area: "Trading practice", modules: ["s2-lookahead", "s3-walk-forward"], meaning: "Using information that was not available at decision time.", formula: "pnlₜ = signalₜ₋₁ · returnₜ", watch: "Trading at the close that created the signal is the classic case." },
  { id: "survivorship", term: "Survivorship bias", aliases: ["survivorship", "delisted", "selection bias"], area: "Trading practice", modules: ["s2-survivorship"], meaning: "Testing only on what survived, which leaves out failures.", watch: "It usually makes past returns look better." },
  { id: "stationarity", term: "Stationarity", aliases: ["stationary", "unit root", "regime"], area: "Statistics", modules: ["s2-stationarity"], meaning: "The mean, variance and dependence of a series stay stable over time.", watch: "Prices usually are not stationary. Returns are often closer." },
  { id: "autocorrelation", term: "Autocorrelation", aliases: ["time series", "volatility clustering", "forecast"], area: "Statistics", modules: ["s2-stationarity"], meaning: "Correlation of a series with its own past.", formula: "ρₖ = Corr(xₜ, xₜ₋ₖ)" },
  { id: "cointegration", term: "Cointegration", aliases: ["pairs trading", "cointegrated"], area: "Statistics", modules: ["s2-stationarity"], meaning: "Two wandering series whose weighted difference is stationary.", formula: "spreadₜ = yₜ − β · xₜ", watch: "The relationship can break without warning." },
  { id: "backtest", term: "Backtest", aliases: ["backtester", "backtesting", "paper experiment", "event driven"], area: "Trading practice", modules: ["s3-backtest"], meaning: "Replays fixed rules on past data to estimate how they would have behaved.", watch: "It is evidence about the past, not a forecast." },
  { id: "sharpe", term: "Sharpe ratio", aliases: ["sharpe"], area: "Trading practice", modules: ["s3-backtest", "s1-inference"], meaning: "Average excess return per unit of volatility.", formula: "SR = mean(r − r_f) / σ · √252,  t ≈ SR · √years", watch: "A high value over a short period proves little." },
  { id: "turnover", term: "Turnover and break-even cost", aliases: ["turnover", "break even"], area: "Trading practice", modules: ["s3-costs"], meaning: "How much you trade, and the cost level that would erase the profit.", formula: "break-even = gross return / Σ|Δposition|" },
  { id: "slippage", term: "Slippage", aliases: ["transaction cost", "execution cost", "costs", "implementation shortfall"], area: "Market microstructure", modules: ["s3-costs", "s4-paper"], meaning: "The gap between the price you decided on and the price you got.", formula: "cost (bps) = side · (fill − decision) / decision · 10,000", watch: "Side is +1 for a buy and −1 for a sell." },
  { id: "spread", term: "Bid-ask spread", aliases: ["spread", "bid", "ask", "midpoint", "liquidity"], area: "Market microstructure", modules: ["s3-costs"], meaning: "The gap between the best price to sell at and the best price to buy at.", formula: "spread = ask − bid,  mid = (ask + bid) / 2" },
  { id: "order-book", term: "Order book", aliases: ["limit order", "market order", "matching", "queue position", "price time priority"], area: "Market microstructure", modules: ["s3-costs", "s4-paper"], meaning: "Resting buy and sell orders, usually matched by price and then by arrival time.", watch: "Price touching your limit does not guarantee a fill." },
  { id: "vwap", term: "VWAP", aliases: ["volume weighted"], area: "Market microstructure", modules: ["s3-costs"], meaning: "The average price paid, weighted by quantity.", formula: "VWAP = Σ(price · quantity) / Σ quantity" },
  { id: "walk-forward", term: "Walk-forward validation", aliases: ["walk forward", "out of sample", "holdout", "validation"], area: "Trading practice", modules: ["s3-walk-forward"], meaning: "Fits on the past, tests on the next block, then moves forward.", formula: "train [0, t] → test (t, t + h] → advance t", watch: "Once you tune on the holdout, it is no longer a holdout." },
  { id: "overfitting", term: "Overfitting", aliases: ["overfit", "robustness", "multiple testing"], area: "Trading practice", modules: ["s3-overfitting"], meaning: "Rules that fit noise in the past and fail on new data.", formula: "P(at least one false positive) = 1 − (1 − α)ᵐ", watch: "Count every variant you tried. The formula assumes independent tests." },
  { id: "drawdown", term: "Drawdown", aliases: ["risk limit"], area: "Trading practice", modules: ["s4-drawdown"], meaning: "The fall from the highest equity so far.", formula: "DD = 1 − equity / peak,  gain to recover = DD / (1 − DD)", watch: "The worst drawdown so far is not the worst possible." },
  { id: "var", term: "Value at risk and expected shortfall", aliases: ["value at risk", "expected shortfall"], area: "Finance", modules: ["s4-drawdown"], meaning: "VaR is a loss level exceeded only rarely. Expected shortfall is the average loss beyond it.", formula: "ES = average loss given loss ≥ VaR", watch: "VaR says nothing about how bad the tail gets." },
  { id: "sizing", term: "Position sizing", aliases: ["position size", "paper replay", "r multiple", "loss budget"], area: "Trading practice", modules: ["s4-sizing"], meaning: "Turns a loss budget into a number of units.", formula: "units = risk budget / |entry − stop|", watch: "A gap can jump past the stop and lose more." },
  { id: "kelly", term: "Kelly criterion", aliases: ["kelly"], area: "Trading practice", modules: ["s4-sizing"], meaning: "The bet size that maximises long-run growth when the edge is known.", formula: "f = μ / σ²,  or f = p − (1 − p) / b", watch: "Overestimating the edge makes full Kelly dangerous. Many use a fraction." },
  { id: "journal", term: "Experiment journal", aliases: ["pre registration"], area: "Trading practice", modules: ["s4-journal"], meaning: "A record of the hypothesis, rules, costs, result and decision, started before the test." },
  { id: "futures", term: "Forward and futures price", aliases: ["futures", "forward contract", "forwards", "margin"], area: "Derivatives", modules: [], meaning: "The price agreed now for later exchange, linked to spot by financing cost.", formula: "F = S · e^((r − q)T)", watch: "Futures settle gains and losses every day." },
  { id: "parity", term: "Put-call parity", aliases: ["parity", "option payoff", "option", "call", "put"], area: "Derivatives", modules: [], meaning: "Links European call and put prices with the same strike and expiry.", formula: "C − P = S − K · e^(−rT)", watch: "This form assumes no dividends." },
  { id: "delta", term: "Delta hedge", aliases: ["hedging", "binomial", "delta"], area: "Derivatives", modules: [], meaning: "Holds enough of the underlying to offset small price moves in an option.", formula: "Δ = (V_up − V_down) / (S_up − S_down)", watch: "Delta changes as price and time move." },
];

const flat = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
const phrases = new Map(glossary.map((t) => [t.id, [t.term, ...(t.aliases ?? [])].map((p) => flat(p).trim())]));
const mentions = (text: string, t: Term) => phrases.get(t.id)!.some((p) => text.includes(` ${p} `) || text.includes(` ${p}s `));

export type ConceptSource = { title: string; notes?: string; area?: string; moduleId?: string };
/** Concepts for one row: named in its title, then in its notes, then the subject's basics. */
export function conceptsFor({ title, notes = "", area, moduleId }: ConceptSource): { terms: Term[]; exact: boolean } {
  if (moduleId && moduleInfo[moduleId]) {
    const terms = glossary.filter((t) => t.modules.includes(moduleId));
    if (terms.length) return { terms, exact: true };
  }
  const inTitle = glossary.filter((t) => mentions(flat(title), t));
  const body = flat(notes);
  const inNotes = glossary.filter((t) => !inTitle.includes(t) && mentions(body, t));
  const terms = [...inTitle, ...inNotes].slice(0, 6);
  return terms.length ? { terms, exact: true } : { terms: glossary.filter((t) => t.area === area).slice(0, 5), exact: false };
}

export const searchTerms = (query: string) => {
  const q = query.trim().toLowerCase();
  return glossary.filter((t) => [t.term, ...(t.aliases ?? []), t.meaning, t.area].join(" ").toLowerCase().includes(q));
};
