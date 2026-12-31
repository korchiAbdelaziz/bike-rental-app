import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Animated, StyleSheet, Image, ScrollView, Modal, Linking } from 'react-native';
import { useApp } from './context';

export const LIME = '#B8E62E';
export const BLACK = '#111111';

/** Baaydar logo — flat lowercase wordmark, lime double "aa" + lime road trait. No 3D, no wheel, no "!". */
export function BaaydarLogo({ size = 30 }: { size?: number }) {
  const { colors } = useApp();
  return (
    <View>
      <Text style={{ fontFamily: 'ArchivoBlack', fontSize: size, letterSpacing: -1, lineHeight: size + 2 }}>
        <Text style={{ color: colors.text }}>b</Text>
        <Text style={{ color: LIME }}>aa</Text>
        <Text style={{ color: colors.text }}>ydar</Text>
      </Text>
      <View style={{ height: 4, borderRadius: 2, backgroundColor: LIME, marginTop: 1 }} />
    </View>
  );
}

/** Pickup shop location card with Maps link. */
export function ShopLocationCard({ shop }: { shop: { name: string; address: string; city: string; mapsUrl: string } }) {
  const { t, colors } = useApp();
  return (
    <View style={[s.shopCard, { backgroundColor: colors.card }]}>
      <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '800' }}>📍 {t('pickupLocation')}</Text>
      <Text style={{ color: colors.text, fontFamily: 'ArchivoBlack', fontSize: 15 }}>{shop.name}</Text>
      <Text style={{ color: colors.muted, fontSize: 13 }}>{shop.address}</Text>
      <Pressable onPress={() => Linking.openURL(shop.mapsUrl)} style={s.mapsBtn}>
        <Text style={{ color: BLACK, fontWeight: '900', fontSize: 13 }}>{t('openInMaps')} ↗</Text>
      </Pressable>
    </View>
  );
}

/**
 * Premium custom date/time picker (bottom sheet).
 * - No default date/time: nothing is preselected unless `value` is passed (editing).
 * - Past days and past hours/minutes (today) are disabled.
 * - Minutes selectable in 5-minute steps (e.g. 06:30).
 */
export function PremiumDateTimePicker({
  visible, value, onClose, onConfirm,
}: {
  visible: boolean;
  value: Date | null;
  onClose: () => void;
  onConfirm: (d: Date) => void;
}) {
  const { t, colors, lang } = useApp();
  const now = new Date();
  const [viewMonth, setViewMonth] = useState(() => {
    const base = value && value > now ? value : now;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [day, setDay] = useState<Date | null>(value ? new Date(value.getFullYear(), value.getMonth(), value.getDate()) : null);
  const [hour, setHour] = useState<number | null>(value ? value.getHours() : null);
  const [minute, setMinute] = useState<number | null>(value ? value.getMinutes() : null);

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const firstOfMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
  const daysInMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate();
  const leadBlanks = (firstOfMonth.getDay() + 6) % 7; // Monday-first
  const canGoPrev = viewMonth > new Date(now.getFullYear(), now.getMonth(), 1);
  const locale = lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en-GB' : 'fr-FR';
  const monthLabel = viewMonth.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Date(2024, 0, 1 + i).toLocaleDateString(locale, { weekday: 'narrow' }));

  const isToday = day !== null && day.getTime() === todayStart.getTime();
  const hourDisabled = (h: number) => !day || (isToday && h < now.getHours());
  const minuteDisabled = (m: number) =>
    !day || hour === null || (isToday && (hour < now.getHours() || (hour === now.getHours() && m <= now.getMinutes())));
  const selected = day && hour !== null && minute !== null
    ? new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute)
    : null;
  const valid = !!selected && selected.getTime() > Date.now();

  const pickDay = (d: Date) => {
    setDay(d);
    // clear a now-past time when switching to today
    if (d.getTime() === todayStart.getTime() && hour !== null &&
        (hour < now.getHours() || (hour === now.getHours() && (minute ?? 0) <= now.getMinutes()))) {
      setHour(null); setMinute(null);
    }
  };

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={s.sheetOverlay}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={[s.sheetCard, { backgroundColor: colors.bg }]}>
          <View style={s.sheetHandle} />
          <Text style={[s.sheetTitle, { color: colors.text }]}>{t('insertDate')}</Text>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 4 }}>

          <Text style={[s.pickerLabel, { color: colors.text }]}>📅 {t('chooseDate')}</Text>
          <View style={s.monthRow}>
            <Pressable disabled={!canGoPrev} onPress={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))}
              style={[s.monthBtn, { backgroundColor: colors.card }, !canGoPrev && s.disabled]}>
              <Text style={{ color: colors.text, fontWeight: '900' }}>‹</Text>
            </Pressable>
            <Text style={{ color: colors.text, fontFamily: 'ArchivoBlack', fontSize: 15, textTransform: 'capitalize' }}>{monthLabel}</Text>
            <Pressable onPress={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))}
              style={[s.monthBtn, { backgroundColor: colors.card }]}>
              <Text style={{ color: colors.text, fontWeight: '900' }}>›</Text>
            </Pressable>
          </View>
          <View style={s.weekRow}>
            {weekdays.map((w, i) => <Text key={i} style={[s.weekDay, { color: colors.muted }]}>{w}</Text>)}
          </View>
          <View style={s.daysGrid}>
            {Array.from({ length: leadBlanks }, (_, i) => <View key={'b' + i} style={s.dayCell} />)}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const d = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), i + 1);
              const past = d < todayStart;
              const active = day !== null && d.getTime() === day.getTime();
              const isTodayCell = d.getTime() === todayStart.getTime();
              return (
                <Pressable key={i} disabled={past} onPress={() => pickDay(d)} style={s.dayCell}>
                  <View style={[s.dayCircle, active && s.dayCircleOn, isTodayCell && !active && s.dayToday, past && s.disabled]}>
                    <Text style={{ color: active ? BLACK : colors.text, fontWeight: active || isTodayCell ? '900' : '600', fontSize: 14 }}>{i + 1}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Text style={[s.pickerLabel, { color: colors.text }]}>◷ {t('chooseTime')}</Text>
          <Text style={{ color: colors.muted, fontSize: 12 }}>{t('pastUnavailable')}</Text>
          {/* ONE single HH:MM picker: hours and minutes wheels together in one box */}
          <View style={[s.timeWheelBox, { backgroundColor: colors.card }]}>
            <View style={{ flex: 1 }}>
              <ScrollView style={s.timeScroll} showsVerticalScrollIndicator={false} nestedScrollEnabled>
                {Array.from({ length: 24 }, (_, h) => {
                  const dis = hourDisabled(h); const active = hour === h;
                  return (
                    <Pressable key={h} disabled={dis} onPress={() => { setHour(h); if (minute !== null && isToday && h === now.getHours() && minute <= now.getMinutes()) setMinute(null); }}
                      style={[s.timeChip, { backgroundColor: colors.bg }, active && s.timeChipOn, dis && s.disabled]}>
                      <Text style={{ color: active ? BLACK : colors.text, fontWeight: '800' }}>{String(h).padStart(2, '0')}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
            <Text style={{ color: colors.text, fontFamily: 'ArchivoBlack', fontSize: 22, marginTop: 62 }}>:</Text>
            <View style={{ flex: 1 }}>
              <ScrollView style={s.timeScroll} showsVerticalScrollIndicator={false} nestedScrollEnabled>
                {Array.from({ length: 12 }, (_, i) => i * 5).map((m) => {
                  const dis = minuteDisabled(m); const active = minute === m;
                  return (
                    <Pressable key={m} disabled={dis} onPress={() => setMinute(m)}
                      style={[s.timeChip, { backgroundColor: colors.bg }, active && s.timeChipOn, dis && s.disabled]}>
                      <Text style={{ color: active ? BLACK : colors.text, fontWeight: '800' }}>{String(m).padStart(2, '0')}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </View>

          </ScrollView>
          {selected && (
            <Text style={{ color: colors.text, fontWeight: '800', textAlign: 'center' }} numberOfLines={1}>
              {selected.toLocaleDateString(locale)} · {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')}
            </Text>
          )}
          <Pressable disabled={!valid} onPress={() => selected && onConfirm(selected)}
            style={[s.sheetConfirm, !valid && s.disabled]}>
            <Text style={{ color: BLACK, fontFamily: 'ArchivoBlack', fontSize: 14 }}>✓ {t('confirmSchedule')}</Text>
          </Pressable>
          <Pressable onPress={onClose}>
            <Text style={{ color: colors.muted, fontWeight: '700', textAlign: 'center', padding: 4 }}>{t('cancel')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

/** Clean stepper from the mockup: lime check = done, black circle = current, grey = upcoming. */
export function PremiumStepper({ step }: { step: 1 | 2 | 3 }) {
  const { t, colors } = useApp();
  const labels = [t('tonRide'), t('horaire'), t('validation')];
  return (
    <View style={s.stepper}>
      {labels.map((label, i) => {
        const n = i + 1;
        const done = n < step;
        const current = n === step;
        return (
          <React.Fragment key={label}>
            {i > 0 && <View style={[s.stepLine, done || current ? s.stepLineOn : null]} />}
            <View style={s.stepCol}>
              <View
                style={[
                  s.stepCircle,
                  done && { backgroundColor: LIME },
                  current && { backgroundColor: BLACK },
                  !done && !current && { backgroundColor: colors.card, borderWidth: 1.5, borderColor: '#E3E6DA' },
                ]}
              >
                <Text style={{ color: done ? BLACK : current ? '#fff' : colors.muted, fontWeight: '800', fontSize: 15 }}>
                  {done ? '✓' : n}
                </Text>
              </View>
              <Text
                style={{
                  color: current ? colors.text : colors.muted,
                  fontWeight: current ? '800' : '500',
                  fontSize: 13,
                  textDecorationLine: current ? 'underline' : 'none',
                  textDecorationColor: LIME,
                }}
              >
                {label}
              </Text>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

export function CompactCTA({
  label, sub, price, onPress, disabled, bottom = 16,
}: { label: string; sub?: string; price?: string; onPress: () => void; disabled?: boolean; bottom?: number }) {
  const scale = useRef(new Animated.Value(1)).current;
  const spring = (v: number) => Animated.spring(scale, { toValue: v, useNativeDriver: true, friction: 5 }).start();
  return (
    <View style={[s.ctaBar, { bottom }]}>
      <View style={{ flexShrink: 1 }}>
        {!!price && <Text style={s.ctaPrice} numberOfLines={1} adjustsFontSizeToFit>{price}</Text>}
        {!!sub && <Text style={s.ctaSub} numberOfLines={1}>{sub}</Text>}
      </View>
      <Pressable disabled={disabled} onPress={onPress} onPressIn={() => spring(0.95)} onPressOut={() => spring(1)}>
        <Animated.View style={[s.ctaBtn, { transform: [{ scale }], opacity: disabled ? 0.4 : 1 }]}>
          <Text style={s.ctaText}>{label}</Text>
          <View style={s.ctaArrow}><Text style={{ color: LIME, fontWeight: '900' }}>→</Text></View>
        </Animated.View>
      </Pressable>
    </View>
  );
}

export function Quantity({ value, max, onChange, compact }: { value: number; max: number; onChange: (n: number) => void; compact?: boolean }) {
  const { t, colors } = useApp();
  const size = compact ? 34 : 44;
  return (
    <View>
      <View style={[s.row, { justifyContent: 'flex-start' }]}>
        <Pressable
          disabled={value <= 0}
          onPress={() => onChange(value - 1)}
          style={[s.qBtn, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.card }, value <= 0 && s.disabled]}
        >
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>−</Text>
        </Pressable>
        <Text style={{ color: colors.text, fontWeight: '800', minWidth: 20, textAlign: 'center' }}>{value}</Text>
        <Pressable
          disabled={value >= max}
          onPress={() => onChange(value + 1)}
          style={[s.qBtn, { width: size, height: size, borderRadius: size / 2, backgroundColor: LIME }, value >= max && s.disabled]}
        >
          <Text style={{ color: BLACK, fontWeight: '900', fontSize: 17 }}>+</Text>
        </Pressable>
      </View>
      {value >= max && max > 0 ? <Text style={s.max}>{t('maxReached')}</Text> : null}
    </View>
  );
}

/** Bottom navigation: Accueil / Favoris (red badge) / Profil only. */
export function BottomNav({
  tab, favCount, onTab,
}: { tab: string; favCount: number; onTab: (tab: 'home' | 'favorites' | 'profile') => void }) {
  const { t, colors } = useApp();
  const items = [
    { key: 'home', icon: '⌂', label: t('home') },
    { key: 'favorites', icon: '♥', label: t('favorites') },
    { key: 'profile', icon: '◉', label: t('profile') },
  ] as const;
  return (
    <View style={[s.bottomNav, { backgroundColor: colors.card }]}>
      {items.map((item) => {
        const active = tab === item.key;
        return (
          <Pressable key={item.key} onPress={() => onTab(item.key)} style={s.navItem}>
            <View>
              <Text style={{ fontSize: 21, color: active ? colors.text : colors.muted }}>{item.icon}</Text>
              {item.key === 'favorites' && favCount > 0 && (
                <View style={s.favBadge}><Text style={s.favBadgeText}>{favCount}</Text></View>
              )}
            </View>
            <Text style={{ fontSize: 11, color: active ? colors.text : colors.muted, fontWeight: active ? '800' : '500' }}>
              {item.label}
            </Text>
            {active && <View style={s.navDot} />}
          </Pressable>
        );
      })}
    </View>
  );
}

export function Gallery({ images, video }: { images: string[]; video?: string }) {
  return (
    <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
      {images.map((uri) => (
        <Image key={uri} source={{ uri }} style={s.gallery} />
      ))}
      {video ? (
        <View style={[s.gallery, s.video]}>
          <Text style={{ color: '#fff', fontWeight: '800' }}>▶ Video</Text>
        </View>
      ) : null}
    </ScrollView>
  ); // swap placeholder with expo-av Video
}

export function GiftAnimation({ visible }: { visible: boolean }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (visible)
      Animated.sequence([
        Animated.spring(a, { toValue: 1, useNativeDriver: true, friction: 4 }),
        Animated.delay(1400),
        Animated.timing(a, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();
  }, [visible]);
  if (!visible) return null;
  return (
    <View style={s.gift}>
      <Animated.Text style={{ fontSize: 72, transform: [{ scale: a }] }}>🎁</Animated.Text>
      <Text style={{ fontSize: 22 }}>🎉 ✨ 🎊</Text>
    </View>
  );
}

export function ConfirmPopup({ visible, title, yes, no, onYes, onNo }: any) {
  const { colors } = useApp();
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={s.overlay}>
        <View style={[s.popup, { backgroundColor: colors.card }]}>
          <Text style={[s.popupTitle, { color: colors.text }]}>{title}</Text>
          <Pressable style={s.danger} onPress={onYes}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>{yes}</Text>
          </Pressable>
          <Pressable onPress={onNo}>
            <Text style={{ color: colors.text, textAlign: 'center', fontWeight: '700', padding: 6 }}>{no}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  stepper: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', paddingHorizontal: 36, paddingVertical: 14 },
  stepCol: { alignItems: 'center', gap: 6, minWidth: 64 },
  stepCircle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  stepLine: { flex: 1, height: 2, backgroundColor: '#E3E6DA', marginTop: 18, borderRadius: 2 },
  stepLineOn: { backgroundColor: LIME },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  ctaBar: {
    position: 'absolute', left: 16, right: 16, backgroundColor: BLACK, borderRadius: 24,
    paddingVertical: 10, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6,
  },
  ctaBtn: { backgroundColor: LIME, paddingLeft: 18, paddingRight: 8, paddingVertical: 8, borderRadius: 99, flexDirection: 'row', alignItems: 'center', gap: 10 },
  ctaText: { fontFamily: 'ArchivoBlack', color: BLACK, fontSize: 13 },
  ctaArrow: { width: 30, height: 30, borderRadius: 15, backgroundColor: BLACK, alignItems: 'center', justifyContent: 'center' },
  ctaPrice: { color: '#fff', fontFamily: 'ArchivoBlack', fontSize: 15 },
  ctaSub: { color: '#A8AEA0', fontSize: 11 },
  qBtn: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E7EAE0' },
  disabled: { opacity: 0.35 },
  max: { color: '#E53935', fontSize: 11, marginTop: 4, fontWeight: '700' },
  bottomNav: {
    position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row',
    paddingTop: 10, paddingBottom: 22, borderTopWidth: 1, borderTopColor: 'rgba(120,130,110,0.18)',
  },
  navItem: { flex: 1, alignItems: 'center', gap: 2 },
  navDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: LIME, marginTop: 2 },
  favBadge: {
    position: 'absolute', top: -5, right: -12, minWidth: 17, height: 17, borderRadius: 9,
    backgroundColor: '#E53935', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
  },
  favBadgeText: { color: '#fff', fontSize: 10, fontWeight: '900' },
  gallery: { width: 340, height: 260, borderRadius: 24, marginRight: 8 },
  video: { backgroundColor: BLACK, alignItems: 'center', justifyContent: 'center' },
  gift: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,.25)' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,.45)', alignItems: 'center', justifyContent: 'center' },
  popup: { padding: 24, borderRadius: 24, gap: 14, width: '85%' },
  popupTitle: { fontFamily: 'ArchivoBlack', fontSize: 17 },
  danger: { backgroundColor: '#E53935', padding: 14, borderRadius: 99, alignItems: 'center' },
  shopCard: { borderRadius: 20, padding: 16, gap: 6 },
  mapsBtn: { alignSelf: 'flex-start', backgroundColor: LIME, borderRadius: 99, paddingHorizontal: 14, paddingVertical: 8, marginTop: 4 },
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,.45)' },
  sheetCard: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, gap: 12, maxHeight: '88%' },
  sheetHandle: { width: 44, height: 5, borderRadius: 3, backgroundColor: '#D8DCCB', alignSelf: 'center' },
  sheetTitle: { fontFamily: 'ArchivoBlack', fontSize: 19 },
  pickerLabel: { fontFamily: 'ArchivoBlack', fontSize: 14, marginTop: 4 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  monthBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  weekRow: { flexDirection: 'row' },
  weekDay: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '800' },
  daysGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', alignItems: 'center', paddingVertical: 3 },
  dayCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  dayCircleOn: { backgroundColor: LIME },
  dayToday: { borderWidth: 1.5, borderColor: LIME },
  timeWheelBox: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', borderRadius: 22, padding: 12 },
  timeScroll: { maxHeight: 168 },
  timeChip: { borderRadius: 14, paddingVertical: 11, alignItems: 'center', marginBottom: 8 },
  timeChipOn: { backgroundColor: LIME },
  sheetConfirm: { backgroundColor: LIME, padding: 16, borderRadius: 99, alignItems: 'center' },
});
