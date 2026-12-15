import React from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../design-system';
import { VerticalGradient } from './gradients';

/**
 * Ilustrações locais da app (`frontend/image/`). São silhuetas com alfa, por
 * isso podem ser tingidas com os tokens da paleta sem perder qualidade.
 */
const ART = {
  branch: require('../../image/ramo.png'),
  foliage: require('../../image/comida.png'),
  dryLeaves: require('../../image/folhas-secas.png'),
  perched: require('../../image/aves.png'),
  perchedAlt: require('../../image/aves (1).png'),
  perchedSmall: require('../../image/aves (2).png'),
  gull: require('../../image/gaivota-voando-em-forma - Cópia.png'),
  glider: require('../../image/forma-de-passaro-grande-voando - Cópia.png'),
  heron: require('../../image/forma-de-passaro-garca-voando - Cópia.png'),
  turaco: require('../../assets/turaco.jpg'),
};

export type NatureVariant = 'home' | 'page' | 'auth' | 'plain';

/**
 * Fundo "Campo vivo": papel quente com camadas muito contidas de vegetação e
 * aves em silhueta. Reproduz a composição de `Olondjila-App/assets/nature-bg.svg`
 * com camadas estáticas — sem partículas, shaders ou animação contínua.
 *
 * A versão editorial reduz as opacidades e concentra a luz num único canto,
 * para que o conteúdo seja sempre o protagonista.
 */
export function NatureScene({ variant = 'page' }: { variant?: NatureVariant }) {
  if (variant === 'plain') return null;
  const quiet = variant === 'auth';
  const density = variant === 'home' ? 1 : 0.82;

  return (
    <View pointerEvents="none" style={styles.scene}>
      {/* Papel em camadas suaves (marfim → superfície → areia subtil). */}
      <VerticalGradient colors={[colors.surface, colors.background, colors.paperDeep]} steps={14} />

      {/* Luz orgânica quente num único canto superior direito. */}
      <View style={styles.sunGlow} />
      <View style={styles.sunGlowInner} />

      {/* Brilho musgoso em canto inferior esquerdo, quase imperceptível. */}
      <View style={styles.mossGlow} />

      {/* Ramos superiores e inferiores (tingidos com musgo). */}
      <Image
        source={ART.branch}
        resizeMode="contain"
        style={[styles.branchTop, { opacity: (quiet ? 0.05 : 0.08) * density }]}
        tintColor={colors.moss}
      />
      <Image
        source={ART.branch}
        resizeMode="contain"
        style={[styles.branchBottom, { opacity: (quiet ? 0.04 : 0.07) * density }]}
        tintColor={colors.moss}
      />

      {/* Folhagem e folhas secas (áurea e dourada), discretas. */}
      <Image
        source={ART.foliage}
        resizeMode="contain"
        style={[styles.foliage, { opacity: quiet ? 0.04 : 0.07 }]}
        tintColor={colors.forestRaised}
      />
      <Image
        source={ART.dryLeaves}
        resizeMode="contain"
        style={[styles.dryLeaves, { opacity: quiet ? 0.04 : 0.06 }]}
        tintColor={colors.brass}
      />

      {/* Silhuetas de aves em voo e pousadas, distribuídas com coesão. */}
      <Image
        source={ART.perchedSmall}
        resizeMode="contain"
        style={[styles.perched, { opacity: quiet ? 0.05 : 0.08 }]}
        tintColor={colors.forest}
      />
      <Image
        source={ART.gull}
        resizeMode="contain"
        style={[styles.flockOne, { opacity: quiet ? 0.04 : 0.07 }]}
        tintColor={colors.terra}
      />
      <Image
        source={ART.glider}
        resizeMode="contain"
        style={[styles.flockTwo, { opacity: quiet ? 0.04 : 0.06 }]}
        tintColor={colors.forestRaised}
      />
      {variant === 'home' ? (
        <Image
          source={ART.heron}
          resizeMode="contain"
          style={[styles.flockThree, { opacity: 0.06 }]}
          tintColor={colors.moss}
        />
      ) : null}
    </View>
  );
}

/**
 * Camada de ambiente do cabeçalho: gradiente floresta profundo, luz de latão
 * suave e vegetação em silhueta clara. `photo` acrescenta uma fotografia real
 * da ave nacional a baixa opacidade, sob um véu verde, para dar profundidade
 * de habitat sem competir com o texto.
 */
export function HeroScene({ style, photo = false }: { style?: StyleProp<ViewStyle>; photo?: boolean }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <VerticalGradient colors={['#05150e', '#0a2418', '#123528', '#1a4634']} steps={20} />

      {photo ? (
        <>
          <Image source={ART.turaco} resizeMode="cover" style={styles.heroPhoto} />
          <VerticalGradient
            colors={['rgba(5,18,13,0.74)', 'rgba(6,22,15,0.42)', 'rgba(5,18,13,0.82)']}
            steps={16}
          />
        </>
      ) : null}

      {/* Sol de latão, num único canto. */}
      <View style={[styles.sun, styles.sunOuter]} />
      <View style={[styles.sun, styles.sunInner]} />
      <View style={styles.heroMossGlow} />

      <Image source={ART.branch} resizeMode="contain" style={styles.heroBranch} tintColor="#7fa363" />
      <Image source={ART.gull} resizeMode="contain" style={styles.heroBirdOne} tintColor="#f6e7c5" />
      <Image source={ART.heron} resizeMode="contain" style={styles.heroBirdTwo} tintColor="#f6e7c5" />
      <Image source={ART.foliage} resizeMode="contain" style={styles.heroFoliage} tintColor="#9ab27b" />

      {/* Vinheta inferior para assentar o texto e a navegação. */}
      <VerticalGradient
        colors={['rgba(4,15,10,0)', 'rgba(4,15,10,0.22)', 'rgba(4,15,10,0.5)']}
        steps={10}
        style={styles.heroShade}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' },
  heroPhoto: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
    opacity: 0.4,
  },
  branchTop: { position: 'absolute', top: '-3%', right: '-34%', width: '112%', height: '32%', transform: [{ rotate: '9deg' }] },
  branchBottom: { position: 'absolute', bottom: '2%', left: '-36%', width: '112%', height: '32%', transform: [{ rotate: '171deg' }] },
  foliage: { position: 'absolute', top: '40%', left: '-24%', width: '62%', height: '24%', transform: [{ rotate: '-14deg' }] },
  dryLeaves: { position: 'absolute', top: '66%', right: '-26%', width: '64%', height: '24%', transform: [{ rotate: '16deg' }] },
  perched: { position: 'absolute', top: '47%', right: '3%', width: '17%', height: '11%', transform: [{ rotate: '-4deg' }] },
  flockOne: { position: 'absolute', top: '57%', left: '10%', width: '19%', height: '10%', transform: [{ rotate: '-7deg' }] },
  flockTwo: { position: 'absolute', top: '76%', left: '46%', width: '22%', height: '12%', transform: [{ rotate: '6deg' }] },
  flockThree: { position: 'absolute', top: '88%', right: '12%', width: '18%', height: '9%', transform: [{ rotate: '-10deg' }] },
  sun: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(233,190,120,0.12)' },
  sunOuter: { top: -120, right: -108, width: 304, height: 304 },
  sunInner: { top: -58, right: -46, width: 172, height: 172, backgroundColor: 'rgba(233,190,120,0.14)' },
  mossGlow: {
    position: 'absolute',
    bottom: -100,
    left: -84,
    width: 264,
    height: 264,
    borderRadius: 999,
    backgroundColor: 'rgba(109,138,77,0.1)',
  },
  heroMossGlow: {
    position: 'absolute',
    bottom: -110,
    left: -90,
    width: 300,
    height: 300,
    borderRadius: 999,
    backgroundColor: 'rgba(122,160,88,0.1)',
  },
  heroBranch: {
    position: 'absolute',
    top: '-26%',
    right: '-24%',
    width: '86%',
    height: '52%',
    opacity: 0.2,
    transform: [{ rotate: '-6deg' }],
  },
  heroBirdOne: { position: 'absolute', top: '15%', left: '13%', width: '21%', height: '8%', opacity: 0.14, transform: [{ rotate: '-8deg' }] },
  heroBirdTwo: { position: 'absolute', top: '37%', right: '9%', width: '19%', height: '7%', opacity: 0.11, transform: [{ rotate: '5deg' }] },
  heroFoliage: { position: 'absolute', bottom: '-10%', left: '-16%', width: '50%', height: '38%', opacity: 0.12, transform: [{ rotate: '12deg' }] },
  heroShade: { top: '62%', height: '38%' },

  sunGlow: {
    position: 'absolute',
    top: -140,
    right: -130,
    width: 340,
    height: 340,
    borderRadius: 999,
    backgroundColor: 'rgba(233,190,120,0.09)',
  },
  sunGlowInner: {
    position: 'absolute',
    top: -70,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 999,
    backgroundColor: 'rgba(233,190,120,0.05)',
  },
});
