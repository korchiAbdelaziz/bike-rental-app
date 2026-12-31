import {Product,Category} from './types';
const cats:Category[]=['bike','trottinette','scooter'];
const names=['City Cruiser','Medina Glide','Atlas Trail','Casablanca Breeze','Ocean Ride','Sahara Path','Corniche Pro','Anfa Urban','Bourgogne Classic','Marina Sprint'];
const prices:Record<Category,number>={bike:35,trottinette:50,scooter:70};
export const PRODUCTS:Product[]=Array.from({length:45},(_,i)=>{const c=cats[i%3];return{id:`ride-${i+1}`,name:`${names[i%names.length]} ${Math.floor(i/names.length)+1}`,category:c,pricePerHour:prices[c],available:(i*7)%9,total:10,speed:c==='bike'?'18 km/h':'25 km/h',images:[1,2,3].map(n=>`https://picsum.photos/seed/bike${i}-${n}/800/600`),video:'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',rating:4+(i%10)/10}});
export const PAGE_SIZE=15;
