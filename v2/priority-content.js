// Original, task-specific guidance. Keep examples illustrative and amounts/rates explicit.
// Links use canonical routes; reference links are independent sources rather than endorsements.
export const featuredGroups = [
 {title:'Percentages and everyday maths',intro:'Find a proportion, work backwards from a percentage, or compare two prices.',links:[
  ['percentage-calculator','Percentage calculator'],['percentage-increase-calculator','Percentage increase'],['percentage-decrease-calculator','Percentage decrease'],['reverse-percentage-calculator','Reverse percentage'],['discount-calculator','Discount calculator']
 ]},
 {title:'Zakat and Ramadan planning',intro:'Estimate eligible wealth and Zakat, check metal values in grams or tola, and plan separate Fitr or Fidya payments using confirmed amounts.',links:[
  ['zakat-calculator','Zakat calculator'],['gold-zakat-calculator','Gold Zakat calculator'],['silver-zakat-calculator','Silver Zakat calculator'],['zakat-on-savings-calculator','Zakat on savings'],['zakat-al-fitr-calculator','Zakat al-Fitr calculator'],['fidya-calculator','Fidya calculator'],['islamic-calendar','Islamic calendar and Ramadan dates']
 ]},
 {title:'UK pay, tax and household finances',intro:'Compare annual and monthly take-home pay for 2026/27, understand deductions and estimate repayments.',links:[
  ['uk-salary-calculator','UK salary calculator 2026/27'],['income-tax-calculator','Income Tax calculator'],['national-insurance-calculator','National Insurance calculator'],['student-loan-calculator','Student loan calculator'],['mortgage-calculator','Mortgage calculator'],['stamp-duty-calculator','Stamp duty calculator']
 ]}
];

export const priorityContent = {
 'percentage-calculator':{
  title:'Which percentage calculation do I need?',
  intro:'A percentage expresses an amount out of 100. Choose the calculation based on what is known and what you need to find. The two input fields have general labels; enter the values in the order shown in the table.',
  columns:['Question','Enter (first, second)','Answer'],
  rows:[
   ['What is 15% of 240?','15, 240 (X% of Y)','36'],
   ['18 is what percentage of 60?','18, 60 (X is what % of Y?)','30%'],
   ['36 is 15% of what number?','36, 15 (X is Y% of what?)','240'],
   ['What is 2.5% of 480?','2.5, 480 (X% of Y)','12']
  ],
  sections:[
   ['Percentages in everyday life','For a test score of 42 out of 50, divide 42 by 50 and multiply by 100: 84%. A 15% discount on a £240 item saves £36, leaving £204. A rise from £80 to £100 is a 25% increase, not a 20% increase, because the original amount is £80.'],
   ['Percentage points are different from percentage change','If a rate moves from 10% to 12%, it rises by 2 percentage points, or 20% relative to its original rate. When finding a share or the whole, the denominator must not be zero.']
  ],
  links:[['percentage-increase-calculator','Calculate a percentage increase'],['percentage-decrease-calculator','Calculate a percentage decrease'],['percentage-difference-calculator','Compare values without an original baseline'],['reverse-percentage-calculator','Find a price before a percentage change'],['discount-calculator','Find the final sale price']]
 },
 'percentage-increase-calculator':{
  title:'Calculate a percentage increase from an original amount',
  intro:'Subtract the original amount from the new amount, divide by the original, then multiply by 100. The starting amount must be positive.',
  sections:[['Example: a price rises from £120 to £150','The increase is £30. Divide £30 by £120 and multiply by 100: 25%. If the final amount is lower, the signed result is negative and represents a decrease. To calculate the price before an increase, use the reverse percentage tool.']],
  links:[['percentage-calculator','Find a percentage of a number'],['percentage-decrease-calculator','Calculate a percentage decrease'],['reverse-percentage-calculator','Work backwards from a percentage change']]
 },
 'percentage-decrease-calculator':{
  title:'Calculate the relative drop in an amount',
  intro:'Use the original amount as the baseline. Subtract the new amount from the original, divide by the original, and multiply by 100.',
  sections:[['Example: a bill falls from £200 to £170','The reduction is £30, or 15% of the original bill. A percentage drop is not symmetrical with the percentage rise required to recover the original amount. Enter a positive starting amount.']],
  links:[['percentage-calculator','Find a percentage of a number'],['percentage-increase-calculator','Calculate a percentage increase'],['discount-calculator','Find a discounted price'],['reverse-percentage-calculator','Recover the original amount']]
 },
 'reverse-percentage-calculator':{
  title:'Find an original price before an increase or discount',
  intro:'The calculator divides the final amount by one plus the signed percentage change divided by 100. Treat discounts as negative changes. A 100% decrease cannot be reversed uniquely.',
  sections:[['Example: £80 after a 20% discount','Divide £80 by 0.8 to recover the original £100. Do not simply add 20% to £80; that would give £96. This tool is for an amount after a change, whereas the main percentage calculator can find a whole from a known share.']],
  links:[['percentage-calculator','Find a whole from a known percentage'],['percentage-increase-calculator','Calculate the increase'],['percentage-decrease-calculator','Calculate the decrease'],['discount-calculator','Find the sale price']]
 },
 'calculator':{
  title:'Choose the right calculation for your task',
  intro:'Use the keypad for arithmetic or scientific expressions. For common questions, a dedicated calculator can display the formula, units and worked example without needing to type the expression.',
  links:[['percentage-calculator','Find a percentage or percentage share'],['scientific-calculator','Use the scientific calculator'],['fraction-calculator','Calculate and simplify fractions'],['percentage-increase-calculator','Compare changes in amounts']]
 },
 'zakat-calculator':{
  title:'Prepare your Zakat calculation for Ramadan or your Zakat anniversary',
  intro:'Gather balances for eligible cash, savings, metals and other zakatable assets on your applicable Zakat date. Establish the threshold and eligible liabilities first, and put all amounts in the same currency. A Ramadan payment date is not automatically the anniversary for everyone.',
  columns:['Illustrative GBP example','Amount'],
  rows:[['Cash and savings','£4,000'],['Eligible gold value','£3,000'],['Eligible liabilities','−£1,000'],['Net eligible wealth','£6,000'],['Estimated Zakat if the applicable Nisab and other conditions are met','£150']],
  sections:[
   ['Do I use the gold or silver Nisab?','Nisab is the minimum wealth threshold, not a deduction. Current values change with metal prices. Different scholarly conventions apply, including when assets are mixed; choose the applicable method or enter a confirmed threshold. The calculator does not determine which religious convention applies to you.'],
   ['Avoid double-counting','If the value of jewellery is already included in a cash-equivalent total, do not also enter it by weight. Gold and silver quotes are indicative, not the amount a jeweller will necessarily pay. You can supply a confirmed local price instead.'],
   ['Zakat is separate from Zakat al-Fitr','The annual wealth calculation is not the same as the household Fitr payment. Use the separate calculator for a locally confirmed per-person amount and confirm eligibility with a qualified scholar or charity.']
  ],
  links:[['gold-zakat-calculator','Calculate gold Zakat by weight'],['silver-zakat-calculator','Calculate silver Zakat by weight'],['zakat-on-savings-calculator','Estimate Zakat on savings'],['business-zakat-calculator','Estimate eligible business assets'],['zakat-al-fitr-calculator','Calculate a household Fitr payment']],
  sources:[['https://nzf.org.uk/knowledge/what-is-nisab/','National Zakat Foundation: understanding Nisab'],['https://nzf.org.uk/knowledge/todays-nisab-rates/','National Zakat Foundation: gold and silver Nisab guidance']]
 },
 'gold-zakat-calculator':{
  title:'How gold purity and tola affect the estimate',
  intro:'Gold jewellery is not always pure gold. Convert the weight to grams if necessary, then multiply by the purity fraction. Select a price per gram or per tola in the same currency, or use the indicative dated 24K spot quote.',
  columns:['Weight','Approximate grams'],
  rows:[['1 tola','11.6638 g'],['5 tola','58.319 g'],['10 tola','116.638 g']],
  sections:[['Example with 22K gold','10 tola of 22K gold contains approximately 106.918 grams of pure gold (116.638 × 22 ÷ 24). At an illustrative pure-gold price of £60 per gram, that is about £6,415.09, and 2.5% would be approximately £160.38 if the applicable Nisab and other conditions are met. The example price is not a current quote.'],
   ['Do you have cash or silver too?','The specialist gold tool estimates the metal separately. Use the combined Zakat tool to assess all eligible holdings and avoid counting gold twice. Confirm your applicable jewellery and Nisab treatment with a qualified scholar.']],
  links:[['zakat-calculator','Calculate combined Zakat'],['silver-zakat-calculator','Calculate silver Zakat'],['zakat-on-savings-calculator','Estimate Zakat on savings']],
  sources:[['https://nzf.org.uk/knowledge/what-is-nisab/','National Zakat Foundation: Nisab guidance']]
 },
 'silver-zakat-calculator':{
  title:'Estimate the value of silver by weight and purity',
  intro:'Enter a confirmed silver value or estimate it from weight, fineness and a pure-silver price. Sterling silver marked 925 contains approximately 92.5% silver; other marks have different fineness.',
  sections:[['Example with sterling silver','1,000 grams of 925 silver contains 925 grams of pure silver. If the illustrative price is £0.80 per pure gram, the estimate is £740. At 2.5%, the illustrative Zakat is £18.50 if the relevant conditions are satisfied. This is not a live market quote.'],
   ['Check the applicable threshold','The tool supports 612.36 g and 595 g silver threshold conventions as well as a confirmed cash-equivalent Nisab. One tola is approximately 11.6638 grams. Use the full Zakat calculator if you also hold cash, gold or other eligible assets.']],
  links:[['zakat-calculator','Calculate combined Zakat'],['gold-zakat-calculator','Calculate gold Zakat'],['zakat-on-savings-calculator','Zakat on eligible savings']],
  sources:[['https://nzf.org.uk/knowledge/todays-nisab-rates/','National Zakat Foundation: Nisab guidance']]
 },
 'uk-salary-calculator':{
  title:'What does a £30,000, £40,000 or £50,000 salary look like after tax?',
  intro:'Compare example annual salaries for the 2026/27 UK tax year, assuming employment in England, Wales or Northern Ireland, the standard personal allowance, employee NI category A and no pension contributions, student loan or other deductions.',
  columns:['Gross yearly salary','Estimated yearly take-home','Estimated monthly take-home'],
  rows:[['£30,000','£25,119.60','£2,093.30'],['£40,000','£32,319.60','£2,693.30'],['£50,000','£39,519.60','£3,293.30']],
  sections:[['How to compare a job offer','Enter your gross annual salary before deductions. Select your actual tax region and loan plan. Compare the estimated monthly amount rather than simply dividing the gross salary by 12. Pay-period rounding, pension contributions, benefits, bonuses and tax codes can change your payslip.'],
   ['Scotland and student loans','The Scottish employment income tax bands differ. Student loan repayments depend on the plan and income above its threshold. This calculator uses annualised estimates; your employer may calculate deductions for each pay period.']],
  links:[['income-tax-calculator','Estimate Income Tax separately'],['national-insurance-calculator','Estimate employee National Insurance'],['student-loan-calculator','Estimate student loan repayment'],['hourly-to-salary-calculator','Convert hourly pay to annual salary']],
  sources:[['https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027','HMRC: payroll rates for 2026/27'],['https://www.gov.uk/repaying-your-student-loan/what-you-pay','GOV.UK: loan repayment thresholds']]
 },
 'income-tax-calculator':{
  title:'Understand marginal Income Tax bands',
  intro:'Tax is assessed on portions of taxable earnings in successive bands, rather than applying the highest rate to every pound. The tool allows a separate selection for Scotland.',
  sections:[['Example: standard allowance in England','For £40,000 annual employment income in 2026/27 with the standard £12,570 personal allowance, £27,430 is taxable. At 20%, the estimated Income Tax is £5,486. This is not the complete take-home calculation: employee National Insurance and any loan deductions still need to be considered.']],
  links:[['uk-salary-calculator','Estimate total take-home pay'],['national-insurance-calculator','Calculate employee NI'],['student-loan-calculator','Estimate student loan deductions']],
  sources:[['https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027','HMRC: 2026/27 payroll rates']]
 },
 'mortgage-calculator':{
  title:'Compare repayment mortgage scenarios',
  intro:'The amount borrowed equals the property price minus the deposit. A repayment mortgage pays both principal and interest; with the same loan and rate, a longer term reduces the monthly repayment but increases overall interest.',
  sections:[['Try comparing a longer and shorter term','Keep the property price, deposit and interest rate unchanged, then change the term. Compare the monthly repayment and total interest outputs. The estimate assumes one unchanged rate throughout; it does not predict future rates or determine lender affordability.']],
  links:[['loan-calculator','Compare a loan repayment'],['stamp-duty-calculator','Estimate property transaction tax'],['uk-salary-calculator','Estimate UK take-home salary']]
 }
};
