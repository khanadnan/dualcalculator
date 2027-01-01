// Small, original vector interface icons. All are decorative: the adjacent
// visible calculator or category name supplies the accessible label.
const icons = {
 math:'<path d="M17 4H6l7 8-7 8h11"/><path d="M19 4v3m0 10v3"/>',
 finance:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-13 5h3m4 0h2"/>',
 islamic:'<path d="M19 15a7.5 7.5 0 0 1-10-10 8.5 8.5 0 1 0 10 10Z"/><path d="m17 3 .8 2.2 2.2.8-2.2.8L17 9l-.8-2.2L14 6l2.2-.8Z"/>',
 health:'<path d="M20.5 5.5a5 5 0 0 0-7 0L12 7l-1.5-1.5a5 5 0 0 0-7 7L12 21l8.5-8.5a5 5 0 0 0 0-7Z"/><path d="M4 12h5l2-4 2 7 2-3h5"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 education:'<path d="m3 9 9-5 9 5-9 5-9-5Z"/><path d="M7 11.3v5.2c3 3 7 3 10 0v-5.2M21 9v6"/>',
 home:'<path d="m3 11 9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>',
 converters:'<path d="M3 7h17l-4-4m4 4-4 4M21 17H4l4-4m-4 4 4 4"/>',
 business:'<path d="M4 19V5m0 14h16M8 15l4-5 4 2 5-7m-5 0h5v5"/>',
 percent:'<path d="m5 19 14-14"/><circle cx="7" cy="7" r="3"/><circle cx="17" cy="17" r="3"/>',
 calculator:'<rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M8 6h8v4H8zm0 8h1m3 0h1m3 0h.1M8 17.5h1m3 0h1m3 0h.1"/>',
 salary:'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M8 6V4h8v2M3 12h18m-11 0v2h4v-2"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="M15 7h-2a3 3 0 0 0-3 3v6m-2 0h8m-8-4h6"/>',
 gem:'<path d="m3 9 4-5h10l4 5-9 12-9-12Zm0 0h18M7 4l5 17 5-17"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/>',
 tag:'<path d="M3 4h8l10 10-7 7L3 10V4Z"/><circle cx="7.5" cy="8" r="1.4"/>',
 book:'<path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Zm0 0v15"/>',
 ruler:'<path d="m4 16 12-12 4 4L8 20l-4-4Zm4-4 2 2m1-5 2 2m1-5 2 2"/>',
 package:'<path d="m3 7 9-4 9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4m-9 4v10M7.5 5l9 4"/>',
 chart:'<path d="M3 20h18M6 17V11m6 6V4m6 13V8"/>',
 heart:'<path d="M20 5a5 5 0 0 0-7 0l-1 1-1-1a5 5 0 0 0-7 7l8 8 8-8a5 5 0 0 0 0-7Z"/>',
 bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-8l1-8Z"/>',
 thermometer:'<path d="M10 14V5a2 2 0 0 1 4 0v9a5 5 0 1 1-4 0Zm2-5v8"/><circle cx="12" cy="17" r="1"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
 arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',
 diagonal:'<path d="M6 18 18 6M8 6h10v10"/>',
 guide:'<path d="M5 4h14v16H5zM8 8h8m-8 4h8m-8 4h5"/>',
};
export const categoryIcon = {
 Math:'math',Finance:'finance',Islamic:'islamic',Health:'health','Date & time':'time',Education:'education',Home:'home',Converters:'converters',Business:'business'
};
export function toolIcon(t){
 const s=t.slug;
 if(s==='islamic-calendar')return 'calendar';
 if(/percentage|vat-calculator|interest-calculator|profit-margin|markup|conversion-rate/.test(s))return 'percent';
 if(/gold-zakat|silver-zakat/.test(s))return 'gem';
 if(/salary|income-tax|national-insurance|overtime|freelance/.test(s))return 'salary';
 if(/loan|savings|pension|zakat-on-savings|currency-converter|tip-calculator/.test(s))return 'coin';
 if(/discount|stamp-duty|fees?-calculator|cpc|cpm/.test(s))return 'tag';
 if(/date|birthday|week-number|age-calculator|countdown/.test(s))return 'calendar';
 if(/length|distance|area|flooring|tile|cm-to|miles-to|paint|wallpaper|angle|volume/.test(s))return 'ruler';
 if(/import-duty|amazon-fba/.test(s))return 'package';
 if(/grade|exam|gpa/.test(s))return 'book';
 if(/temperature|celsius/.test(s))return 'thermometer';
 if(/electricity|power-converter|energy/.test(s))return 'bolt';
 if(/pregnancy/.test(s))return 'heart';
 if(/average|median|deviation|revenue|profit|roi|roas|break-even/.test(s))return 'chart';
 if(s==='calculator'||s==='scientific-calculator')return 'calculator';
 return categoryIcon[t.category];
}
export function icon(name){
 if(!Object.hasOwn(icons,name))throw Error('Unknown interface icon: '+name);
 return '<svg class="ui-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+icons[name]+'</svg>';
}
