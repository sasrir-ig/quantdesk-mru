import {add,areas,seed,type Desk,type Item} from './model'
export const start='2027-01-04'
export const books:Record<string,[number,string,string]>={
 L:[0,'MIT 18.06 · Linear Algebra','https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/video_galleries/video-lectures/'],
 C:[0,'MIT 18.01SC · Single Variable Calculus','https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/'],
 Y:[3,'Harvard CS50P · Python','https://cs50.harvard.edu/python/'],
 N:[3,'NumPy · Beginner guide','https://numpy.org/doc/stable/user/absolute_beginners.html'],
 D:[3,'pandas · Getting started tutorials','https://pandas.pydata.org/docs/getting_started/intro_tutorials/'],
 H:[1,'Harvard Stat 110 · Introduction to Probability','https://stat110.hsites.harvard.edu/'],
 P:[1,'Stat 110 · Strategic Practice','https://stat110.hsites.harvard.edu/strategic-practice-problems'],
 B:[4,'Competitive Programmer’s Handbook','https://cses.fi/book/book.pdf'],
 A:[4,'CSES · Problem Set','https://cses.fi/problemset/'],
 S:[2,'OpenIntro Statistics · 4th edition','https://www.openintro.org/book/os/'],
 I:[2,'An Introduction to Statistical Learning · Python','https://www.statlearning.com/'],
 F:[2,'Forecasting: Principles and Practice · 3rd edition','https://otexts.com/fpp3/'],
 V:[2,'scikit-learn · TimeSeriesSplit','https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html'],
 M:[5,'MIT 15.401 · Finance Theory I','https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/pages/video-lectures-and-slides/'],
 U:[6,'CME · Introduction to Futures','https://www.cmegroup.com/education/courses/introduction-to-futures.html'],
 O:[6,'MIT 15.450 · Arbitrage-Free Pricing Models','https://ocw.mit.edu/courses/15-450-analytics-of-finance-fall-2010/219406be97b96bc540e0be6aa778c0b7_MIT15_450F10_lec01.pdf'],
 R:[6,'MIT 18.642 · Lectures 21 and 22','https://ocw.mit.edu/courses/18-642-topics-in-mathematics-with-applications-in-finance-fall-2024/pages/week-12/'],
 X:[7,'NYU · Hasbrouck, Limit Order Markets','https://pages.stern.nyu.edu/~jhasbrou/Teaching/Web%20POST%202016%20Spring/classNotes/LimitOrderMkts.pdf'],
 Q:[8,'QuantConnect · Research guide','https://www.quantconnect.com/docs/v2/writing-algorithms/key-concepts/research-guide'],
 T:[7,'QuantConnect · Slippage models','https://www.quantconnect.com/docs/v2/writing-algorithms/reality-modeling/slippage/key-concepts'],
 E:[8,'QuantConnect · Transaction fees','https://www.quantconnect.com/docs/v2/writing-algorithms/reality-modeling/transaction-fees/key-concepts'],
 J:[1,'Jane Street · Puzzle archive','https://www.janestreet.com/puzzles/archive/']
}
const problems:Record<string,string>={"Weird Algorithm":"1068","Missing Number":"1083","Repetitions":"1069","Increasing Array":"1094","Permutations":"1070","Number Spiral":"1071","Two Knights":"1072","Two Sets":"1092","Bit Strings":"1617","Trailing Zeros":"1618","Coin Piles":"1754","Palindrome Reorder":"1755","Creating Strings":"1622","Apple Division":"1623","Distinct Numbers":"1621","Apartments":"1084","Ferris Wheel":"1090","Concert Tickets":"1091","Restaurant Customers":"1619","Movie Festival":"1629","Sum of Two Values":"1640","Maximum Subarray Sum":"1643","Stick Lengths":"1074","Missing Coin Sum":"2183","Collecting Numbers":"2216","Playlist":"1141","Towers":"1073","Traffic Lights":"1163","Factory Machines":"1620","Tasks and Deadlines":"1630","Reading Books":"1631","Sum of Three Values":"1641","Nearest Smaller Values":"1645","Subarray Sums I":"1660","Subarray Sums II":"1661","Subarray Divisibility":"1662","Array Division":"1085","Dice Combinations":"1633","Minimizing Coins":"1634","Coin Combinations I":"1635","Coin Combinations II":"1636","Removing Digits":"1637","Grid Paths I":"1638","Book Shop":"1158","Array Description":"1746","Edit Distance":"1639","Longest Common Subsequence":"3403","Rectangle Cutting":"1744","Money Sums":"1745","Removal Game":"1097","Increasing Subsequence":"1145","Projects":"1140","Counting Rooms":"1192","Labyrinth":"1193","Building Roads":"1666","Message Route":"1667","Building Teams":"1668","Round Trip":"1669","Shortest Routes I":"1671","Shortest Routes II":"1672","Flight Discount":"1195","Course Schedule":"1679","Longest Flight Route":"1680","Road Reparation":"1675"}
// Each week has two sessions per day. Thursday uses the paired contest problems.
const syllabus=`Vectors & Python basics
L Lecture 1 · Linear systems|Solve 2x + y = 5 and x − y = 1 by hand
Y CS50P 0 · Functions and variables|Write a function for the dot product of two lists
N Arrays, indexing and shapes|Check three dot products against NumPy, including orthogonal vectors
B Chapter 2 · Time complexity|Count operations for a loop and a nested loop at n = 100
Y Build the simulation repository|Add a seeded coin-flip script and a README with the run command
Explain row versus column views of a linear system

Matrix operations & projections
L Lecture 3 · Matrix products and inverses|Multiply two 2×2 matrices in both orders and explain the difference
L Lecture 14 · Orthogonality|Find two vectors perpendicular to (1,2,3) and check their dot products
L Lecture 15 · Projections|Project (3,4) onto (1,1) and verify the residual is orthogonal
L Lecture 16 · Least squares|Fit y = a + bx to (0,1), (1,3), (2,4) on paper
N Create a least-squares notebook|Compare your fit with numpy.linalg.lstsq and plot the residuals
Derive the projection coefficient without notes

Derivatives & optimisation
C Unit 1 · Derivative rules|Differentiate x³, log(x), exp(2x), x exp(x) and (x²+1)³
C Unit 2 · Maxima and minima|Find the minimum of (x−3)² + 2 and check both sides
N Implement central differences|Compare numerical and exact slopes at five step sizes
C Unit 2 · Linear approximation|Estimate the change in log(x) from 1 to 1.02 and measure error
N Build a one-parameter loss optimiser|Test three learning rates on squared error and chart convergence
Explain why a large learning rate can fail on a quadratic

Counting & sample spaces
H Book chapter 1 · Counting|Count five-card hands with exactly two aces two ways
P Strategic Practice 1 · First two problems|Try two more counting problems and check the official reasoning
Y CS50P 2 · Loops|Enumerate 36 pairs of dice and tabulate sum frequencies
B Chapter 3 · Sorting and binary search|Write lower bound and test empty, duplicate and missing inputs
N Build the Monte Carlo dice engine|Compare exact and simulated odds of sum ≥ 9 for 100, 1,000 and 10,000 trials
Count arrangements of BANANA and verify by enumeration

Conditioning & Bayes
H Book chapter 2 · Conditional probability|Draw a tree for two draws without replacement from 3 red and 2 blue balls
P Strategic Practice 2 · Problems 1–2|Solve problems 3–4 before opening the solutions
H Bayes and total probability|Compute the posterior for 1% prevalence, 90% sensitivity and 5% false positives
Y CS50P 5 · Unit tests|Test conditional frequencies with impossible and certain events
N Add a two-urn simulation|Check the posterior against Bayes for two equally likely urns with 20% and 80% red balls
Explain why conditioning on a red draw changes the urn odds

Random variables & expectation
H Book chapter 3 · Discrete random variables|Tabulate the CDF of the larger of two fair dice
H Book chapter 4 · Linearity of expectation|Use indicators to find expected fixed points in a random permutation
P Strategic Practice 3 · Problems 1–2|Solve two unseen homework questions from the same PDF
Y CS50P 4 · Libraries|Sample geometric waiting times and estimate the mean for p = 0.25
N Add a waiting-time experiment|Run 30 seeds and plot the spread of sample means against the exact mean
Compare the expected maximum of two dice with the maximum of their means

Distributions & integration
C Unit 3 · Definite integrals|Normalise f(x) = cx² on [0,1] and integrate for its mean
H Book chapter 5 · Continuous variables|Find the median and 90th percentile of the density from Monday
H Normal distribution and standardisation|Convert five observations to z-scores and check with simulated draws
P Strategic Practice 4 · Problems 1–2|Solve two further problems and label each distribution used
N Add a continuous sampling notebook|Compare uniform and normal histograms at three sample sizes and explain tail error
Explain why a density can exceed one even though probabilities cannot

Foundations checkpoint
H Joint distributions and covariance|Construct dependent variables with zero covariance using a symmetric die score and its square
P Timed practice · Sets 1–5|Solve one new question per set in 50 minutes and classify all misses
Y CS50P 6 · File I/O|Save simulation results to CSV and reproduce one plot from disk
B Chapter 4 · Sets and maps|Implement a frequency table and benchmark lookup against a list
Y Release the Monte Carlo simulator|Rerun from a clean directory, document seeds and tests, and save a convergence chart
Give a five-minute demo and re-solve two missed probability questions

Sampling & descriptive statistics
S Chapter 1 · Sampling and study design|Classify three biased sampling schemes and design a fair sample
S Chapter 2 · Summaries and outliers|Compare mean, median and IQR before and after adding an extreme value
D Read tabular data and select subsets|Create 1,000 dated synthetic observations with fixed seed, missing rows and duplicates
D Combine tables and calculate summaries|Check join counts and detect duplicate dates with assertions
D Build a data quality notebook|Document the schema, missing-data policy and before/after row counts
Show how duplicate rows can change a reported average

Estimation & uncertainty
S Chapter 5 · Sampling distributions|Simulate 500 sample means for n = 10, 30 and 100
S Chapter 5 · Confidence intervals|Construct a mean interval and state what repeats across samples
I Chapter 5 · Bootstrap|Resample the median 1,000 times and plot the bootstrap distribution
P Strategic Practice 5 · Problems 1–2|Re-solve one miss using a different method and verify numerically
N Build a coverage experiment|Plot empirical coverage for three sample sizes and compare with the nominal level
Explain why one confidence interval cannot establish a profitable signal

Hypothesis testing
S Chapter 5 · Null and alternative hypotheses|Write one-sided and two-sided tests for a coin with 58 heads in 100 flips
S Chapter 7 · Inference for numerical data|Compare two synthetic groups and compute a difference of means
N Simulate a permutation test|Shuffle 2,000 times and estimate a two-sided p-value
I Chapter 13 · Multiple testing|Run 100 null tests and count false discoveries under two thresholds
N Build a false-positive audit|Plot rejection counts across 50 runs and explain the cost of testing many signals
Explain the difference between a p-value, an effect size and statistical power

Linear regression
I Chapter 3 · Simple linear regression|Fit a line to five points by hand and calculate residuals
S Chapter 8 · Regression diagnostics|Compare residual plots for a line and a curved relationship
I Chapter 3 · Python lab on least squares|Fit a two-feature model and hold out the final 20% of dates
L Revisit lecture 16 · Normal equations|Check the residual dot product against each training feature
D Build the regression baseline|Report test MAE versus a training-mean forecast and save residual plots
Explain one misleading high R² example and one weakness of your baseline

Classification & regularisation
I Chapter 4 · Logistic regression|Convert probabilities 0.2, 0.5 and 0.8 into odds and log odds
I Chapter 4 · Confusion matrices|Compute precision and recall by hand for a 90:10 class split
I Chapter 6 · Ridge and lasso|Fit three penalties using training data only and compare coefficient norms
D Create lagged features|Add lags 1, 5 and 10 and verify the first usable date
I Build a direction classifier|Compare accuracy with the majority class and include a confusion matrix
Explain why directional accuracy alone cannot measure trading performance

Time series & naive forecasts
F Chapter 2 · Time plots and lags|Plot a synthetic random walk and its differences side by side
F Chapter 2 · Autocorrelation|Compute lag-1 correlation by hand for six points and verify in Python
F Chapter 5 · Simple forecast methods|Compare mean, naive and drift forecasts on the same dates
F Chapter 5 · Forecast accuracy|Calculate MAE and RMSE on five errors and explain their rankings
D Build a forecast comparison table|Join forecasts by timestamp, check no missing predictions and plot errors
Explain why random train/test splits can inflate time-series results

Walk-forward evaluation
F Chapter 5 · Time series cross-validation|Sketch three expanding windows for 120 dated observations
V TimeSeriesSplit · Examples and gap|Print five folds and assert train end precedes test start
I Chapter 5 · Validation and resampling|Compare random and sequential splits and identify leakage risks
D Audit rolling features|Perturb all future values and assert past features stay fixed
V Build a reusable validation pipeline|Fit scalers per fold, save fold metrics and isolate a final unseen block
Describe how overlapping target horizons affect the gap between folds

Statistical research checkpoint
I Chapter 2 · Bias and variance|Compare errors for a constant model, linear fit and high-degree polynomial
I Chapter 3 · Diagnostics|Inject an outlier and quantify how predictions change
V Audit each validation fold|Reproduce two fold scores from raw inputs and check timestamp alignment
Y CS50P 5 · Regression tests|Add tests for look-ahead, missing values and empty evaluation sets
D Release the walk-forward research report|Include baseline, fold table, residual charts, limitations and one-command rerun
Defend your model choice in three minutes and redo a failed contest problem

Returns, cash flows & drawdown
M Present value and discounting|Compare the value today of 100 in one year versus 110 in two years at 5%
M Equities · Cash flows and valuation|Compute simple and log returns for prices 100, 105, 98, 110
D Combine time series by date|Rebase two synthetic price paths to 100 and test alignment
M Risk and Return · Volatility|Compute peak-to-trough drawdown for 100, 120, 90, 105, 130
D Build an equity curve analyser|Test flat, falling and recovering paths and label peak and trough dates
Explain why a 20% fall requires more than a 20% recovery

Portfolio risk
M Portfolio Theory · Diversification|Compute the variance of a 50:50 mix with volatilities 10% and 20% at three correlations
L Lecture 21 · Eigenvalues|Find the eigenvectors of the matrix with diagonal 2 and off-diagonal 1
N Vectorise portfolio variance|Compare a weight grid with a hand calculation at weights 0, 0.5 and 1
M Risk and Return · Historical risk|Compare buy-and-hold with periodic rebalancing on identical synthetic paths
D Deliver the portfolio risk dashboard|Export three weight scenarios with turnover, volatility and drawdown
Explain how changing correlation affects the lowest-risk mix

Forwards, futures & contract mechanics
U Futures basics · Contract specifications|Calculate tick P&L for a toy contract with multiplier 10 and tick size 0.25
M Forward and Futures Contracts|Derive a one-year no-income forward for spot 100 and 5% simple interest
U Settlement and margin|Reconcile daily variation for settlement prices 100, 98, 103 and 101
O Futures section · Pricing assumptions|Compare carrying costs for three rates and two maturities
Y Build a futures cash-flow ledger|Test long and short symmetry and reconcile cumulative settlement with final P&L
Distinguish a contract multiplier from a margin deposit

Option payoffs & parity
M Options · Calls, puts and premiums|Tabulate long call and put net payoffs at spot 80–120, strike 100 and premium 5
M Options · Combined positions|Draw a call spread with strikes 95 and 105 and state its payoff bounds
O Option pricing · Replication|Check put-call parity in three terminal states at zero interest
N Vectorise expiry payoffs|Test payoff continuity immediately below, at and above each strike
N Build an option payoff notebook|Plot four positions, label break-even prices and add parity tests
Explain why expiry payoff and profit differ when a premium is paid

Binomial pricing & hedging
O Binomial model · One-step replication|Solve a call with spot 100, up 120, down 80, strike 100 and zero interest
O Risk-neutral pricing|Price the same call by expectation and reconcile with replication
R Lecture 21 · Risk-neutral valuation|Build a two-step recombining tree and work backwards on paper
R Lecture 21 · Delta and hedging|Estimate delta with symmetric price bumps and compare three bump sizes
N Implement a binomial pricing engine|Compare tree values with seeded path simulation and report error across 3 runs
Explain why a risk-neutral probability need not be a forecast

Order books & matching
X Chapter 3 · Bids, asks and limit orders|Replay six orders by hand and record best quotes after each
X Order precedence and matching|Trace two equal-price orders followed by a partial fill and cancellation
Y CS50P 8 · Classes|Model order ID, side, price in ticks, quantity and timestamp
B Chapter 4 · Maps and sets|Compare a price-level map with a sorted list on 1,000 generated events
X Implement price-time matching|Test FIFO, cancels, partial fills and a marketable order sweeping two levels
Draw the queue before and after a buy order walks through three asks

Liquidity & execution costs
X Depth and spreads|Calculate midpoint and quoted spread for ten synthetic snapshots
T Slippage · Fill prices|Compare average fill with arrival midpoint for three order sizes
E Fee models · Fixed and proportional costs|Reconcile net P&L on a round trip with fees on both legs
X Replay a thin order book|Remove half the displayed depth and recompute filled quantity and VWAP
T Extend the matching engine with costs|Plot execution shortfall by order size and separate fees from slippage
Explain when a simulated fill at midpoint is unrealistic

Execution project checkpoint
X Revisit order handling rules|Write expected outcomes for duplicate IDs, zero size and cancel-after-fill
T Delayed execution|Compare zero, one and five events of delay on a fixed order stream
Y CS50P 5 · Invariant tests|Assert no negative inventory at a price level and conservation of matched size
D Analyse ten replay sessions|Report fill rate, median spread and worst shortfall for each seed
X Release the limit order book simulator|Save replay fixtures, test output, cost charts and a documented example run
Describe two ways real markets differ from your simulator

Paper experiment design
R Lecture 22 · Systematic strategies|Write one falsifiable lagged-signal hypothesis and a no-position baseline
Q Research design · Assumptions|Choose a synthetic universe and define entry, exit and evaluation dates
V Separate development and final test data|Generate 2,000 synthetic bars, reserve the last 400 and save a seed
E Model fee assumptions|Write a paper-only loss limit, maximum size and stop condition in Trading lab
Q Freeze an experiment protocol|Record a primary metric, rejection criterion, costs and a dated parameter file
Explain what evidence would make you abandon the hypothesis

Backtester implementation
D Create past-only rolling signals|Verify a signal at time t cannot use the fill at the same close
T Model next-bar execution|Trace five sample bars by hand and compare fills against code
E Apply transaction costs|Check the cash ledger for a round trip and a position reversal
Y CS50P 5 · Backtest unit tests|Test no signals, constant prices, rejected fills and loss-limit stops
Q Deliver the backtester|Run on development data only and reconcile ten mock decisions with a cash ledger
Explain why unrealised P&L belongs in the equity curve

Paper replay & journal
Q Paper replay · Baseline run|Record five simulated decisions including skipped entries and reasons
T Repeat with delayed fills|Log five fresh paper decisions and compare intended versus simulated fills
E Repeat with doubled fees|Record five decisions and separate gross results from total fees
V Replay on the next development fold|Record five more decisions and check the stop condition on each
Q Complete the 30-decision paper journal|Log ten further decisions. Count executed trades separately and flag rule breaches
Review the worst outcome for process errors without changing the rules

Robustness & bias checks
V Recheck walk-forward boundaries|Audit every feature timestamp and create one deliberate leakage test
F Chapter 5 · Forecast evaluation|Compare mean and median performance across development folds
T Stress slippage and latency|Produce a 3×3 cost and delay grid with net P&L in each cell
I Chapter 13 · Multiple testing|List every parameter tried and explain selection bias in the best result
Q Deliver a robustness appendix|Document three failure modes and lock the final model before opening the holdout
Explain why a parameter sweep can overstate performance

Out-of-sample evaluation
V Verify the frozen split|Record the code version and hashes of the input file and parameter file
Q Run the held-out 400 bars once|Save the unedited trade log and baseline results before interpretation
D Compute performance and drawdown|Reconcile net P&L with cash, positions, fees and closed paper records
F Chapter 5 · Error comparisons|Compare development and holdout metrics and report the sample sizes
Q Write the final experiment report|Include the hypothesis, baseline, adverse results, rule breaches and rejection decision
Defend a negative result and propose one genuinely new future experiment

Quant interview drills
P Timed set · Practice 6, questions 1–3|Explain the hardest solution aloud and check against the answer key
H Expectation and conditioning review|Derive waiting time for two consecutive heads using first-step equations
J Choose one archived puzzle and hide the solution|Test small cases, state a conjecture and write one proof attempt
B Chapter 3 · Binary search|Implement first true and last true and test five boundary cases
P Run a mock interview circuit|Time 20 arithmetic questions, two probability problems and a coding problem. Save scores and explanations
Re-solve both missed questions and create recall cards for the underlying concepts

Portfolio & technical defence
Y Audit Python project setup|Run the simulator from a clean folder and document dependencies
D Recreate the research charts|Add axis units, sample dates, baseline and uncertainty notes to each figure
X Review the matching engine|Explain complexity, demonstrate one cancellation and show two edge-case tests
Q Review the experiment report|Write a 150-word abstract that includes a limitation and a failed idea
Y Package two portfolio repositories|Include READMEs, reproducible commands, test fixtures, results and a three-minute demo script
Give a timed project walkthrough and log one improvement from feedback or self-review

Final assessment & next steps
P Mixed mock · Sets 7–9, first question from each|Check solutions, label conceptual errors and rework the weakest topic
J Attempt a different archived puzzle|Present a solution or a counterexample and identify the unresolved step
B Chapter 2 · Complexity review|Solve your slowest previous coding problem again and compare times
M Portfolio Theory · Interview review|Explain covariance, drawdown and one hedging example without notes
Q Complete a mock research defence|Present two projects, answer five objections and score correctness, clarity and evidence
Compare your first and latest contest scores, then choose three measurable next goals`
export const weeks=syllabus.split('\n\n').map(s=>s.split('\n'))
export const weekStart=(n:number)=>add(start,n*7)
export const weekNumber=(d:string)=>Math.floor((Date.parse(d)-Date.parse(start))/604800000)
const help:Record<string,string>={
 H:'Open the free online book via the Book link, or use the linked lecture videos.',
 S:'Use the free PDF. Select the screen-reader PDF or enter $0 for the download.',
 I:'Choose the free Python edition under the PDF downloads.',
 F:'Read online. Reproduce the examples in Python, using synthetic data if needed.',
 P:'Open the numbered PDF and cover the solutions until you have made a full attempt.',
 A:'The problem statement is public. Run locally or use a free CSES account for judging.',
 B:'Read the indicated section of the free PDF. Implement the idea in your preferred language.',
 J:'Choose a puzzle with a solution in the archive. Avoid the current monthly challenge.',
 Q:'Use the guide as background. Work locally with synthetic data and a paper ledger only.',
 E:'Read the modelling concepts. Implement the experiment locally. No brokerage or live orders.',
 T:'Use simulated quotes and local code. No connection to a broker is needed.',
 R:'Use the lecture video or slides for the assigned topic. Focus on the examples.'
}
export const projects:[number,number,string,number][]=[
 [1,8,'Monte Carlo probability simulator',3],[9,16,'Walk-forward research report',2],
 [17,18,'Portfolio risk dashboard',5],[19,21,'Derivatives pricing toolkit',6],
 [22,24,'Limit order book simulator',7],[25,29,'Paper strategy evaluation',8],[30,32,'Interview and portfolio pack',4]]
export const projectFor=(w:number)=>projects.find(([a,b])=>w>=a&&w<=b)!
const preparation=[
 ['P','Use Strategic Practice 2. Attempt five conditional probability questions before checking solutions.'],
 ['N','Use a fixed seed and simulate 1,000 rolls of two dice. Estimate the chance of a sum of seven.'],
 ['B','Read section 3.3. Find the first index with value ≥ 7 in [1,3,7,7,9]. Test an absent value.'],
 ['X','Read the order types discussion. Compare what happens to a market buy and a limit buy against one ask.'],
 ['L','Use lecture 14. Compute three dot products and identify an orthogonal pair.'],
 ['A','Try Distinct Numbers and Sum of Two Values with a set or a map. Record your runtimes.'],
 ['H','Use chapter 2. Draw two competing hypotheses and compute each posterior after one observation.'],
 ['N','Compare the dice simulation against exhaustive enumeration at three sample sizes.'],
 ['S','Use chapter 5. Plot 100 sample means each for n = 5 and n = 50.'],
 ['L','Use lecture 3. Multiply two 2×2 matrices manually and verify with NumPy.'],
 ['A','Time yourself on Weird Algorithm and Missing Number. Keep a log of failed cases.'],
 ['A','Reattempt the failed mock questions without notes. Record time and complexity.'],
 ['Y','Review CS50P file I/O. Save your dice frequencies to a CSV with seed and sample size.'],
 ['P','Choose two expectation problems from the practice sets. Check your results against the solutions.'],
 ['Q','Write a paper-only hypothesis, including a baseline and an outcome that would refute it. Revisit this draft in Week 25.'],
 ['B','Use chapter 2 to audit your practice times. Record your current baseline and adjust your nine goals.']
]
export function installPlan(input:Desk):Desk{
 if(input.curriculum===1)return input
 const desk:Desk={...input,curriculum:1,rows:input.rows.map(x=>({...x}))}
 const rows=desk.rows
 const original=seed('2026-12-29').rows
 const pristine=(r:Item)=>original.some(x=>x.id===r.id&&JSON.stringify(x)===JSON.stringify(r))
 function link(k:string){return {source:books[k][1],url:books[k][2]}}
 function insert(kind:string,id:string,title:string,area:number,extra:Partial<Item>){
 const item={kind,id:'plan-'+id,title,area:areas[area],...extra}
 rows.push(item);return item
 }
 const starter=rows.filter(x=>x.kind==='Task'&&x.id.startsWith('start'))
 starter.forEach(x=>{
 const i=original.filter(y=>y.kind==='Task').findIndex(y=>y.id===x.id)
 if(i<0||!pristine(x))return
 const [k,notes]=preparation[i]
 Object.assign(x,link(k),{notes,activity:'Practice'})
 })
 const refs=['H','L','B']
 rows.filter(x=>x.kind==='Resource'&&x.id.startsWith('start')).slice(0,3).forEach((x,i)=>{
 if(pristine(x)) Object.assign(x,{url:books[refs[i]][2],notes:x.notes+'\n'+(help[refs[i]]||'Use the free video gallery to find the assigned lecture.')})
 })
 for(const [key,[a,title,url]] of Object.entries(books)){
 if(!rows.some(x=>x.kind==='Resource'&&x.url===url))insert('Resource','ref-'+key,title,a,{notes:help[key]||'Free course material for the weekly plan. Search the page for the topic named in your session.',url})
 }
 const pairs=Object.entries(problems)
 let next=0
 weeks.forEach(([topic,mo,tu,we,fr,sa,su],i)=>{
 const w=i+1
 const [,,project,projectArea]=projectFor(w)
 function session(day:number,minutes:number,title:string,activity:string,k:string,notes:string,a=books[k][0],custom:Partial<Item>={}){
 const date=add(weekStart(i),day)
 const room=900-rows.filter(x=>x.kind==='Task'&&weekNumber(x.date)===i).reduce((n,x)=>n+x.minutes,0)
 if(room<=0)return
 insert('Task','w'+w+'-'+day+'-'+rows.length,title,a,{date,minutes:Math.min(room,minutes),activity,notes,done:false,week:w,...link(k),...custom})
 }
 ;[mo,tu,we,fr,sa].forEach((line,j)=>{
 const day=[0,1,2,4,5][j],k=line[0], [study,practice]=line.slice(2).split('|')
 const a=w>=25&&w<=29?8:w===20||w===21?6:books[k][0]
 if(w===1&&day===0){
 session(0,30,'Linear systems · first steps','Study',k,'Watch the first 15 minutes of lecture 1. '+practice+'. Check the solution in both equations.')
 return
 }
 const guidance=help[k]||'Use the linked page to locate this topic. Work through the relevant example at your own pace.'
 if(day===5){
 session(day,90,study,'Milestone',k,project+' · Week '+w+'\n'+practice+'.\n\nSpend 15 minutes outlining inputs and expected results, then implement the core deliverable. Use the second session for checks and documentation.',projectArea)
 session(day,90,practice,'Verify',k,'Check the output independently, record a failed case or limitation and save the evidence in your project folder. Update the project entry with a link or notes.\n\n'+project,projectArea)
 }else{
 session(day,60,study,'Study',k,'Spend 40 minutes on the indicated topic and 20 on a worked example or short implementation.\n\n'+guidance+'\n\nNext exercise: '+practice+'.',a)
 session(day,60,practice,'Practice',k,'Try the exercise without hints for 40 minutes. Check with a second method or test case, then save your solution and one error to revisit.\n\nReference: '+study+'. '+guidance,a)
 }
 })
 if(w%8===0){
 const n=340+10*w/8,url='https://atcoder.jp/contests/abc'+n+'/tasks',source='AtCoder ABC '+n
 session(3,100,'ABC '+n+' · timed virtual contest','Contest','A','Attempt A, B and C in order, then D if time allows. Keep a timer, work locally and record accepted tasks and penalty time. This is an archived contest, not a live registration.',4,{source,url})
 session(3,20,'Record your score and first unsolved case','Review','A','Log solved count and time in Competitions. Identify the first failed case and schedule a reattempt on Sunday.',4,{source,url})
 insert('Competition','abc'+n,source+' · self-timed mock',4,{status:'Upcoming',date:add(weekStart(i),3),url,notes:'Archived problem set. Record solved count, elapsed time and a missed problem. Use a rank only if it was actually reported.'})
 }else{
 for(let p=0;p<2;p++){
 const [name,id]=pairs[next++]
 session(3,60,name,'Timed DSA','A','CSES '+id+' · Work without hints for 40 minutes. Test boundaries and duplicates where relevant. Use 20 minutes to document the algorithm, time and space complexity and one failing case. Update your DSA goal for accepted solutions.',4,{source:'CSES '+id,url:'https://cses.fi/problemset/task/'+id+'/'})
 }
 }
 session(6,60,su,'Recall',mo[0],'Spend 20 minutes answering from memory, 25 redoing your weakest problem and 15 checking the solution. Save one difficult point to Revision.',w>=25&&w<=29?8:books[mo[0]][0])
 session(6,60,'Review Week '+w+' · '+topic,'Review','B','Clear due cards (20 min). Re-solve a timed problem from this week (25 min). Update goal counts and log time to solve (15 min). Check the project evidence before marking a roadmap milestone complete.',projectArea,{source:'',url:''})
 })
 projects.forEach(([from,to,title,a])=>{
 const date=add(weekStart(to-1),5)
 const before=rows.find(r=>r.kind==='Project'&&r.title===title)
 const notes=weeks.slice(from-1,to).map((v,j)=>'Week '+(from+j)+' · '+v[5].slice(2).replace('|',' — ')).join('\n')
 if(!before)insert('Project','project-'+from,title,a,{status:'Planned',date,notes})
 else if(pristine(before))Object.assign(before,{date,notes:before.notes+'\n\n'+notes})
 })
 const due=[8,8,16,16,24,20,21,24,29]
 rows.filter(x=>x.kind==='Goal'&&x.id.startsWith('start')).forEach(x=>{if(pristine(x))x.date=add(weekStart(due[areas.indexOf(x.area)]-1),6)})
 return desk
}
