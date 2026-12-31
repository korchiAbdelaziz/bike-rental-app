export type Lang='fr'|'en'|'ar'; export type Category='electric-bike'|'bike'|'e-scooter'|'scooter';
export interface Product{id:string;name:string;category:Category;pricePerHour:number;available:number;total:number;battery?:string;autonomy?:string;speed?:string;images:string[];video?:string;rating:number}
export interface DiscountSlot{hour:number;percent:number} // server-defined off-peak
export const DISCOUNT_SLOTS:DiscountSlot[]=[{hour:9,percent:20},{hour:12,percent:30},{hour:13,percent:30},{hour:14,percent:20},{hour:18,percent:20}];
export const discountForHour=(h:number)=>DISCOUNT_SLOTS.find(s=>s.hour===h)?.percent??0;
export interface Booking{id:string;code:string;qrPayload:string;items:{productId:string;name:string;quantity:number}[];date:string;startTime:string;durationHours:number;total:number;discountPercent:number;status:'confirmed'|'cancelled'|'active'|'completed';customerName:string;phone:string;helmetsIncluded:true}
