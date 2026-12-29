import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
  type GlassStyle,
} from 'expo-glass-effect';
import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme/colors';

export interface GlassSurfaceProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  glassStyle?: GlassStyle;
  isInteractive?: boolean;
  testID?: string;
}

function isGlassSupported() {
  return process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
}

export function GlassSurface({
  children,
  style,
  glassStyle = 'regular',
  isInteractive = false,
  testID,
}: GlassSurfaceProps) {
  const [reduceTransparency, setReduceTransparency] = useState(false);

  useEffect(() => {
    let isMounted = true;

    AccessibilityInfo.isReduceTransparencyEnabled()
      .then((enabled) => {
        if (isMounted) setReduceTransparency(enabled);
      })
      .catch(() => {});

    const subscription = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      (enabled) => {
        setReduceTransparency(enabled);
      }
    );

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);

  if (isGlassSupported() && !reduceTransparency) {
    return (
      <GlassView
        glassEffectStyle={glassStyle}
        isInteractive={isInteractive}
        style={style}
        testID={testID}
      >
        {children}
      </GlassView>
    );
  }

  return (
    <View
      testID={testID}
      style={[
        {
          backgroundColor: colors.secondarySystemGroupedBackground,
          borderRadius: 24,
          borderCurve: 'continuous',
          borderWidth: 0.5,
          borderColor: colors.separator,
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.06)',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
