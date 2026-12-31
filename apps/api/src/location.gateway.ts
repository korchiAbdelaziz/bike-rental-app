import {WebSocketGateway,SubscribeMessage,MessageBody,ConnectedSocket} from '@nestjs/websockets';import {Socket} from 'socket.io';import {PrismaService} from './prisma.service';
// Location only during active rental, with client consent; stops at return.
@WebSocketGateway({cors:true})export class LocationGateway{constructor(private prisma:PrismaService){}
 @SubscribeMessage('join-shop')join(@ConnectedSocket()c:Socket,@MessageBody()shopId:string){c.join(`shop:${shopId}`)}
 @SubscribeMessage('location')async ping(@ConnectedSocket()c:Socket,@MessageBody()d:{bookingId:string;shopId:string;lat:number;lng:number}){await this.prisma.locationPing.create({data:{bookingId:d.bookingId,lat:d.lat,lng:d.lng}});c.to(`shop:${d.shopId}`).emit('location',{...d,at:new Date().toISOString()})}}
