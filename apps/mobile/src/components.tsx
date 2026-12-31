import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, Animated, StyleSheet, Image, ScrollView, Modal } from 'react-native';
import { useApp } from './context';

export const LIME = '#B8E62E';
export const BLACK = '#111111';

/** RIDE! logo — single stylized R (lime slash R) + IDE!. */
export function RideLogo({ size = 30 }: { size?: number }) {
  const { colors } = useApp();
  return (
    <Text style={{ fontFamily: 'ArchivoBlack', fontSize: size, letterSpacing: -1 }}>
      <Text style={{ color: LIME, fontStyle: 'italic' }}>R</Text>
      <Text style={{ color: colors.text }}>IDE</Text>
      <Text style={{ color: LIME }}>!</Text>
    </Text>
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
        {!!price && <Text style={s.ctaPrice}>{price}</Text>}
        {!!sub && <Text style={s.ctaSub}>{sub}</Text>}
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

/** Bottom navigation from the mockup: Accueil / Explorer / Favoris (red badge) / Profil. */
export function BottomNav({
  tab, favCount, onTab,
}: { tab: string; favCount: number; onTab: (tab: 'home' | 'explorer' | 'favorites' | 'profile') => void }) {
  const { t, colors } = useApp();
  const items = [
    { key: 'home', icon: '⌂', label: t('home') },
    { key: 'explorer', icon: '◎', label: t('explorer') },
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
});
