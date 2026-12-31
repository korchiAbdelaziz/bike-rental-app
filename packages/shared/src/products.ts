import {Product,Category} from './types';
const cats:Category[]=['electric-bike','bike','e-scooter','scooter'];
const names=['Volt City','Medina Cruiser','Atlas E-Ride','Casablanca Glide','Ocean Breeze','Sahara Trail','Corniche Pro','Anfa Urban','Bourgogne Classic','Marina Sprint'];
export const PRODUCTS:Product[]=Array.from({length:45},(_,i)=>{const c=cats[i%4];const electric=c.includes('electric')||c==='e-scooter';return{id:`ride-${i+1}`,name:`${names[i%names.length]} ${electric?'X':''}${Math.floor(i/names.length)+1}`,category:c,pricePerHour:electric?60:35,available:(i*7)%9,total:10,battery:electric?'500 Wh':undefined,autonomy:electric?'70 km':undefined,speed:electric?'25 km/h':'18 km/h',images:[1,2,3].map(n=>`https://picsum.photos/seed/bike${i}-${n}/800/600`),video:'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',rating:4+(i%10)/10}});
export const PAGE_SIZE=15;
