import { WiFiConfig, ContactConfig, SMSConfig, EmailConfig, PhoneConfig } from './types';
import QRCode from 'qrcode';

export function formatWiFiValue(config: WiFiConfig): string {
  const ssid = escapeSpecialChars(config.ssid);
  const password = escapeSpecialChars(config.password || '');
  const hiddenStr = config.hidden ? 'H:true;' : '';
  return `WIFI:S:${ssid};T:${config.encryption};P:${password};${hiddenStr};`;
}

function escapeSpecialChars(str: string): string {
  // Escapes backslash, semicolon, comma, and colon for WiFi payload
  return str.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/:/g, '\\:');
}

export function formatContactValue(config: ContactConfig): string {
  const parts = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${config.lastName || ''};${config.firstName || ''};;;`,
    `FN:${config.firstName || ''} ${config.lastName || ''}`.trim(),
  ];

  if (config.organization) {
    parts.push(`ORG:${config.organization}`);
  }
  if (config.title) {
    parts.push(`TITLE:${config.title}`);
  }
  if (config.phone) {
    parts.push(`TEL;TYPE=CELL:${config.phone}`);
  }
  if (config.email) {
    parts.push(`EMAIL;TYPE=PREF,INTERNET:${config.email}`);
  }
  if (config.url) {
    parts.push(`URL:${config.url}`);
  }
  if (config.address) {
    parts.push(`ADR:;;${config.address};;;;`);
  }

  parts.push('END:VCARD');
  return parts.join('\n');
}

export function formatSMSValue(config: SMSConfig): string {
  return `SMSTO:${config.phone}:${config.message || ''}`;
}

export function formatEmailValue(config: EmailConfig): string {
  const subject = encodeURIComponent(config.subject || '');
  const body = encodeURIComponent(config.body || '');
  return `mailto:${config.email}?subject=${subject}&body=${body}`;
}

export function formatPhoneValue(config: PhoneConfig): string {
  return `tel:${config.phone}`;
}

export async function generateQRToCanvas(
  canvas: HTMLCanvasElement,
  value: string,
  options: {
    fgColor: string;
    bgColor: string;
    errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
    margin: number;
    size: number;
    logoUrl: string | null;
    logoSize: number;
    logoPadding: number;
  }
): Promise<void> {
  const { fgColor, bgColor, errorCorrectionLevel, margin, size, logoUrl, logoSize, logoPadding } = options;

  await QRCode.toCanvas(canvas, value, {
    errorCorrectionLevel,
    margin,
    width: size,
    color: {
      dark: fgColor,
      light: bgColor,
    },
  });

  if (logoUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      // Only set crossOrigin if it is an external URL, not a base64 DataURL
      if (!logoUrl.startsWith('data:')) {
        img.crossOrigin = 'anonymous';
      }
      img.src = logoUrl;
      img.onload = () => {
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve();
          return;
        }

        const logoWidth = (size * logoSize) / 100;
        const logoHeight = (size * logoSize) / 100;
        const x = (size - logoWidth) / 2;
        const y = (size - logoHeight) / 2;

        if (logoPadding > 0) {
          ctx.fillStyle = bgColor;
          ctx.fillRect(
            x - logoPadding,
            y - logoPadding,
            logoWidth + logoPadding * 2,
            logoHeight + logoPadding * 2
          );
        }

        // Clip/Draw circular or rounded logo if desired, or simple square
        ctx.drawImage(img, x, y, logoWidth, logoHeight);
        resolve();
      };
      img.onerror = () => {
        // Fallback: If image fails to load, resolve anyway to avoid hanging
        console.warn('Failed to load logo image for QR overlay.');
        resolve();
      };
    });
  }
}

export async function generateQRSVGString(
  value: string,
  options: {
    fgColor: string;
    bgColor: string;
    errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
    margin: number;
    size: number;
    logoUrl: string | null;
    logoSize: number;
  }
): Promise<string> {
  const { fgColor, bgColor, errorCorrectionLevel, margin, size, logoUrl, logoSize } = options;

  let svgString = await QRCode.toString(value, {
    type: 'svg',
    errorCorrectionLevel,
    margin,
    width: size,
    color: {
      dark: fgColor,
      light: bgColor,
    },
  });

  // If there's a logo, we can optionally embed it into the SVG!
  // This is highly professional. Let's add an SVG image node inside the SVG before the closing </svg> tag.
  if (logoUrl) {
    const logoWidth = (size * logoSize) / 100;
    const logoHeight = (size * logoSize) / 100;
    const x = (size - logoWidth) / 2;
    const y = (size - logoHeight) / 2;

    const logoNode = `
      <rect x="${x - 4}" y="${y - 4}" width="${logoWidth + 8}" height="${logoHeight + 8}" fill="${bgColor}" />
      <image href="${logoUrl}" x="${x}" y="${y}" width="${logoWidth}" height="${logoHeight}" />
    `;
    svgString = svgString.replace('</svg>', `${logoNode}</svg>`);
  }

  return svgString;
}
