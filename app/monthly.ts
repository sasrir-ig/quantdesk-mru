import {questions,type Question,type Baseline} from './diagnostic-data'
import {add,type Desk} from './model'
import {weekStart} from './plan'

// Keep each slot tied to the skill and resource used by the initial diagnostic.
export function paper(n:number):Question[][]{
 if(!n)return questions
 const a=n+2,b=2*n+5
 const items:[string,number,string][]=[
 ['Solve x + 2y = '+(a+6)+' and 2x − y = '+(2*a-3)+'. Find y + x.',a+3,'Double the second equation and add the first. This gives x = '+a+' and y = 3.'],
 ['At which x is '+(4*a)+'x − 2x² largest?',a,'Set the derivative '+4*a+' − 4x to zero. The curvature is negative.'],
 ['Find the first coordinate of the orthogonal projection of ('+b+', 1) onto the line y = x.',(b+1)/2,'Both coordinates equal the average of the two inputs.'],
 ['Two independent fair dice each have faces 1 to '+b+'. How many ordered outcomes sum to '+(b+2)+'?',b-1,'The first die may be 2 through '+b+'. Each has exactly one partner.'],
 ['A box has '+b+' green and 4 gold discs. Given that the first two draws were green, what is the probability the third is gold without replacement?',4/(b+2),'All four gold discs remain among '+(b+2)+' discs.'],
 ['A game pays '+(3*a)+' with probability 1/3 and loses 3 otherwise. What is its expected net payoff before fees?',a-2,'Multiply each payoff by its probability and add. The loss contributes −2.'],
 ['Replace the largest observation in [−2, 1, '+a+', '+b+', 100] with 10,000. What is the new median?',a,'The middle observation is unchanged.'],
 ['Independent readings have standard deviation '+b+'. How many readings give a standard error of exactly 0.5?',4*b*b,'Solve SD / √N = 0.5 and square both sides.'],
 ['Run '+(20*a)+' tests of true nulls, each with exact size 5%. How many false positives do you expect?',a,'Add the rejection probabilities under the null.'],
 ['What does Python return?\nsum(range(0, '+(2*a)+', 2))',a*(a-1),'Double the sum of integers from 0 to '+(a-1)+'.'],
 ['Predict the printed value in Python.\nx = list(range('+b+'))\ny = x[:]\ny.pop()\nprint(len(x) + len(y))',2*b-1,'The slice is independent. Only the second list loses an item.'],
 ['How many outputs does this Python list have?\n[i for i in range(2, '+b+') if i % 2 == 0]',(b-1)/2,'Count even integers from 2 up to the excluded upper bound.'],
 ['A binary search starts with '+2**a+' candidates. Each step exactly halves the remaining count. How many steps leave one candidate?',a,'Take the base-two logarithm of the initial count.'],
 ['An unweighted path visits vertices 0 through '+(b+2)+' in order. Add an edge from 1 to '+(a+1)+'. How many edges are in the shortest path from 0 to '+(b+2)+'?',b+3-a,'The shortcut replaces '+a+' edges with one.'],
 ['An array has '+a+' zeros. How many nonempty contiguous subarrays have sum zero?',a*(a+1)/2,'All subarrays qualify. Choose two distinct prefix boundaries.'],
 ['A fictional index starts at 10,000, falls '+b+'% then gains '+b+'%. How many points below its starting level does it finish?',b*b,'Multiplying opposite percentage changes leaves a loss of the squared rate.'],
 ['A payment of '+(125*a)+' arrives in one year. What is its present value at 25% annual interest?',100*a,'Divide the payment by 1.25.'],
 ['Two uncorrelated returns each have variance '+(9*a)+'. With weights 1/3 and 2/3, find portfolio variance.',5*a,'The squared weights sum to 5/9 and covariance is zero.'],
 ['A put has strike 90 and premium 3. At expiry spot is '+(90-b)+'. Find net profit per unit for its buyer, ignoring rates and fees.',b-3,'Subtract the premium from strike minus spot.'],
 ['A long position of '+a+' futures contracts settles from 105 to 102. Each point is worth 4. Find signed P&L.',-12*a,'Multiply the change of −3 by 4 and the number of contracts.'],
 ['European options share an expiry and strike of 100. With no dividends and zero rates, spot is '+(100+a)+' and the put costs 4. What is the call price?',a+4,'Call equals put plus spot minus strike.'],
 ['A quote has midpoint 200 and best bid '+(200-a)+'. What is the full spread?',2*a,'Double the distance from bid to midpoint.'],
 ['Sell '+(3*a)+' units into bids for '+a+' at 100 and the rest at '+(100-3*a)+'. What is the average execution price?',100-2*a,'One third fills at the higher price and two thirds at the lower.'],
 ['A FIFO order has '+(4*a)+' units ahead. After '+a+' units ahead cancel, a trade executes '+(2*a)+' units at this price. How many units are still ahead?',a,'Subtract cancellations and executions from the original queue.'],
 ['A paper account reaches 200 then drops to '+(200-2*b)+' before recovering. Express drawdown as a positive fraction of peak value.',b/100,'Divide the fall by the peak of 200.'],
 ['On paper, 1 in 4 trades wins '+(4*a)+' and the rest lose 2 each. Each costs 0.5. Find expected net profit per trade.',a-2,'The expected loss contribution is 1.5 and costs are 0.5.'],
 ['A signal uses the next '+a+' sessions to label each training row. With validation beginning on session 100, what is the latest integer training session whose label ends strictly before validation?',99-a,'The last label may use session 99 at most. Subtract the label horizon.']
 ]
 return questions.map((group,i)=>group.map(({skill,book},j)=>{const [ask,key,why]=items[3*i+j];return {skill,book,ask,key,why}}))
}
export function dueDates(date:string){
 const [y,m,day]=date.split('-').map(Number)
 const dates:string[]=[]
 for(let i=1;i<=9;i++){
 const last=new Date(Date.UTC(y,m+i,0)),d=new Date(Date.UTC(y,m-1+i,Math.min(day,last.getUTCDate()))).toISOString().slice(0,10)
 if(d>add(weekStart(31),6))break
 dates.push(d)
 }
 return dates
}
export function cycle(d:Desk,today:string){
 const past=d.monthlies||[],latest=past.at(-1)?.round||0,dates=d.baseline?dueDates(d.baseline.date):[]
 const due=dates.filter(date=>date<=today).length
 const round=d.monthDraft?.round||Math.max(latest+1,due)
 return {past,round,dates,due:dates[round-1],active:!!dates[round-1]&&today>=dates[round-1]}
}
