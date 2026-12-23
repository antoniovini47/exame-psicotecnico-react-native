import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AdBanner } from '../src/ads/AdBanner';
import { isRewardedReady, maybeShowInterstitial, showRewarded } from '../src/ads/ads';
import { track } from '../src/analytics';
import { overallShare, parseSteps } from '../src/domain/exam';
import { SKILL_LABELS } from '../src/domain/progress';
import { usePalette } from '../src/theme';
import { Button } from '../src/ui/Button';
import { Card } from '../src/ui/Card';
import { Icon } from '../src/ui/Icon';
import { Mascot } from '../src/ui/Mascot';
import { ProgressBar } from '../src/ui/ProgressBar';
import { Text } from '../src/ui/Text';
import { askReminderPermission } from '../src/reminders';
import { maybeAskReview } from '../src/review';

const RACIOCINIO_URL = 'https://play.google.com/store/apps/details?id=com.rotech.testederaciociniolgico';
const REVIEW_DELAY_MS = 1200;

function headline(share: number): string {
  if (share >= 0.8) return 'Mandou bem!';
  if (share >= 0.5) return 'Bom caminho!';
  return 'Bora treinar mais?';
}

export default function Result() {
  const router = useRouter();
  const palette = usePalette();
  const params = useLocalSearchParams<{ steps?: string; minutes?: string }>();
  const steps = parseSteps(params.steps);
  const share = overallShare(steps);
  const wrong = steps.flatMap((step) => step.wrongIds ?? []);
  const all = steps.flatMap((step) => step.questionIds ?? []);
  const canUnlockFullReview = all.length > wrong.length && isRewardedReady();
  const reviewAsked = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      maybeAskReview(share).then((asked) => {
        reviewAsked.current = asked;
        if (!asked) askReminderPermission();
      });
    }, REVIEW_DELAY_MS);
    return () => clearTimeout(timer);
  }, [share]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.background }}>
      <AdBanner />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Animated.View entering={ZoomIn.springify()}>
            <Mascot size={96} mood={share >= 0.5 ? 'happy' : 'neutral'} />
          </Animated.View>
          <Text variant="display" style={{ textAlign: 'center' }}>
            {headline(share)}
          </Text>
          <Text muted style={{ textAlign: 'center' }}>
            {steps.length > 1 ? `${steps.length} etapas` : steps[0]?.detail} em {params.minutes ?? 1} min
          </Text>
        </View>

        {steps.map((step) => {
          const stepShare = step.total ? step.correct / step.total : 0;
          return (
            <Card key={step.skill} style={{ gap: 8 }}>
              <View style={styles.row}>
                <Text variant="bodyStrong">{SKILL_LABELS[step.skill]}</Text>
                <Text variant="bodyStrong">{Math.round(stepShare * 100)}%</Text>
              </View>
              <ProgressBar value={stepShare} color={stepShare >= 0.7 ? palette.good : palette.warn} track={palette.track} />
              {steps.length > 1 && (
                <Text variant="caption" muted>
                  {step.detail}
                </Text>
              )}
            </Card>
          );
        })}

        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Abrir o app Teste de Raciocínio Lógico na Play Store"
          onPress={() => {
            track('cross_promo', { target: 'testederaciociniolgico' });
            Linking.openURL(RACIOCINIO_URL);
          }}>
          <Card style={styles.promo}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="label" muted>
                Do mesmo desenvolvedor
              </Text>
              <Text variant="bodyStrong">Teste de Raciocínio Lógico</Text>
              <Text variant="caption" muted>
                Mais questões de raciocínio e simulado com tempo
              </Text>
            </View>
            <Icon name="chevron" color={palette.ink} />
          </Card>
        </Pressable>
      </ScrollView>

      <View style={styles.footer}>
        {wrong.length > 0 && (
          <Button
            label={wrong.length === 1 ? 'Revisar o erro' : `Revisar os ${wrong.length} erros`}
            kind="outline"
            onPress={() => {
              track('review_open', { wrong: wrong.length });
              router.push({ pathname: '/revisao', params: { ids: wrong.join(',') } });
            }}
          />
        )}
        {canUnlockFullReview && (
          <Button
            label="Ver todas as questões com explicação (vídeo)"
            kind="outline"
            onPress={() =>
              showRewarded(() => {
                track('full_review_unlock', { total: all.length });
                router.push({ pathname: '/revisao', params: { ids: all.join(',') } });
              })
            }
          />
        )}
        <Button
          label="Continuar"
          onPress={() => {
            if (!reviewAsked.current) maybeShowInterstitial();
            router.replace('/');
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 16 },
  hero: { alignItems: 'center', gap: 8, paddingTop: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  promo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  footer: { paddingHorizontal: 20, paddingBottom: 16, gap: 10 },
});
