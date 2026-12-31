import React,{createContext,useContext,useMemo,useState} from 'react';import {I18nManager} from 'react-native';
import {Lang,STRINGS,isRTL,COLORS} from '../../../packages/shared/src';
const Ctx=createContext<any>(null);
export function AppProvider({children}:{children:React.ReactNode}){const [lang,setLangState]=useState<Lang>('fr');const [dark,setDark]=useState(true); // defaults: French + dark, changed only in Profil
 const setLang=(l:Lang)=>{setLangState(l);I18nManager.forceRTL(isRTL(l))}; // instant translation, RTL for Arabic
 const value=useMemo(()=>({lang,setLang,dark,setDark,t:(k:string)=>STRINGS[lang][k]??k,colors:{bg:dark?COLORS.darkBg:COLORS.lightBg,card:dark?COLORS.cardDark:COLORS.cardLight,text:dark?'#fff':COLORS.black,lime:COLORS.lime,muted:COLORS.muted}}),[lang,dark]);
 return <Ctx.Provider value={value}>{children}</Ctx.Provider>}
export const useApp=()=>useContext(Ctx);
