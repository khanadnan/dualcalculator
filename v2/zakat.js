// Currency amounts must all use the same currency. This tool does not convert FX.
const primaryCurrencies = {
  GBP:'British pound', USD:'US dollar', EUR:'Euro', PKR:'Pakistani rupee',
  INR:'Indian rupee', BDT:'Bangladeshi taka', SAR:'Saudi riyal', AED:'UAE dirham',
  CAD:'Canadian dollar', AUD:'Australian dollar', NZD:'New Zealand dollar',
  MYR:'Malaysian ringgit', SGD:'Singapore dollar', IDR:'Indonesian rupiah',
  TRY:'Turkish lira', QAR:'Qatari riyal', KWD:'Kuwaiti dinar', BHD:'Bahraini dinar',
  OMR:'Omani rial', EGP:'Egyptian pound', ZAR:'South African rand', MAD:'Moroccan dirham',
  NGN:'Nigerian naira', KES:'Kenyan shilling', JPY:'Japanese yen', CHF:'Swiss franc'
};
// Regional indicators are decorative; visible ISO code and currency name remain readable.
// Provider-supported circulating currencies and territory-specific units.
// Excludes obsolete codes, monetary accounting units (CLF/XDR) and unsupported rates.
// Shared currencies use a regional flag where appropriate, otherwise a globe.
export const currencyRegions={GBP:'GB',USD:'US',EUR:'EU',PKR:'PK',INR:'IN',BDT:'BD',SAR:'SA',AED:'AE',CAD:'CA',AUD:'AU',NZD:'NZ',MYR:'MY',SGD:'SG',IDR:'ID',TRY:'TR',QAR:'QA',KWD:'KW',BHD:'BH',OMR:'OM',EGP:'EG',ZAR:'ZA',MAD:'MA',NGN:'NG',KES:'KE',JPY:'JP',CHF:'CH',
 AFN:'AF',ALL:'AL',AMD:'AM',AOA:'AO',ARS:'AR',AWG:'AW',AZN:'AZ',BAM:'BA',BBD:'BB',BIF:'BI',BMD:'BM',BND:'BN',BOB:'BO',BRL:'BR',BSD:'BS',BTN:'BT',BWP:'BW',BYN:'BY',BZD:'BZ',CDF:'CD',CLP:'CL',CNH:'CN',CNY:'CN',COP:'CO',CRC:'CR',CUP:'CU',CVE:'CV',CZK:'CZ',DJF:'DJ',DKK:'DK',DOP:'DO',DZD:'DZ',ERN:'ER',ETB:'ET',FJD:'FJ',FKP:'FK',FOK:'FO',GEL:'GE',GGP:'GG',GHS:'GH',GIP:'GI',GMD:'GM',GNF:'GN',GTQ:'GT',GYD:'GY',HKD:'HK',HNL:'HN',HTG:'HT',HUF:'HU',ILS:'IL',IMP:'IM',IQD:'IQ',ISK:'IS',JEP:'JE',JMD:'JM',JOD:'JO',KGS:'KG',KHR:'KH',KID:'KI',KMF:'KM',KRW:'KR',KYD:'KY',KZT:'KZ',LAK:'LA',LBP:'LB',LKR:'LK',LRD:'LR',LSL:'LS',LYD:'LY',MDL:'MD',MGA:'MG',MKD:'MK',MMK:'MM',MNT:'MN',MOP:'MO',MRU:'MR',MUR:'MU',MVR:'MV',MWK:'MW',MXN:'MX',MZN:'MZ',NAD:'NA',NIO:'NI',NOK:'NO',NPR:'NP',PAB:'PA',PEN:'PE',PGK:'PG',PHP:'PH',PLN:'PL',PYG:'PY',RON:'RO',RSD:'RS',RUB:'RU',RWF:'RW',SBD:'SB',SCR:'SC',SDG:'SD',SEK:'SE',SHP:'SH',SLE:'SL',SOS:'SO',SRD:'SR',SSP:'SS',STN:'ST',SYP:'SY',SZL:'SZ',THB:'TH',TJS:'TJ',TMT:'TM',TND:'TN',TOP:'TO',TTD:'TT',TVD:'TV',TWD:'TW',TZS:'TZ',UAH:'UA',UGX:'UG',UYU:'UY',UZS:'UZ',VES:'VE',VND:'VN',VUV:'VU',WST:'WS',XAF:'',XCD:'',XOF:'',XPF:'',YER:'YE',ZMW:'ZM'};
const currencyNames=new Intl.DisplayNames('en-GB',{type:'currency'});
const extraNames={CNH:'Offshore Chinese yuan',FOK:'Faroese króna',GGP:'Guernsey pound',IMP:'Isle of Man pound',JEP:'Jersey pound',KID:'Kiribati dollar',TVD:'Tuvaluan dollar'};
export const currencies=Object.freeze({...primaryCurrencies,...Object.fromEntries(Object.keys(currencyRegions).filter(code=>!Object.hasOwn(primaryCurrencies,code)).sort().map(code=>[code,extraNames[code]??currencyNames.of(code)]))});
export const regionFlag=region=>/^[A-Z]{2}$/.test(region)?String.fromCodePoint(...[...region].map(c=>127397+c.charCodeAt(0))):'🌐';
export const currencyOptions=Object.freeze(Object.fromEntries(Object.entries(currencies).map(([code,name])=>[code,regionFlag(currencyRegions[code])+' '+code+' — '+name])));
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
