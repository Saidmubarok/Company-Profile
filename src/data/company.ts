import type { LocalizedText } from './tour/schema';

/**
 * TIER 1 ONLY — verified directly from https://www.lotusindah.co.id/
 * Secondary/unverified data (e.g. 1989 founding, Tolaram Group, Surabaya origin,
 * 2015 relocation, 125,767 m² land area) is intentionally excluded per user approval.
 */
export const companyInfo = {
  legalName: 'PT Lotus Indah Textile Industries',
  shortName: 'Lotus Indah Textile',
  websiteUrl: 'https://www.lotusindah.co.id/',
  address: 'Jl. Raya Nganjuk - Kertosono, Ds. Kedungsoko, Kec. Sukomoro, Kab. Nganjuk, Jawa Timur 64481, Indonesia',
  phones: ['+62 358-3550093', '+62 358-3550095'],
  email: 'litingn@lotusindah.co.id',
  verifiedModernizationYear: '2002',
  certifications: [
    { name: 'ISO 9001:2015', scope: { id: 'Sistem Manajemen Mutu', en: 'Quality Management System' } },
    { name: 'ISO 14001:2015', scope: { id: 'Sistem Manajemen Lingkungan', en: 'Environmental Management System' } },
    { name: 'OEKO-TEX® Standard 100', scope: { id: 'Test Report 55041', en: 'Test Report 55041' } },
  ],
  productCategories: [
    'Single Yarn',
    'Double Yarn',
    'Dyed Yarn',
    'Multifold Yarn',
    'OpenEnd Yarn',
    'Other Yarn',
  ],
  tagline: {
    id: 'Prototype Tur Virtual Pabrik 360° Interaktif',
    en: 'Interactive 360° Factory Virtual Tour Prototype',
  } satisfies LocalizedText,
};
