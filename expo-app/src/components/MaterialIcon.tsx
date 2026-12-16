import React from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { StyleProp, TextStyle } from 'react-native';

export type MaptrixIconName =
  | 'shield_person'
  | 'open_in_full'
  | 'contact_emergency'
  | 'satellite_alt'
  | 'gps_off'
  | 'notifications_active'
  | 'north_east'
  | 'directions_car'
  | 'check_circle'
  | 'radio_button_unchecked'
  | 'arrow_forward'
  | 'arrow_back'
  | 'play_arrow'
  | 'stop'
  | 'my_location'
  | 'verified_user'
  | 'verified'
  | 'chevron_right'
  | 'light_mode'
  | 'dark_mode'
  | 'swap_horiz'
  | 'sos'
  | 'settings'
  | 'dashboard'
  | 'navigation'
  | 'history'
  | 'person'
  | 'circle'
  | 'add'
  | 'remove'
  | 'warning'
  | 'sms'
  | 'info'
  | 'map'
  | 'call'
  | 'sensors'
  | 'check'
  | 'tune';

type GlyphName = React.ComponentProps<typeof MaterialIcons>['name'];

const ICON_MAP: Record<MaptrixIconName, GlyphName> = {
  shield_person: 'shield',
  open_in_full: 'fullscreen',
  contact_emergency: 'contacts',
  satellite_alt: 'gps-fixed',
  gps_off: 'gps-off',
  notifications_active: 'notifications-active',
  north_east: 'north-east',
  directions_car: 'directions-car',
  check_circle: 'check-circle',
  radio_button_unchecked: 'radio-button-unchecked',
  arrow_forward: 'arrow-forward',
  arrow_back: 'arrow-back',
  play_arrow: 'play-arrow',
  stop: 'stop',
  my_location: 'my-location',
  verified_user: 'verified-user',
  verified: 'verified',
  chevron_right: 'chevron-right',
  light_mode: 'light-mode',
  dark_mode: 'dark-mode',
  swap_horiz: 'swap-horiz',
  sos: 'emergency',
  settings: 'settings',
  dashboard: 'dashboard',
  navigation: 'navigation',
  history: 'history',
  person: 'person',
  circle: 'circle',
  add: 'add',
  remove: 'remove',
  warning: 'warning',
  sms: 'sms',
  info: 'info',
  map: 'map',
  call: 'call',
  sensors: 'sensors',
  check: 'check',
  tune: 'tune',
};

interface MaterialIconProps {
  name: MaptrixIconName;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
}

export const MaterialIcon: React.FC<MaterialIconProps> = ({
  name,
  size = 20,
  color = '#DCE2F8',
  style,
}) => {
  const glyph = ICON_MAP[name] ?? 'help-outline';
  return <MaterialIcons name={glyph} size={size} color={color} style={style} />;
};
