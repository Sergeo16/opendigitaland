'use client';

import type { ComponentType } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  Phone,
  Linkedin,
  MapPin,
  Send,
  MessageSquare,
} from 'lucide-react';

import { useLanguage } from '@/context/LanguageProvider';

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}
import Link from 'next/link';

type ContactData = {
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  linkedin: string | null;
  address: string | null;
  emailVisible: boolean;
  phoneVisible: boolean;
  whatsappVisible: boolean;
  linkedinVisible: boolean;
  addressVisible: boolean;
};

function formatWhatsAppNumber(num: string): string {
  const cleaned = num.replace(/\D/g, '');
  return cleaned.startsWith('0') ? '33' + cleaned.slice(1) : cleaned;
}

export default function ContactSection({ contact }: { contact: ContactData }) {
  const { t } = useLanguage();

  const channels: Array<{
    key: string;
    visible: boolean;
    href: string;
    icon: ComponentType<{ className?: string }>;
    label: string;
    value: string;
  }> = [];

  if (contact.emailVisible && contact.email) {
    channels.push({
      key: 'email',
      visible: true,
      href: `mailto:${contact.email}`,
      icon: Mail,
      label: t('contact.email'),
      value: contact.email,
    });
  }
  if (contact.phoneVisible && contact.phone) {
    channels.push({
      key: 'phone',
      visible: true,
      href: `tel:${contact.phone.replace(/\s/g, '')}`,
      icon: Phone,
      label: t('contact.phone'),
      value: contact.phone,
    });
  }
  if (contact.whatsappVisible && contact.whatsapp) {
    const waNum = formatWhatsAppNumber(contact.whatsapp);
    channels.push({
      key: 'whatsapp',
      visible: true,
      href: `https://wa.me/${waNum}`,
      icon: WhatsAppIcon,
      label: t('contact.whatsapp'),
      value: contact.whatsapp,
    });
  }
  if (contact.linkedinVisible && contact.linkedin) {
    channels.push({
      key: 'linkedin',
      visible: true,
      href: contact.linkedin.startsWith('http') ? contact.linkedin : `https://${contact.linkedin}`,
      icon: Linkedin,
      label: t('contact.linkedin'),
      value: contact.linkedin,
    });
  }
  if (contact.addressVisible && contact.address) {
    channels.push({
      key: 'address',
      visible: true,
      href: `https://maps.google.com/?q=${encodeURIComponent(contact.address)}`,
      icon: MapPin,
      label: t('contact.address'),
      value: contact.address,
    });
  }

  if (channels.length === 0) return null;

  return (
    <section id="contact" className="py-20 bg-gradient-to-br from-secondary/5 via-base-100 to-primary/5">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
            <MessageSquare className="w-4 h-4" />
            <span className="text-sm font-medium">{t('contact.badge')}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">{t('contact.title')}</h2>
          <p className="text-xl text-base-content/70 max-w-2xl mx-auto">
            {t('contact.subtitle')}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-col md:flex-row flex-wrap justify-center gap-6"
        >
          {channels.map((ch, i) => (
            <a
              key={ch.key}
              href={ch.href}
              target={ch.key === 'email' || ch.key === 'phone' ? '_self' : '_blank'}
              rel={ch.key === 'email' || ch.key === 'phone' ? undefined : 'noopener noreferrer'}
              className="card bg-base-100 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex-1 min-w-[200px] max-w-sm"
            >
              <div className="card-body items-center text-center">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-2">
                  <ch.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold">{ch.label}</h3>
                <p className="text-sm text-base-content/70 break-all">{ch.value}</p>
                <span className="text-primary text-sm font-medium flex items-center gap-1 mt-2">
                  <Send className="w-4 h-4" />
                  {t('contact.contactVia')}
                </span>
              </div>
            </a>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Link href="/submit" className="btn btn-primary btn-lg gap-2">
            {t('contact.submitNeed')}
            <Send className="w-5 h-5" />
          </Link>
          <p className="text-sm text-base-content/60 mt-4">
            {t('contact.orDescribe')}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
