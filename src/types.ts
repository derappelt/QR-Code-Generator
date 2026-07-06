export type QRType = 'url' | 'wifi' | 'contact' | 'sms' | 'email' | 'phone' | 'text';

export interface WiFiConfig {
  ssid: string;
  password?: string;
  encryption: 'WEP' | 'WPA' | 'nopass';
  hidden: boolean;
}

export interface ContactConfig {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  organization?: string;
  title?: string;
  url?: string;
  address?: string;
}

export interface SMSConfig {
  phone: string;
  message: string;
}

export interface EmailConfig {
  email: string;
  subject: string;
  body: string;
}

export interface PhoneConfig {
  phone: string;
}

export interface QRConfig {
  type: QRType;
  value: string;
  fgColor: string;
  bgColor: string;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  margin: number;
  size: number;
  logoUrl: string | null;
  logoSize: number; // percentage, e.g. 20
  logoPadding: number; // margin/padding around the logo in px
}

export interface HistoryItem {
  id: string;
  title: string;
  type: QRType;
  value: string;
  timestamp: number;
  config: Omit<QRConfig, 'value' | 'type'>;
  structuredData?: any;
}

export const PRESET_LOGOS = [
  { name: 'None', value: null },
  { name: 'Google', value: 'https://www.google.com/favicon.ico' },
  { name: 'GitHub', value: 'https://github.githubassets.com/favicons/favicon.png' },
  { name: 'YouTube', value: 'https://www.youtube.com/favicon.ico' },
  { name: 'Instagram', value: 'https://www.instagram.com/static/images/ico/favicon.ico/36b30cf2c901.ico' }
];
