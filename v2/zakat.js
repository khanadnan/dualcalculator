// Currency amounts must all use the same currency. This tool does not convert FX.
export const currencies = Object.freeze({
  GBP:'British pound', USD:'US dollar', EUR:'Euro', PKR:'Pakistani rupee',
  INR:'Indian rupee', BDT:'Bangladeshi taka', SAR:'Saudi riyal', AED:'UAE dirham',
  CAD:'Canadian dollar', AUD:'Australian dollar', NZD:'New Zealand dollar',
  MYR:'Malaysian ringgit', SGD:'Singapore dollar', IDR:'Indonesian rupiah',
  TRY:'Turkish lira', QAR:'Qatari riyal', KWD:'Kuwaiti dinar', BHD:'Bahraini dinar',
  OMR:'Omani rial', EGP:'Egyptian pound', ZAR:'South African rand', MAD:'Moroccan dirham',
  NGN:'Nigerian naira', KES:'Kenyan shilling', JPY:'Japanese yen', CHF:'Swiss franc'
});
export const nisabWeights = Object.freeze({gold:87.48,silver:612.36,'gold-alt':85,'silver-alt':595});
export function formatZakatMoney(value,currency='GBP'){
  if(!Object.hasOwn(currencies,currency))throw Error('Choose a supported currency.');
  return new Intl.NumberFormat('en-GB',{style:'currency',currency,currencyDisplay:'code'}).format(value);
}
function amount(value,label,required=false){
  if(value==null||String(value).trim()===''){
    if(required)throw Error('Enter '+label+'.');
    return 0;
  }
  const n=Number(value);
  if(!Number.isFinite(n)||n<0||(required&&n===0))throw Error('Enter a valid '+label+'.');
  return n;
}
export function calculateNisab(method,input){
  if(method!=='custom'&&!Object.hasOwn(nisabWeights,method))throw Error('Choose a Nisab method.');
  const threshold=amount(input,method==='custom'?'your Nisab amount':'the current price per gram',true);
  const value=threshold*(method==='custom'?1:nisabWeights[method]);
  if(!Number.isFinite(value))throw Error('Nisab is outside the supported range.');
  return value;
}
export function zakatEstimate({cash='',gold='',silver='',investments='',business='',debts='',nisabInput='',method='custom',currency='GBP'}={}){
  if(!Object.hasOwn(currencies,currency))throw Error('Choose a supported currency.');
  const nisab=calculateNisab(method,nisabInput);
  const assets=amount(cash,'cash and savings')+amount(gold,'gold value')+amount(silver,'silver value')+amount(investments,'investment value')+amount(business,'business assets');
  const liabilities=amount(debts,'eligible debts');
  const net=Math.max(0,assets-liabilities);
  const due=net>=nisab?net*.025:0;
  if(![nisab,assets,net,due].every(Number.isFinite))throw Error('These amounts are outside the supported range.');
  return {currency,assets,liabilities,net,nisab,due,eligible:net>=nisab};
}
