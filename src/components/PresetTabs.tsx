import React, { useState, useEffect } from 'react';
import { QRType, WiFiConfig, ContactConfig, SMSConfig, EmailConfig, PhoneConfig } from '../types';
import {
  Link as LinkIcon,
  Wifi,
  Contact as ContactIcon,
  MessageSquare,
  Mail,
  Phone,
  FileText,
  Eye,
  EyeOff
} from 'lucide-react';
import {
  formatWiFiValue,
  formatContactValue,
  formatSMSValue,
  formatEmailValue,
  formatPhoneValue
} from '../utils';

interface PresetTabsProps {
  activeType: QRType;
  onTypeChange: (type: QRType) => void;
  onPayloadChange: (payload: { value: string; title: string }, structuredData: any) => void;
  initialValues?: {
    url?: string;
    text?: string;
    wifi?: WiFiConfig;
    contact?: ContactConfig;
    sms?: SMSConfig;
    email?: EmailConfig;
    phone?: PhoneConfig;
  };
}

export default function PresetTabs({
  activeType,
  onTypeChange,
  onPayloadChange,
  initialValues = {}
}: PresetTabsProps) {
  // Preset individual states
  const [url, setUrl] = useState(initialValues.url || 'https://google.com');
  const [text, setText] = useState(initialValues.text || 'Hello World!');
  
  const [wifi, setWifi] = useState<WiFiConfig>(initialValues.wifi || {
    ssid: 'Home_Network',
    password: '',
    encryption: 'WPA',
    hidden: false
  });
  const [showWifiPass, setShowWifiPass] = useState(false);

  const [contact, setContact] = useState<ContactConfig>(initialValues.contact || {
    firstName: 'John',
    lastName: 'Doe',
    phone: '+15550199',
    email: 'john.doe@example.com',
    organization: '',
    title: '',
    url: '',
    address: ''
  });

  const [sms, setSms] = useState<SMSConfig>(initialValues.sms || {
    phone: '+15550199',
    message: 'Hello, please contact me!'
  });

  const [email, setEmail] = useState<EmailConfig>(initialValues.email || {
    email: 'info@example.com',
    subject: 'Inquiry',
    body: 'Hello, I wanted to ask about...'
  });

  const [phone, setPhone] = useState<PhoneConfig>(initialValues.phone || {
    phone: '+15550199'
  });

  // Re-sync states when initialValues changes (useful when loading from history)
  useEffect(() => {
    if (initialValues.url !== undefined) setUrl(initialValues.url);
    if (initialValues.text !== undefined) setText(initialValues.text);
    if (initialValues.wifi !== undefined) setWifi(initialValues.wifi);
    if (initialValues.contact !== undefined) setContact(initialValues.contact);
    if (initialValues.sms !== undefined) setSms(initialValues.sms);
    if (initialValues.email !== undefined) setEmail(initialValues.email);
    if (initialValues.phone !== undefined) setPhone(initialValues.phone);
  }, [initialValues]);

  // Handle payload changes based on active type
  useEffect(() => {
    let value = '';
    let title = '';

    switch (activeType) {
      case 'url':
        value = url;
        // Strip protocols for shorter titles
        const displayUrl = url.replace(/https?:\/\/(www\.)?/, '');
        title = displayUrl ? `Link: ${displayUrl.substring(0, 20)}${displayUrl.length > 20 ? '...' : ''}` : 'URL Link';
        break;
      case 'text':
        value = text;
        title = text ? `Text: ${text.substring(0, 18)}${text.length > 18 ? '...' : ''}` : 'Plain Text';
        break;
      case 'wifi':
        value = formatWiFiValue(wifi);
        title = wifi.ssid ? `WiFi: ${wifi.ssid}` : 'WiFi Network';
        break;
      case 'contact':
        value = formatContactValue(contact);
        const name = `${contact.firstName} ${contact.lastName}`.trim();
        title = name ? `vCard: ${name}` : 'Contact Card';
        break;
      case 'sms':
        value = formatSMSValue(sms);
        title = sms.phone ? `SMS: ${sms.phone}` : 'SMS Message';
        break;
      case 'email':
        value = formatEmailValue(email);
        title = email.email ? `Email: ${email.email}` : 'Email Message';
        break;
      case 'phone':
        value = formatPhoneValue(phone);
        title = phone.phone ? `Phone: ${phone.phone}` : 'Phone Call';
        break;
    }

    onPayloadChange({ value, title }, { url, text, wifi, contact, sms, email, phone });
  }, [activeType, url, text, wifi, contact, sms, email, phone]);

  const tabs = [
    { id: 'url', label: 'URL', icon: LinkIcon },
    { id: 'wifi', label: 'WiFi', icon: Wifi },
    { id: 'contact', label: 'vCard', icon: ContactIcon },
    { id: 'sms', label: 'SMS', icon: MessageSquare },
    { id: 'email', label: 'Email', icon: Mail },
    { id: 'phone', label: 'Phone', icon: Phone },
    { id: 'text', label: 'Text', icon: FileText },
  ] as const;

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      {/* Tab Navigation */}
      <div className="flex overflow-x-auto border-b border-slate-100 scrollbar-none bg-slate-50 p-1.5">
        <div className="flex space-x-1 p-0.5 w-full min-w-max">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            const isActive = activeType === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => onTypeChange(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-black text-white shadow-sm'
                    : 'text-slate-500 hover:text-black hover:bg-slate-100'
                }`}
              >
                <IconComponent className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inputs Section */}
      <div className="p-6 flex-1 overflow-y-auto">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-5">
          Destination Content
        </h3>

        {activeType === 'url' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="input-url" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                Website URL
              </label>
              <input
                id="input-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
              />
              <p className="mt-1.5 text-xs text-slate-400">
                Provide any valid website URL or link (including tracking links).
              </p>
            </div>
          </div>
        )}

        {activeType === 'text' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="input-text" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                Plain Text
              </label>
              <textarea
                id="input-text"
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter any standard text to encode into the QR code..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all resize-none"
              />
              <p className="mt-1.5 text-xs text-slate-400">
                Encodes raw text or custom characters directly. Keep it short for better legibility.
              </p>
            </div>
          </div>
        )}

        {activeType === 'wifi' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="input-wifi-ssid" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                Network Name (SSID)
              </label>
              <input
                id="input-wifi-ssid"
                type="text"
                value={wifi.ssid}
                onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })}
                placeholder="My Home WiFi"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
              />
            </div>

            <div>
              <label htmlFor="input-wifi-security" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                Security/Encryption
              </label>
              <select
                id="input-wifi-security"
                value={wifi.encryption}
                onChange={(e) =>
                  setWifi({ ...wifi, encryption: e.target.value as 'WPA' | 'WEP' | 'nopass' })
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all bg-white"
              >
                <option value="WPA">WPA / WPA2 (Recommended)</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Unsecured (No Password)</option>
              </select>
            </div>

            {wifi.encryption !== 'nopass' && (
              <div>
                <label htmlFor="input-wifi-pass" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                  WiFi Password
                </label>
                <div className="relative">
                  <input
                    id="input-wifi-pass"
                    type={showWifiPass ? 'text' : 'password'}
                    value={wifi.password}
                    onChange={(e) => setWifi({ ...wifi, password: e.target.value })}
                    placeholder="••••••••••••"
                    className="w-full pl-4 pr-10 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowWifiPass(!showWifiPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showWifiPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <input
                id="input-wifi-hidden"
                type="checkbox"
                checked={wifi.hidden}
                onChange={(e) => setWifi({ ...wifi, hidden: e.target.checked })}
                className="w-4 h-4 text-black border-slate-300 rounded focus:ring-black"
              />
              <label htmlFor="input-wifi-hidden" className="text-sm font-medium text-slate-600 select-none">
                This is a hidden network
              </label>
            </div>
          </div>
        )}

        {activeType === 'contact' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="input-contact-first" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                  First Name
                </label>
                <input
                  id="input-contact-first"
                  type="text"
                  value={contact.firstName}
                  onChange={(e) => setContact({ ...contact, firstName: e.target.value })}
                  placeholder="John"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
                />
              </div>
              <div>
                <label htmlFor="input-contact-last" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                  Last Name
                </label>
                <input
                  id="input-contact-last"
                  type="text"
                  value={contact.lastName}
                  onChange={(e) => setContact({ ...contact, lastName: e.target.value })}
                  placeholder="Doe"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="input-contact-phone" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                  Phone Number
                </label>
                <input
                  id="input-contact-phone"
                  type="tel"
                  value={contact.phone}
                  onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                  placeholder="+15550199"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
                />
              </div>
              <div>
                <label htmlFor="input-contact-email" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                  Email Address
                </label>
                <input
                  id="input-contact-email"
                  type="email"
                  value={contact.email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  placeholder="john@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="input-contact-org" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                  Organization
                </label>
                <input
                  id="input-contact-org"
                  type="text"
                  value={contact.organization || ''}
                  onChange={(e) => setContact({ ...contact, organization: e.target.value })}
                  placeholder="Acme Corp"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
                />
              </div>
              <div>
                <label htmlFor="input-contact-title" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                  Job Title
                </label>
                <input
                  id="input-contact-title"
                  type="text"
                  value={contact.title || ''}
                  onChange={(e) => setContact({ ...contact, title: e.target.value })}
                  placeholder="Developer"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="input-contact-url" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                Website URL
              </label>
              <input
                id="input-contact-url"
                type="url"
                value={contact.url || ''}
                onChange={(e) => setContact({ ...contact, url: e.target.value })}
                placeholder="https://johndoe.me"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
              />
            </div>

            <div>
              <label htmlFor="input-contact-address" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                Physical Address
              </label>
              <input
                id="input-contact-address"
                type="text"
                value={contact.address || ''}
                onChange={(e) => setContact({ ...contact, address: e.target.value })}
                placeholder="123 Tech Lane, San Francisco, CA"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
              />
            </div>
          </div>
        )}

        {activeType === 'sms' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="input-sms-phone" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                Recipient Phone Number
              </label>
              <input
                id="input-sms-phone"
                type="tel"
                value={sms.phone}
                onChange={(e) => setSms({ ...sms, phone: e.target.value })}
                placeholder="+15550199"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
              />
            </div>

            <div>
              <label htmlFor="input-sms-message" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                Pre-filled Message
              </label>
              <textarea
                id="input-sms-message"
                rows={3}
                value={sms.message}
                onChange={(e) => setSms({ ...sms, message: e.target.value })}
                placeholder="Hi! I am scanning your QR code to chat."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all resize-none"
              />
            </div>
          </div>
        )}

        {activeType === 'email' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="input-email-to" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                Recipient Email
              </label>
              <input
                id="input-email-to"
                type="email"
                value={email.email}
                onChange={(e) => setEmail({ ...email, email: e.target.value })}
                placeholder="recipient@example.com"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
              />
            </div>

            <div>
              <label htmlFor="input-email-subject" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                Subject Line
              </label>
              <input
                id="input-email-subject"
                type="text"
                value={email.subject}
                onChange={(e) => setEmail({ ...email, subject: e.target.value })}
                placeholder="Inquiry from QR Code"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
              />
            </div>

            <div>
              <label htmlFor="input-email-body" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                Message Body
              </label>
              <textarea
                id="input-email-body"
                rows={3}
                value={email.body}
                onChange={(e) => setEmail({ ...email, body: e.target.value })}
                placeholder="Enter email message here..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all resize-none"
              />
            </div>
          </div>
        )}

        {activeType === 'phone' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="input-phone-num" className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                Phone Number
              </label>
              <input
                id="input-phone-num"
                type="tel"
                value={phone.phone}
                onChange={(e) => setPhone({ phone: e.target.value })}
                placeholder="+15550199"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-sm transition-all"
              />
              <p className="mt-1.5 text-xs text-slate-400">
                Instantly dials this number when scanned on mobile devices.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
