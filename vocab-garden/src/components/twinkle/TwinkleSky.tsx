import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Polygon } from 'react-native-svg';
import { TWINKLE_THEME } from '../../constants/theme';

const { width, height } = Dimensions.get('window');

// 5-pointed star polygon points in a 100x100 viewBox
const FIVE_POINT_STAR_POINTS =
  '50,4 61.8,35.6 95.6,36.8 68.8,57.4 78.2,90 50,70.6 21.8,90 31.2,57.4 4.4,36.8 38.2,35.6';

// 4-pointed twinkle sparkle path in a 100x100 viewBox
const FOUR_POINT_SPARKLE_PATH =
  'M50 2 C54 34, 66 46, 98 50 C66 54, 54 66, 50 98 C46 66, 34 54, 2 50 C34 46, 46 34, 50 2 Z';

interface StarConfig {
  id: number;
  top: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  color: string;
  shape: 'four' | 'five';
  rotation: number;
}

const StarParticle: React.FC<{ star: StarConfig }> = ({ star }) => {
  const anim = useRef(new Animated.Value(0.25)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(star.delay),
        Animated.timing(anim, {
          toValue: 1,
          duration: star.duration,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0.2,
          duration: star.duration,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [anim, star.delay, star.duration]);

  const scale = anim.interpolate({
    inputRange: [0.2, 1],
    outputRange: [0.75, 1.3],
  });

  return (
    <Animated.View
      style={[
        styles.star,
        {
          top: star.top,
          left: star.left,
          width: star.size,
          height: star.size,
          opacity: anim,
          transform: [{ rotate: `${star.rotation}deg` }, { scale }],
        },
      ]}
    >
      <Svg width={star.size} height={star.size} viewBox="0 0 100 100">
        {star.shape === 'four' ? (
          <Path d={FOUR_POINT_SPARKLE_PATH} fill={star.color} />
        ) : (
          <Polygon points={FIVE_POINT_STAR_POINTS} fill={star.color} />
        )}
      </Svg>
    </Animated.View>
  );
};

interface GiantStarMotifProps {
  size: number;
  color: string;
  opacity: number;
  shape: 'four' | 'five';
  rotation: number;
  style: object;
}

const GiantStarMotif: React.FC<GiantStarMotifProps> = ({
  size,
  color,
  opacity,
  shape,
  rotation,
  style,
}) => (
  <View
    style={[
      styles.giantStarWrap,
      {
        width: size,
        height: size,
        opacity,
        transform: [{ rotate: `${rotation}deg` }],
      },
      style,
    ]}
  >
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {shape === 'four' ? (
        <Path
          d={FOUR_POINT_SPARKLE_PATH}
          fill={color}
          fillOpacity={0.78}
          stroke={color}
          strokeWidth={1.2}
          strokeOpacity={0.95}
        />
      ) : (
        <Polygon
          points={FIVE_POINT_STAR_POINTS}
          fill={color}
          fillOpacity={0.78}
          stroke={color}
          strokeWidth={1.2}
          strokeOpacity={0.95}
        />
      )}
    </Svg>
  </View>
);

export const TwinkleSky: React.FC = () => {
  const stars = useMemo<StarConfig[]>(() => {
    const palette = ['#FDE047', '#FFFFFF', '#C084FC', '#38BDF8', '#6EE7B7'];
    return Array.from({ length: 34 }, (_, idx) => {
      const seedA = ((idx * 73 + 19) % 97) / 97;
      const seedB = ((idx * 41 + 31) % 89) / 89;
      return {
        id: idx,
        top: seedA * (height * 0.88),
        left: seedB * (width - 20) + 6,
        size: idx % 5 === 0 ? 15 : idx % 2 === 0 ? 11 : 8,
        duration: 1400 + (idx % 6) * 450,
        delay: (idx % 8) * 260,
        color: palette[idx % palette.length],
        shape: idx % 3 === 0 ? 'five' : 'four',
        rotation: (idx * 17) % 36,
      };
    });
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={TWINKLE_THEME.sky.gradient}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient Star-Shaped Celestial Patterns (replacing circular shapes) */}
      <GiantStarMotif
        size={width * 0.72}
        color={TWINKLE_THEME.sky.nebulaPurple}
        opacity={0.14}
        shape="four"
        rotation={-14}
        style={styles.motifTopRight}
      />
      <GiantStarMotif
        size={width * 0.68}
        color={TWINKLE_THEME.sky.nebulaCyan}
        opacity={0.12}
        shape="five"
        rotation={18}
        style={styles.motifMidLeft}
      />
      <GiantStarMotif
        size={width * 0.74}
        color={TWINKLE_THEME.sky.nebulaMint}
        opacity={0.12}
        shape="four"
        rotation={10}
        style={styles.motifBottomRight}
      />

      {/* Twinkling Star Particles */}
      {stars.map((star) => (
        <StarParticle key={star.id} star={star} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  giantStarWrap: {
    position: 'absolute',
  },
  motifTopRight: {
    top: -height * 0.03,
    right: -width * 0.16,
  },
  motifMidLeft: {
    top: height * 0.32,
    left: -width * 0.22,
  },
  motifBottomRight: {
    bottom: -height * 0.04,
    right: -width * 0.14,
  },
  star: {
    position: 'absolute',
  },
});
