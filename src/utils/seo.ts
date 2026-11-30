import { ArvVideo, Property } from '../types';

export const SITE_NAME = 'Daugia.click';
export const DEFAULT_SITE_URL = 'https://daugia.click';
export const DEFAULT_TITLE =
  'Daugia.click – Đấu Giá Bất Động Sản AI & Thanh Lý Ngân Hàng';
export const DEFAULT_DESCRIPTION =
  'Daugia.click – Nhà Đất Tốt, Giá Tốt, Chính Sách Vay Tốt. Săn bất động sản thanh lý VIB, đấu giá minh bạch, định giá AI & tra cứu pháp lý toàn quốc.';

const TAB_SEO_MAP: Record<string, { title: string; description: string }> = {
  home: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  sale: {
    title: 'Mua Bán Nhà Đất Chính Chủ Giá Tốt | Daugia.click',
    description:
      'Tìm mua nhà phố, căn hộ, biệt thự, đất nền sổ hồng riêng giá tốt tại TP.HCM, Lâm Đồng, Khánh Hòa, Bình Dương. Kiểm định pháp lý & định giá AI trên Daugia.click.',
  },
  rent: {
    title: 'Cho Thuê Căn Hộ & Nhà Phố Giá Tốt | Daugia.click',
    description:
      'Khám phá danh sách căn hộ cao cấp, nhà nguyên căn, mặt bằng kinh doanh cho thuê giá tốt, xác thực trực tiếp từ chính chủ trên Daugia.click.',
  },
  projects: {
    title: 'Dự Án Bất Động Sản Mới 2026 Chiết Khấu Tốt | Daugia.click',
    description:
      'Tổng hợp các đại đô thị và dự án bất động sản mới nhất 2026 với bảng giá trực tiếp từ chủ đầu tư cùng chính sách vay ưu đãi tại Daugia.click.',
  },
  map: {
    title: 'Bản Đồ Số Bất Động Sản & Quy Hoạch Trực Quan | Daugia.click',
    description:
      'Tra cứu bất động sản theo tọa độ thực tế trên bản đồ số tương tác: so sánh giá m², vị trí nhà đất thanh lý và tiện ích xung quanh tại Daugia.click.',
  },
  liquidation: {
    title: 'Bất Động Sản Thanh Lý Ngân Hàng VIB Giá Tốt | Daugia.click',
    description:
      'Cập nhật danh sách tài sản phát mãi, nhà đất thanh lý ngân hàng VIB tại TP.HCM, Bình Dương, Đồng Nai, Lâm Đồng, Khánh Hòa kèm lịch đấu giá & hỗ trợ vay vốn.',
  },
  videos: {
    title: 'Video Review Nhà Đất 4K & Shorts Thực Tế | Daugia.click',
    description:
      'Xem video review nhà đất 4K, flycam dự án và Shorts 60s khảo sát thực địa từng bất động sản trước khi mua hoặc đấu giá trên Daugia.click.',
  },
  auction: {
    title: 'Đấu Giá Bất Động Sản Trực Tuyến Minh Bạch AI | Daugia.click',
    description:
      'Tham gia phòng đấu giá bất động sản trực tuyến chuẩn luật: ký quỹ 10%, bước giá minh bạch, hỗ trợ vay ngân hàng và sang tên sổ hồng trọn gói tại Daugia.click.',
  },
  manage_properties: {
    title: 'Quản Lý Tài Sản & Khách Hàng CRM | Daugia.click',
    description:
      'Quản lý tin đăng bất động sản, theo dõi khách hàng quan tâm và lịch hẹn xem nhà trên hệ thống CRM của Daugia.click.',
  },
  admin: {
    title: 'Quản Trị Hệ Thống | Daugia.click',
    description: 'Bảng điều khiển quản trị tài khoản và tin đăng hệ thống Daugia.click.',
  },
};

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function setDynamicJsonLd(data: Record<string, unknown> | null): void {
  if (typeof document === 'undefined') return;
  const id = 'dynamic-seo-jsonld';
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!data) {
    if (script) script.remove();
    return;
  }
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

function resolveCurrentUrl(): string {
  if (typeof window === 'undefined') return `${DEFAULT_SITE_URL}/`;
  return `${window.location.origin}${window.location.pathname}${window.location.search}`;
}

function resolveDefaultOgImage(): string {
  if (typeof window === 'undefined') return `${DEFAULT_SITE_URL}/og-cover.jpg`;
  return `${window.location.origin}/og-cover.jpg`;
}

export function updatePageSeo(params: {
  activeTab: string;
  selectedProperty?: Property | null;
  activeVideo?: ArvVideo | null;
}): void {
  if (typeof document === 'undefined') return;

  const { activeTab, selectedProperty, activeVideo } = params;
  const currentUrl = resolveCurrentUrl();
  const defaultImage = resolveDefaultOgImage();

  let title = TAB_SEO_MAP[activeTab]?.title || DEFAULT_TITLE;
  let description = TAB_SEO_MAP[activeTab]?.description || DEFAULT_DESCRIPTION;
  let image = defaultImage;
  let ogType = 'website';
  let jsonLd: Record<string, unknown> | null = null;

  if (selectedProperty) {
    const priceLabel = `${selectedProperty.price} ${selectedProperty.priceUnit}`;
    const shortTitle =
      selectedProperty.title.length > 52
        ? `${selectedProperty.title.slice(0, 52).trim()}…`
        : selectedProperty.title;
    title = `${shortTitle} – ${priceLabel} | ${SITE_NAME}`;
    description = `${selectedProperty.title}. Giá ${priceLabel}, diện tích ${selectedProperty.area}m², pháp lý ${selectedProperty.legal} tại ${selectedProperty.address}. Xem chi tiết và chính sách vay tốt tại ${SITE_NAME}.`.slice(
      0,
      160
    );
    image = selectedProperty.images?.[0] || defaultImage;
    ogType = 'article';

    const priceInVnd =
      selectedProperty.purpose === 'sale'
        ? Math.round(selectedProperty.price * 1_000_000_000)
        : Math.round(selectedProperty.price * 1_000_000);

    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: selectedProperty.title,
      description: selectedProperty.description || description,
      url: currentUrl,
      image: selectedProperty.images?.length ? selectedProperty.images : [defaultImage],
      datePosted: selectedProperty.createdAt,
      offers: {
        '@type': 'Offer',
        price: priceInVnd,
        priceCurrency: 'VND',
        availability:
          selectedProperty.status === 'sold' || selectedProperty.status === 'rented'
            ? 'https://schema.org/SoldOut'
            : 'https://schema.org/InStock',
        url: currentUrl,
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: selectedProperty.address,
        addressLocality: selectedProperty.district,
        addressRegion: selectedProperty.city,
        addressCountry: 'VN',
      },
      geo: selectedProperty.coordinates
        ? {
            '@type': 'GeoCoordinates',
            latitude: selectedProperty.coordinates.lat,
            longitude: selectedProperty.coordinates.lng,
          }
        : undefined,
      floorSize: {
        '@type': 'QuantitativeValue',
        value: selectedProperty.area,
        unitCode: 'MTK',
      },
    };
  } else if (activeVideo) {
    const shortVideoTitle =
      activeVideo.title.length > 52
        ? `${activeVideo.title.slice(0, 52).trim()}…`
        : activeVideo.title;
    title = `${shortVideoTitle} | Video ${SITE_NAME}`;
    description = (
      activeVideo.description ||
      `Xem video thực tế ${activeVideo.title} – ${activeVideo.propertySnippet.price} tại ${activeVideo.propertySnippet.address} trên ${SITE_NAME}.`
    ).slice(0, 160);
    image = activeVideo.thumbnail || defaultImage;
    ogType = 'video.other';

    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: activeVideo.title,
      description,
      thumbnailUrl: [image],
      uploadDate: activeVideo.createdAt,
      contentUrl: activeVideo.videoUrl,
      embedUrl: currentUrl,
      interactionStatistic: {
        '@type': 'InteractionCounter',
        interactionType: { '@type': 'WatchAction' },
        userInteractionCount: activeVideo.views,
      },
    };
  }

  document.title = title;
  upsertCanonical(currentUrl);
  upsertMetaTag('meta[name="description"]', 'name', 'description', description);
  upsertMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
  upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', currentUrl);
  upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
  upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  upsertMetaTag('meta[property="og:image"]', 'property', 'og:image', image);
  upsertMetaTag('meta[name="twitter:url"]', 'name', 'twitter:url', currentUrl);
  upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  upsertMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  upsertMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', image);

  const isPrivateTab = activeTab === 'admin' || activeTab === 'manage_properties';
  upsertMetaTag(
    'meta[name="robots"]',
    'name',
    'robots',
    isPrivateTab
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  );

  setDynamicJsonLd(jsonLd);
}
