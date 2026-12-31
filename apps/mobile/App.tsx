import React, { useRef, useState } from 'react';
import {
  View, Text, FlatList, Pressable, TextInput, StyleSheet, ScrollView, Alert, Image,
} from 'react-native';
import { PRODUCTS, PAGE_SIZE, discountForHour, Product, Booking, DEFAULT_SHOP } from '../../packages/shared/src';
import { AppProvider, useApp } from './src/context';
import { AuthProvider, useAuth, AuthSection } from './src/auth';
import {
  PremiumStepper, CompactCTA, Quantity, Gallery, GiftAnimation, ConfirmPopup,
  BaaydarLogo, BottomNav, PremiumDateTimePicker, ShopLocationCard, LIME, BLACK,
} from './src/components';
import { downloadBookingPdf } from './src/bookingPdf';
import QRCode from 'react-native-qrcode-svg';
// Fonts to load with expo-font: ArchivoBlack, RobotoSlab, Cairo (Light/ExtraBold), Jersey15 accent.
// Design: black + lime, dark + French by default (changed only in Profil), horizontal product cards.

const CATEGORIES = [
  { key: 'all', icon: '🚲', labelKey: 'all' },
  { key: 'bike', icon: '🚲', labelKey: 'bikes' },
  { key: 'trottinette', icon: '🛴', labelKey: 'trottinettes' },
  { key: 'scooter', icon: '🛵', labelKey: 'scooters' },
] as const;

function Main() {
  const { t, colors, lang, setLang, dark, setDark } = useApp();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [tab, setTab] = useState<'home' | 'favorites' | 'profile'>('home');
  const [showFilters, setShowFilters] = useState(false); // filter options hidden by default
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState<string>('all');
  const [favs, setFavs] = useState<string[]>([]);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [detail, setDetail] = useState<Product | null>(null);
  const [date, setDate] = useState<Date | null>(null); // NO default date/time — user must insert
  const [duration, setDuration] = useState(2);
  const [showPicker, setShowPicker] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [gift, setGift] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const listRef = useRef<FlatList<Product>>(null);
  const qrRef = useRef<any>(null);

  const filtered = PRODUCTS.filter(
    (p) =>
      (tab !== 'favorites' || favs.includes(p.id)) &&
      (cat === 'all' || p.category === cat) &&
      p.name.toLowerCase().includes(search.toLowerCase()),
  );
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const selected = PRODUCTS.filter((p) => (qty[p.id] ?? 0) > 0);
  const subtotal = selected.reduce((sum, p) => sum + p.pricePerHour * (qty[p.id] ?? 0) * duration, 0);
  const discount = date ? discountForHour(date.getHours()) : 0; // server-defined off-peak slots
  const total = Math.round(subtotal * (1 - discount / 100));
  const celebrate = () => { setGift(true); setTimeout(() => setGift(false), 2000); };

  const goPage = (n: number) => {
    setPage(n);
    listRef.current?.scrollToOffset({ offset: 0, animated: true }); // first product of the page
  };

  const onTab = (next: typeof tab) => {
    setTab(next);
    setPage(1);
    if (next === 'profile') setStep(4);
    else setStep(1);
  };

  const confirm = () => {
    if (!date || date.getTime() <= Date.now()) return Alert.alert(t('insertDate'));
    if (!user) return Alert.alert(t('authRequired'));
    const code = 'BAAYDAR-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    const b: Booking = {
      id: code, code, qrPayload: code,
      items: selected.map((p) => ({ productId: p.id, name: p.name, quantity: qty[p.id] })),
      date: date.toDateString(), startTime: date.toTimeString().slice(0, 5),
      durationHours: duration, total, discountPercent: discount, status: 'confirmed',
      customerName: user.name || user.email, phone: user.phone || '', helmetsIncluded: true, shop: DEFAULT_SHOP,
    };
    setBookings([b, ...bookings]);
    celebrate();
    setSelectedBooking(b);
    setStep(5); // confirmation, separate from Profil (step 4)
  };

  const renderProduct = ({ item: p }: { item: Product }) => {
    const isFav = favs.includes(p.id);
    const q = qty[p.id] ?? 0;
    return (
      <Pressable onPress={() => setDetail(p)} style={[s.card, { backgroundColor: colors.card }]}>
        <Image source={{ uri: p.images[0] }} style={s.cardImage} />
        <View style={s.cardBody}>
          <View style={s.cardTopRow}>
            <Text style={{ color: colors.muted, fontSize: 12 }}>
              <Text style={{ color: '#E8B400' }}>★</Text>{' '}
              <Text style={{ color: colors.text, fontWeight: '800' }}>{p.rating.toFixed(1).replace('.', ',')}</Text>
            </Text>
            <Pressable
              onPress={() => { setFavs(isFav ? favs.filter((f) => f !== p.id) : [...favs, p.id]); if (!isFav) celebrate(); }}
              style={[s.heartBtn, { backgroundColor: colors.bg }]}
              hitSlop={8}
            >
              <Text style={{ color: isFav ? '#E53935' : '#9AA08F', fontSize: 17 }}>{isFav ? '♥' : '♡'}</Text>
            </Pressable>
          </View>
          <Text style={[s.cardName, { color: colors.text }]} numberOfLines={1}>{p.name}</Text>
          <Text style={{ color: colors.muted, fontSize: 12 }}>{p.speed ?? ''}</Text>
          <View style={s.cardFooter}>
            <Text style={[s.price, { color: colors.text }]} numberOfLines={1}>
              {p.pricePerHour} MAD <Text style={{ color: colors.muted, fontSize: 11, fontFamily: undefined }}>{t('perHour')}</Text>
            </Text>
            {q === 0 ? (
              <Pressable
                disabled={p.available <= 0}
                onPress={() => setQty({ ...qty, [p.id]: 1 })}
                style={[s.plusBtn, p.available <= 0 && { opacity: 0.35 }]}
              >
                <Text style={{ color: BLACK, fontWeight: '900', fontSize: 19 }}>+</Text>
              </Pressable>
            ) : (
              <Quantity compact value={q} max={p.available} onChange={(n) => setQty({ ...qty, [p.id]: n })} />
            )}
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[s.root, { backgroundColor: colors.bg }]}>
      {/* Header: logo only, opaque. Language/theme live in Profil (default dark + French). */}
      <View style={[s.header, { backgroundColor: colors.bg }]}>
        <BaaydarLogo />
      </View>

      {step <= 3 && <PremiumStepper step={step as 1 | 2 | 3} />}

      {step === 1 && (
        <>
          <View style={s.titleWrap}>
            <Text style={[s.title, { color: colors.text }]}>{t('chooseRide')}</Text>
            <View style={s.titleUnderline} />
          </View>
          <View style={s.searchRow}>
            <View style={[s.searchBox, { backgroundColor: colors.card }]}>
              <Text style={{ color: colors.muted }}>⌕</Text>
              <TextInput
                placeholder={t('searchPlaceholder')}
                placeholderTextColor={colors.muted}
                value={search}
                onChangeText={(v) => { setSearch(v); setPage(1); }}
                style={[s.searchInput, { color: colors.text }]}
              />
            </View>
            <Pressable
              style={[s.filterBtn, showFilters && s.filterBtnOn]}
              onPress={() => setShowFilters(!showFilters)}
              accessibilityLabel={t('filters')}
            >
              <Text style={{ color: showFilters ? BLACK : '#fff', fontSize: 16 }}>⚙</Text>
            </Pressable>
          </View>
          {showFilters && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.pills}>
            {CATEGORIES.map((c) => {
              const active = cat === c.key;
              return (
                <Pressable
                  key={c.key + c.labelKey}
                  onPress={() => { setCat(c.key); setPage(1); }}
                  style={[s.pill, { backgroundColor: colors.card }, active && s.pillOn]}
                >
                  <Text style={{ fontSize: 13 }}>{c.icon}</Text>
                  <Text style={{ color: active ? '#fff' : colors.text, fontWeight: active ? '800' : '600', fontSize: 13 }}>
                    {t(c.labelKey)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          )}

          <FlatList
            ref={listRef}
            data={pageItems}
            keyExtractor={(p) => p.id}
            renderItem={renderProduct}
            contentContainerStyle={{ paddingBottom: selected.length ? 190 : 120, paddingTop: 4 }}
            ListEmptyComponent={
              <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 40 }}>{t('favorites')} — 0</Text>
            }
            ListFooterComponent={
              pages > 1 ? (
                <View style={s.pagination}>
                  {Array.from({ length: pages }, (_, i) => (
                    <Pressable
                      key={i}
                      onPress={() => goPage(i + 1)}
                      style={[s.pageChip, { backgroundColor: colors.card }, page === i + 1 && s.pageChipOn]}
                    >
                      <Text style={{ color: page === i + 1 ? BLACK : colors.muted, fontWeight: '800' }}>{i + 1}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null
            }
          />
          {selected.length > 0 && (
            <CompactCTA
              bottom={92}
              label={t('chooseSchedule')}
              sub={t('nextStep')}
              price={`${selected.reduce((a, p) => a + p.pricePerHour * (qty[p.id] ?? 0), 0)} MAD${t('perHour')}`}
              onPress={() => setStep(2)}
            />
          )}
        </>
      )}

      {detail && (
        <ScrollView style={[s.sheetWrap, { backgroundColor: colors.bg }]} contentContainerStyle={s.sheet}>
          <Pressable onPress={() => setDetail(null)} style={[s.backBtn, { backgroundColor: colors.card }]}>
            <Text style={{ color: colors.text, fontWeight: '900' }}>←</Text>
          </Pressable>
          <Gallery images={detail.images} video={detail.video} />
          <Text style={[s.title, { color: colors.text, marginHorizontal: 0 }]}>{detail.name}</Text>
          <Text style={{ color: colors.muted }}>
            ★ {detail.rating.toFixed(1).replace('.', ',')} · {detail.speed ?? ''}
          </Text>
          <View style={[s.helmetStrip]}>
            <Text style={{ fontWeight: '800', color: BLACK }}>⛑ {t('helmets')}</Text>
          </View>
          <Quantity value={qty[detail.id] ?? 0} max={detail.available} onChange={(n) => setQty({ ...qty, [detail.id]: n })} />
          <Pressable
            style={s.addContinueBtn}
            onPress={() => { if ((qty[detail.id] ?? 0) === 0) setQty({ ...qty, [detail.id]: 1 }); setDetail(null); }}
          >
            <Text style={s.addContinueText}>＋ {t('addAndContinue')}</Text>
          </Pressable>
          <Pressable style={s.primaryBlack} onPress={() => { setDetail(null); setStep(2); }}>
            <Text style={s.primaryBlackText}>{t('chooseSchedule')} →</Text>
          </Pressable>
        </ScrollView>
      )}

      {step === 2 && (
        <ScrollView contentContainerStyle={s.pad}>
          <View style={s.screenHead}>
            <Pressable onPress={() => setStep(1)} style={[s.backBtn, { backgroundColor: colors.card }]}>
              <Text style={{ color: colors.text, fontWeight: '900' }}>←</Text>
            </Pressable>
            <Text style={[s.screenTitle, { color: colors.text }]}>{t('horaire')}</Text>
            <View style={{ width: 40 }} />
          </View>
          <Text style={{ color: colors.muted }}>{t('whenRide')}</Text>

          <View style={[s.panel, { backgroundColor: colors.card }]}>
            {!date ? (
              <Pressable style={s.primaryLime} onPress={() => setShowPicker(true)}>
                <Text style={s.primaryLimeText}>📅 {t('insertDate')}</Text>
              </Pressable>
            ) : (
              <>
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>
                  {date.toLocaleDateString()} · {String(date.getHours()).padStart(2, '0')}:{String(date.getMinutes()).padStart(2, '0')}
                </Text>
                {discount > 0 && (
                  <View style={s.discountBadge}>
                    <Text style={{ color: BLACK, fontWeight: '900' }}>-{discount}% {t('offPeak')}</Text>
                  </View>
                )}
                <Pressable style={s.primaryLime} onPress={() => setShowPicker(true)}>
                  <Text style={s.primaryLimeText}>📅 {t('modify')}</Text>
                </Pressable>
              </>
            )}
            {showPicker && (
            <PremiumDateTimePicker
              visible={showPicker}
              value={date}
              onClose={() => setShowPicker(false)}
              onConfirm={(d) => { setDate(d); setShowPicker(false); }}
            />
            )}
          </View>

          <Text style={[s.sectionLabel, { color: colors.text }]}>◷ {t('duration')}</Text>
          <View style={s.durationRow}>
            {[1, 2, 3, 4].map((h) => (
              <Pressable
                key={h}
                onPress={() => setDuration(h)}
                style={[s.durationPill, { backgroundColor: colors.card }, duration === h && s.durationPillOn]}
              >
                <Text style={{ color: duration === h ? '#fff' : colors.text, fontWeight: '800' }}>{h}h</Text>
              </Pressable>
            ))}
            <Quantity compact value={duration} max={12} onChange={(n) => setDuration(Math.max(1, n))} />
          </View>

          {selected.map((p) => (
            <View key={p.id} style={[s.panel, s.recapRow, { backgroundColor: colors.card }]}>
              <Image source={{ uri: p.images[0] }} style={s.recapImage} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>{p.name} × {qty[p.id]}</Text>
              </View>
              <Text style={{ color: colors.text, fontWeight: '800' }}>{p.pricePerHour * (qty[p.id] ?? 0) * duration} MAD</Text>
            </View>
          ))}
          {date && (
            <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }} numberOfLines={1} adjustsFontSizeToFit>
              {t('estimated')}: {total} MAD {discount > 0 ? `(-${discount}%)` : ''}
            </Text>
          )}
          <View style={{ height: 90 }} />
        </ScrollView>
      )}
      {step === 2 && (
        <CompactCTA
          label={t('continueOrder')}
          disabled={!date}
          sub={!date ? t('insertDate') : t('nextStep')}
          price={date ? `${total} MAD` : ''}
          onPress={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <ScrollView contentContainerStyle={s.pad}>
          <View style={s.screenHead}>
            <Pressable onPress={() => setStep(2)} style={[s.backBtn, { backgroundColor: colors.card }]}>
              <Text style={{ color: colors.text, fontWeight: '900' }}>←</Text>
            </Pressable>
            <Text style={[s.screenTitle, { color: colors.text }]}>{t('validation')}</Text>
            <View style={{ width: 40 }} />
          </View>
          <View style={[s.panel, { backgroundColor: colors.card }]}>
            {selected.map((p) => (
              <Text key={p.id} style={{ color: colors.text, fontWeight: '700' }}>{p.name} × {qty[p.id]}</Text>
            ))}
            <Text style={{ color: colors.muted }}>
              {date?.toLocaleString()} · {duration}h
            </Text>
            <View style={s.helmetStrip}><Text style={{ fontWeight: '800', color: BLACK }}>⛑ {t('helmets')}</Text></View>
            <Text style={{ color: colors.text, fontFamily: 'ArchivoBlack', fontSize: 18 }} numberOfLines={1} adjustsFontSizeToFit>
              {t('total')}: {total} MAD {discount > 0 ? `(-${discount}%)` : ''}
            </Text>
          </View>
          <ShopLocationCard shop={DEFAULT_SHOP} />
          <AuthSection />
          <Text style={{ color: colors.muted, textAlign: 'center' }}>{t('payAtShop')}</Text>
          <Pressable style={s.primaryBlack} onPress={confirm}>
            <Text style={s.primaryBlackText}>{t('confirm')} →</Text>
          </Pressable>
          <View style={{ height: 30 }} />
        </ScrollView>
      )}

      {step === 4 && (
        <ScrollView contentContainerStyle={[s.pad, { paddingBottom: 130 }]}>
          <Text style={[s.screenTitle, { color: colors.text }]}>{t('profile')}</Text>
          {/* Essential only: account, Mes réservations, Favoris, Réglages, logout (in AuthSection) */}
          <AuthSection />
          <Pressable style={[s.panel, s.recapRow, { backgroundColor: colors.card }]} onPress={() => { setTab('home'); setStep(5); }}>
            <Text style={{ flex: 1, color: colors.text, fontWeight: '800' }}>📅 {t('myBookings')}</Text>
            <Text style={{ color: colors.muted, fontWeight: '800' }}>{bookings.length} ›</Text>
          </Pressable>
          <Pressable style={[s.panel, s.recapRow, { backgroundColor: colors.card }]} onPress={() => onTab('favorites')}>
            <Text style={{ flex: 1, color: colors.text, fontWeight: '800' }}>♥ {t('favorites')}</Text>
            <Text style={{ color: colors.muted, fontWeight: '800' }}>{favs.length} ›</Text>
          </Pressable>
          <View style={[s.panel, { backgroundColor: colors.card }]}>
            <Text style={{ color: colors.text, fontWeight: '800' }}>{t('settings')}</Text>
            <Text style={{ color: colors.muted, fontSize: 12 }}>{t('language')}</Text>
            <View style={s.headerRow}>
              {(['fr', 'en', 'ar'] as const).map((l) => (
                <Pressable key={l} onPress={() => setLang(l)} style={[s.langChip, { backgroundColor: colors.bg }, lang === l && s.langChipOn]}>
                  <Text style={{ color: lang === l ? BLACK : colors.muted, fontWeight: '800', fontSize: 12 }}>
                    {l === 'ar' ? 'عربي' : l.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={{ color: colors.muted, fontSize: 12 }}>{t('appearance')}</Text>
            <View style={s.headerRow}>
              <Pressable onPress={() => setDark(true)} style={[s.langChip, { backgroundColor: colors.bg }, dark && s.langChipOn]}>
                <Text style={{ color: dark ? BLACK : colors.muted, fontWeight: '800', fontSize: 12 }}>🌙 {t('darkMode')}</Text>
              </Pressable>
              <Pressable onPress={() => setDark(false)} style={[s.langChip, { backgroundColor: colors.bg }, !dark && s.langChipOn]}>
                <Text style={{ color: !dark ? BLACK : colors.muted, fontWeight: '800', fontSize: 12 }}>☀️ {t('lightMode')}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      )}

      {step === 5 && (
        <ScrollView contentContainerStyle={[s.pad, { paddingBottom: 130 }]}>
          {selectedBooking ? (
            <>
              <View style={s.checkCircle}><Text style={{ color: BLACK, fontSize: 30, fontWeight: '900' }}>✓</Text></View>
              <Text style={[s.confirmedTitle, { color: colors.text }]}>{t('confirmed')} !</Text>
              <Text style={{ color: colors.muted, textAlign: 'center' }}>{t('yourRideWaits')}</Text>
              <View style={[s.ticket, { backgroundColor: colors.card }]}>
                {selectedBooking.items.map((item) => (
                  <Text key={item.productId} style={{ color: colors.text, fontWeight: '800' }}>
                    {item.name} × {item.quantity}
                  </Text>
                ))}
                <View style={s.confirmedBadge}>
                  <Text style={{ color: BLACK, fontWeight: '900', fontSize: 12 }}>✓ {t('confirmedShort')}</Text>
                </View>
                <View style={s.ticketDivider} />
                <View style={s.ticketRow}>
                  <View style={s.qrBox}>
                    <QRCode value={selectedBooking.qrPayload} size={104} getRef={(c: any) => { qrRef.current = c; }} />
                    <Text style={{ color: colors.muted, fontSize: 10, marginTop: 6 }}>{selectedBooking.code}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 8 }}>
                    <Text style={{ color: colors.muted, fontSize: 12 }}>{t('departure')}</Text>
                    <Text style={{ color: colors.text, fontWeight: '800' }}>
                      {selectedBooking.date} · {selectedBooking.startTime}
                    </Text>
                    <Text style={{ color: colors.muted, fontSize: 12 }}>{t('returnAt')}</Text>
                    <Text style={{ color: colors.text, fontWeight: '800' }}>
                      +{selectedBooking.durationHours}h
                    </Text>
                    <Text style={{ color: colors.muted, fontSize: 12 }}>{t('total')}</Text>
                    {selectedBooking.discountPercent > 0 && (
                      <Text style={{ color: colors.muted, textDecorationLine: 'line-through' }} numberOfLines={1}>
                        {Math.round(selectedBooking.total / (1 - selectedBooking.discountPercent / 100))} MAD
                      </Text>
                    )}
                    <Text style={{ color: colors.text, fontFamily: 'ArchivoBlack', fontSize: 17 }} numberOfLines={1} adjustsFontSizeToFit>
                      {selectedBooking.total} MAD{selectedBooking.discountPercent > 0 ? `  -${selectedBooking.discountPercent}%` : ''}
                    </Text>
                  </View>
                </View>
                <View style={s.helmetStrip}>
                  <Text style={{ fontWeight: '800', color: BLACK }}>⛑ {t('helmets')}</Text>
                  <Text style={{ color: '#5A8A00', fontWeight: '900' }}>✓</Text>
                </View>
                <ShopLocationCard shop={selectedBooking.shop ?? DEFAULT_SHOP} />
                <Pressable
                  style={s.primaryBlack}
                  onPress={() => {
                    const labels = Object.fromEntries(
                      ['confirmed','orderDetails','customer','departure','duration','total','payAtShop','bookingCode','helmets','pickupLocation','openInMaps']
                        .map((k) => [k, t(k)]),
                    );
                    const booking = { ...selectedBooking, shop: selectedBooking.shop ?? DEFAULT_SHOP };
                    if (qrRef.current?.toDataURL) {
                      qrRef.current.toDataURL((data: string) =>
                        downloadBookingPdf(booking, labels, `data:image/png;base64,${data}`).catch((e: any) => Alert.alert('PDF', e.message)),
                      );
                    } else {
                      downloadBookingPdf(booking, labels).catch((e: any) => Alert.alert('PDF', e.message));
                    }
                  }}
                >
                  <Text style={s.primaryBlackText}>⬇ {t('downloadPdf')}</Text>
                </Pressable>
                {selectedBooking.status === 'confirmed' && (
                  <Pressable onPress={() => setCancelTarget(selectedBooking)}>
                    <Text style={{ color: '#E53935', fontWeight: '800', textAlign: 'center', padding: 6 }}>{t('cancel')}</Text>
                  </Pressable>
                )}
              </View>
            </>
          ) : null}

          <Text style={[s.sectionLabel, { color: colors.text }]}>{t('myBookings')}</Text>
          {bookings.map((b) => (
            <Pressable key={b.id} onPress={() => setSelectedBooking(b)} style={[s.panel, s.recapRow, { backgroundColor: colors.card }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>{b.code}</Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>{b.date} {b.startTime} · {b.status}</Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>📍 {(b.shop ?? DEFAULT_SHOP).name} · {(b.shop ?? DEFAULT_SHOP).address}</Text>
              </View>
              <Text style={{ color: colors.text, fontWeight: '800' }} numberOfLines={1}>{b.total} MAD</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {(step === 1 || step === 4 || step === 5) && <BottomNav tab={tab} favCount={favs.length} onTab={onTab} />}

      <ConfirmPopup
        visible={!!cancelTarget}
        title={t('cancelConfirm')}
        yes={t('yesCancel')}
        no={t('keep')}
        onNo={() => setCancelTarget(null)}
        onYes={() => {
          setBookings(bookings.map((b) => (b.id === cancelTarget!.id ? { ...b, status: 'cancelled' as const } : b)));
          setSelectedBooking((prev) => (prev && prev.id === cancelTarget!.id ? { ...prev, status: 'cancelled' as const } : prev));
          setCancelTarget(null);
          celebrate();
        }}
      />
      <GiftAnimation visible={gift} />
    </View>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <Main />
      </AuthProvider>
    </AppProvider>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, paddingTop: 52 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(120,130,110,0.18)', zIndex: 20 },
  headerRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  langChip: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 99 },
  langChipOn: { backgroundColor: LIME },
  titleWrap: { paddingHorizontal: 18, marginTop: 6 },
  title: { fontFamily: 'ArchivoBlack', fontSize: 29, letterSpacing: -0.5 },
  titleUnderline: { width: 96, height: 5, borderRadius: 3, backgroundColor: LIME, marginTop: 2, marginLeft: 118 },
  searchRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 18, marginTop: 16, alignItems: 'center' },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 16, paddingHorizontal: 14, height: 50 },
  searchInput: { flex: 1, fontSize: 14 },
  filterBtn: { width: 50, height: 50, borderRadius: 16, backgroundColor: BLACK, alignItems: 'center', justifyContent: 'center' },
  filterBtnOn: { backgroundColor: LIME },
  pills: { paddingHorizontal: 18, paddingVertical: 14, gap: 8 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 99, borderWidth: 1, borderColor: 'rgba(120,130,110,0.2)' },
  pillOn: { backgroundColor: BLACK, borderColor: BLACK },
  card: {
    flexDirection: 'row', marginHorizontal: 18, marginVertical: 6, padding: 10, borderRadius: 22, gap: 12,
    shadowColor: '#5A6B4A', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2,
  },
  cardImage: { width: 112, height: 112, borderRadius: 16, backgroundColor: '#EEF0E6' },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heartBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cardBody: { flex: 1, justifyContent: 'space-between', paddingVertical: 4, gap: 2 },
  cardName: { fontFamily: 'ArchivoBlack', fontSize: 15 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontFamily: 'ArchivoBlack', fontSize: 16 },
  plusBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: LIME, alignItems: 'center', justifyContent: 'center' },
  pagination: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingVertical: 16 },
  pageChip: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  pageChipOn: { backgroundColor: LIME },
  sheetWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 },
  sheet: { padding: 18, paddingTop: 56, paddingBottom: 40, gap: 14 },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  pad: { padding: 18, gap: 14 },
  screenHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  screenTitle: { fontFamily: 'ArchivoBlack', fontSize: 19 },
  panel: { borderRadius: 22, padding: 16, gap: 10 },
  recapRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  recapImage: { width: 54, height: 54, borderRadius: 14, backgroundColor: '#EEF0E6' },
  sectionLabel: { fontFamily: 'ArchivoBlack', fontSize: 15, marginTop: 6 },
  durationRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  durationPill: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 14 },
  durationPillOn: { backgroundColor: BLACK },
  discountBadge: { alignSelf: 'flex-start', backgroundColor: LIME, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, transform: [{ rotate: '-3deg' }] },
  helmetStrip: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#EFF7D8', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11,
  },
  primaryBlack: { backgroundColor: BLACK, padding: 17, borderRadius: 99, alignItems: 'center' },
  addContinueBtn: { borderWidth: 2, borderColor: LIME, padding: 15, borderRadius: 99, alignItems: 'center' },
  addContinueText: { color: LIME, fontFamily: 'ArchivoBlack', fontSize: 15 },
  confirmedBadge: { alignSelf: 'flex-start', backgroundColor: LIME, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 },
  primaryBlackText: { color: '#fff', fontFamily: 'ArchivoBlack', fontSize: 14 },
  primaryLime: { backgroundColor: LIME, padding: 15, borderRadius: 99, alignItems: 'center' },
  primaryLimeText: { color: BLACK, fontFamily: 'ArchivoBlack', fontSize: 13 },
  checkCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: LIME, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  confirmedTitle: { fontFamily: 'ArchivoBlack', fontSize: 22, textAlign: 'center' },
  ticket: { borderRadius: 24, padding: 18, gap: 10, shadowColor: '#5A6B4A', shadowOpacity: 0.1, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  ticketDivider: { borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(120,130,110,0.35)', marginVertical: 4 },
  ticketRow: { flexDirection: 'row', gap: 16 },
  qrBox: { alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 10 },
});
