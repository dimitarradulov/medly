import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { type SFSymbol, SymbolView, type SymbolWeight } from 'expo-symbols';
import type { ComponentProps } from 'react';
import type { ColorValue, OpaqueColorValue } from 'react-native';

export interface PlatformIconProps {
  sf: SFSymbol;
  md: ComponentProps<typeof MaterialIcons>['name'];
  size?: number;
  color: ColorValue;
  weight?: SymbolWeight;
}

export function PlatformIcon({ sf, md, size = 20, color, weight = 'regular' }: PlatformIconProps) {
  if (process.env.EXPO_OS === 'ios') {
    return (
      <SymbolView
        name={sf}
        tintColor={color as string}
        size={size}
        weight={weight}
        resizeMode="scaleAspectFit"
      />
    );
  }

  return <MaterialIcons name={md} size={size} color={color as string | OpaqueColorValue} />;
}
