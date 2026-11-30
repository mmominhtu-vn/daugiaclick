import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FilterState, Property } from '../types';

export interface DirectoryNavigationAction {
  tab?: 'home' | 'sale' | 'rent' | 'projects' | 'videos' | 'liquidation' | 'auction';
  filters?: Partial<FilterState>;
  aiTool?: 'post30s' | 'valuation' | 'antiFake' | 'loan';
  scrollToId?: string;
}

interface SubDirectoryLink {
  label: string;
  action: DirectoryNavigationAction;
}

interface DirectoryItem {
  id: string;
  label: string;
  action?: DirectoryNavigationAction;
  subLinks?: SubDirectoryLink[];
}

interface DirectoryCategory {
  id: string;
  title: string;
  items: DirectoryItem[];
  extraItems?: DirectoryItem[];
}

interface PropertyRelatedDirectoryProps {
  property: Property;
  onNavigate: (action: DirectoryNavigationAction) => void;
}

export const PropertyRelatedDirectory: React.FC<PropertyRelatedDirectoryProps> = ({
  property,
  onNavigate,
}) => {
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const toggleItem = (key: string) => {
    setExpandedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleCategoryMore = (catId: string) => {
    setExpandedCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const categories: DirectoryCategory[] = [
    // ROW 1 - COL 1
    {
      id: 'featured-topics',
      title: 'Chủ đề nổi bật',
      items: [
        {
          id: 'topic-news',
          label: 'Tin Tức Bất Động Sản',
          action: { tab: 'home', scrollToId: 'listings-container' },
        },
        {
          id: 'topic-rent',
          label: 'Thuê Bất Động Sản',
          action: { tab: 'rent', filters: { purpose: 'rent' }, scrollToId: 'listings-container' },
        },
        {
          id: 'topic-legal',
          label: 'Quy Hoạch - Pháp Lý',
          action: { tab: 'home', scrollToId: 'verified-certificates-section' },
        },
        {
          id: 'topic-finance',
          label: 'Tài Chính',
          action: { tab: 'home', aiTool: 'loan' },
        },
        {
          id: 'topic-video',
          label: 'Video Đánh Giá',
          action: { tab: 'videos' },
        },
      ],
      extraItems: [
        {
          id: 'topic-verified-cert',
          label: 'Sổ Đã Xác Minh ARV',
          action: { tab: 'home', filters: { verifiedCertificateOnly: true }, scrollToId: 'verified-certificates-section' },
        },
        {
          id: 'topic-vib-liquidation',
          label: 'Tài Sản Thanh Lý VIB',
          action: { tab: 'liquidation' },
        },
        {
          id: 'topic-ai-auction',
          label: 'Đấu Giá Bất Động Sản AI',
          action: { tab: 'auction' },
        },
      ],
    },

    // ROW 1 - COL 2
    {
      id: 'sale-listings',
      title: 'Bất động sản bán',
      items: [
        {
          id: 'sale-apartment',
          label: 'Bán căn hộ chung cư',
          subLinks: [
            { label: 'Bán căn hộ chung cư TP. Hồ Chí Minh', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'apartment', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
            { label: 'Bán căn hộ chung cư Hà Nội', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'apartment', city: 'Hà Nội' }, scrollToId: 'listings-container' } },
            { label: 'Bán căn hộ chung cư Đà Nẵng', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'apartment', city: 'Đà Nẵng' }, scrollToId: 'listings-container' } },
            { label: 'Tất cả căn hộ chung cư đang bán', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'apartment' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'sale-mini-apt',
          label: 'Bán chung cư mini, căn hộ dịch vụ',
          subLinks: [
            { label: 'Chung cư mini, CHDV TP. Hồ Chí Minh', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'apartment', city: 'TP. Hồ Chí Minh', keyword: 'căn hộ' }, scrollToId: 'listings-container' } },
            { label: 'Chung cư mini, CHDV Hà Nội', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'apartment', city: 'Hà Nội', keyword: 'căn hộ' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'sale-house',
          label: 'Bán nhà riêng',
          subLinks: [
            { label: 'Bán nhà riêng TP. Hồ Chí Minh', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
            { label: 'Bán nhà riêng Hà Nội', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house', city: 'Hà Nội' }, scrollToId: 'listings-container' } },
            { label: `Bán nhà riêng ${property.district}`, action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house', keyword: property.district }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'sale-villa',
          label: 'Bán biệt thự, liền kề',
          subLinks: [
            { label: 'Bán biệt thự, liền kề TP. Hồ Chí Minh', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'villa', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
            { label: 'Bán biệt thự, liền kề Hà Nội', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'villa', city: 'Hà Nội' }, scrollToId: 'listings-container' } },
            { label: 'Tất cả biệt thự, liền kề đang bán', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'villa' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'sale-streetfront',
          label: 'Bán nhà mặt phố, mặt tiền',
          subLinks: [
            { label: 'Nhà mặt phố TP. Hồ Chí Minh', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house', city: 'TP. Hồ Chí Minh', keyword: 'mặt tiền' }, scrollToId: 'listings-container' } },
            { label: 'Nhà mặt phố Hà Nội', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house', city: 'Hà Nội', keyword: 'mặt phố' }, scrollToId: 'listings-container' } },
            { label: 'Nhà phố kinh doanh toàn quốc', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house' }, scrollToId: 'listings-container' } },
          ],
        },
      ],
      extraItems: [
        {
          id: 'sale-land',
          label: 'Bán đất nền, đất thổ cư',
          subLinks: [
            { label: 'Đất nền TP. Hồ Chí Minh', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'land', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
            { label: 'Tất cả đất nền đang bán', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'land' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'sale-commercial',
          label: 'Bán shophouse, mặt bằng kinh doanh',
          subLinks: [
            { label: 'Shophouse, mặt bằng toàn quốc', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'commercial' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'sale-liquidation',
          label: 'Bất động sản Thanh lý VIB',
          subLinks: [
            { label: 'Danh sách tài sản thanh lý thế chấp VIB', action: { tab: 'liquidation' } },
          ],
        },
      ],
    },

    // ROW 1 - COL 3
    {
      id: 'rent-listings',
      title: 'Bất động sản thuê',
      items: [
        {
          id: 'rent-apartment',
          label: 'Thuê căn hộ chung cư',
          subLinks: [
            { label: 'Thuê căn hộ TP. Hồ Chí Minh', action: { tab: 'rent', filters: { purpose: 'rent', propertyType: 'apartment', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
            { label: 'Thuê căn hộ Hà Nội', action: { tab: 'rent', filters: { purpose: 'rent', propertyType: 'apartment', city: 'Hà Nội' }, scrollToId: 'listings-container' } },
            { label: 'Tất cả căn hộ cho thuê', action: { tab: 'rent', filters: { purpose: 'rent', propertyType: 'apartment' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'rent-mini-apt',
          label: 'Thuê chung cư mini, căn hộ dịch vụ',
          subLinks: [
            { label: 'Thuê CHDV TP. Hồ Chí Minh', action: { tab: 'rent', filters: { purpose: 'rent', propertyType: 'apartment', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
            { label: 'Thuê CHDV Hà Nội', action: { tab: 'rent', filters: { purpose: 'rent', propertyType: 'apartment', city: 'Hà Nội' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'rent-house',
          label: 'Thuê nhà riêng',
          subLinks: [
            { label: 'Thuê nhà riêng TP. Hồ Chí Minh', action: { tab: 'rent', filters: { purpose: 'rent', propertyType: 'house', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
            { label: 'Thuê nhà riêng Hà Nội', action: { tab: 'rent', filters: { purpose: 'rent', propertyType: 'house', city: 'Hà Nội' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'rent-villa',
          label: 'Thuê biệt thự, liền kề',
          subLinks: [
            { label: 'Thuê biệt thự TP. Hồ Chí Minh', action: { tab: 'rent', filters: { purpose: 'rent', propertyType: 'villa', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
            { label: 'Thuê biệt thự Hà Nội', action: { tab: 'rent', filters: { purpose: 'rent', propertyType: 'villa', city: 'Hà Nội' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'rent-streetfront',
          label: 'Thuê nhà mặt phố, mặt tiền',
          subLinks: [
            { label: 'Thuê mặt tiền kinh doanh TP.HCM', action: { tab: 'rent', filters: { purpose: 'rent', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
            { label: 'Thuê mặt phố kinh doanh Hà Nội', action: { tab: 'rent', filters: { purpose: 'rent', city: 'Hà Nội' }, scrollToId: 'listings-container' } },
          ],
        },
      ],
      extraItems: [
        {
          id: 'rent-office',
          label: 'Thuê văn phòng, shophouse',
          subLinks: [
            { label: 'Thuê shophouse, mặt bằng', action: { tab: 'rent', filters: { purpose: 'rent', propertyType: 'commercial' }, scrollToId: 'listings-container' } },
          ],
        },
      ],
    },

    // ROW 1 - COL 4
    {
      id: 'nationwide',
      title: 'Bất động sản toàn quốc',
      items: [
        {
          id: 'nw-sale-hn',
          label: 'Mua bán bất động sản Hà Nội',
          subLinks: [
            { label: 'Bất động sản Quận Tây Hồ', action: { tab: 'sale', filters: { purpose: 'sale', city: 'Hà Nội', keyword: 'Tây Hồ' }, scrollToId: 'listings-container' } },
            { label: 'Bất động sản Quận Cầu Giấy', action: { tab: 'sale', filters: { purpose: 'sale', city: 'Hà Nội', keyword: 'Cầu Giấy' }, scrollToId: 'listings-container' } },
            { label: 'Tất cả nhà đất bán Hà Nội', action: { tab: 'sale', filters: { purpose: 'sale', city: 'Hà Nội' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'nw-rent-hn',
          label: 'Cho thuê bất động sản Hà Nội',
          subLinks: [
            { label: 'Cho thuê căn hộ Hà Nội', action: { tab: 'rent', filters: { purpose: 'rent', city: 'Hà Nội', propertyType: 'apartment' }, scrollToId: 'listings-container' } },
            { label: 'Tất cả nhà đất cho thuê Hà Nội', action: { tab: 'rent', filters: { purpose: 'rent', city: 'Hà Nội' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'nw-sale-hcm',
          label: 'Mua bán bất động sản Hồ Chí Minh',
          subLinks: [
            { label: 'Nhà đất bán TP. Thủ Đức', action: { tab: 'sale', filters: { purpose: 'sale', city: 'TP. Hồ Chí Minh', keyword: 'Thủ Đức' }, scrollToId: 'listings-container' } },
            { label: 'Nhà đất bán Quận 7', action: { tab: 'sale', filters: { purpose: 'sale', city: 'TP. Hồ Chí Minh', keyword: 'Quận 7' }, scrollToId: 'listings-container' } },
            { label: 'Nhà đất bán Bình Thạnh', action: { tab: 'sale', filters: { purpose: 'sale', city: 'TP. Hồ Chí Minh', keyword: 'Bình Thạnh' }, scrollToId: 'listings-container' } },
            { label: 'Tất cả nhà đất bán TP. Hồ Chí Minh', action: { tab: 'sale', filters: { purpose: 'sale', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'nw-rent-hcm',
          label: 'Cho thuê bất động sản Hồ Chí Minh',
          subLinks: [
            { label: 'Cho thuê căn hộ TP. Hồ Chí Minh', action: { tab: 'rent', filters: { purpose: 'rent', city: 'TP. Hồ Chí Minh', propertyType: 'apartment' }, scrollToId: 'listings-container' } },
            { label: 'Tất cả nhà đất cho thuê TP.HCM', action: { tab: 'rent', filters: { purpose: 'rent', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
          ],
        },
      ],
    },

    // ROW 2 - COL 1
    {
      id: 'featured-projects',
      title: 'Dự án nổi bật',
      items: [
        {
          id: 'proj-apt',
          label: 'Căn hộ chung cư',
          subLinks: [
            { label: 'Vinhomes Grand Park', action: { tab: 'sale', filters: { keyword: 'Vinhomes' }, scrollToId: 'listings-container' } },
            { label: 'Masteri Centre Point', action: { tab: 'sale', filters: { keyword: 'Masteri' }, scrollToId: 'listings-container' } },
            { label: 'Xem mục Dự án mới 2026', action: { tab: 'projects' } },
          ],
        },
        {
          id: 'proj-villa',
          label: 'Biệt thự liền kề',
          subLinks: [
            { label: 'Biệt thự The Global City', action: { tab: 'sale', filters: { propertyType: 'villa' }, scrollToId: 'listings-container' } },
            { label: 'Biệt thự Phú Mỹ Hưng', action: { tab: 'sale', filters: { keyword: 'Phú Mỹ Hưng' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'proj-urban',
          label: 'Khu đô thị mới',
          subLinks: [
            { label: 'Khu đô thị Thủ Thiêm', action: { tab: 'sale', filters: { keyword: 'Thủ Thiêm' }, scrollToId: 'listings-container' } },
            { label: 'Khu đô thị Sala & Vinhomes', action: { tab: 'projects' } },
          ],
        },
        {
          id: 'proj-complex',
          label: 'Khu phức hợp',
          subLinks: [
            { label: 'Empire City & Sunwah Pearl', action: { tab: 'projects' } },
            { label: 'Landmark 81 - Vinhomes Central Park', action: { tab: 'sale', filters: { keyword: 'Central Park' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'proj-other',
          label: 'Dự án khác',
          subLinks: [
            { label: 'Dự án nổi bật Đà Nẵng', action: { tab: 'sale', filters: { city: 'Đà Nẵng' }, scrollToId: 'listings-container' } },
            { label: 'Tất cả dự án mới 2026', action: { tab: 'projects' } },
          ],
        },
      ],
    },

    // ROW 2 - COL 2
    {
      id: 'featured-developers',
      title: 'Chủ đầu tư nổi bật',
      items: [
        {
          id: 'dev-vinhomes',
          label: 'Bất động sản Vinhomes',
          subLinks: [
            { label: 'Vinhomes Grand Park (TP. Thủ Đức)', action: { tab: 'sale', filters: { keyword: 'Vinhomes' }, scrollToId: 'listings-container' } },
            { label: 'Vinhomes Central Park & Golden River', action: { tab: 'sale', filters: { keyword: 'Vinhomes', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
            { label: 'Vinhomes Ocean Park & Smart City', action: { tab: 'sale', filters: { keyword: 'Vinhomes', city: 'Hà Nội' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'dev-sunshine',
          label: 'Bất động sản Sunshine',
          subLinks: [
            { label: 'Sunshine City & Sunshine Diamond River', action: { tab: 'sale', filters: { keyword: 'Sunshine' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'dev-pmh',
          label: 'Bất động sản Phú Mỹ Hưng',
          subLinks: [
            { label: 'Căn hộ & Biệt thự Phú Mỹ Hưng Quận 7', action: { tab: 'sale', filters: { keyword: 'Phú Mỹ Hưng' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'dev-masterise',
          label: 'Bất động sản Masterise Homes',
          subLinks: [
            { label: 'Masteri Thảo Điền & Lumière Riverside', action: { tab: 'sale', filters: { keyword: 'Masteri' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'dev-hungthinh',
          label: 'Bất động sản Hưng Thịnh',
          subLinks: [
            { label: 'Dự án Hưng Thịnh TP. Hồ Chí Minh', action: { tab: 'sale', filters: { keyword: 'Hưng Thịnh' }, scrollToId: 'listings-container' } },
          ],
        },
      ],
      extraItems: [
        {
          id: 'dev-novaland',
          label: 'Bất động sản Novaland',
          subLinks: [
            { label: 'Tất cả dự án Novaland', action: { tab: 'sale', filters: { keyword: 'Novaland' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'dev-khangdien',
          label: 'Bất động sản Khang Điền',
          subLinks: [
            { label: 'Nhà phố, biệt thự Khang Điền', action: { tab: 'sale', filters: { keyword: 'Khang Điền' }, scrollToId: 'listings-container' } },
          ],
        },
      ],
    },

    // ROW 2 - COL 3
    {
      id: 'by-district',
      title: 'Bất động sản Quận/Huyện',
      items: [
        {
          id: 'dist-house-hcm',
          label: 'Nhà riêng Hồ Chí Minh',
          subLinks: [
            { label: 'Nhà riêng TP. Thủ Đức', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house', city: 'TP. Hồ Chí Minh', keyword: 'Thủ Đức' }, scrollToId: 'listings-container' } },
            { label: 'Nhà riêng Quận Bình Thạnh', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house', city: 'TP. Hồ Chí Minh', keyword: 'Bình Thạnh' }, scrollToId: 'listings-container' } },
            { label: 'Nhà riêng Quận Tân Phú', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house', city: 'TP. Hồ Chí Minh', keyword: 'Tân Phú' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'dist-house-hn',
          label: 'Nhà riêng Hà Nội',
          subLinks: [
            { label: 'Nhà riêng Quận Cầu Giấy', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house', city: 'Hà Nội', keyword: 'Cầu Giấy' }, scrollToId: 'listings-container' } },
            { label: 'Nhà riêng Quận Tây Hồ', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house', city: 'Hà Nội', keyword: 'Tây Hồ' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'dist-apt-hn',
          label: 'Căn hộ chung cư Hà Nội',
          subLinks: [
            { label: 'Chung cư Quận Tây Hồ', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'apartment', city: 'Hà Nội', keyword: 'Tây Hồ' }, scrollToId: 'listings-container' } },
            { label: 'Chung cư Quận Nam Từ Liêm', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'apartment', city: 'Hà Nội', keyword: 'Từ Liêm' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'dist-apt-hcm',
          label: 'Căn hộ chung cư Hồ Chí Minh',
          subLinks: [
            { label: 'Chung cư TP. Thủ Đức', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'apartment', city: 'TP. Hồ Chí Minh', keyword: 'Thủ Đức' }, scrollToId: 'listings-container' } },
            { label: 'Chung cư Quận 7', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'apartment', city: 'TP. Hồ Chí Minh', keyword: 'Quận 7' }, scrollToId: 'listings-container' } },
            { label: 'Chung cư Quận Bình Thạnh', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'apartment', city: 'TP. Hồ Chí Minh', keyword: 'Bình Thạnh' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'dist-street-hcm',
          label: 'Nhà mặt tiền Hồ Chí Minh',
          subLinks: [
            { label: 'Nhà mặt tiền Quận 1 & Quận 3', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
            { label: `Bất động sản cùng khu vực ${property.district}`, action: { tab: 'sale', filters: { keyword: property.district }, scrollToId: 'listings-container' } },
          ],
        },
      ],
      extraItems: [
        {
          id: 'dist-current-area',
          label: `Bất động sản ${property.district}, ${property.city}`,
          subLinks: [
            { label: `Mua bán tại ${property.district}`, action: { tab: 'sale', filters: { purpose: 'sale', keyword: property.district }, scrollToId: 'listings-container' } },
            { label: `Cho thuê tại ${property.district}`, action: { tab: 'rent', filters: { purpose: 'rent', keyword: property.district }, scrollToId: 'listings-container' } },
          ],
        },
      ],
    },

    // ROW 2 - COL 4
    {
      id: 'nationwide-prices',
      title: 'Giá bất động sản toàn quốc',
      items: [
        {
          id: 'price-apt',
          label: 'Giá căn hộ chung cư',
          subLinks: [
            { label: 'Định giá AI căn hộ TP. Hồ Chí Minh', action: { tab: 'home', aiTool: 'valuation' } },
            { label: 'Định giá AI căn hộ Hà Nội', action: { tab: 'home', aiTool: 'valuation' } },
          ],
        },
        {
          id: 'price-house-land',
          label: 'Giá nhà đất',
          subLinks: [
            { label: `Định giá nhà đất khu vực ${property.district}`, action: { tab: 'home', aiTool: 'valuation' } },
            { label: 'AI Quét tin ảo & đối chiếu giá thật', action: { tab: 'home', aiTool: 'antiFake' } },
          ],
        },
        {
          id: 'price-villa',
          label: 'Giá biệt thự, liền kề',
          subLinks: [
            { label: 'Tham khảo giá biệt thự đang bán', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'villa' }, scrollToId: 'listings-container' } },
            { label: 'Thẩm định giá biệt thự bằng AI', action: { tab: 'home', aiTool: 'valuation' } },
          ],
        },
        {
          id: 'price-streetfront',
          label: 'Giá nhà mặt phố, mặt tiền',
          subLinks: [
            { label: 'Giá nhà mặt phố TP. Hồ Chí Minh', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house', city: 'TP. Hồ Chí Minh' }, scrollToId: 'listings-container' } },
            { label: 'Giá nhà mặt phố Hà Nội', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'house', city: 'Hà Nội' }, scrollToId: 'listings-container' } },
          ],
        },
        {
          id: 'price-shophouse',
          label: 'Giá shophouse, nhà phố',
          subLinks: [
            { label: 'Bảng giá shophouse, mặt bằng kinh doanh', action: { tab: 'sale', filters: { purpose: 'sale', propertyType: 'commercial' }, scrollToId: 'listings-container' } },
            { label: 'Tính lãi suất vay mua nhà', action: { tab: 'home', aiTool: 'loan' } },
          ],
        },
      ],
      extraItems: [
        {
          id: 'price-liquidation',
          label: 'Giá tài sản thanh lý VIB',
          subLinks: [
            { label: 'Xem bảng giá phát mại VIB mới nhất', action: { tab: 'liquidation' } },
          ],
        },
      ],
    },
  ];

  return (
    <div className="border-t border-slate-200 pt-7 mt-2 bg-white">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
        {categories.map((category) => {
          const isCatExpanded = Boolean(expandedCategories[category.id]);
          const visibleItems = isCatExpanded && category.extraItems
            ? [...category.items, ...category.extraItems]
            : category.items;

          return (
            <div key={category.id} className="space-y-3">
              <h4 className="text-[13px] font-bold text-slate-900 tracking-tight">
                {category.title}
              </h4>

              <ul className="space-y-2.5">
                {visibleItems.map((item) => {
                  const hasDropdown = Boolean(item.subLinks && item.subLinks.length > 0);
                  const isOpen = Boolean(expandedItems[item.id]);

                  return (
                    <li key={item.id} className="space-y-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (hasDropdown) {
                            toggleItem(item.id);
                          } else if (item.action) {
                            onNavigate(item.action);
                          }
                        }}
                        className="w-full text-left text-[12.5px] text-slate-700 hover:text-orange-600 transition-colors inline-flex items-center gap-1.5 cursor-pointer group leading-snug"
                      >
                        <span className="group-hover:underline">{item.label}</span>
                        {hasDropdown && (
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-slate-400 group-hover:text-orange-500 shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-orange-600' : ''
                            }`}
                          />
                        )}
                      </button>

                      {hasDropdown && isOpen && item.subLinks && (
                        <ul className="pl-3 border-l-2 border-slate-100 space-y-1.5 py-0.5 animate-in fade-in duration-150">
                          {item.subLinks.map((sub, idx) => (
                            <li key={idx}>
                              <button
                                type="button"
                                onClick={() => onNavigate(sub.action)}
                                className="text-left text-[11.5px] text-slate-500 hover:text-orange-600 hover:underline transition-colors cursor-pointer leading-snug"
                              >
                                {sub.label}
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>

              {category.extraItems && category.extraItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => toggleCategoryMore(category.id)}
                  className="text-[12.5px] font-semibold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer pt-0.5 inline-block"
                >
                  {isCatExpanded ? 'Thu gọn' : 'Xem thêm'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
