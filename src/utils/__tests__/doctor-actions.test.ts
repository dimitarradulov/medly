import { buildAddressMapsUrls, buildDoctorActionUrl } from '@/utils/doctor-actions';

describe('doctor-actions', () => {
  describe('buildDoctorActionUrl', () => {
    it('builds a tel: URL for phone numbers stripping formatting characters', () => {
      expect(buildDoctorActionUrl('phone', ' +359 (88) 123-4567 ')).toEqual({
        primaryUrl: 'tel:+359881234567',
      });
      expect(buildDoctorActionUrl('phone', '0888 123 456')).toEqual({
        primaryUrl: 'tel:0888123456',
      });
    });

    it('normalizes URLs for website and superdoc actions', () => {
      expect(buildDoctorActionUrl('website', 'clinic.bg/book')).toEqual({
        primaryUrl: 'https://clinic.bg/book',
      });
      expect(buildDoctorActionUrl('superdoc', 'https://superdoc.bg/lekar/ivan')).toEqual({
        primaryUrl: 'https://superdoc.bg/lekar/ivan',
      });
    });

    it('builds a viber deep link with a tel: fallback', () => {
      expect(buildDoctorActionUrl('viber', '+359 888 111 222')).toEqual({
        primaryUrl: 'viber://chat?number=%2B359888111222',
        fallbackUrl: 'tel:+359888111222',
      });
    });

    it('builds a whatsapp wa.me link with digits only', () => {
      expect(buildDoctorActionUrl('whatsapp', '+359 (888) 555-666')).toEqual({
        primaryUrl: 'https://wa.me/359888555666',
      });
    });
  });

  describe('buildAddressMapsUrls', () => {
    const address = 'ул. „Солунска“ 41, София';
    const encoded = encodeURIComponent(address);

    it('prefers Apple Maps with Google Maps fallback on iOS', () => {
      expect(buildAddressMapsUrls(address, 'ios')).toEqual({
        primaryUrl: `maps://?q=${encoded}`,
        fallbackUrl: `https://maps.google.com/?q=${encoded}`,
      });
    });

    it('uses Google Maps directly on non-iOS platforms', () => {
      expect(buildAddressMapsUrls(address, 'android')).toEqual({
        primaryUrl: `https://maps.google.com/?q=${encoded}`,
      });
      expect(buildAddressMapsUrls(address, 'web')).toEqual({
        primaryUrl: `https://maps.google.com/?q=${encoded}`,
      });
    });
  });
});
