import {PrismaClient} from '@prisma/client';const prisma=new PrismaClient();
async function main(){const shop=await prisma.shop.create({data:{name:'Baaydar Casablanca',address:'Bourgogne, Casablanca, Maroc',city:'Casablanca',latitude:33.5731,longitude:-7.6298,mapsUrl:'https://www.google.com/maps/search/?api=1&query=33.5731%2C-7.6298'}});
 for(const s of [{hour:9,percent:20},{hour:12,percent:30},{hour:13,percent:30},{hour:14,percent:20},{hour:18,percent:20}])await prisma.discountSlot.upsert({where:{hour:s.hour},update:s,create:s});
 const cats=['electric-bike','bike','e-scooter','scooter'];
 for(let i=0;i<45;i++)await prisma.product.create({data:{shopId:shop.id,name:`Ride ${i+1}`,category:cats[i%4],pricePerHour:i%2?60:35,total:10,images:[`https://picsum.photos/seed/bike${i}/800/600`],speed:'25 km/h',battery:'500 Wh',autonomy:'70 km'}})}
main().finally(()=>prisma.$disconnect());
