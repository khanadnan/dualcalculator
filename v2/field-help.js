// Keep explanations close to unfamiliar inputs. Source links are included only
// where they help users establish a local rate, eligibility or definition.
export const nisabSource='https://nzf.org.uk/knowledge/todays-nisab-rates/';
export const liabilitySource='https://nzf.org.uk/knowledge/payment-of-zakat-deductible-liabilities/';
export const businessSource='https://nzf.org.uk/wp-content/uploads/2025/02/2025_NZF_Business-Zakat-Guide.pdf';
const fitr='https://www.islamic-relief.org.uk/giving/islamic-giving/ramadan/zakat-al-fitr/';
const fidya='https://www.islamic-relief.org.uk/giving/islamic-giving/ramadan/fidya/';
const kaffarah='https://www.islamic-relief.org.uk/giving/islamic-giving/ramadan/kaffarah/';
const help=(text,url,label)=>({text,url,label});
export const liabilities=help('Debts or bills already due that qualify for deduction. Enter 0 if none. Do not include the entire mortgage, future bills or interest; ask a scholar about eligible repayments.',liabilitySource,'Which debts qualify?');
export const nisab=help('The minimum net wealth at which Zakat becomes due, based on gold or silver. Enter the current threshold on your Zakat date in your selected currency. Standards vary.',nisabSource,'Check Nisab guidance');
const fields={
 'zakat-on-savings-calculator':{
  'Eligible savings':help('Cash and savings you own on your Zakat date. Other eligible assets may also need to be included.'),
  'Eligible liabilities':liabilities,'Applicable nisab':nisab
 },
 'business-zakat-calculator':{
  'Cash':help('Business cash and bank balances on your Zakat date.'),
  'Eligible inventory':help('Goods held for resale, not equipment used to operate the business.',businessSource,'Business Zakat guide'),
  'Collectible receivables':help('Money owed to the business that you reasonably expect to recover.'),
  'Eligible liabilities':liabilities,'Applicable nisab':nisab
 },
 'zakat-al-fitr-calculator':{'People':help('Number of eligible people you are paying for, including yourself where applicable.'),'Confirmed amount per unit':help('Local Fitrana amount per person, confirmed for the current year by a trusted charity or scholar.',fitr,'Fitrana guidance')},
 'fidya-calculator':{'Eligible missed fasts':help('Count only missed fasts for which Fidya is applicable, after confirming your circumstances with a scholar.'),'Confirmed amount per unit':help('Local Fidya amount per eligible missed fast.',fidya,'Fidya guidance')},
 'kaffarah-calculator':{'Eligible meal units':help('Enter the number of meal units a qualified scholar confirms for your obligation.'),'Confirmed amount per unit':help('The locally confirmed monetary cost per meal unit; this is not a universal fixed rate.',kaffarah,'Kaffarah guidance')},
 'uk-salary-calculator':{'Gross annual salary (£)':help('Yearly pay before tax, National Insurance and other deductions.'),'Tax region':help('Select the region that applies to your income tax, not your employer’s office location.'),'Student loan plan':help('Use your repayment plan, not the outstanding loan balance. Check your student loan account.','https://www.gov.uk/repaying-your-student-loan/which-repayment-plan-you-are-on','Find your plan'),'Additional postgraduate loan':help('Select yes only if a separate postgraduate loan deduction applies.')},
 'student-loan-calculator':{'Student loan plan':help('Your loan repayment plan determines the income threshold.','https://www.gov.uk/repaying-your-student-loan/which-repayment-plan-you-are-on','Find your plan')},
 'mortgage-calculator':{'Deposit':help('Amount you pay upfront; it is subtracted from the property price.'),'Annual interest (%)':help('Use the annual interest rate, not the monthly rate. Fees and rate changes are excluded.')},
 'stamp-duty-calculator':{'Buyer type':help('Choose the applicable buyer category; first-time buyer relief and additional-property rates have separate eligibility rules.')},
 'import-duty-calculator':{'Customs value':help('Use the customs value confirmed under the destination’s rules, in its local currency.'),'Duty rate (%, confirm for your goods)':help('Look up your product’s commodity code, origin and applicable tariff using the official link above.'),'Other taxable costs not in customs value':help('Only include additional costs required in the VAT/GST base. Do not count shipping, insurance or other costs twice.')},
 'income-tax-calculator':{'Tax region':help('Select the region that applies to your income tax.')},
 'national-insurance-calculator':{'Annual earnings (£)':help('Annual employment earnings before deductions. This estimate uses the stated employee assumptions.')},
 'vat-calculator':{'VAT rate':help('Choose the rate that applies to the product or service. Some goods are exempt or zero-rated.'),'Calculation':help('Add VAT to a net price or remove VAT from a VAT-inclusive price.')},
 'interest-calculator':{'Principal':help('The original amount before interest is added.')},
 'compound-interest-calculator':{'Compounding':help('How often interest is added to the balance.')},
 'pension-calculator':{'Monthly total contribution':help('Include your contribution and any employer contribution or tax relief actually added to the pot.'),'Annual nominal growth (%)':help('An assumed yearly growth rate, not a guaranteed return.')},
 'break-even-calculator':{'Fixed costs':help('Costs that do not change with the number sold, such as rent.'),'Variable cost per unit':help('The cost of making or selling one additional unit.')},
 'profit-margin-calculator':{'Revenue':help('Total sales income before deducting costs.')},
 'markup-calculator':{'Cost':help('What you pay for the item before adding your selling margin.')},
 'roi-calculator':{'Final value including distributions':help('Ending value plus any payouts received; exclude additional deposits not part of the original investment.')},
 'roas-calculator':{'Attributed revenue':help('Sales attributed to the advertising campaign; not profit.')},
 'cpm-calculator':{'Impressions':help('Number of times the advertisement was shown, not the number of unique people.')},
 'conversion-rate-calculator':{'Eligible visits':help('Use the total visits or sessions that could have made the conversion.')},
 'freelance-rate-calculator':{'Billable hours per year':help('Hours actually charged to clients, excluding unpaid administration and leave.')},
 'currency-converter':{'Target units per source unit':help('How many target-currency units you receive for one source-currency unit. Use a current quote.')},
 'hours-calculator':{'Start hour (24-hour decimal)':help('For example, 9.5 means 09:30, not 09:50.'),'End hour (24-hour decimal)':help('Use decimal hours; entering an earlier end time represents an overnight shift.')},
 'time-zone-converter':{'UTC hour (24-hour)':help('Use the UTC hour from 0 to 23, not your local clock time.')},
 'pregnancy-due-date-calculator':{'First day of last period':help('Enter the first day you started your last menstrual period, not the day it ended.'),'Cycle length (days)':help('Your typical number of days between the start of one period and the next. Dating scans can refine estimated dates.')},
 'pregnancy-week-calculator':{'First day of last period':help('Use the first day your last menstrual period began. A clinical dating scan may give a different estimate.')},
 'grade-calculator':{'Marks available':help('Total possible marks for the assessment.')},
 'final-exam-calculator':{'Final exam weight (%)':help('Percentage of your overall grade contributed by the final exam.')},
 'gpa-calculator':{'Grade points (comma separated)':help('Enter grade points in your institution’s grading scale, e.g. 4, 3, 3.5.'),'Credit hours (same order)':help('One credit value for each grade point, in the same order.')},
 'weighted-average-calculator':{'Weights':help('Enter one weight for each value in the same order.')},
 'university-grade-calculator':{'Module credits':help('One credit value per module, in the same order as your marks.')},
 'fuel-cost-calculator':{'Consumption (L/100 km)':help('Litres of fuel used per 100 kilometres; use your vehicle’s typical consumption.')},
 'electricity-cost-calculator':{'Power (watts)':help('The power rating of the appliance, not energy consumption in kWh.')},
 'gas-cost-calculator':{'Gas energy (kWh)':help('Use energy in kWh from your bill, not cubic metres from a gas meter.')},
 'paint-calculator':{'Coverage (m² per litre)':help('Area one litre covers for one coat; check the paint tin.')},
 'flooring-calculator':{'Waste allowance (%)':help('Extra material for cutting, offcuts and fitting.')},
 'tile-calculator':{'Waste (%)':help('Allow for cuts, broken tiles and spare pieces.')},
 'wallpaper-calculator':{'Usable area per roll (m²)':help('Allow for pattern matching and trimming when estimating usable coverage.')},
 'algebra-calculator':{'a (coefficient)':help('For an equation in the form ax + b = c, enter the number multiplying x.')},
 'quadratic-equation-calculator':{'a':help('Enter coefficients from ax² + bx + c = 0. The coefficient a cannot be zero.')},
 'probability-calculator':{'Total outcomes':help('Use the total number of equally likely outcomes.')},
 'standard-deviation-calculator':{'Dataset':help('Choose population for the complete dataset or sample for a subset.')},
 'logarithm-calculator':{'Base':help('The base must be positive and cannot equal 1.')},
 'permutation-calculator':{'Selected (r)':help('How many items to arrange; order matters.')},
 'combination-calculator':{'Selected (r)':help('How many items to choose; order does not matter.')}
};
const general={
 'Annual earnings (£)':help('Annual earnings before deductions.'),
 'Numbers (comma separated)':help('Separate each number with a comma, e.g. 2, 4, 8.'),
 'Numbers':help('Separate each number with a comma, e.g. 2, 4, 8.'),
 'Values':help('Enter a comma-separated list, e.g. 2, 4, 8.'),
 'Reference date':help('The date you want to calculate up to.'),
 'Age on':help('The date on which you want to know the age.')
};
export function fieldHelp(tool,field){
 if(fields[tool.slug]?.[field.label])return fields[tool.slug][field.label];
 if(tool.category==='Business'&&field.label==='Marketplace percentage fee')return help('Use the applicable fee percentage from your seller account, not an assumed marketplace-wide rate.');
 if(tool.category==='Business'&&field.label==='Fixed fees')return help('Other fixed charges per sale, if applicable.');
 return general[field.label]||null;
}
