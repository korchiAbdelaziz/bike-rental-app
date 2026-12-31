import React, { createContext, useContext, useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithCredential, GoogleAuthProvider, signOut, updateProfile } from 'firebase/auth';
import { auth, isFirebaseConfigured, googleClientIds } from './firebase';
import { useApp } from './context';
WebBrowser.maybeCompleteAuthSession();
export interface AppUser { uid: string; name: string; phone: string; email: string; provider: 'password'|'google'|'dev' }
const Ctx = createContext<any>(null);
const PROFILE_KEY = 'baaydar.profile';
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser|null>(null); const [loading, setLoading] = useState(true);
  useEffect(() => { (async () => {
    const saved = await AsyncStorage.getItem(PROFILE_KEY); const profile = saved ? JSON.parse(saved) : null;
    if (!auth) { if (profile) setUser(profile); setLoading(false); return; }
    return onAuthStateChanged(auth, async fb => {
      if (fb) { const u: AppUser = { uid: fb.uid, name: fb.displayName || profile?.name || '', phone: profile?.phone || fb.phoneNumber || '', email: fb.email || '', provider: fb.providerData[0]?.providerId === 'google.com' ? 'google' : 'password' }; setUser(u); await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(u)); }
      else setUser(null); setLoading(false);
    });
  })(); }, []);
  const save = async (u: AppUser) => { setUser(u); await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(u)); };
  const signUp = async (name: string, phone: string, email: string, password: string) => {
    if (!auth) return save({ uid: 'dev-'+email, name, phone, email, provider: 'dev' }); // dev fallback until Firebase keys are set
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name });
    await save({ uid: cred.user.uid, name, phone, email, provider: 'password' });
  };
  const signIn = async (email: string, password: string, phone = '') => {
    if (!auth) return save({ uid: 'dev-'+email, name: email.split('@')[0], phone, email, provider: 'dev' });
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const saved = await AsyncStorage.getItem(PROFILE_KEY); const profile = saved ? JSON.parse(saved) : {};
    await save({ uid: cred.user.uid, name: cred.user.displayName || profile.name || '', phone: phone || profile.phone || '', email, provider: 'password' });
  };
  const signInWithGoogleIdToken = async (idToken: string, phone = '') => {
    if (!auth) throw new Error('Firebase not configured');
    const cred = await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
    await save({ uid: cred.user.uid, name: cred.user.displayName || '', phone, email: cred.user.email || '', provider: 'google' });
  };
  const logout = async () => { if (auth) await signOut(auth); await AsyncStorage.removeItem(PROFILE_KEY); setUser(null); };
  const getIdToken = async () => auth?.currentUser ? auth.currentUser.getIdToken() : null; // send as Authorization: Bearer <token> to API
  return <Ctx.Provider value={{ user, loading, signUp, signIn, signInWithGoogleIdToken, logout, getIdToken, isFirebaseConfigured }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);

// Shown ONLY at last Validation step and ONLY if user is not connected.
export function AuthSection() {
  const { t, colors } = useApp(); const { user, loading, signUp, signIn, signInWithGoogleIdToken, logout } = useAuth();
  const [mode, setMode] = useState<'up'|'in'>('up'); const [name, setName] = useState(''); const [phone, setPhone] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [busy, setBusy] = useState(false);
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest(googleClientIds);
  useEffect(() => { if (response?.type === 'success' && response.params.id_token) { setBusy(true); signInWithGoogleIdToken(response.params.id_token, phone).catch((e:any)=>Alert.alert('Google', e.message)).finally(()=>setBusy(false)); } }, [response]);
  if (loading) return <ActivityIndicator />;
  if (user) return <View style={[s.card,{backgroundColor:colors.card}]}><Text style={{color:colors.text}}>{t('connectedAs')} {user.name || user.email}</Text><Text style={{color:colors.muted}}>{user.email}{user.phone ? ' · '+user.phone : ''}</Text><Pressable onPress={logout}><Text style={s.link}>{t('logout')}</Text></Pressable></View>;
  const submit = async () => { try { setBusy(true); if (mode==='up') { if(!name||!phone) return Alert.alert(t('name')+' / '+t('phone')); await signUp(name, phone, email, password); } else await signIn(email, password, phone); } catch(e:any){ Alert.alert('Auth', e.message); } finally { setBusy(false); } };
  return <View style={s.box}><Text style={[s.title,{color:colors.text}]}>{t('authTitle')}</Text><Text style={{color:colors.muted}}>{t('authSubtitle')}</Text>
    {mode==='up' && <><TextInput placeholder={t('name')} value={name} onChangeText={setName} style={s.input}/><TextInput placeholder={t('phone')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={s.input}/></>}
    <TextInput placeholder={t('email')} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" style={s.input}/>
    <TextInput placeholder={t('password')} value={password} onChangeText={setPassword} secureTextEntry style={s.input}/>
    <Pressable disabled={busy} onPress={submit} style={s.primary}><Text style={s.primaryText}>{busy?'…':mode==='up'?t('signUp'):t('signIn')}</Text></Pressable>
    <Pressable disabled={!request||busy} onPress={()=>promptAsync()} style={s.google}><Text style={s.googleText}>G  {t('continueGoogle')}</Text></Pressable>
    <Pressable onPress={()=>setMode(mode==='up'?'in':'up')}><Text style={s.link}>{mode==='up'?t('haveAccount'):t('noAccount')}</Text></Pressable>
    {!isFirebaseConfigured && <Text style={{color:colors.muted,fontSize:12}}>Dev mode: add EXPO_PUBLIC_FIREBASE_* keys to enable real Firebase Auth.</Text>}
  </View>;
}
const s = StyleSheet.create({ box:{gap:12}, card:{padding:16,borderRadius:20,gap:6}, title:{fontFamily:'ArchivoBlack',fontSize:20}, input:{backgroundColor:'#fff',padding:14,borderRadius:16,borderWidth:1,borderColor:'#E5E5E0'}, primary:{backgroundColor:'#111',padding:16,borderRadius:99,alignItems:'center'}, primaryText:{color:'#B8E62E',fontWeight:'800'}, google:{backgroundColor:'#fff',padding:16,borderRadius:99,alignItems:'center',borderWidth:1,borderColor:'#E5E5E0'}, googleText:{fontWeight:'800'}, link:{color:'#5A8A00',fontWeight:'700',textAlign:'center',padding:8} });
