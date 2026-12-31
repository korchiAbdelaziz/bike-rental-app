import React,{useEffect,useState} from 'react';import {io} from 'socket.io-client';
const API=import.meta.env.VITE_API_URL??'http://localhost:3000';
export default function App(){const [bookings,setBookings]=useState<any[]>([]);const [products,setProducts]=useState<any[]>([]);const [live,setLive]=useState<any[]>([]);
 useEffect(()=>{fetch(`${API}/bookings`).then(r=>r.json()).then(setBookings).catch(()=>{});fetch(`${API}/products`).then(r=>r.json()).then(d=>setProducts(d.items??[])).catch(()=>{});
  const socket=io(API);socket.on('location',(p:any)=>setLive(prev=>[p,...prev].slice(0,20)));return ()=>{socket.disconnect()}},[]);
 const revenue=bookings.filter(b=>b.status!=='cancelled').reduce((s,b)=>s+b.total,0);
 return <main style={{fontFamily:'Roboto Slab,serif',background:'#F7F8F2',minHeight:'100vh',padding:24}}><h1 style={{fontFamily:'Archivo Black'}}>Baaydar Shop Admin</h1>
 <section style={{display:'flex',gap:16}}>{[['Revenue (MAD)',revenue],['Bookings',bookings.length],['Products',products.length],['Live locations',live.length]].map(([k,v])=><div key={k as string} style={{background:'#111',color:'#fff',padding:20,borderRadius:20}}><div style={{color:'#B8E62E',fontSize:28}}>{v as number}</div>{k as string}</div>)}</section>
 <h2>Bookings</h2>{bookings.map(b=><div key={b.id} style={{background:'#fff',padding:14,borderRadius:14,margin:8}}>{b.code} · {b.customerName} · {b.total} MAD · {b.status}</div>)}
 <h2>Live rental locations (consent, during rental only)</h2>{live.map((p,i)=><div key={i}>{p.bookingId}: {p.lat},{p.lng}</div>)}</main>}
