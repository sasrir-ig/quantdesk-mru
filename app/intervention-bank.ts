// Each row follows the three named numerical skills in adaptive.topics.
// The leading arithmetic question is generated separately.
type Problem=[string,number,string]
export function freshNumber(week:number,slot:number,id:number):Problem{
 const n=id+3,b=n+1,u=n+2
 if(slot===0)return ['Calculate '+(100+n)+' × '+(100-n)+' mentally.',10000-n*n,'Use the difference of two squares.']
 const pairs=n*(n-1)/2
 const bank:Problem[][]=[
 [
 ['How many sequences of '+n+' fair flips contain exactly two tails?',pairs,'Choose two distinct positions without order.'],
 ['Compute ('+n+', −3) · (4, 2).',4*n-6,'Multiply matching entries and sum.'],
 ['Solve 2x + y = '+(2*n+4)+' and 3x − y = '+(3*n-4)+'. Find x.',n,'Add the equations to cancel y.']
 ],[
 ['Two fair dice have faces 1 through '+n+'. What is the probability of a sum of '+n+'?',(n-1)/(n*n),'There are n−1 valid ordered pairs among n².'],
 ['Find the squared length of the projection of ('+n+', 2) onto (1, 1).',u*u/2,'Square the dot product and divide by the squared norm.'],
 ['Fit y = ax to (1, '+n+') and (2, 5) by least squares. Find a.',(n+10)/5,'Divide the sum of xy by the sum of x².']
 ],[
 ['A game pays '+n+' with probability 0.2 and loses 1 otherwise. Find its mean.',n/5-.8,'Weight both signed outcomes.'],
 ['Find the derivative of 2x³ − x at x = '+n+'.',6*n*n-1,'Evaluate 6x² − 1.'],
 ['Minimise x² starting at '+n+'. After one gradient step of size 0.25, where are you?',n/2,'Subtract one quarter of twice the initial value.']
 ],[
 ['Draw twice from '+n+' blue and 2 white balls without replacement. Probability of two whites?',2/(u*b),'Multiply 2 over the total by 1 over the remaining total.'],
 ['How many distinct strings have '+n+' copies of A and two copies of B?',u*b/2,'Choose the two B positions.'],
 ['A tiling count satisfies f(k)=f(k−1)+f(k−2). If f(4)='+n+' and f(5)='+b+', find f(7).',n+2*b,'Apply the rule twice.']
 ],[
 ['One of '+n+' coins is double-headed, the rest fair. Pick uniformly and observe two heads. Probability you picked the double-headed coin?',4/(n+3),'Likelihood weights are 4 for the special coin and 1 for each fair coin.'],
 ['A screen flags every positive and one in '+n+' negatives. In 100 positives and 1000 negatives, what fraction of expected flags are positive?',n/(n+10),'Divide 100 by 100 plus expected false positives.'],
 ['Two fair '+n+'-sided dice numbered from 1 sum to '+b+'. Probability either shows 1?',2/n,'Two endpoints qualify among n ordered outcomes.']
 ],[
 ['A success has independent chance 2/'+n+' each trial. Mean number of trials through first success?',n/2,'Use the reciprocal of the success probability.'],
 ['Each of '+n+' signals has chance 0.3 of firing. Expected number firing?',.3*n,'Sum the marginal probabilities.'],
 ['Two independent draws are uniform on {0, '+n+'}. Expected maximum?',.75*n,'The maximum is zero only if both are zero.']
 ],[
 ['A point is uniform on a square of side '+n+'. Probability x+y < 2 with origin at its lower left?',2/(n*n),'Divide triangle area 2 by square area.'],
 ['A density is cx on [0,'+n+']. Find c.',2/(n*n),'Set the integral equal to one.'],
 ['A uniform variable runs from 2 to '+n+'. Find its mean.',u/2,'Use the midpoint.']
 ],[
 ['Fair flips continue until HH. You already have one H. Each further flip costs '+n+'. Expected additional cost?',4*n,'From one head the expected remaining wait is four flips.'],
 ['E[X]=2, E[Y]=3, E[XY]='+n+'. Find covariance.',n-6,'Subtract the product of means.'],
 ['Two variables have variances '+n+' and 4 and covariance −1. Find variance of their sum.',n+2,'Add twice the covariance.']
 ],[
 ['Two distinct tickets are drawn from '+n+' tickets with 3 winners. Probability of both winning?',6/(n*(n-1)),'Multiply conditional success probabilities.'],
 ['Find the median of 0, 2, '+n+', '+(n+4)+'.',u/2,'Average the middle two.'],
 ['The mean of '+n+' numbers is 5. Remove a 2. Find the new mean.',(5*n-2)/(n-1),'Remove 2 from the total and reduce the count.']
 ],[
 ['An independent trial succeeds with chance 1/'+n+'. Chance of at least one success in two trials?',1-(1-1/n)**2,'Complement two failures.'],
 ['Find the standard error of a mean of '+n*n+' independent samples with SD 6.',6/n,'Divide SD by the square root of the sample count.'],
 ['One bootstrap draw samples '+n+' times with replacement from '+n+' distinct rows. Chance a specified row is absent?',(1-1/n)**n,'Every draw must avoid the row.']
 ],[
 ['With '+n+' independent true nulls each rejected with chance 0.1, probability of any rejection?',1-.9**n,'Complement no rejections.'],
 ['Divide a family error budget of 0.1 equally across '+n+' tests. Find the Bonferroni cutoff.',.1/n,'Use the family budget divided by count.'],
 ['The estimate is '+n+', null value 3, standard error 2. Find the signed z statistic.',(n-3)/2,'Standardise the difference.']
 ],[
 ['Two fair dice with faces 1 to '+n+' include at least one 1. Chance both are 1?',1/(2*n-1),'There are 2n−1 possible ordered pairs.'],
 ['Regression with intercept has covariance '+n+' and predictor variance 4. Find the slope.',n/4,'Divide covariance by predictor variance.'],
 ['SSE is 3 and total sum of squares '+n+'. Find R².',1-3/n,'Subtract the unexplained share from one.']
 ],[
 ['Exactly one head in '+n+' fair flips has what probability?',n/2**n,'Choose the head position and divide by all sequences.'],
 ['A classifier has '+n+' true positives and 2 false negatives. Recall?',n/u,'Divide true positives by actual positives.'],
 ['Odds in favour are '+n+' to 3. Find probability.',n/(n+3),'Divide favourable weight by total weight.']
 ],[
 ['A walk starts at '+n+' and takes two independent ±1 steps. Probability of ending at '+u+'?',.25,'Both steps must go up.'],
 ['Two prediction errors are '+n+' and −2. MSE?',(n*n+4)/2,'Average squared errors.'],
 ['Independent zero-mean forecast shocks each have variance 3. What is variance of their sum over '+n+' periods?',3*n,'Independent variances add.']
 ],[
 ['For '+n+' independent Uniform(0,1) draws, probability their maximum is at most 0.9?',.9**n,'All draws must be at most 0.9.'],
 ['An expanding training window starts with '+n+' rows and grows by 3 per fold. Size in fold 4?',n+9,'Three expansions precede fold four.'],
 ['A feature for day t uses data through t+'+n+'. What is the last usable t if the latest available day is 60?',60-n,'Require the last input day to be at most 60.']
 ],[
 ['Three independent uniform draws from '+n+' labels. Probability all distinct?',(n-1)*(n-2)/(n*n),'The second and third must avoid earlier labels.'],
 ['Bias is 2, variance '+n+', noise variance 1. Expected squared error?',n+5,'Sum squared bias, variance and noise.'],
 ['A loss falls from '+n+' to 3. Find fractional reduction.',1-3/n,'Divide the reduction by the starting loss.']
 ],[
 ['A fair coin pays either 0 or '+n+'. You can reroll once. Optimal expected payment?',.75*n,'Keep the high payoff and replace zero by the mean.'],
 ['Discount '+(110*n)+' by one year at 10% effective. Present value?',100*n,'Divide by 1.1.'],
 ['An account goes 90, 100, '+(100-n)+', 110. Maximum drawdown as a positive fraction?',n/100,'Measure peak-to-trough loss from 100.']
 ],[
 ['A fair die is rolled until 6. Each roll costs '+n+'. Expected total cost?',6*n,'Mean wait including success is six.'],
 ['Equal weights in uncorrelated assets with SDs '+(3*n)+' and '+(4*n)+'. Portfolio SD?',2.5*n,'Combine weighted variances and take a square root.'],
 ['Largest eigenvalue of [[ '+n+', 1 ], [ 1, '+n+' ]]?',b,'The all-ones vector has eigenvalue n+1.']
 ],[
 ['Events have probabilities 0.2 and 0.4 with overlap 1/'+n+'. Find union probability.',.6-1/n,'Subtract the overlap once.'],
 ['A non-dividend asset is '+(10*n)+'. At 10% simple annual carry, find its one-year forward price.',11*n,'Multiply spot by 1.1.'],
 ['Short '+n+' futures at 20, close at 23, multiplier 2. Signed P&L?',-6*n,'Multiply the negative price change by quantity and multiplier.']
 ],[
 ['A call struck at 50 expires with spot 40 or '+(50+n)+' equally likely. Expected payoff?',n/2,'Only the high state pays.'],
 ['Long a strike-50 call and short a strike-'+(50+n)+' call. Expiry spot 100. Combined payoff?',n,'Subtract intrinsic values.'],
 ['Zero rates, no dividends, strike 100, spot '+(100+n)+', put 3. European call price?',n+3,'Add spot minus strike to the put.']
 ],[
 ['Expected minimum of '+n+' independent Uniform(0,1) draws?',1/b,'Integrate the probability all draws exceed x.'],
 ['At zero rates the risk-neutral up probability is 0.4. A claim pays '+n+' up and 2 down. Value?',.4*n+1.2,'Use the risk-neutral weighted mean.'],
 ['Stock moves to 90 or 110, claim pays 0 or '+n+'. Replicating delta?',n/20,'Divide payoff change by stock change.']
 ],[
 ['Of '+n+' unit trades, two are sells and the others buys. Signed volume with buys positive?',n-4,'Subtract sells from buys.'],
 ['Buy one at 100 and two at '+(100+3*n)+'. VWAP?',100+2*n,'Divide total cost by three.'],
 ['FIFO has '+n+' ahead of your 30. An execution of '+(2*n)+' reaches this queue. How many of yours fill?',n,'Subtract earlier volume.']
 ],[
 ['Two independent events have probabilities 1/'+n+' and 0.5. Joint probability?',.5/n,'Multiply the probabilities.'],
 ['Buy '+n+' units at 103 versus arrival 100. Total shortfall cost?',3*n,'Multiply quantity by price difference.'],
 ['Bid size '+n+', ask size 2. Compute (bid−ask)/(bid+ask).',(n-2)/u,'Divide net depth by total depth.']
 ],[
 ['One in '+n+' traders is informed. Informed traders always buy and others buy half the time. Posterior informed given buy?',2/b,'Normalise likelihood weights 1 and (n−1)/2.'],
 ['Only 3 units of '+n+' requested execute. Fill fraction?',3/n,'Divide executed by requested quantity.'],
 ['A passive order earns '+n+' if filled, zero otherwise. Fill chance 0.3. Expected value?',.3*n,'Multiply by fill probability.']
 ],[
 ['Win '+n+' or lose 2. Break-even win probability?',2/u,'Solve zero expected payoff.'],
 ['From '+(10*n)+' dates reserve the last 20% for test. Training count?',8*n,'Keep the first 80%.'],
 ['Paper risk budget '+(5*n)+' and modelled loss per unit 5. Maximum whole units?',n,'Divide budget by unit loss.']
 ],[
 ['Probability of at least two heads in '+n+' fair flips?',1-b/2**n,'Exclude zero and exactly one.'],
 ['Position changes from −3 to +'+n+'. Absolute turnover?',n+3,'Take the absolute difference.'],
 ['Gross simulated profit '+(3*n)+' minus '+n+' fees of 2 each. Net?',n,'Subtract total costs.']
 ],[
 ['Among '+n+' tickets only two win. Chance two draws without replacement both lose?',(n-2)*(n-3)/(n*(n-1)),'Use the shrinking pool.'],
 ['Three simulated outcomes are '+n+'R, −1R, −2R. Mean in R units?',(n-3)/3,'Average signed multiples.'],
 ['A paper strategy wins '+n+' with probability 0.4 and loses 2 otherwise. Mean?',.4*n-1.2,'Weight both outcomes.']
 ],[
 ['Of '+n+' reported discoveries, 2 are false. Observed false discovery proportion?',2/n,'Divide false discoveries by all discoveries.'],
 ['Gross gain '+(5*n)+' on turnover 5. Break-even cost per unit?',n,'Divide gain by turnover.'],
 ['Trim one value from each end of [0, 2, '+n+', '+u+', 100]. Mean of retained values?',(2*n+4)/3,'Average the central three.']
 ],[
 ['Two fair dice numbered 1 to '+n+' have maximum '+n+'. Chance of a tie?',1/(2*n-1),'Only one of 2n−1 ordered outcomes ties.'],
 ['Sample mean 5, null 3, known SD 4, sample size '+n*n+'. Signed z?',n/2,'Divide the mean difference by 4 over the square root of sample size.'],
 ['A normal interval uses multiplier 2 and SE '+n+'. Full width?',4*n,'Double the margin of error.']
 ],[
 ['One of '+n+' equally likely coupons remains missing. Expected additional draws?',n,'Use a geometric wait with success chance 1/n.'],
 ['Expected fair flips to see HT from scratch if each flip costs '+n+' units. Give expected cost.',4*n,'Wait two flips on average for H, then two for T.'],
 ['Stop for '+n+' now or take a fair gamble paying 0 or '+(3*n)+'. Optimal expected reward?',1.5*n,'Compare the sure payment to the gamble mean.']
 ],[
 ['Two players alternate with independent success chance 1/'+n+'. First success wins. Probability the starter wins?',n/(2*n-1),'Sum the geometric series over failed rounds.'],
 ['A fair value is 0 or '+(3*n)+'. Evidence makes the high state twice as likely as low. Conditional mean?',2*n,'Weight the high state by two thirds.'],
 ['Variances '+n+' and 4, covariance 1. Variance of first minus second?',n+2,'Subtract twice the covariance.']
 ],[
 ['Independent head probability 1/'+n+'. Expected flips to see HH from scratch?',n*n+n,'Use the two-state waiting equations, giving (1+p)/p².'],
 ['A uniform draw from 1 through '+(2*n)+' may be replaced once by a fresh draw. How many initial outcomes should be kept?',n,'Keep results above the mean n+0.5.'],
 ['A paper buy at 100 is followed by a midpoint of '+(100-n)+'. Adverse selection cost for 3 units?',3*n,'Multiply adverse price movement by size.']
 ]]
 return bank[week-1][slot-1]
}
