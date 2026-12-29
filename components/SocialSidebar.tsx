'use client';

import { usePageContact } from '@/components/catalog/PageInquiry';
import Image from 'next/image';
import { trackEvent } from '@/components/GoogleAnalytics';
import { site } from '@/lib/site';

export default function SocialSidebar({ locale = 'en' }: { locale?: 'en' | 'fr' }) {
  const page = usePageContact(locale);
  const isFrench = locale === 'fr';
  const frenchWhatsAppUrl = `${site.whatsappUrl}?text=${encodeURIComponent(
    'Bonjour CalinMeters,\n\nPays :\nEntreprise :\nProduit recherché :\nQuantité estimée :\nApplication :\nCommunication requise :\nDélai du projet :',
  )}`;
  return (
    <nav aria-label={isFrench ? 'Contacts et réseaux sociaux' : 'Contact and social links'}
      className="fixed right-0 top-1/2 z-50 hidden -translate-y-1/2 transform flex-col gap-0 xl:flex">
      {/* WhatsApp */}
      <a
        href={page.whatsapp ?? (isFrench ? frenchWhatsAppUrl : site.whatsappUrl)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={isFrench ? 'Contacter CalinMeters sur WhatsApp' : 'Contact CalinMeters on WhatsApp'}
        className="bg-green-500 hover:bg-green-600 text-white p-3 flex items-center justify-center transition-all duration-300 hover:scale-110 cursor-pointer"
        title="WhatsApp"
        onClick={() => trackEvent(isFrench ? 'fr_whatsapp_click' : 'whatsapp_click', {
          interface_language: locale,
          source_context: 'sidebar', ...page.fields,
          source_page: window.location.pathname,
        })}
      >
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      </a>

      {/* WeChat */}
      <div className="relative group">
        <button
          type="button"
          className="bg-green-600 hover:bg-green-700 text-white p-3 flex items-center justify-center transition-all duration-300 cursor-pointer"
          title="WeChat"
          aria-label={isFrench ? 'Code QR WeChat' : 'WeChat QR Code'}
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 01.213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 00.167-.054l1.903-1.114a.864.864 0 01.717-.098 10.16 10.16 0 002.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 01-1.162 1.178A1.17 1.17 0 014.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 01-1.162 1.178 1.17 1.17 0 01-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 01.598.082l1.584.926a.272.272 0 00.14.045c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 01-.023-.156.49.49 0 01.201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.134-.007-.268-.008-.407-.032zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 01-.969.983.976.976 0 01-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 01-.969.983.976.976 0 01-.969-.983c0-.542.434-.982.969-.982z" />
          </svg>
        </button>
        <div className="pointer-events-none absolute right-full top-1/2 mr-3 w-56 origin-right -translate-y-1/2 translate-x-3 scale-95 overflow-hidden rounded-lg bg-white opacity-0 shadow-xl ring-1 ring-black/5 transition-all duration-300 ease-out group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:scale-100 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-x-0 group-focus-within:scale-100 group-focus-within:opacity-100">
          <div className="p-4 text-center">
            <div className="mb-3 text-sm font-semibold text-gray-800">{isFrench ? 'Scanner le code QR WeChat' : 'Scan WeChat QR Code'}</div>
            <Image
              src="/wechat-qrcode.jpg"
              alt={isFrench ? 'Code QR WeChat' : 'WeChat QR Code'}
              width={176}
              height={176}
              className="mx-auto h-44 w-44 object-contain"
            />
            <div className="mt-2 text-xs text-gray-500">{isFrench ? 'Ajoutez-moi sur WeChat' : 'Add me on WeChat'}</div>
          </div>
        </div>
      </div>

      {/* Email */}
      <div className="relative group">
        <a
          href={page.email ?? `mailto:${site.email}`}
          aria-label={`Email ${site.email}`}
          className="bg-red-500 hover:bg-red-600 text-white p-3 flex items-center justify-center transition-all duration-300 cursor-pointer"
          title="Email"
          onClick={() => trackEvent(isFrench ? 'fr_email_click' : 'email_click', {
            interface_language: locale,
            source_context: 'sidebar', ...page.fields,
            source_page: window.location.pathname,
          })}
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
          </svg>
        </a>
        <div className="absolute right-full top-1/2 transform -translate-y-1/2 mr-2 bg-white text-gray-800 px-4 py-2 rounded-lg shadow-xl whitespace-nowrap transition-all duration-300 scale-x-0 origin-right group-hover:scale-x-100">
          {site.email}
        </div>
      </div>

      {/* LinkedIn */}
      <a
        href="https://www.linkedin.com/in/qiscott/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={isFrench ? 'Voir le profil LinkedIn de Scott Qi' : 'View Scott Qi on LinkedIn'}
        className="bg-blue-600 hover:bg-blue-700 text-white p-3 flex items-center justify-center transition-all duration-300 hover:scale-110 cursor-pointer"
        title="LinkedIn"
      >
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      </a>
    </nav>
  );
}
