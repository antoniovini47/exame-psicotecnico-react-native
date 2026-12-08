import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';
import { track } from '../analytics';
import { usePalette } from '../theme';
import { Card } from './Card';
import { Icon } from './Icon';
import { Text } from './Text';

const ESQUADRAO_URL =
  'https://play.google.com/store/apps/details?id=com.rotech.esquadraoz&referrer=utm_source%3Dexame%26utm_medium%3Dcross_promo';

export function GamePromo() {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Abrir o jogo Esquadrão Z na Play Store"
      onPress={() => {
        track('cross_promo', { target: 'esquadraoz' });
        Linking.openURL(ESQUADRAO_URL);
      }}>
      <Card style={styles.card}>
        <Image source={require('../../assets/promo/esquadrao-z.png')} style={styles.icon} />
        <View style={styles.text}>
          <Text variant="label" muted>
            Pausa no treino?
          </Text>
          <Text variant="bodyStrong">Esquadrão Z: Horda Zumbi</Text>
          <Text variant="caption" muted>
            Nosso jogo grátis de tiro contra a horda
          </Text>
        </View>
        <Icon name="chevron" color={palette.ink} />
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 48, height: 48, borderRadius: 12 },
  text: { flex: 1, gap: 2 },
});
