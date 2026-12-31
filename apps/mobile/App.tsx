import React,{useMemo,useState} from 'react';import {View,Text,FlatList,Pressable,TextInput,StyleSheet,ScrollView,Alert,Platform} from 'react-native';
import {PRODUCTS,PAGE_SIZE,discountForHour,Product,Booking} from '../../packages/shared/src';
import {AppProvider,useApp} from './src/context';import {AuthProvider,useAuth,AuthSection} from './src/auth';import {PremiumStepper,CompactCTA,Quantity,Gallery,GiftAnimation,ConfirmPopup} from './src/components';
import DateTimePicker from '@react-native-community/datetimepicker';import QRCode from 'react-native-qrcode-svg';
// Fonts to load with expo-font: ArchivoBlack, RobotoSlab, Cairo (Light/ExtraBold), Jersey15 accent.
function Main(){const {t,colors,lang,setLang,dark,setDark}=useApp();const {user}=useAuth();
 const [step,setStep]=useState(1);const [page,setPage]=useState(1);const [search,setSearch]=useState('');const [cat,setCat]=useState('all');
 const [favs,setFavs]=useState<string[]>([]);const [qty,setQty]=useState<Record<string,number>>({});const [detail,setDetail]=useState<Product|null>(null);
 const [date,setDate]=useState<Date|null>(null); // NO default date/time - user must insert
 const [duration,setDuration]=useState(2);const [showPicker,setShowPicker]=useState(false);const [pickerMode,setPickerMode]=useState<'date'|'time'>('date');
 const [bookings,setBookings]=useState<Booking[]>([]);const [selectedBooking,setSelectedBooking]=useState<Booking|null>(null);
const [gift,setGift]=useState(false);const [cancelTarget,setCancelTarget]=useState<Booking|null>(null);
 const filtered=PRODUCTS.filter(p=>(cat==='all'||p.category===cat)&&p.name.toLowerCase().includes(search.toLowerCase()));
 const pageItems=filtered.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);const pages=Math.ceil(filtered.length/PAGE_SIZE);
 const selected=PRODUCTS.filter(p=>(qty[p.id]??0)>0);const subtotal=selected.reduce((s,p)=>s+p.pricePerHour*(qty[p.id]??0)*duration,0);
 const discount=date?discountForHour(date.getHours()):0;const total=Math.round(subtotal*(1-discount/100));
 const celebrate=()=>{setGift(true);setTimeout(()=>setGift(false),2000)};
 const confirm=()=>{if(!date)return Alert.alert('Missing info');if(!user)return Alert.alert(t('authRequired'));const name=user.name||user.email;const phone=user.phone||'';const code='RIDE-'+Math.random().toString(36).slice(2,8).toUpperCase();
  const b:Booking={id:code,code,qrPayload:code,items:selected.map(p=>({productId:p.id,name:p.name,quantity:qty[p.id]})),date:date.toDateString(),startTime:date.toTimeString().slice(0,5),durationHours:duration,total,discountPercent:discount,status:'confirmed',customerName:name,phone,helmetsIncluded:true};
  setBookings([b,...bookings]);celebrate();setSelectedBooking(b);setStep(4)};
 return <View style={[s.root,{backgroundColor:colors.bg}]}>
  <View style={s.header}><Text style={[s.logo,{color:colors.text}]}>RIDE!</Text><View style={s.row}>{(['fr','en','ar'] as const).map(l=><Pressable key={l} onPress={()=>setLang(l)} style={[s.chip,lang===l&&s.chipOn]}><Text>{l==='ar'?'عربي':l.toUpperCase()}</Text></Pressable>)}<Pressable onPress={()=>setDark(!dark)} style={s.chip}><Text>{dark?'☀️':'🌙'}</Text></Pressable></View></View>
  {step<=3&&<PremiumStepper step={step as 1|2|3}/>}
  {step===1&&<><Text style={[s.title,{color:colors.text}]}>{t('chooseRide')}</Text><TextInput placeholder={t('search')} value={search} onChangeText={setSearch} style={s.input}/>
   <ScrollView horizontal>{['all','electric-bike','bike','e-scooter','scooter'].map(c=><Pressable key={c} onPress={()=>{setCat(c);setPage(1)}} style={[s.chip,cat===c&&s.chipOn]}><Text>{c==='all'?t('all'):c}</Text></Pressable>)}</ScrollView>
   <FlatList data={pageItems} keyExtractor={p=>p.id} contentContainerStyle={{paddingBottom:110}} renderItem={({item:p})=><Pressable onPress={()=>setDetail(p)} style={[s.card,{backgroundColor:colors.card}]}>
     <View style={s.row}><Text style={[s.name,{color:colors.text}]}>{p.name}</Text><Pressable onPress={()=>{setFavs(favs.includes(p.id)?favs.filter(f=>f!==p.id):[...favs,p.id]);celebrate()}}><Text>{favs.includes(p.id)?'❤️':'🤍'}</Text></Pressable></View>
     <Text style={{color:colors.muted}}>{p.available} {t('available')} · {p.pricePerHour} MAD/h</Text><Quantity value={qty[p.id]??0} max={p.available} onChange={n=>setQty({...qty,[p.id]:n})}/></Pressable>}/>
   <View style={s.row}>{Array.from({length:pages},(_,i)=><Pressable key={i} onPress={()=>setPage(i+1)} style={[s.chip,page===i+1&&s.chipOn]}><Text>{i+1}</Text></Pressable>)}</View>
   {selected.length>0&&<CompactCTA label={t('chooseSchedule')} sub={t('nextStep')} price={`${selected.reduce((a,p)=>a+p.pricePerHour*(qty[p.id]??0),0)} MAD/h`} onPress={()=>setStep(2)}/>}</>}
  {detail&&<View style={s.sheet}><Gallery images={detail.images} video={detail.video}/><Text style={s.title}>{detail.name}</Text><Text>{detail.battery} · {detail.autonomy} · {detail.speed}</Text><Text>{t('helmets')}</Text><Pressable style={s.primary} onPress={()=>setDetail(null)}><Text>{t('chooseSchedule')}</Text></Pressable></View>}
  {step===2&&<View style={s.pad}><Text style={[s.title,{color:colors.text}]}>{t('whenRide')}</Text>
   {!date?<Pressable style={s.primary} onPress={()=>{setPickerMode('date');setShowPicker(true)}}><Text>{t('insertDate')}</Text></Pressable>
   :<><Text style={{color:colors.text}}>{date.toLocaleString()}</Text>{discount>0&&<Text style={s.discount}>-{discount}% {t('offPeak')}</Text>}<Pressable style={s.primary} onPress={()=>{setPickerMode('date');setShowPicker(true)}}><Text>{t('modify')}</Text></Pressable></>}
   {showPicker&&<DateTimePicker value={date??new Date()} mode={pickerMode} onChange={(_,d)=>{if(d){setDate(d);if(pickerMode==='date'){setPickerMode('time')}else setShowPicker(false)}else setShowPicker(false)}}/>}
   <Text>{t('duration')}: {duration}h</Text><Quantity value={duration} max={12} onChange={n=>setDuration(Math.max(1,n))}/>
   {date&&<Text>{t('estimated')}: {total} MAD {discount>0?`(-${discount}%)`:''}</Text>}
   <CompactCTA label={t('continueOrder')} disabled={!date} sub={!date?t('insertDate'):''} price={date?`${total} MAD`:''} onPress={()=>setStep(3)}/></View>}
  {step===3&&<View style={s.pad}><Text style={s.title}>{t('validation')}</Text>{selected.map(p=><Text key={p.id}>{p.name} × {qty[p.id]}</Text>)}<Text>{date?.toLocaleString()} · {duration}h</Text><Text>{t('helmets')}</Text><Text>Total: {total} MAD</Text>
   <AuthSection/>
   <Text>{t('payAtShop')}</Text><Pressable style={s.primary} onPress={confirm}><Text>{t('confirm')}</Text></Pressable></View>}
  {step===4&&<ScrollView style={s.pad}><Text style={s.title}>{t('myBookings')}</Text>{bookings.map(b=><Pressable key={b.id} onPress={()=>setSelectedBooking(b)} style={[s.card,{backgroundColor:colors.card}]}><Text>{b.code} · {b.date} {b.startTime}</Text><Text>{b.total} MAD · {b.status}</Text></Pressable>)}
   {selectedBooking&&<View style={s.ticket}><Text style={s.title}>{t('confirmed')}</Text><QRCode value={selectedBooking.qrPayload} size={180}/><Text>{selectedBooking.code}</Text><Text>{selectedBooking.date} {selectedBooking.startTime} · {selectedBooking.durationHours}h</Text><Text>{t('helmets')}</Text>
   <Pressable onPress={()=>setCancelTarget(selectedBooking)}><Text style={{color:'red'}}>{t('cancel')}</Text></Pressable></View>}</ScrollView>}
  <ConfirmPopup visible={!!cancelTarget} title={t('cancelConfirm')} yes={t('yesCancel')} no={t('keep')} onNo={()=>setCancelTarget(null)} onYes={()=>{setBookings(bookings.map(b=>b.id===cancelTarget!.id?{...b,status:'cancelled'}:b));setCancelTarget(null);celebrate()}}/>
  <GiftAnimation visible={gift}/></View>}
export default function App(){return <AppProvider><AuthProvider><Main/></AuthProvider></AppProvider>}
const s=StyleSheet.create({root:{flex:1,paddingTop:48},header:{flexDirection:'row',justifyContent:'space-between',paddingHorizontal:16},logo:{fontFamily:'Jersey15',fontSize:28},row:{flexDirection:'row',gap:8,alignItems:'center',justifyContent:'center',padding:8},chip:{paddingHorizontal:12,paddingVertical:8,borderRadius:99,backgroundColor:'#EEE'},chipOn:{backgroundColor:'#B8E62E'},title:{fontFamily:'ArchivoBlack',fontSize:24,margin:16},input:{backgroundColor:'#fff',margin:16,padding:14,borderRadius:16},card:{marginHorizontal:16,marginVertical:6,padding:16,borderRadius:20,gap:8},name:{fontFamily:'ArchivoBlack'},pad:{padding:16,gap:14,flex:1},primary:{backgroundColor:'#B8E62E',padding:16,borderRadius:99,alignItems:'center'},sheet:{position:'absolute',inset:0,backgroundColor:'#fff',padding:16,gap:12},discount:{color:'#5A8A00',fontWeight:'800'},ticket:{alignItems:'center',gap:10,backgroundColor:'#111',padding:24,borderRadius:24,margin:16}});
