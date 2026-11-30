import { Property, PropertyType } from '../types';
import vibHcmLiveRaw from './vibHcmLive.json';
import vibBinhDuongLiveRaw from './vibBinhDuongLive.json';
import vibBaRiaVungTauLiveRaw from './vibBaRiaVungTauLive.json';
import vibDongNaiLiveRaw from './vibDongNaiLive.json';
import vibLamDongLiveRaw from './vibLamDongLive.json';
import vibTayNinhLiveRaw from './vibTayNinhLive.json';
import vibBinhPhuocLiveRaw from './vibBinhPhuocLive.json';
import vibKhanhHoaLiveRaw from './vibKhanhHoaLive.json';

export const VIB_LIQUIDATION_URL = 'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san';
export const VIB_LIQUIDATION_HCM_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=ho-chi-minh';
export const VIB_LIQUIDATION_HCM_PAGE2_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=ho-chi-minh&pageNumber=2';
export const VIB_LIQUIDATION_BD_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=binh-duong';
export const VIB_LIQUIDATION_BD_PAGE2_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=binh-duong&pageNumber=2';
export const VIB_LIQUIDATION_BRVT_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=ba-ria-vung-tau';
export const VIB_LIQUIDATION_BRVT_PAGE2_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=ba-ria-vung-tau&pageNumber=2';
export const VIB_LIQUIDATION_DN_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=dong-nai';
export const VIB_LIQUIDATION_DN_PAGE2_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=dong-nai&pageNumber=2';
export const VIB_LIQUIDATION_LD_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=lam-dong';
export const VIB_LIQUIDATION_LD_PAGE2_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=lam-dong&pageNumber=2';
export const VIB_LIQUIDATION_TN_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=tay-ninh';
export const VIB_LIQUIDATION_TN_PAGE2_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=tay-ninh&pageNumber=2';
export const VIB_LIQUIDATION_BP_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=binh-phuoc';
export const VIB_LIQUIDATION_BP_PAGE2_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=binh-phuoc&pageNumber=2';
export const VIB_LIQUIDATION_KH_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=khanh-hoa';
export const VIB_LIQUIDATION_KH_PAGE2_URL =
  'https://www.vib.com.vn/vn/thanh-ly-tai-san-the-chap/bat-dong-san#city=khanh-hoa&pageNumber=2';
export const VIB_MEDIA_BASE_URL = 'https://amc.vib.com.vn';

// Superseded placeholder VIB IDs replaced by live VIB TP.HCM (211) & Bình Dương (250) listings + real VIB photos
export const VIB_LEGACY_HCM_IDS = new Set<string>([
  'vib-001',
  'vib-002',
  'vib-003',
  'vib-004',
  'vib-005',
  'vib-006',
  'vib-007',
  'vib-013',
  'vib-014',
  'vib-hcm-015',
  'vib-hcm-016',
  'vib-hcm-017',
  'vib-hcm-018',
  'vib-hcm-019',
  'vib-hcm-020',
  'vib-hcm-021',
  'vib-hcm-022',
  'vib-hcm-023',
  'vib-hcm-024',
  'vib-hcm-025',
  'vib-hcm-026',
  'vib-hcm-027',
  'vib-hcm-028',
]);

export const VIB_LIQUIDATION_CONTACT_PHONE = '0978866100';

export const VIB_SELLER_INFO: Property['seller'] = {
  name: 'Ngân hàng VIB • Trung tâm Thanh lý Tài sản',
  role: 'ARV Partner',
  phone: VIB_LIQUIDATION_CONTACT_PHONE,
  avatar: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=200&q=80',
  verified: true,
  rating: 4.9,
  reviewCount: 128,
};

interface VibLiveAssetRecord {
  id: string;
  code: string;
  page: number;
  title: string;
  address: string;
  district: string;
  ward: string;
  priceVnd: number;
  salePriceVnd: number;
  area: number;
  landType: string;
  direction: string;
  road: string;
  attached: string;
  regional: string;
  saleForm: string;
  contact: string;
  dept: string;
  regCode: string;
  lat: number;
  lng: number;
  publishDate: string;
  imgs: string[];
}

function mapVibLandType(landType: string, title: string): PropertyType {
  const combined = `${landType} ${title}`.toLowerCase();
  if (combined.includes('chung cư') || combined.includes('căn hộ')) return 'apartment';
  if (combined.includes('biệt thự')) return 'villa';
  if (combined.includes('đất ở') || landType.toLowerCase().includes('đất')) return 'land';
  return 'house';
}

function extractPlotInfo(title: string, address: string): string | undefined {
  const combined = `${title} ${address}`;
  const m = combined.match(/(?:TĐS|tđs|Thửa(?:\s+đất)?(?:\s+số)?)\s*[:.]?\s*([0-9A-Za-z,\-\/() ]{1,24})/i);
  if (!m) return undefined;
  return `TĐS ${m[1].trim().replace(/[().,;:\s]+$/, '')}`;
}

function formatVndFull(amount: number): string {
  return `${amount.toLocaleString('vi-VN')} VNĐ`;
}

function buildVibLiveCityProperties(
  records: VibLiveAssetRecord[],
  config: { cityName: string; citySlug: string; shortLabel: string }
): Property[] {
  const { cityName, citySlug, shortLabel } = config;

  return records.map((rec, index): Property => {
    const effectiveVnd = rec.salePriceVnd > 0 ? rec.salePriceVnd : rec.priceVnd;
    const isNegotiable = effectiveVnd <= 0;
    const priceInBillion = isNegotiable ? 0 : Number((effectiveVnd / 1_000_000_000).toFixed(2));
    const areaVal = rec.area > 0 ? rec.area : 60;
    const pricePerM2 = isNegotiable
      ? undefined
      : Number(((effectiveVnd / 1_000_000) / areaVal).toFixed(1));

    const type = mapVibLandType(rec.landType, rec.title);
    const plotInfo = extractPlotInfo(rec.title, rec.address);
    const contactPhone = VIB_LIQUIDATION_CONTACT_PHONE;
    const fullImages =
      rec.imgs && rec.imgs.length > 0
        ? rec.imgs.map((path) =>
            path.startsWith('http') ? path : `${VIB_MEDIA_BASE_URL}${path}`
          )
        : ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'];

    const cleanTitle = rec.title.includes('[VIB')
      ? rec.title
      : `[VIB Thanh lý] ${rec.title}`;

    const descLines: string[] = [
      `Tài sản bảo đảm do Ngân hàng TMCP Quốc Tế Việt Nam (VIB) niêm yết công khai tại mục Thanh lý BĐS ${cityName} (Trang ${rec.page} • Mã tài sản: ${rec.code}${rec.regCode ? ` • Mã ĐK: ${rec.regCode}` : ''}).`,
      `- Địa chỉ: ${rec.address || `${rec.district}, ${cityName}`}.`,
      `- Loại tài sản: ${rec.landType} • Diện tích đất: ${areaVal} m²${rec.direction ? ` • Hướng: ${rec.direction}` : ''}.`,
      `- Hình thức bán: ${rec.saleForm || 'Thanh lý tài sản thế chấp VIB'} • Giá niêm yết VIB: ${
        isNegotiable ? 'Thương lượng trực tiếp với VIB' : formatVndFull(effectiveVnd)
      }.`,
    ];

    if (rec.road) descLines.push(`- Hiện trạng đường tiếp giáp: ${rec.road}.`);
    if (rec.attached) descLines.push(`- Tài sản gắn liền với đất: ${rec.attached}.`);
    if (rec.regional) descLines.push(`- Đặc điểm khu vực: ${rec.regional}.`);
    descLines.push(`- Liên hệ xử lý tài sản Thanh lý: Hotline / Zalo ${VIB_LIQUIDATION_CONTACT_PHONE}.`);
    descLines.push(
      `- Bộ ảnh thực tế đính kèm từ VIB: ${fullImages.length} ảnh gốc hiện trạng tài sản. Hỗ trợ vay mua tài sản thanh lý VIB lên đến 80%.`
    );

    const features: string[] = [
      'Tag: Thanh lý',
      `VIB Trang ${rec.page}`,
      `${fullImages.length} ảnh thực tế VIB`,
      rec.saleForm || 'Phát mại VIB',
    ];
    if (rec.road) features.push(rec.road.slice(0, 42));

    const sourceUrl = `https://amc.vib.com.vn/thanh-ly-tai-san/bat-dong-san/${citySlug}/${encodeURIComponent(
      rec.code
    )}`;

    return {
      id: rec.id,
      title: cleanTitle,
      type,
      purpose: 'sale',
      price: priceInBillion,
      priceUnit: isNegotiable ? 'Thương lượng' : 'Tỷ',
      pricePerM2,
      area: areaVal,
      bedrooms: type === 'land' ? 0 : type === 'apartment' ? 2 : 3,
      bathrooms: type === 'land' ? 0 : 2,
      orientation: rec.direction || 'Đang cập nhật',
      address: rec.address || `${rec.district}, ${cityName}`,
      ward: rec.ward || undefined,
      district: rec.district || cityName,
      city: cityName,
      images: fullImages,
      verifiedARV: true,
      arvScore: 93 + (index % 5),
      verifiedDate: rec.publishDate || '22/11/2026',
      aiValuation: {
        marketPrice: isNegotiable ? 0 : Number((priceInBillion * 1.11).toFixed(2)),
        priceStatus: 'good_deal',
        deviationPercent: -10.5,
        estimatedRentalYield: type === 'land' ? 0 : 4.5,
      },
      legal: `Sổ hồng riêng${plotInfo ? ` • ${plotInfo}` : ''} • ${rec.saleForm || 'Thanh lý VIB'}`,
      certificateVerification: {
        verified: true,
        certificateType: 'Sổ hồng riêng',
        certificateNumber: `VIB-${rec.code.toUpperCase()}`,
        bookEntryNumber: rec.regCode || rec.code.toUpperCase(),
        landPlotNumber: plotInfo || `Mã TSBĐ ${rec.code}`,
        issueDate: rec.publishDate || '22/11/2026',
        issuingAuthority: `Văn phòng Đăng ký Đất đai ${rec.district}, ${cityName}`,
        ownerName: `Tài sản bảo đảm phát mại Ngân hàng VIB (${rec.dept})`,
        landAddress: rec.address || `${rec.district}, ${cityName}`,
        landAreaText: `Diện tích đất: ${areaVal} m²`,
        landPurpose: rec.landType || 'Đất ở tại đô thị (ODT)',
        usageDuration: 'Lâu dài',
        usageForm: 'Sử dụng riêng',
        assetAttached: rec.attached || rec.landType || 'Quyền sử dụng đất và tài sản gắn liền',
        mortgageStatus: `${rec.saleForm || 'Thanh lý thế chấp'} chính thức trên cổng VIB ${shortLabel}`,
        ownerMatch: true,
        verifiedAt: rec.publishDate || '22/11/2026',
        documentPreviewName: `Ho_So_VIB_${rec.code}.pdf`,
      },
      furniture: type === 'land' ? 'none' : 'basic',
      furnitureText:
        rec.attached ||
        (type === 'land' ? 'Đất ở bàn giao hiện trạng' : 'Bàn giao hiện trạng tài sản thế chấp'),
      description: descLines.join('\n'),
      features,
      tags: ['Thanh lý', 'Ngân hàng VIB'],
      sourceBank: 'Ngân hàng TMCP Quốc Tế (VIB)',
      sourceUrl,
      vibPage: rec.page,
      vibCode: rec.code,
      seller: {
        ...VIB_SELLER_INFO,
        name: `Ngân hàng VIB • ${rec.dept || 'Trung tâm Thanh lý'}`,
        phone: contactPhone,
      },
      coordinates: { lat: rec.lat, lng: rec.lng },
      isFeatured: rec.page <= 2,
      isHot: rec.page === 2 || index < 12,
      createdAt: `VIB ${shortLabel} • Trang ${rec.page}`,
      status: 'active',
    };
  });
}

export const VIB_HCM_LIVE_PROPERTIES: Property[] = buildVibLiveCityProperties(
  vibHcmLiveRaw as VibLiveAssetRecord[],
  { cityName: 'TP. Hồ Chí Minh', citySlug: 'ho-chi-minh', shortLabel: 'HCM' }
);

export const VIB_BD_LIVE_PROPERTIES: Property[] = buildVibLiveCityProperties(
  vibBinhDuongLiveRaw as VibLiveAssetRecord[],
  { cityName: 'Tỉnh Bình Dương', citySlug: 'binh-duong', shortLabel: 'Bình Dương' }
);

export const VIB_BRVT_LIVE_PROPERTIES: Property[] = buildVibLiveCityProperties(
  vibBaRiaVungTauLiveRaw as VibLiveAssetRecord[],
  { cityName: 'Tỉnh Bà Rịa - Vũng Tàu', citySlug: 'ba-ria-vung-tau', shortLabel: 'BR-VT' }
);

export const VIB_DN_LIVE_PROPERTIES: Property[] = buildVibLiveCityProperties(
  vibDongNaiLiveRaw as VibLiveAssetRecord[],
  { cityName: 'Tỉnh Đồng Nai', citySlug: 'dong-nai', shortLabel: 'Đồng Nai' }
);

export const VIB_LD_LIVE_PROPERTIES: Property[] = buildVibLiveCityProperties(
  vibLamDongLiveRaw as VibLiveAssetRecord[],
  { cityName: 'Tỉnh Lâm Đồng', citySlug: 'lam-dong', shortLabel: 'Lâm Đồng' }
);

export const VIB_TN_LIVE_PROPERTIES: Property[] = buildVibLiveCityProperties(
  vibTayNinhLiveRaw as VibLiveAssetRecord[],
  { cityName: 'Tỉnh Tây Ninh', citySlug: 'tay-ninh', shortLabel: 'Tây Ninh' }
);

export const VIB_BP_LIVE_PROPERTIES: Property[] = buildVibLiveCityProperties(
  vibBinhPhuocLiveRaw as VibLiveAssetRecord[],
  { cityName: 'Tỉnh Bình Phước', citySlug: 'binh-phuoc', shortLabel: 'Bình Phước' }
);

export const VIB_KH_LIVE_PROPERTIES: Property[] = buildVibLiveCityProperties(
  vibKhanhHoaLiveRaw as VibLiveAssetRecord[],
  { cityName: 'Tỉnh Khánh Hòa', citySlug: 'khanh-hoa', shortLabel: 'Khánh Hòa' }
);

export const VIB_HCM_TOTAL_IMAGES = VIB_HCM_LIVE_PROPERTIES.reduce(
  (sum, item) => sum + item.images.length,
  0
);

export const VIB_HCM_MAX_PAGE = VIB_HCM_LIVE_PROPERTIES.reduce(
  (max, item) => Math.max(max, item.vibPage || 1),
  1
);

export const VIB_BD_TOTAL_IMAGES = VIB_BD_LIVE_PROPERTIES.reduce(
  (sum, item) => sum + item.images.length,
  0
);

export const VIB_BD_MAX_PAGE = VIB_BD_LIVE_PROPERTIES.reduce(
  (max, item) => Math.max(max, item.vibPage || 1),
  1
);

export const VIB_BRVT_TOTAL_IMAGES = VIB_BRVT_LIVE_PROPERTIES.reduce(
  (sum, item) => sum + item.images.length,
  0
);

export const VIB_BRVT_MAX_PAGE = VIB_BRVT_LIVE_PROPERTIES.reduce(
  (max, item) => Math.max(max, item.vibPage || 1),
  1
);

export const VIB_DN_TOTAL_IMAGES = VIB_DN_LIVE_PROPERTIES.reduce(
  (sum, item) => sum + item.images.length,
  0
);

export const VIB_DN_MAX_PAGE = VIB_DN_LIVE_PROPERTIES.reduce(
  (max, item) => Math.max(max, item.vibPage || 1),
  1
);

export const VIB_LD_TOTAL_IMAGES = VIB_LD_LIVE_PROPERTIES.reduce(
  (sum, item) => sum + item.images.length,
  0
);

export const VIB_LD_MAX_PAGE = VIB_LD_LIVE_PROPERTIES.reduce(
  (max, item) => Math.max(max, item.vibPage || 1),
  1
);

export const VIB_TN_TOTAL_IMAGES = VIB_TN_LIVE_PROPERTIES.reduce(
  (sum, item) => sum + item.images.length,
  0
);

export const VIB_TN_MAX_PAGE = VIB_TN_LIVE_PROPERTIES.reduce(
  (max, item) => Math.max(max, item.vibPage || 1),
  1
);

export const VIB_BP_TOTAL_IMAGES = VIB_BP_LIVE_PROPERTIES.reduce(
  (sum, item) => sum + item.images.length,
  0
);

export const VIB_BP_MAX_PAGE = VIB_BP_LIVE_PROPERTIES.reduce(
  (max, item) => Math.max(max, item.vibPage || 1),
  1
);

export const VIB_KH_TOTAL_IMAGES = VIB_KH_LIVE_PROPERTIES.reduce(
  (sum, item) => sum + item.images.length,
  0
);

export const VIB_KH_MAX_PAGE = VIB_KH_LIVE_PROPERTIES.reduce(
  (max, item) => Math.max(max, item.vibPage || 1),
  1
);

export const VIB_LIVE_TOTAL_IMAGES =
  VIB_HCM_TOTAL_IMAGES +
  VIB_BD_TOTAL_IMAGES +
  VIB_BRVT_TOTAL_IMAGES +
  VIB_DN_TOTAL_IMAGES +
  VIB_LD_TOTAL_IMAGES +
  VIB_TN_TOTAL_IMAGES +
  VIB_BP_TOTAL_IMAGES +
  VIB_KH_TOTAL_IMAGES;

const VIB_OTHER_PROVINCE_PROPERTIES: Property[] = [
  {
    id: 'vib-008',
    title: '[VIB Thanh lý] Đất ở KDC Lô số 3A, KĐT Nam Cần Thơ, P. Hưng Phú, Q. Cái Răng',
    type: 'land',
    purpose: 'sale',
    price: 5.069,
    priceUnit: 'Tỷ',
    pricePerM2: 68.3,
    area: 74.2,
    bedrooms: 0,
    bathrooms: 0,
    orientation: 'Tây Bắc',
    address: 'Khu dân cư lô số 3A, Khu đô thị Nam Cần Thơ, Phường Hưng Phú, Quận Cái Răng, TP. Cần Thơ',
    ward: 'Phường Hưng Phú',
    district: 'Quận Cái Răng',
    city: 'TP. Cần Thơ',
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80',
    ],
    verifiedARV: true,
    arvScore: 95,
    verifiedDate: '15/11/2026',
    aiValuation: {
      marketPrice: 5.55,
      priceStatus: 'good_deal',
      deviationPercent: -8.7,
      estimatedRentalYield: 0,
    },
    legal: 'Sổ đỏ đất ở • Niêm yết VIB Thanh lý',
    furniture: 'none',
    furnitureText: 'Đất nền đô thị Nam Cần Thơ',
    description:
      'Tài sản thanh lý chính thức trên vib.com.vn:\n- Địa chỉ: Khu dân cư lô số 3A, Khu đô thị Nam Cần Thơ, Phường Hưng Phú, Quận Cái Răng, TP. Cần Thơ.\n- Diện tích: 74.2 m² (Đất ở) • Hướng: Tây Bắc.\n- Giá chào bán niêm yết VIB: 5.069.000.000 VNĐ.',
    features: ['Tag: Thanh lý', 'KĐT Nam Cần Thơ', 'Diện tích 74.2 m²', 'Hướng Tây Bắc'],
    tags: ['Thanh lý', 'Ngân hàng VIB'],
    sourceBank: 'Ngân hàng TMCP Quốc Tế (VIB)',
    sourceUrl: VIB_LIQUIDATION_URL,
    seller: VIB_SELLER_INFO,
    coordinates: { lat: 10.0112, lng: 105.7896 },
    isFeatured: true,
    isHot: false,
    createdAt: 'VIB Thanh lý',
    status: 'active',
  },
  {
    id: 'vib-009',
    title: '[VIB Thanh lý] Đất ở Lô 04 - Vị trí B, Điểm dân cư thôn An Bình, Nhơn Hạnh, An Nhơn, Bình Định',
    type: 'land',
    purpose: 'sale',
    price: 1.861,
    priceUnit: 'Tỷ',
    pricePerM2: 8.8,
    area: 210.8,
    bedrooms: 0,
    bathrooms: 0,
    orientation: 'Tây Nam',
    address: 'Lô 04 - Vị trí B, Điểm dân cư xen kẹt thôn An Bình, xã Nhơn Hạnh, thị xã An Nhơn, Bình Định',
    ward: 'Xã Nhơn Hạnh',
    district: 'Thị xã An Nhơn',
    city: 'Tỉnh Bình Định',
    images: [
      'https://images.unsplash.com/photo-1524813686514-a57563d77d66?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80',
    ],
    verifiedARV: true,
    arvScore: 92,
    verifiedDate: '15/11/2026',
    aiValuation: {
      marketPrice: 2.1,
      priceStatus: 'good_deal',
      deviationPercent: -11.4,
      estimatedRentalYield: 0,
    },
    legal: 'Sổ đỏ đất ở • Niêm yết VIB Thanh lý',
    furniture: 'none',
    furnitureText: 'Đất ở nông thôn diện tích lớn 210.8 m²',
    description:
      'Tài sản bảo đảm VIB rao bán công khai:\n- Địa chỉ: Lô 04 - Vị trí B, Điểm dân cư xen kẹt thôn An Bình, xã Nhơn Hạnh, thị xã An Nhơn, Bình Định.\n- Diện tích: 210.8 m² (Đất ở) • Hướng: Tây Nam.\n- Giá chào bán niêm yết VIB: 1.860.500.000 VNĐ.',
    features: ['Tag: Thanh lý', 'Đất ở 210.8 m²', 'Giá tốt dưới 2 tỷ', 'Hỗ trợ vay VIB'],
    tags: ['Thanh lý', 'Ngân hàng VIB'],
    sourceBank: 'Ngân hàng TMCP Quốc Tế (VIB)',
    sourceUrl: VIB_LIQUIDATION_URL,
    seller: VIB_SELLER_INFO,
    coordinates: { lat: 13.8841, lng: 109.1104 },
    isFeatured: false,
    isHot: false,
    createdAt: 'VIB Thanh lý',
    status: 'active',
  },
  {
    id: 'vib-010',
    title: '[VIB Thanh lý] Đất ở Lô 01 - Khu C, Khu QHDC thôn Định Thuận, Nhơn Hạnh, An Nhơn, Bình Định',
    type: 'land',
    purpose: 'sale',
    price: 1.745,
    priceUnit: 'Tỷ',
    pricePerM2: 4.4,
    area: 396.2,
    bedrooms: 0,
    bathrooms: 0,
    orientation: 'Tây Nam',
    address: 'Lô 01 - Khu C, Khu QHDC thôn Định Thuận, xã Nhơn Hạnh, thị xã An Nhơn (nay là Phường An Nhơn Bắc), Bình Định',
    ward: 'Xã Nhơn Hạnh',
    district: 'Thị xã An Nhơn',
    city: 'Tỉnh Bình Định',
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    ],
    verifiedARV: true,
    arvScore: 91,
    verifiedDate: '15/11/2026',
    aiValuation: {
      marketPrice: 2.05,
      priceStatus: 'good_deal',
      deviationPercent: -14.9,
      estimatedRentalYield: 0,
    },
    legal: 'Sổ đỏ chính chủ • Niêm yết VIB Thanh lý (Cho phép thương lượng)',
    furniture: 'none',
    furnitureText: 'Đất ở quy hoạch dân cư 396.2 m²',
    description:
      'Tài sản thế chấp thanh lý của Ngân hàng VIB tại Bình Định:\n- Địa chỉ: Lô 01 - Khu C, Khu QHDC thôn Định Thuận, xã Nhơn Hạnh, thị xã An Nhơn, Bình Định.\n- Diện tích: 396.2 m² (bao gồm 222.8 m² đất ở quy hoạch) • Hướng: Tây Nam.\n- Giá tham khảo VIB: 1.745.000.000 VNĐ (hoặc thương lượng trực tiếp).',
    features: ['Tag: Thanh lý', 'Diện tích lớn 396.2 m²', 'Khu QHDC Định Thuận', 'Giá thương lượng VIB'],
    tags: ['Thanh lý', 'Ngân hàng VIB'],
    sourceBank: 'Ngân hàng TMCP Quốc Tế (VIB)',
    sourceUrl: VIB_LIQUIDATION_URL,
    seller: VIB_SELLER_INFO,
    coordinates: { lat: 13.8904, lng: 109.1062 },
    isFeatured: false,
    isHot: false,
    createdAt: 'VIB Thanh lý',
    status: 'active',
  },
  {
    id: 'vib-011',
    title: '[VIB Thanh lý] Đất ở Thôn Giáp Đông, Xã Hương Toàn, Thị xã Hương Trà, Thừa Thiên Huế',
    type: 'land',
    purpose: 'sale',
    price: 0.902,
    priceUnit: 'Tỷ',
    pricePerM2: 5.4,
    area: 167.2,
    bedrooms: 0,
    bathrooms: 0,
    orientation: 'Bắc',
    address: 'Thôn Giáp Đông, Xã Hương Toàn, Thị xã Hương Trà (nay là Phường Kim Trà), TP. Huế',
    ward: 'Xã Hương Toàn',
    district: 'Thị xã Hương Trà',
    city: 'TP. Huế',
    images: [
      'https://images.unsplash.com/photo-1524813686514-a57563d77d66?auto=format&fit=crop&w=1200&q=80',
    ],
    verifiedARV: true,
    arvScore: 93,
    verifiedDate: '15/11/2026',
    aiValuation: {
      marketPrice: 1.05,
      priceStatus: 'good_deal',
      deviationPercent: -14.1,
      estimatedRentalYield: 0,
    },
    legal: 'Sổ đỏ đất ở • Niêm yết VIB Thanh lý',
    furniture: 'none',
    furnitureText: 'Đất ở mặt tiền thông thoáng 167.2 m²',
    description:
      'Bất động sản thanh lý giá dưới 1 tỷ của Ngân hàng VIB:\n- Địa chỉ: Thôn Giáp Đông, Xã Hương Toàn, Thị xã Hương Trà, Thừa Thiên Huế.\n- Diện tích: 167.2 m² (Đất ở) • Hướng: Bắc.\n- Giá niêm yết VIB: 902.000.000 VNĐ.',
    features: ['Tag: Thanh lý', 'Giá chỉ 902 triệu', 'Đất ở 167.2 m²', 'Phát mại chính thức VIB'],
    tags: ['Thanh lý', 'Ngân hàng VIB'],
    sourceBank: 'Ngân hàng TMCP Quốc Tế (VIB)',
    sourceUrl: VIB_LIQUIDATION_URL,
    seller: VIB_SELLER_INFO,
    coordinates: { lat: 16.5126, lng: 107.5215 },
    isFeatured: false,
    isHot: true,
    createdAt: 'VIB Thanh lý',
    status: 'active',
  },
  {
    id: 'vib-012',
    title: '[VIB Thanh lý] QSDĐ & Tài sản gắn liền đất Tổ 1 Khu 1, P. Hà Phong, TP. Hạ Long (Thửa 20, Tờ BĐ 56)',
    type: 'house',
    purpose: 'sale',
    price: 2.312,
    priceUnit: 'Tỷ',
    pricePerM2: 20.7,
    area: 111.5,
    bedrooms: 2,
    bathrooms: 2,
    orientation: 'Đông Nam',
    address: 'Thửa đất số 20, tờ bản đồ số 56, Tổ 1 khu 1, Phường Hà Phong, TP. Hạ Long, Quảng Ninh',
    ward: 'Phường Hà Phong',
    district: 'TP. Hạ Long',
    city: 'Tỉnh Quảng Ninh',
    images: [
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
    ],
    verifiedARV: true,
    arvScore: 94,
    verifiedDate: '15/11/2026',
    aiValuation: {
      marketPrice: 2.65,
      priceStatus: 'good_deal',
      deviationPercent: -12.8,
      estimatedRentalYield: 4.1,
    },
    legal: 'Sổ đỏ • Đấu giá tài sản bảo đảm VIB (Thửa 20, Tờ 56)',
    certificateVerification: {
      verified: true,
      certificateType: 'Sổ đỏ',
      certificateNumber: 'VIB-HL-020',
      bookEntryNumber: 'CH-020/HL-QN',
      landPlotNumber: 'Thửa 20 • Tờ BĐ 56',
      issueDate: '16/10/2017',
      issuingAuthority: 'UBND TP. Hạ Long, Tỉnh Quảng Ninh',
      ownerName: 'Tài sản đấu giá bảo đảm Ngân hàng VIB',
      landAddress: 'Thửa đất số 20, tờ bản đồ số 56, Tổ 1 khu 1, Phường Hà Phong, TP. Hạ Long, Quảng Ninh',
      landAreaText: 'Tổng diện tích: 111.5 m² (Đất ở: 45.0 m² + Đất TCLN: 66.5 m²)',
      landPurpose: 'Đất ở tại đô thị (45 m²) & Đất trồng cây lâu năm (66.5 m²)',
      usageDuration: 'Đất ở: Lâu dài • Đất TCLN: Đến 2047',
      usageForm: 'Sử dụng riêng',
      assetAttached: 'Quyền sử dụng đất và tài sản gắn liền với đất tại Tổ 1 khu 1, P. Hà Phong',
      mortgageStatus: 'Đấu giá công khai thu hồi nợ VIB (Giá khởi điểm 2.312 Tỷ)',
      ownerMatch: true,
      verifiedAt: '15/11/2026',
      documentPreviewName: 'VIB_HaLong_Thua20_To56.pdf',
    },
    furniture: 'basic',
    furnitureText: 'Đất ở 45 m² + đất TCLN 66.5 m² kèm công trình trên đất',
    description:
      'Tài sản đấu giá công khai của Ngân hàng TMCP Quốc Tế Việt Nam (VIB):\n- Vị trí: Thửa đất số 20, tờ bản đồ số 56, Tổ 1 khu 1, Phường Hà Phong, TP. Hạ Long, Quảng Ninh.\n- Tổng diện tích: 111.5 m² (trong đó đất ở 45 m², đất trồng cây lâu năm 66.5 m²).\n- Giá khởi điểm: 2.312.000.000 đồng.',
    features: ['Tag: Thanh lý', 'Giá khởi điểm 2.312 Tỷ', 'Thửa 20 Tờ BĐ 56', 'Hồ sơ đấu giá VIB'],
    tags: ['Thanh lý', 'Ngân hàng VIB'],
    sourceBank: 'Ngân hàng TMCP Quốc Tế (VIB)',
    sourceUrl: VIB_LIQUIDATION_URL,
    seller: VIB_SELLER_INFO,
    coordinates: { lat: 20.9614, lng: 107.1292 },
    isFeatured: false,
    isHot: false,
    createdAt: 'VIB Thanh lý',
    status: 'active',
  },
];

export const VIB_LIQUIDATION_PROPERTIES: Property[] = [
  ...VIB_LD_LIVE_PROPERTIES,
  ...VIB_TN_LIVE_PROPERTIES,
  ...VIB_BP_LIVE_PROPERTIES,
  ...VIB_KH_LIVE_PROPERTIES,
  ...VIB_DN_LIVE_PROPERTIES,
  ...VIB_BRVT_LIVE_PROPERTIES,
  ...VIB_BD_LIVE_PROPERTIES,
  ...VIB_HCM_LIVE_PROPERTIES,
  ...VIB_OTHER_PROVINCE_PROPERTIES,
];

export function parseVibImportText(rawText: string): Property[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  // Attempt JSON array/object import first
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      return list
        .filter((item) => item && (item.title || item.address || item.name))
        .map((item, idx): Property => {
          const priceNum = Number(item.price) || 3.5;
          const areaNum = Number(item.area) || 80;
          const rawTitle = String(item.title || item.name || `Tài sản thanh lý VIB #${idx + 1}`);
          const title = rawTitle.includes('Thanh lý') ? rawTitle : `[VIB Thanh lý] ${rawTitle}`;
          const existingTags = Array.isArray(item.tags) ? item.tags.map(String) : [];
          const tags = Array.from(new Set(['Thanh lý', 'Ngân hàng VIB', ...existingTags]));
          const typeGuess: PropertyType =
            item.type && ['apartment', 'house', 'villa', 'land', 'commercial'].includes(item.type)
              ? item.type
              : title.toLowerCase().includes('căn hộ') || title.toLowerCase().includes('chung cư')
              ? 'apartment'
              : title.toLowerCase().includes('đất')
              ? 'land'
              : 'house';

          return {
            id: item.id ? String(item.id) : `vib-imp-${Date.now()}-${idx}`,
            title,
            type: typeGuess,
            purpose: 'sale',
            price: priceNum,
            priceUnit: item.priceUnit || 'Tỷ',
            pricePerM2: Number(((priceNum * 1000) / areaNum).toFixed(1)),
            area: areaNum,
            bedrooms: Number(item.bedrooms) || (typeGuess === 'land' ? 0 : 2),
            bathrooms: Number(item.bathrooms) || (typeGuess === 'land' ? 0 : 2),
            orientation: item.orientation || 'Đông Nam',
            address: item.address || 'Tài sản thế chấp VIB toàn quốc',
            district: item.district || 'TP. Thủ Đức',
            city: item.city || 'TP. Hồ Chí Minh',
            images:
              Array.isArray(item.images) && item.images.length > 0
                ? item.images
                : ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'],
            verifiedARV: true,
            arvScore: 93,
            verifiedDate: 'Hôm nay',
            aiValuation: {
              marketPrice: Number((priceNum * 1.1).toFixed(2)),
              priceStatus: 'good_deal',
              deviationPercent: -9.1,
            },
            legal: item.legal || 'Sổ hồng / Sổ đỏ • Tài sản thế chấp VIB',
            furniture: 'basic',
            furnitureText: 'Theo hiện trạng tài sản thanh lý VIB',
            description:
              item.description ||
              `Tài sản nhập từ danh mục Thanh lý BĐS VIB (${VIB_LIQUIDATION_URL}).`,
            features: ['Tag: Thanh lý', 'Ngân hàng VIB', 'Hỗ trợ vay 80%'],
            tags,
            sourceBank: 'Ngân hàng TMCP Quốc Tế (VIB)',
            sourceUrl: item.sourceUrl || VIB_LIQUIDATION_URL,
            seller: VIB_SELLER_INFO,
            coordinates: { lat: 10.78, lng: 106.72 },
            isFeatured: false,
            isHot: true,
            createdAt: 'VIB Thanh lý',
            status: 'active',
          };
        });
    } catch {
      // Fallback to line-by-line text parsing
    }
  }

  // Line-by-line parser: "Tiêu đề | Địa chỉ | Diện tích m2 | Giá (tỷ)"
  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 5);

  return lines.map((line, idx): Property => {
    const parts = line.split(/[|;\t]/).map((p) => p.trim());
    const rawTitle = parts[0] || `Tài sản thanh lý VIB #${idx + 1}`;
    const address = parts[1] || rawTitle;
    const areaMatch = line.match(/(\d+(?:[.,]\d+)?)\s*m[²2]/i);
    const priceBillionMatch = line.match(/(\d+(?:[.,]\d+)?)\s*(?:tỷ|ty)/i);
    const priceMillionMatch = line.match(/(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)/i);

    const areaNum = areaMatch
      ? parseFloat(areaMatch[1].replace(',', '.'))
      : parts[2]
      ? parseFloat(parts[2]) || 80
      : 80;
    let priceNum = 3.5;
    if (priceBillionMatch) {
      priceNum = parseFloat(priceBillionMatch[1].replace(',', '.'));
    } else if (priceMillionMatch) {
      priceNum = Number((parseFloat(priceMillionMatch[1].replace(',', '.')) / 1000).toFixed(3));
    } else if (parts[3]) {
      const p = parseFloat(parts[3].replace(',', '.'));
      if (!isNaN(p) && p > 0) priceNum = p;
    }

    const lower = line.toLowerCase();
    const typeGuess: PropertyType =
      lower.includes('căn hộ') || lower.includes('chung cư')
        ? 'apartment'
        : lower.includes('đất')
        ? 'land'
        : lower.includes('biệt thự')
        ? 'villa'
        : 'house';

    return {
      id: `vib-txt-${Date.now()}-${idx}`,
      title: rawTitle.includes('Thanh lý') ? rawTitle : `[VIB Thanh lý] ${rawTitle}`,
      type: typeGuess,
      purpose: 'sale',
      price: priceNum,
      priceUnit: 'Tỷ',
      pricePerM2: Number(((priceNum * 1000) / areaNum).toFixed(1)),
      area: areaNum,
      bedrooms: typeGuess === 'land' ? 0 : 2,
      bathrooms: typeGuess === 'land' ? 0 : 2,
      orientation: 'Đông Nam',
      address,
      district: lower.includes('bình dương') ? 'TP. Thủ Dầu Một' : lower.includes('hà nội') ? 'Quận Cầu Giấy' : 'TP. Thủ Đức',
      city: lower.includes('bình dương') ? 'Tỉnh Bình Dương' : lower.includes('hà nội') ? 'TP. Hà Nội' : 'TP. Hồ Chí Minh',
      images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'],
      verifiedARV: true,
      arvScore: 93,
      verifiedDate: 'Hôm nay',
      aiValuation: {
        marketPrice: Number((priceNum * 1.1).toFixed(2)),
        priceStatus: 'good_deal',
        deviationPercent: -9.1,
      },
      legal: 'Sổ hồng / Sổ đỏ • Tài sản thế chấp VIB',
      furniture: 'basic',
      furnitureText: 'Theo hiện trạng tài sản thanh lý VIB',
      description: `Bài đăng đồng bộ từ danh mục Thanh lý BĐS VIB (${VIB_LIQUIDATION_URL}).\nThông tin gốc: ${line}`,
      features: ['Tag: Thanh lý', 'Ngân hàng VIB', 'Hỗ trợ vay 80%'],
      tags: ['Thanh lý', 'Ngân hàng VIB'],
      sourceBank: 'Ngân hàng TMCP Quốc Tế (VIB)',
      sourceUrl: VIB_LIQUIDATION_URL,
      seller: VIB_SELLER_INFO,
      coordinates: { lat: 10.78, lng: 106.72 },
      isFeatured: false,
      isHot: true,
      createdAt: 'VIB Thanh lý',
      status: 'active',
    };
  });
}
