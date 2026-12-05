import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useTheme } from './theme';

const communityIconNames = new Set([
  'wallet-outline',
  'credit-card-outline',
  'credit-card-settings',
]);

export function Icon({
  name,
  size = 24,
  color,
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  const theme = useTheme();
  const iconColor = color ?? theme.colors.onPrimarySoft;
  if (communityIconNames.has(name)) {
    return (
      <MaterialCommunityIcons
        name={name as keyof typeof MaterialCommunityIcons.glyphMap}
        size={size}
        color={iconColor}
      />
    );
  }
  return (
    <MaterialIcons
      name={name as keyof typeof MaterialIcons.glyphMap}
      size={size}
      color={iconColor}
    />
  );
}
