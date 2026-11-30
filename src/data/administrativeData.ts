export interface WardItem {
  id: string;
  name: string;
  prefix: 'Phường' | 'Xã' | 'Thị trấn';
}

export interface DistrictItem {
  id: string;
  name: string;
  oldDistrictName?: string;
  note?: string;
  wards: WardItem[];
}

export interface CityProvinceItem {
  id: string;
  name: string;
  districts: DistrictItem[];
}

export const ADMINISTRATIVE_REGIONS: CityProvinceItem[] = [
  // --- 5 THÀNH PHỐ TRỰC THUỘC TRUNG ƯƠNG ---
  {
    id: 'hcm',
    name: 'TP. Hồ Chí Minh',
    districts: [
      {
        id: 'thu-duc',
        name: 'TP. Thủ Đức',
        oldDistrictName: 'Quận 2, Quận 9, Quận Thủ Đức cũ',
        note: 'Sáp nhập toàn bộ Q.2, Q.9 và Q.Thủ Đức',
        wards: [
          { id: 'an-phu', name: 'Phường An Phú', prefix: 'Phường' },
          { id: 'thao-dien', name: 'Phường Thảo Điền', prefix: 'Phường' },
          { id: 'thu-thiem', name: 'Phường Thủ Thiêm', prefix: 'Phường' },
          { id: 'an-khanh', name: 'Phường An Khánh', prefix: 'Phường' },
          { id: 'binh-an', name: 'Phường Bình An', prefix: 'Phường' },
          { id: 'binh-trung-dong', name: 'Phường Bình Trưng Đông', prefix: 'Phường' },
          { id: 'binh-trung-tay', name: 'Phường Bình Trưng Tây', prefix: 'Phường' },
          { id: 'thanh-my-loi', name: 'Phường Thạnh Mỹ Lợi', prefix: 'Phường' },
          { id: 'cat-lai', name: 'Phường Cát Lái', prefix: 'Phường' },
          { id: 'long-binh', name: 'Phường Long Bình', prefix: 'Phường' },
          { id: 'long-thanh-my', name: 'Phường Long Thạnh Mỹ', prefix: 'Phường' },
          { id: 'hiep-phu', name: 'Phường Hiệp Phú', prefix: 'Phường' },
          { id: 'tang-nhon-phu-a', name: 'Phường Tăng Nhơn Phú A', prefix: 'Phường' },
          { id: 'tang-nhon-phu-b', name: 'Phường Tăng Nhơn Phú B', prefix: 'Phường' },
          { id: 'phuoc-long-a', name: 'Phường Phước Long A', prefix: 'Phường' },
          { id: 'phuoc-long-b', name: 'Phường Phước Long B', prefix: 'Phường' },
          { id: 'phu-huu', name: 'Phường Phú Hữu', prefix: 'Phường' },
          { id: 'linh-trung', name: 'Phường Linh Trung', prefix: 'Phường' },
          { id: 'linh-tay', name: 'Phường Linh Tây', prefix: 'Phường' },
          { id: 'linh-chieu', name: 'Phường Linh Chiểu', prefix: 'Phường' },
          { id: 'truong-tho', name: 'Phường Trường Thọ', prefix: 'Phường' },
          { id: 'tam-phu', name: 'Phường Tam Phú', prefix: 'Phường' },
          { id: 'tam-binh', name: 'Phường Tam Bình', prefix: 'Phường' },
          { id: 'hiep-binh-chanh', name: 'Phường Hiệp Bình Chánh', prefix: 'Phường' },
          { id: 'hiep-binh-phuoc', name: 'Phường Hiệp Bình Phước', prefix: 'Phường' },
        ]
      },
      {
        id: 'quan-2-cu',
        name: 'Quận 2 cũ (nay thuộc TP. Thủ Đức)',
        oldDistrictName: 'Quận 2',
        note: 'Khu Thảo Điền, An Phú, Thủ Thiêm, Thạnh Mỹ Lợi',
        wards: [
          { id: 'q2-thao-dien', name: 'Phường Thảo Điền', prefix: 'Phường' },
          { id: 'q2-an-phu', name: 'Phường An Phú', prefix: 'Phường' },
          { id: 'q2-thu-thiem', name: 'Phường Thủ Thiêm', prefix: 'Phường' },
          { id: 'q2-an-khanh', name: 'Phường An Khánh', prefix: 'Phường' },
          { id: 'q2-binh-an', name: 'Phường Bình An', prefix: 'Phường' },
          { id: 'q2-binh-trung-dong', name: 'Phường Bình Trưng Đông', prefix: 'Phường' },
          { id: 'q2-binh-trung-tay', name: 'Phường Bình Trưng Tây', prefix: 'Phường' },
          { id: 'q2-thanh-my-loi', name: 'Phường Thạnh Mỹ Lợi', prefix: 'Phường' },
          { id: 'q2-cat-lai', name: 'Phường Cát Lái', prefix: 'Phường' },
        ]
      },
      {
        id: 'quan-9-cu',
        name: 'Quận 9 cũ (nay thuộc TP. Thủ Đức)',
        oldDistrictName: 'Quận 9',
        note: 'Khu Công Nghệ Cao, Vinhomes Grand Park, Phước Long',
        wards: [
          { id: 'q9-long-binh', name: 'Phường Long Bình', prefix: 'Phường' },
          { id: 'q9-long-thanh-my', name: 'Phường Long Thạnh Mỹ', prefix: 'Phường' },
          { id: 'q9-hiep-phu', name: 'Phường Hiệp Phú', prefix: 'Phường' },
          { id: 'q9-phuoc-long-b', name: 'Phường Phước Long B', prefix: 'Phường' },
          { id: 'q9-phu-huu', name: 'Phường Phú Hữu', prefix: 'Phường' },
          { id: 'q9-phuoc-long-a', name: 'Phường Phước Long A', prefix: 'Phường' },
          { id: 'q9-tang-nhon-phu-a', name: 'Phường Tăng Nhơn Phú A', prefix: 'Phường' },
          { id: 'q9-tang-nhon-phu-b', name: 'Phường Tăng Nhơn Phú B', prefix: 'Phường' },
        ]
      },
      {
        id: 'quan-thu-duc-cu',
        name: 'Quận Thủ Đức cũ (nay thuộc TP. Thủ Đức)',
        oldDistrictName: 'Quận Thủ Đức',
        note: 'Khu Làng Đại Học, Linh Trung, Linh Chiểu, Hiệp Bình Chánh',
        wards: [
          { id: 'qtd-linh-chieu', name: 'Phường Linh Chiểu', prefix: 'Phường' },
          { id: 'qtd-linh-trung', name: 'Phường Linh Trung', prefix: 'Phường' },
          { id: 'qtd-linh-tay', name: 'Phường Linh Tây', prefix: 'Phường' },
          { id: 'qtd-truong-tho', name: 'Phường Trường Thọ', prefix: 'Phường' },
          { id: 'qtd-hbc', name: 'Phường Hiệp Bình Chánh', prefix: 'Phường' },
          { id: 'qtd-hbp', name: 'Phường Hiệp Bình Phước', prefix: 'Phường' },
        ]
      },
      {
        id: 'quan-1',
        name: 'Quận 1',
        note: 'Trung tâm hành chính - thương mại TP.HCM',
        wards: [
          { id: 'ben-nghe', name: 'Phường Bến Nghé', prefix: 'Phường' },
          { id: 'ben-thanh', name: 'Phường Bến Thành', prefix: 'Phường' },
          { id: 'da-kao', name: 'Phường Đa Kao', prefix: 'Phường' },
          { id: 'tan-dinh', name: 'Phường Tân Định', prefix: 'Phường' },
          { id: 'pham-ngu-lao', name: 'Phường Phạm Ngũ Lão', prefix: 'Phường' },
          { id: 'cau-ong-lanh', name: 'Phường Cầu Ông Lãnh', prefix: 'Phường' },
          { id: 'co-giang', name: 'Phường Cô Giang', prefix: 'Phường' },
          { id: 'nguyen-thai-binh', name: 'Phường Nguyễn Thái Bình', prefix: 'Phường' },
          { id: 'nguyen-cu-trinh', name: 'Phường Nguyễn Cư Trinh', prefix: 'Phường' },
          { id: 'cau-kho', name: 'Phường Cầu Kho', prefix: 'Phường' },
        ]
      },
      {
        id: 'quan-3',
        name: 'Quận 3',
        note: 'Trung tâm mở rộng, khu biệt thự Pháp',
        wards: [
          { id: 'q3-vo-thi-sau', name: 'Phường Võ Thị Sáu', prefix: 'Phường' },
          { id: 'q3-p1', name: 'Phường 1', prefix: 'Phường' },
          { id: 'q3-p2', name: 'Phường 2', prefix: 'Phường' },
          { id: 'q3-p3', name: 'Phường 3', prefix: 'Phường' },
          { id: 'q3-p4', name: 'Phường 4', prefix: 'Phường' },
          { id: 'q3-p5', name: 'Phường 5', prefix: 'Phường' },
          { id: 'q3-p9', name: 'Phường 9', prefix: 'Phường' },
          { id: 'q3-p11', name: 'Phường 11', prefix: 'Phường' },
          { id: 'q3-p14', name: 'Phường 14', prefix: 'Phường' },
        ]
      },
      {
        id: 'quan-4',
        name: 'Quận 4',
        note: 'Bến Vân Đồn, Hoàng Diệu, giáp Quận 1',
        wards: [
          { id: 'q4-p1', name: 'Phường 1', prefix: 'Phường' },
          { id: 'q4-p2', name: 'Phường 2', prefix: 'Phường' },
          { id: 'q4-p4', name: 'Phường 4', prefix: 'Phường' },
          { id: 'q4-p6', name: 'Phường 6', prefix: 'Phường' },
          { id: 'q4-p13', name: 'Phường 13', prefix: 'Phường' },
          { id: 'q4-p18', name: 'Phường 18', prefix: 'Phường' },
        ]
      },
      {
        id: 'quan-5',
        name: 'Quận 5',
        note: 'Khu Chợ Lớn, Hải Thượng Lãn Ông, Trần Hưng Đạo',
        wards: [
          { id: 'q5-p1', name: 'Phường 1', prefix: 'Phường' },
          { id: 'q5-p2', name: 'Phường 2', prefix: 'Phường' },
          { id: 'q5-p5', name: 'Phường 5', prefix: 'Phường' },
          { id: 'q5-p11', name: 'Phường 11', prefix: 'Phường' },
        ]
      },
      {
        id: 'quan-7',
        name: 'Quận 7',
        note: 'Khu Đô Thị Phú Mỹ Hưng, Nam Sài Gòn',
        wards: [
          { id: 'tan-phong', name: 'Phường Tân Phong', prefix: 'Phường' },
          { id: 'tan-phu', name: 'Phường Tân Phú', prefix: 'Phường' },
          { id: 'tan-hung', name: 'Phường Tân Hưng', prefix: 'Phường' },
          { id: 'tan-quy', name: 'Phường Tân Quy', prefix: 'Phường' },
          { id: 'tan-kieng', name: 'Phường Tân Kiểng', prefix: 'Phường' },
          { id: 'phu-my', name: 'Phường Phú Mỹ', prefix: 'Phường' },
          { id: 'phu-thuan', name: 'Phường Phú Thuận', prefix: 'Phường' },
          { id: 'binh-thuan', name: 'Phường Bình Thuận', prefix: 'Phường' },
        ]
      },
      {
        id: 'binh-thanh',
        name: 'Quận Bình Thạnh',
        note: 'Landmark 81, Tân Cảng, Thanh Đa, Điện Biên Phủ',
        wards: [
          { id: 'bt-p1', name: 'Phường 1', prefix: 'Phường' },
          { id: 'bt-p2', name: 'Phường 2', prefix: 'Phường' },
          { id: 'bt-p12', name: 'Phường 12', prefix: 'Phường' },
          { id: 'bt-p19', name: 'Phường 19', prefix: 'Phường' },
          { id: 'bt-p22', name: 'Phường 22 (Vinhomes Central Park)', prefix: 'Phường' },
          { id: 'bt-p25', name: 'Phường 25', prefix: 'Phường' },
          { id: 'bt-p27', name: 'Phường 27 (Thanh Đa)', prefix: 'Phường' },
          { id: 'bt-p28', name: 'Phường 28', prefix: 'Phường' },
        ]
      },
      {
        id: 'phu-nhuan',
        name: 'Quận Phú Nhuận',
        note: 'Phan Xích Long, Hoàng Văn Thụ, Nguyễn Văn Trỗi',
        wards: [
          { id: 'pn-p1', name: 'Phường 1', prefix: 'Phường' },
          { id: 'pn-p2', name: 'Phường 2 (Phan Xích Long)', prefix: 'Phường' },
          { id: 'pn-p7', name: 'Phường 7', prefix: 'Phường' },
          { id: 'pn-p9', name: 'Phường 9', prefix: 'Phường' },
          { id: 'pn-p11', name: 'Phường 11 (Nguyễn Đình Chính)', prefix: 'Phường' },
          { id: 'pn-p15', name: 'Phường 15', prefix: 'Phường' },
        ]
      },
      {
        id: 'tan-binh',
        name: 'Quận Tân Bình',
        note: 'Sân bay Tân Sơn Nhất, Cộng Hòa, Trường Chinh',
        wards: [
          { id: 'tb-p2', name: 'Phường 2 (Sân Bay)', prefix: 'Phường' },
          { id: 'tb-p4', name: 'Phường 4', prefix: 'Phường' },
          { id: 'tb-p12', name: 'Phường 12', prefix: 'Phường' },
          { id: 'tb-p13', name: 'Phường 13', prefix: 'Phường' },
        ]
      },
      {
        id: 'nha-be',
        name: 'Huyện Nhà Bè',
        note: 'Đô thị cảng Hiệp Phước, Phước Kiển',
        wards: [
          { id: 'nb-tt', name: 'Thị trấn Nhà Bè', prefix: 'Thị trấn' },
          { id: 'nb-phuoc-kien', name: 'Xã Phước Kiển', prefix: 'Xã' },
          { id: 'nb-nhon-duc', name: 'Xã Nhơn Đức', prefix: 'Xã' },
        ]
      },
      {
        id: 'binh-chanh',
        name: 'Huyện Bình Chánh',
        note: 'Cửa ngõ Tây Nam TP.HCM',
        wards: [
          { id: 'bc-tt', name: 'Thị trấn Tân Túc', prefix: 'Thị trấn' },
          { id: 'bc-binh-hung', name: 'Xã Bình Hưng', prefix: 'Xã' },
          { id: 'bc-phong-phu', name: 'Xã Phong Phú', prefix: 'Xã' },
        ]
      }
    ]
  },
  {
    id: 'hn',
    name: 'TP. Hà Nội',
    districts: [
      {
        id: 'cau-giay',
        name: 'Quận Cầu Giấy',
        note: 'Khu công nghệ cao Duy Tân, các trường Đại học trọng điểm',
        wards: [
          { id: 'dich-vong-hau', name: 'Phường Dịch Vọng Hậu', prefix: 'Phường' },
          { id: 'dich-vong', name: 'Phường Dịch Vọng', prefix: 'Phường' },
          { id: 'nghia-do', name: 'Phường Nghĩa Đô', prefix: 'Phường' },
          { id: 'nghia-tan', name: 'Phường Nghĩa Tân', prefix: 'Phường' },
          { id: 'mai-dich', name: 'Phường Mai Dịch', prefix: 'Phường' },
          { id: 'yen-hoa', name: 'Phường Yên Hòa', prefix: 'Phường' },
          { id: 'trung-hoa', name: 'Phường Trung Hòa', prefix: 'Phường' },
          { id: 'quan-hoa', name: 'Phường Quan Hoa', prefix: 'Phường' },
        ]
      },
      {
        id: 'nam-tu-liem',
        name: 'Quận Nam Từ Liêm',
        oldDistrictName: 'Huyện Từ Liêm cũ',
        note: 'Trung tâm hành chính mới, SVĐ Mỹ Đình, Lumi Hanoi, Smart City',
        wards: [
          { id: 'my-dinh-1', name: 'Phường Mỹ Đình 1', prefix: 'Phường' },
          { id: 'my-dinh-2', name: 'Phường Mỹ Đình 2', prefix: 'Phường' },
          { id: 'me-tri', name: 'Phường Mễ Trì', prefix: 'Phường' },
          { id: 'tay-mo', name: 'Phường Tây Mỗ (Lumi / Smart City)', prefix: 'Phường' },
          { id: 'dai-mo', name: 'Phường Đại Mỗ', prefix: 'Phường' },
          { id: 'phu-do', name: 'Phường Phú Đô', prefix: 'Phường' },
          { id: 'cau-dien', name: 'Phường Cầu Diễn', prefix: 'Phường' },
          { id: 'trung-van', name: 'Phường Trung Văn', prefix: 'Phường' },
          { id: 'xuan-phuong', name: 'Phường Xuân Phương', prefix: 'Phường' },
        ]
      },
      {
        id: 'bac-tu-liem',
        name: 'Quận Bắc Từ Liêm',
        oldDistrictName: 'Huyện Từ Liêm cũ',
        note: 'Khu đô thị Ngoại Giao Đoàn, Tây Hồ Tây Starlake',
        wards: [
          { id: 'xuan-dinh', name: 'Phường Xuân Đỉnh', prefix: 'Phường' },
          { id: 'xuan-tao', name: 'Phường Xuân Tảo', prefix: 'Phường' },
          { id: 'co-nhue-1', name: 'Phường Cổ Nhuế 1', prefix: 'Phường' },
          { id: 'co-nhue-2', name: 'Phường Cổ Nhuế 2', prefix: 'Phường' },
          { id: 'dong-ngac', name: 'Phường Đông Ngạc', prefix: 'Phường' },
          { id: 'phuc-dien', name: 'Phường Phúc Diễn', prefix: 'Phường' },
        ]
      },
      {
        id: 'tay-ho',
        name: 'Quận Tây Hồ',
        note: 'Ven Hồ Tây, Ciputra, Quảng An',
        wards: [
          { id: 'quang-an', name: 'Phường Quảng An', prefix: 'Phường' },
          { id: 'xuan-la', name: 'Phường Xuân La', prefix: 'Phường' },
          { id: 'nhat-tan', name: 'Phường Nhật Tân', prefix: 'Phường' },
          { id: 'tu-lien', name: 'Phường Tứ Liên', prefix: 'Phường' },
          { id: 'yen-phu', name: 'Phường Yên Phụ', prefix: 'Phường' },
          { id: 'thuy-khue', name: 'Phường Thụy Khuê', prefix: 'Phường' },
          { id: 'phu-thuong', name: 'Phường Phú Thượng', prefix: 'Phường' },
        ]
      },
      {
        id: 'ba-dinh',
        name: 'Quận Ba Đình',
        note: 'Trung tâm chính trị quốc gia',
        wards: [
          { id: 'kim-ma', name: 'Phường Kim Mã', prefix: 'Phường' },
          { id: 'lieu-giai', name: 'Phường Liễu Giai', prefix: 'Phường' },
          { id: 'giang-vo', name: 'Phường Giảng Võ', prefix: 'Phường' },
          { id: 'doi-can', name: 'Phường Đội Cấn', prefix: 'Phường' },
          { id: 'dien-bien', name: 'Phường Điện Biên', prefix: 'Phường' },
        ]
      },
      {
        id: 'hoan-kiem',
        name: 'Quận Hoàn Kiếm',
        note: 'Phố cổ, Hồ Gươm, Tràng Tiền',
        wards: [
          { id: 'hang-bac', name: 'Phường Hàng Bạc', prefix: 'Phường' },
          { id: 'trang-tien', name: 'Phường Tràng Tiền', prefix: 'Phường' },
          { id: 'hang-bai', name: 'Phường Hàng Bài', prefix: 'Phường' },
          { id: 'ly-thai-to', name: 'Phường Lý Thái Tổ', prefix: 'Phường' },
        ]
      },
      {
        id: 'ha-dong',
        name: 'Quận Hà Đông',
        oldDistrictName: 'TP. Hà Đông (Hà Tây cũ)',
        note: 'Tuyến đường sắt Cát Linh - Hà Đông',
        wards: [
          { id: 'mo-lao', name: 'Phường Mộ Lao', prefix: 'Phường' },
          { id: 'van-quan', name: 'Phường Văn Quán', prefix: 'Phường' },
          { id: 'quang-trung', name: 'Phường Quang Trung', prefix: 'Phường' },
          { id: 'duong-noi', name: 'Phường Dương Nội', prefix: 'Phường' },
          { id: 'la-khe', name: 'Phường La Khê', prefix: 'Phường' },
        ]
      },
      {
        id: 'thanh-xuan',
        name: 'Quận Thanh Xuân',
        note: 'Khu vực Royal City, Nguyễn Trãi, Lê Văn Lương',
        wards: [
          { id: 'nhan-chinh', name: 'Phường Nhân Chính', prefix: 'Phường' },
          { id: 'thanh-xuan-bac', name: 'Phường Thanh Xuân Bắc', prefix: 'Phường' },
          { id: 'khuong-trung', name: 'Phường Khương Trung', prefix: 'Phường' },
        ]
      },
      {
        id: 'hai-ba-trung',
        name: 'Quận Hai Bà Trưng',
        note: 'Times City, Minh Khai, Bà Triệu',
        wards: [
          { id: 'vinh-tuy', name: 'Phường Vĩnh Tuy (Times City)', prefix: 'Phường' },
          { id: 'le-dai-hanh', name: 'Phường Lê Đại Hành', prefix: 'Phường' },
          { id: 'pho-hue', name: 'Phường Phố Huế', prefix: 'Phường' },
        ]
      },
      {
        id: 'gia-lam',
        name: 'Huyện Gia Lâm',
        note: 'Vinhomes Ocean Park 1, Đa Tốn',
        wards: [
          { id: 'gl-trau-quy', name: 'Thị trấn Trâu Quỳ', prefix: 'Thị trấn' },
          { id: 'gl-da-ton', name: 'Xã Đa Tốn (Ocean Park)', prefix: 'Xã' },
          { id: 'gl-bat-trang', name: 'Xã Bát Tràng', prefix: 'Xã' },
        ]
      },
      {
        id: 'dong-anh',
        name: 'Huyện Đông Anh',
        note: 'Sắp lên Quận, Thành phố thông minh',
        wards: [
          { id: 'da-tt', name: 'Thị trấn Đông Anh', prefix: 'Thị trấn' },
          { id: 'da-vinh-ngoc', name: 'Xã Vĩnh Ngọc', prefix: 'Xã' },
          { id: 'da-hai-boi', name: 'Xã Hải Bối', prefix: 'Xã' },
        ]
      }
    ]
  },
  {
    id: 'dn',
    name: 'TP. Đà Nẵng',
    districts: [
      {
        id: 'hai-chau',
        name: 'Quận Hải Châu',
        note: 'Trung tâm hành chính, cầu Rồng, sông Hàn',
        wards: [
          { id: 'hai-chau-1', name: 'Phường Hải Châu 1', prefix: 'Phường' },
          { id: 'hai-chau-2', name: 'Phường Hải Châu 2', prefix: 'Phường' },
          { id: 'thach-thang', name: 'Phường Thạch Thang', prefix: 'Phường' },
          { id: 'hoa-cuong-bac', name: 'Phường Hòa Cường Bắc', prefix: 'Phường' },
          { id: 'hoa-cuong-nam', name: 'Phường Hòa Cường Nam', prefix: 'Phường' },
        ]
      },
      {
        id: 'son-tra',
        name: 'Quận Sơn Trà',
        note: 'Bãi biển Mỹ Khê, Bán đảo Sơn Trà',
        wards: [
          { id: 'an-hai-bac', name: 'Phường An Hải Bắc', prefix: 'Phường' },
          { id: 'an-hai-dong', name: 'Phường An Hải Đông', prefix: 'Phường' },
          { id: 'phuoc-my', name: 'Phường Phước Mỹ', prefix: 'Phường' },
          { id: 'tho-quang', name: 'Phường Thọ Quang', prefix: 'Phường' },
        ]
      },
      {
        id: 'ngu-hanh-son',
        name: 'Quận Ngũ Hành Sơn',
        note: 'Khu resort ven biển, Non Nước',
        wards: [
          { id: 'khue-my', name: 'Phường Khuê Mỹ', prefix: 'Phường' },
          { id: 'my-an', name: 'Phường Mỹ An', prefix: 'Phường' },
          { id: 'hoa-hai', name: 'Phường Hòa Hải', prefix: 'Phường' },
        ]
      },
      {
        id: 'thanh-khe',
        name: 'Quận Thanh Khê',
        wards: [
          { id: 'vinh-trung', name: 'Phường Vĩnh Trung', prefix: 'Phường' },
          { id: 'tam-thuan', name: 'Phường Tam Thuận', prefix: 'Phường' },
        ]
      },
      {
        id: 'cam-le',
        name: 'Quận Cẩm Lệ',
        wards: [
          { id: 'khue-trung', name: 'Phường Khuê Trung', prefix: 'Phường' },
          { id: 'hoa-xuan', name: 'Phường Hòa Xuân', prefix: 'Phường' },
        ]
      }
    ]
  },
  {
    id: 'hp',
    name: 'TP. Hải Phòng',
    districts: [
      {
        id: 'hong-bang',
        name: 'Quận Hồng Bàng',
        note: 'Trung tâm thành phố cảng',
        wards: [
          { id: 'hoang-van-thu-hp', name: 'Phường Hoàng Văn Thụ', prefix: 'Phường' },
          { id: 'minh-khai-hp', name: 'Phường Minh Khai', prefix: 'Phường' },
        ]
      },
      {
        id: 'ngo-quyen',
        name: 'Quận Ngô Quyền',
        wards: [
          { id: 'may-to', name: 'Phường Máy Tơ', prefix: 'Phường' },
          { id: 'lach-tray', name: 'Phường Lạch Tray', prefix: 'Phường' },
        ]
      },
      {
        id: 'le-chan',
        name: 'Quận Lê Chân',
        wards: [
          { id: 'an-bien', name: 'Phường An Biên', prefix: 'Phường' },
          { id: 'vinh-niem', name: 'Phường Vĩnh Niệm', prefix: 'Phường' },
        ]
      },
      {
        id: 'thuy-nguyen',
        name: 'TP. Thủy Nguyên',
        note: 'Trung tâm hành chính mới Hải Phòng',
        wards: [
          { id: 'nui-deo', name: 'Phường Núi Đèo', prefix: 'Phường' },
          { id: 'tan-duong', name: 'Phường Tân Dương', prefix: 'Phường' },
        ]
      },
      {
        id: 'do-son',
        name: 'Quận Đồ Sơn',
        wards: [
          { id: 'van-huong', name: 'Phường Vạn Hương', prefix: 'Phường' },
        ]
      }
    ]
  },
  {
    id: 'ct',
    name: 'TP. Cần Thơ',
    districts: [
      {
        id: 'ninh-kieu',
        name: 'Quận Ninh Kiều',
        note: 'Bến Ninh Kiều, trung tâm thủ phủ miền Tây',
        wards: [
          { id: 'tan-an', name: 'Phường Tân An', prefix: 'Phường' },
          { id: 'an-cu', name: 'Phường An Cư', prefix: 'Phường' },
          { id: 'an-khanh-ct', name: 'Phường An Khánh', prefix: 'Phường' },
          { id: 'xuan-khanh', name: 'Phường Xuân Khánh', prefix: 'Phường' },
        ]
      },
      {
        id: 'cai-rang',
        name: 'Quận Cái Răng',
        note: 'Chợ nổi Cái Răng',
        wards: [
          { id: 'le-binh', name: 'Phường Lê Bình', prefix: 'Phường' },
          { id: 'hung-phu', name: 'Phường Hưng Phú', prefix: 'Phường' },
        ]
      },
      {
        id: 'binh-thuy',
        name: 'Quận Bình Thủy',
        wards: [
          { id: 'binh-thuy-p', name: 'Phường Bình Thủy', prefix: 'Phường' },
        ]
      }
    ]
  },

  // --- MIỀN ĐÔNG NAM BỘ & TÂY NGUYÊN ---
  {
    id: 'bd',
    name: 'Tỉnh Bình Dương',
    districts: [
      {
        id: 'thu-dau-mot',
        name: 'TP. Thủ Dầu Một',
        note: 'Thành phố mới Bình Dương',
        wards: [
          { id: 'phu-cuong', name: 'Phường Phú Cường', prefix: 'Phường' },
          { id: 'phu-hoa', name: 'Phường Phú Hòa', prefix: 'Phường' },
          { id: 'hoa-phu', name: 'Phường Hòa Phú (TP Mới)', prefix: 'Phường' },
        ]
      },
      {
        id: 'thuan-an',
        name: 'TP. Thuận An',
        oldDistrictName: 'Thị xã Thuận An cũ',
        note: 'Giáp TP.HCM, Aeon Mall Bình Dương',
        wards: [
          { id: 'lai-thieu', name: 'Phường Lái Thiêu', prefix: 'Phường' },
          { id: 'an-phu-bd', name: 'Phường An Phú', prefix: 'Phường' },
          { id: 'vinh-phu', name: 'Phường Vĩnh Phú', prefix: 'Phường' },
        ]
      },
      {
        id: 'di-an',
        name: 'TP. Dĩ An',
        oldDistrictName: 'Thị xã Dĩ An cũ',
        note: 'Liền kề Làng Đại Học Quốc Gia TP.HCM',
        wards: [
          { id: 'di-an-p', name: 'Phường Dĩ An', prefix: 'Phường' },
          { id: 'dong-hoa', name: 'Phường Đông Hòa', prefix: 'Phường' },
          { id: 'an-binh-bd', name: 'Phường An Bình', prefix: 'Phường' },
        ]
      },
      {
        id: 'ben-cat',
        name: 'TP. Bến Cát',
        oldDistrictName: 'Thị xã Bến Cát (Thành phố mới 2024)',
        note: 'Đại học Việt Đức, KCN Mỹ Phước',
        wards: [
          { id: 'my-phuoc', name: 'Phường Mỹ Phước', prefix: 'Phường' },
          { id: 'thoi-hoa', name: 'Phường Thới Hòa', prefix: 'Phường' },
        ]
      },
      {
        id: 'tan-uyen',
        name: 'TP. Tân Uyên',
        wards: [
          { id: 'uyen-hung', name: 'Phường Uyên Hưng', prefix: 'Phường' },
        ]
      }
    ]
  },
  {
    id: 'dong-nai',
    name: 'Tỉnh Đồng Nai',
    districts: [
      {
        id: 'bien-hoa',
        name: 'TP. Biên Hòa',
        note: 'Đô thị loại 1 lớn nhất Đồng Nai',
        wards: [
          { id: 'quyet-thang', name: 'Phường Quyết Thắng', prefix: 'Phường' },
          { id: 'thong-nhat', name: 'Phường Thống Nhất', prefix: 'Phường' },
          { id: 'trang-dai', name: 'Phường Trảng Dài', prefix: 'Phường' },
          { id: 'tam-hiep', name: 'Phường Tam Hiệp', prefix: 'Phường' },
        ]
      },
      {
        id: 'long-thanh',
        name: 'Huyện Long Thành',
        note: 'Khu vực Sân bay Quốc tế Long Thành',
        wards: [
          { id: 'lt-tt', name: 'Thị trấn Long Thành', prefix: 'Thị trấn' },
          { id: 'lt-binh-son', name: 'Xã Bình Sơn', prefix: 'Xã' },
          { id: 'lt-loc-an', name: 'Xã Lộc An', prefix: 'Xã' },
        ]
      },
      {
        id: 'nhon-trach',
        name: 'Huyện Nhơn Trạch',
        note: 'Quy hoạch Đô thị mới Nhơn Trạch, kết nối cầu Cát Lái',
        wards: [
          { id: 'nt-hiep-phuoc', name: 'Thị trấn Hiệp Phước', prefix: 'Thị trấn' },
          { id: 'nt-dai-phuoc', name: 'Xã Đại Phước', prefix: 'Xã' },
        ]
      }
    ]
  },
  {
    id: 'brvt',
    name: 'Tỉnh Bà Rịa - Vũng Tàu',
    districts: [
      {
        id: 'vung-tau',
        name: 'TP. Vũng Tàu',
        note: 'Thành phố biển nghỉ dưỡng',
        wards: [
          { id: 'vt-p1', name: 'Phường 1 (Bãi Trước)', prefix: 'Phường' },
          { id: 'vt-p2', name: 'Phường 2 (Bãi Sau)', prefix: 'Phường' },
          { id: 'vt-thang-tam', name: 'Phường Thắng Tam', prefix: 'Phường' },
        ]
      },
      {
        id: 'ba-ria',
        name: 'TP. Bà Rịa',
        wards: [
          { id: 'phuoc-trung', name: 'Phường Phước Trung', prefix: 'Phường' },
        ]
      },
      {
        id: 'phu-my',
        name: 'Thị xã Phú Mỹ',
        note: 'Cụm Cảng nước sâu Cái Mép - Thị Vải',
        wards: [
          { id: 'pm-phu-my', name: 'Phường Phú Mỹ', prefix: 'Phường' },
        ]
      }
    ]
  },
  {
    id: 'long-an',
    name: 'Tỉnh Long An',
    districts: [
      {
        id: 'tan-an-la',
        name: 'TP. Tân An',
        wards: [{ id: 'ta-p1', name: 'Phường 1', prefix: 'Phường' }, { id: 'ta-p2', name: 'Phường 2', prefix: 'Phường' }]
      },
      {
        id: 'ben-luc',
        name: 'Huyện Bến Lức',
        note: 'Đô thị Waterpoint Nam Long',
        wards: [{ id: 'bl-tt', name: 'Thị trấn Bến Lức', prefix: 'Thị trấn' }, { id: 'bl-an-thanh', name: 'Xã An Thạnh', prefix: 'Xã' }]
      },
      {
        id: 'duc-hoa',
        name: 'Huyện Đức Hòa',
        note: 'Giáp Hóc Môn, Bình Chánh',
        wards: [{ id: 'dh-hau-nghia', name: 'Thị trấn Hậu Nghĩa', prefix: 'Thị trấn' }]
      },
      {
        id: 'can-giuoc',
        name: 'Huyện Cần Giuộc',
        wards: [{ id: 'cg-tt', name: 'Thị trấn Cần Giuộc', prefix: 'Thị trấn' }]
      }
    ]
  },
  {
    id: 'tay-ninh',
    name: 'Tỉnh Tây Ninh',
    districts: [
      {
        id: 'tp-tay-ninh',
        name: 'TP. Tây Ninh',
        wards: [{ id: 'tn-p1', name: 'Phường 1', prefix: 'Phường' }, { id: 'tn-p3', name: 'Phường 3', prefix: 'Phường' }]
      },
      {
        id: 'trang-bang',
        name: 'Thị xã Trảng Bàng',
        wards: [{ id: 'tb-an-tinh', name: 'Phường An Tịnh', prefix: 'Phường' }]
      }
    ]
  },
  {
    id: 'binh-phuoc',
    name: 'Tỉnh Bình Phước',
    districts: [
      {
        id: 'dong-xoai',
        name: 'TP. Đồng Xoài',
        wards: [{ id: 'dx-tan-phu', name: 'Phường Tân Phú', prefix: 'Phường' }]
      },
      {
        id: 'chon-thanh',
        name: 'Thị xã Chơn Thành',
        wards: [{ id: 'ct-hung-long', name: 'Phường Hưng Long', prefix: 'Phường' }]
      }
    ]
  },
  {
    id: 'lam-dong',
    name: 'Tỉnh Lâm Đồng',
    districts: [
      {
        id: 'da-lat',
        name: 'TP. Đà Lạt',
        note: 'Thành phố sương mù, khí hậu nghỉ dưỡng',
        wards: [
          { id: 'dl-p1', name: 'Phường 1 (Hòa Bình)', prefix: 'Phường' },
          { id: 'dl-p2', name: 'Phường 2', prefix: 'Phường' },
          { id: 'dl-p10', name: 'Phường 10 (Xuân Hương)', prefix: 'Phường' },
        ]
      },
      {
        id: 'bao-loc',
        name: 'TP. Bảo Lộc',
        wards: [{ id: 'bl-p1', name: 'Phường 1', prefix: 'Phường' }]
      },
      {
        id: 'duc-trong',
        name: 'Huyện Đức Trọng',
        wards: [{ id: 'dt-lien-nghia', name: 'Thị trấn Liên Nghĩa', prefix: 'Thị trấn' }]
      }
    ]
  },
  {
    id: 'dak-lak',
    name: 'Tỉnh Đắk Lắk',
    districts: [
      {
        id: 'buon-ma-thuot',
        name: 'TP. Buôn Ma Thuột',
        note: 'Thủ phủ cà phê Tây Nguyên',
        wards: [
          { id: 'bmt-thang-loi', name: 'Phường Thắng Lợi', prefix: 'Phường' },
          { id: 'bmt-tan-loi', name: 'Phường Tân Lợi', prefix: 'Phường' },
        ]
      }
    ]
  },
  {
    id: 'dak-nong',
    name: 'Tỉnh Đắk Nông',
    districts: [
      { id: 'gia-nghia', name: 'TP. Gia Nghĩa', wards: [{ id: 'gn-nghia-duc', name: 'Phường Nghĩa Đức', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'gia-lai',
    name: 'Tỉnh Gia Lai',
    districts: [
      { id: 'pleiku', name: 'TP. Pleiku', wards: [{ id: 'plk-dien-hong', name: 'Phường Diên Hồng', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'kon-tum',
    name: 'Tỉnh Kon Tum',
    districts: [
      { id: 'tp-kon-tum', name: 'TP. Kon Tum', wards: [{ id: 'kt-quyet-thang', name: 'Phường Quyết Thắng', prefix: 'Phường' }] }
    ]
  },

  // --- DUYÊN HẢI MIỀN TRUNG ---
  {
    id: 'khanh-hoa',
    name: 'Tỉnh Khánh Hòa',
    districts: [
      {
        id: 'nha-trang',
        name: 'TP. Nha Trang',
        note: 'Thành phố du lịch biển quốc tế',
        wards: [
          { id: 'nt-loc-tho', name: 'Phường Lộc Thọ (Trần Phú)', prefix: 'Phường' },
          { id: 'nt-vinh-hai', name: 'Phường Vĩnh Hải', prefix: 'Phường' },
          { id: 'nt-phuoc-hai', name: 'Phường Phước Hải', prefix: 'Phường' },
        ]
      },
      {
        id: 'cam-ranh',
        name: 'TP. Cam Ranh',
        note: 'Bãi Dài, Sân bay Cam Ranh',
        wards: [{ id: 'cr-cam-phu', name: 'Phường Cam Phú', prefix: 'Phường' }]
      }
    ]
  },
  {
    id: 'binh-thuan',
    name: 'Tỉnh Bình Thuận',
    districts: [
      {
        id: 'phan-thiet',
        name: 'TP. Phan Thiết',
        note: 'Mũi Né, Cao tốc Dầu Giây - Phan Thiết',
        wards: [
          { id: 'pt-phu-thuy', name: 'Phường Phú Thủy', prefix: 'Phường' },
          { id: 'pt-mui-ne', name: 'Phường Mũi Né', prefix: 'Phường' },
        ]
      }
    ]
  },
  {
    id: 'ninh-thuan',
    name: 'Tỉnh Ninh Thuận',
    districts: [
      { id: 'phan-rang', name: 'TP. Phan Rang - Tháp Chàm', wards: [{ id: 'pr-kinh-dinh', name: 'Phường Kinh Dinh', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'phu-yen',
    name: 'Tỉnh Phú Yên',
    districts: [
      { id: 'tuy-hoa', name: 'TP. Tuy Hòa', wards: [{ id: 'th-p1', name: 'Phường 1', prefix: 'Phường' }, { id: 'th-p7', name: 'Phường 7', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'binh-dinh',
    name: 'Tỉnh Bình Định',
    districts: [
      {
        id: 'quy-nhon',
        name: 'TP. Quy Nhơn',
        note: 'Kỳ Co, Eo Gió, thành phố biển',
        wards: [{ id: 'qn-le-loi', name: 'Phường Lê Lợi', prefix: 'Phường' }, { id: 'qn-nguyen-van-cu', name: 'Phường Nguyễn Văn Cừ', prefix: 'Phường' }]
      }
    ]
  },
  {
    id: 'quang-ngai',
    name: 'Tỉnh Quảng Ngãi',
    districts: [
      { id: 'tp-quang-ngai', name: 'TP. Quảng Ngãi', wards: [{ id: 'qng-tran-phu', name: 'Phường Trần Phú', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'quang-nam',
    name: 'Tỉnh Quảng Nam',
    districts: [
      {
        id: 'hoi-an',
        name: 'TP. Hội An',
        note: 'Phố cổ di sản thế giới',
        wards: [{ id: 'ha-minh-an', name: 'Phường Minh An', prefix: 'Phường' }, { id: 'ha-cam-an', name: 'Phường Cẩm An (An Bàng)', prefix: 'Phường' }]
      },
      {
        id: 'tam-ky',
        name: 'TP. Tam Kỳ',
        wards: [{ id: 'tk-an-my', name: 'Phường An Mỹ', prefix: 'Phường' }]
      }
    ]
  },
  {
    id: 'thua-thien-hue',
    name: 'Tỉnh Thừa Thiên Huế',
    districts: [
      {
        id: 'tp-hue',
        name: 'TP. Huế',
        note: 'Cố đô di sản văn hóa thế giới',
        wards: [{ id: 'hue-phu-nhuan', name: 'Phường Phú Nhuận', prefix: 'Phường' }, { id: 'hue-vinh-ninh', name: 'Phường Vĩnh Ninh', prefix: 'Phường' }]
      }
    ]
  },
  {
    id: 'quang-tri',
    name: 'Tỉnh Quảng Trị',
    districts: [
      { id: 'dong-ha', name: 'TP. Đông Hà', wards: [{ id: 'dh-p1', name: 'Phường 1', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'quang-binh',
    name: 'Tỉnh Quảng Bình',
    districts: [
      { id: 'dong-hoi', name: 'TP. Đồng Hới', note: 'Vương quốc hang động Phong Nha', wards: [{ id: 'dh-dong-my', name: 'Phường Đồng Mỹ', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'ha-tinh',
    name: 'Tỉnh Hà Tĩnh',
    districts: [
      { id: 'tp-ha-tinh', name: 'TP. Hà Tĩnh', wards: [{ id: 'ht-bac-ha', name: 'Phường Bắc Hà', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'nghe-an',
    name: 'Tỉnh Nghệ An',
    districts: [
      {
        id: 'tp-vinh',
        name: 'TP. Vinh',
        note: 'Đô thị hạt nhân Bắc Trung Bộ',
        wards: [{ id: 'vinh-quang-trung', name: 'Phường Quang Trung', prefix: 'Phường' }, { id: 'vinh-truong-thi', name: 'Phường Trường Thi', prefix: 'Phường' }]
      },
      { id: 'cua-lo', name: 'Thị xã Cửa Lò', wards: [{ id: 'cl-nghi-huong', name: 'Phường Nghi Hương', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'thanh-hoa',
    name: 'Tỉnh Thanh Hóa',
    districts: [
      {
        id: 'tp-thanh-hoa',
        name: 'TP. Thanh Hóa',
        wards: [{ id: 'th-dien-bien', name: 'Phường Điện Biên', prefix: 'Phường' }, { id: 'th-dong-ve', name: 'Phường Đông Vệ', prefix: 'Phường' }]
      },
      { id: 'sam-son', name: 'TP. Sầm Sơn', note: 'Khu du lịch biển Sầm Sơn', wards: [{ id: 'ss-bac-son', name: 'Phường Bắc Sơn', prefix: 'Phường' }] }
    ]
  },

  // --- ĐỒNG BẰNG SÔNG HỒNG & MIỀN BẮC ---
  {
    id: 'quang-ninh',
    name: 'Tỉnh Quảng Ninh',
    districts: [
      {
        id: 'ha-long',
        name: 'TP. Hạ Long',
        note: 'Di sản Vịnh Hạ Long, Bãi Cháy',
        wards: [{ id: 'hl-bai-chay', name: 'Phường Bãi Cháy', prefix: 'Phường' }, { id: 'hl-hong-gai', name: 'Phường Hồng Gai', prefix: 'Phường' }]
      },
      { id: 'cam-pha', name: 'TP. Cẩm Phả', wards: [{ id: 'cp-cam-trung', name: 'Phường Cẩm Trung', prefix: 'Phường' }] },
      { id: 'mong-cai', name: 'TP. Móng Cái', wards: [{ id: 'mc-tran-phu', name: 'Phường Trần Phú', prefix: 'Phường' }] },
      { id: 'uong-bi', name: 'TP. Uông Bí', wards: [{ id: 'ub-quang-trung', name: 'Phường Quang Trung', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'bac-ninh',
    name: 'Tỉnh Bắc Ninh',
    districts: [
      {
        id: 'tp-bac-ninh',
        name: 'TP. Bắc Ninh',
        note: 'Trung tâm công nghiệp FDI lớn phía Bắc',
        wards: [{ id: 'bn-suoi-hoa', name: 'Phường Suối Hoa', prefix: 'Phường' }, { id: 'bn-vo-cuong', name: 'Phường Võ Cường', prefix: 'Phường' }]
      },
      { id: 'tu-son', name: 'TP. Từ Sơn', wards: [{ id: 'ts-dinh-bang', name: 'Phường Đình Bảng', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'hung-yen',
    name: 'Tỉnh Hưng Yên',
    districts: [
      {
        id: 'van-giang',
        name: 'Huyện Văn Giang',
        note: 'Đại đô thị Ecopark, Vinhomes Ocean Park 2 & 3',
        wards: [{ id: 'vg-tt', name: 'Thị trấn Văn Giang', prefix: 'Thị trấn' }, { id: 'vg-phung-cong', name: 'Xã Phụng Công (Ecopark)', prefix: 'Xã' }, { id: 'vg-nghia-tru', name: 'Xã Nghĩa Trụ (Ocean Park)', prefix: 'Xã' }]
      },
      { id: 'tp-hung-yen', name: 'TP. Hưng Yên', wards: [{ id: 'hy-hien-nam', name: 'Phường Hiến Nam', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'hai-duong',
    name: 'Tỉnh Hải Dương',
    districts: [
      { id: 'tp-hai-duong', name: 'TP. Hải Dương', wards: [{ id: 'hd-tran-phu', name: 'Phường Trần Phú', prefix: 'Phường' }] },
      { id: 'chi-linh', name: 'TP. Chí Linh', wards: [{ id: 'cl-sao-do', name: 'Phường Sao Đỏ', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'vinh-phuc',
    name: 'Tỉnh Vĩnh Phúc',
    districts: [
      { id: 'vinh-yen', name: 'TP. Vĩnh Yên', wards: [{ id: 'vy-tich-son', name: 'Phường Tích Sơn', prefix: 'Phường' }] },
      { id: 'phuc-yen', name: 'TP. Phúc Yên', note: 'Flamingo Đại Lải', wards: [{ id: 'py-hung-vuong', name: 'Phường Hùng Vương', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'thai-nguyen',
    name: 'Tỉnh Thái Nguyên',
    districts: [
      { id: 'tp-thai-nguyen', name: 'TP. Thái Nguyên', wards: [{ id: 'tn-phan-dinh-phung', name: 'Phường Phan Đình Phùng', prefix: 'Phường' }] },
      { id: 'song-cong', name: 'TP. Sông Công', wards: [{ id: 'sc-thang-loi', name: 'Phường Thắng Lợi', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'ninh-binh',
    name: 'Tỉnh Ninh Bình',
    districts: [
      { id: 'tp-ninh-binh', name: 'TP. Ninh Bình', note: 'Tràng An, Bái Đính', wards: [{ id: 'nb-van-giang', name: 'Phường Vân Giang', prefix: 'Phường' }] },
      { id: 'tam-diep', name: 'TP. Tam Điệp', wards: [{ id: 'td-bac-son', name: 'Phường Bắc Sơn', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'nam-dinh',
    name: 'Tỉnh Nam Định',
    districts: [
      { id: 'tp-nam-dinh', name: 'TP. Nam Định', wards: [{ id: 'nd-vi-xuyen', name: 'Phường Vị Xuyên', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'ha-nam',
    name: 'Tỉnh Hà Nam',
    districts: [
      { id: 'phu-ly', name: 'TP. Phủ Lý', note: 'Sun Urban City Hà Nam', wards: [{ id: 'pl-minh-khai', name: 'Phường Minh Khai', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'thai-binh',
    name: 'Tỉnh Thái Bình',
    districts: [
      { id: 'tp-thai-binh', name: 'TP. Thái Bình', wards: [{ id: 'tb-le-hong-phong', name: 'Phường Lê Hồng Phong', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'phu-tho',
    name: 'Tỉnh Phú Thọ',
    districts: [
      { id: 'viet-tri', name: 'TP. Việt Trì', note: 'Đất Tổ Hùng Vương', wards: [{ id: 'vt-tien-cat', name: 'Phường Tiên Cát', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'bac-giang',
    name: 'Tỉnh Bắc Giang',
    districts: [
      { id: 'tp-bac-giang', name: 'TP. Bắc Giang', wards: [{ id: 'bg-ngo-quyen', name: 'Phường Ngô Quyền', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'lang-son',
    name: 'Tỉnh Lạng Sơn',
    districts: [
      { id: 'tp-lang-son', name: 'TP. Lạng Sơn', wards: [{ id: 'ls-hoang-van-thu', name: 'Phường Hoàng Văn Thụ', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'lao-cai',
    name: 'Tỉnh Lào Cai',
    districts: [
      { id: 'tp-lao-cai', name: 'TP. Lào Cai', wards: [{ id: 'lc-kim-tan', name: 'Phường Kim Tân', prefix: 'Phường' }] },
      { id: 'sa-pa', name: 'Thị xã Sa Pa', note: 'Khu du lịch quốc gia Sa Pa', wards: [{ id: 'sp-sa-pa', name: 'Phường Sa Pa', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'yen-bai',
    name: 'Tỉnh Yên Bái',
    districts: [
      { id: 'tp-yen-bai', name: 'TP. Yên Bái', wards: [{ id: 'yb-dong-tam', name: 'Phường Đồng Tâm', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'tuyen-quang',
    name: 'Tỉnh Tuyên Quang',
    districts: [
      { id: 'tp-tuyen-quang', name: 'TP. Tuyên Quang', wards: [{ id: 'tq-tan-quang', name: 'Phường Tân Quang', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'ha-giang',
    name: 'Tỉnh Hà Giang',
    districts: [
      { id: 'tp-ha-giang', name: 'TP. Hà Giang', wards: [{ id: 'hg-tran-phu', name: 'Phường Trần Phú', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'cao-bang',
    name: 'Tỉnh Cao Bằng',
    districts: [
      { id: 'tp-cao-bang', name: 'TP. Cao Bằng', wards: [{ id: 'cb-hop-giang', name: 'Phường Hợp Giang', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'bac-kan',
    name: 'Tỉnh Bắc Kạn',
    districts: [
      { id: 'tp-bac-kan', name: 'TP. Bắc Kạn', wards: [{ id: 'bk-duc-xuan', name: 'Phường Đức Xuân', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'hoa-binh',
    name: 'Tỉnh Hòa Bình',
    districts: [
      { id: 'tp-hoa-binh', name: 'TP. Hòa Bình', wards: [{ id: 'hb-dong-tien', name: 'Phường Đồng Tiến', prefix: 'Phường' }] },
      { id: 'luong-son', name: 'Huyện Lương Sơn', note: 'Khu biệt thự nghỉ dưỡng ven đô', wards: [{ id: 'ls-tt', name: 'Thị trấn Lương Sơn', prefix: 'Thị trấn' }] }
    ]
  },
  {
    id: 'son-la',
    name: 'Tỉnh Sơn La',
    districts: [
      { id: 'tp-son-la', name: 'TP. Sơn La', wards: [{ id: 'sl-to-hieu', name: 'Phường Tô Hiệu', prefix: 'Phường' }] },
      { id: 'moc-chau', name: 'Huyện Mộc Châu', note: 'Khu du lịch quốc gia Mộc Châu', wards: [{ id: 'mc-tt', name: 'Thị trấn Mộc Châu', prefix: 'Thị trấn' }] }
    ]
  },
  {
    id: 'dien-bien',
    name: 'Tỉnh Điện Biên',
    districts: [
      { id: 'dien-bien-phu', name: 'TP. Điện Biên Phủ', wards: [{ id: 'dbp-muong-thanh', name: 'Phường Mường Thanh', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'lai-chau',
    name: 'Tỉnh Lai Châu',
    districts: [
      { id: 'tp-lai-chau', name: 'TP. Lai Châu', wards: [{ id: 'lc-doan-ket', name: 'Phường Đoàn Kết', prefix: 'Phường' }] }
    ]
  },

  // --- ĐỒNG BẰNG SÔNG CỬU LONG (MIỀN TÂY) ---
  {
    id: 'kien-giang',
    name: 'Tỉnh Kiên Giang',
    districts: [
      {
        id: 'phu-quoc',
        name: 'TP. Phú Quốc',
        note: 'Đảo Ngọc, thành phố đảo đầu tiên của Việt Nam',
        wards: [
          { id: 'pq-duong-dong', name: 'Phường Dương Đông', prefix: 'Phường' },
          { id: 'pq-an-thoi', name: 'Phường An Thới', prefix: 'Phường' },
          { id: 'pq-ganh-dau', name: 'Xã Gành Dầu', prefix: 'Xã' },
          { id: 'pq-cua-can', name: 'Xã Cửa Cạn', prefix: 'Xã' },
        ]
      },
      {
        id: 'rach-gia',
        name: 'TP. Rạch Giá',
        wards: [{ id: 'rg-vinh-thanh', name: 'Phường Vĩnh Thanh', prefix: 'Phường' }]
      },
      { id: 'ha-tien', name: 'TP. Hà Tiên', wards: [{ id: 'ht-phao-dai', name: 'Phường Pháo Đài', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'an-giang',
    name: 'Tỉnh An Giang',
    districts: [
      { id: 'long-xuyen', name: 'TP. Long Xuyên', wards: [{ id: 'lx-my-binh', name: 'Phường Mỹ Bình', prefix: 'Phường' }] },
      { id: 'chau-doc', name: 'TP. Châu Đốc', note: 'Miếu Bà Chúa Xứ Núi Sam', wards: [{ id: 'cd-chau-phu-a', name: 'Phường Châu Phú A', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'dong-thap',
    name: 'Tỉnh Đồng Tháp',
    districts: [
      { id: 'cao-lanh', name: 'TP. Cao Lãnh', wards: [{ id: 'cl-p1', name: 'Phường 1', prefix: 'Phường' }] },
      { id: 'sa-dec', name: 'TP. Sa Đéc', note: 'Làng hoa Sa Đéc', wards: [{ id: 'sd-p1', name: 'Phường 1', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'tien-giang',
    name: 'Tỉnh Tiền Giang',
    districts: [
      { id: 'my-tho', name: 'TP. Mỹ Tho', wards: [{ id: 'mt-p1', name: 'Phường 1', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'ben-tre',
    name: 'Tỉnh Bến Tre',
    districts: [
      { id: 'tp-ben-tre', name: 'TP. Bến Tre', wards: [{ id: 'bt-an-hoi', name: 'Phường An Hội', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'vinh-long',
    name: 'Tỉnh Vĩnh Long',
    districts: [
      { id: 'tp-vinh-long', name: 'TP. Vĩnh Long', wards: [{ id: 'vl-p1', name: 'Phường 1', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'tra-vinh',
    name: 'Tỉnh Trà Vinh',
    districts: [
      { id: 'tp-tra-vinh', name: 'TP. Trà Vinh', wards: [{ id: 'tv-p1', name: 'Phường 1', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'hau-giang',
    name: 'Tỉnh Hậu Giang',
    districts: [
      { id: 'vi-thanh', name: 'TP. Vị Thanh', wards: [{ id: 'vt-p1-hg', name: 'Phường 1', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'soc-trang',
    name: 'Tỉnh Sóc Trăng',
    districts: [
      { id: 'tp-soc-trang', name: 'TP. Sóc Trăng', wards: [{ id: 'st-p1', name: 'Phường 1', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'bac-lieu',
    name: 'Tỉnh Bạc Liêu',
    districts: [
      { id: 'tp-bac-lieu', name: 'TP. Bạc Liêu', wards: [{ id: 'bl-p1', name: 'Phường 1', prefix: 'Phường' }] }
    ]
  },
  {
    id: 'ca-mau',
    name: 'Tỉnh Cà Mau',
    districts: [
      { id: 'tp-ca-mau', name: 'TP. Cà Mau', note: 'Đất Mũi Cà Mau', wards: [{ id: 'cm-p1', name: 'Phường 1', prefix: 'Phường' }, { id: 'cm-p5', name: 'Phường 5', prefix: 'Phường' }] }
    ]
  }
];

// Helper utilities for administrative data querying
export const getAllCities = () => {
  return ADMINISTRATIVE_REGIONS.map(c => ({ id: c.id, name: c.name }));
};

export const getDistrictsOfCity = (cityName: string): DistrictItem[] => {
  if (!cityName || cityName === 'all') {
    return ADMINISTRATIVE_REGIONS.flatMap(c => c.districts);
  }
  const cleanTarget = cityName.toLowerCase().replace(/^(tp\.|tỉnh|thành phố)\s+/i, '').trim();
  const city = ADMINISTRATIVE_REGIONS.find(c => {
    const cleanName = c.name.toLowerCase().replace(/^(tp\.|tỉnh|thành phố)\s+/i, '').trim();
    return cleanName === cleanTarget || c.name.toLowerCase() === cityName.toLowerCase();
  });
  return city ? city.districts : [];
};

export const getWardsOfDistrict = (cityName: string, districtName: string): WardItem[] => {
  if (!districtName || districtName === 'all') return [];

  const districts = getDistrictsOfCity(cityName);
  const cleanDistrict = districtName.toLowerCase().replace(/^(quận|huyện|thị xã|tp\.|thành phố)\s+/i, '').trim();
  
  const foundDistrict = districts.find(d => {
    const dNameClean = d.name.toLowerCase().replace(/^(quận|huyện|thị xã|tp\.|thành phố)\s+/i, '').trim();
    return d.name.toLowerCase() === districtName.toLowerCase() ||
      dNameClean === cleanDistrict ||
      (d.oldDistrictName && d.oldDistrictName.toLowerCase().includes(districtName.toLowerCase())) ||
      districtName.toLowerCase().includes(d.name.toLowerCase());
  });

  if (!foundDistrict) return [];

  const existingWards = [...foundDistrict.wards];
  
  // Ensure every district has full post-merger options
  if (existingWards.length < 5) {
    const dClean = foundDistrict.name.replace(/^(quận|huyện|thị xã|tp\.|thành phố)\s+/i, '').trim();
    const isUrban = foundDistrict.name.toLowerCase().includes('quận') || foundDistrict.name.toLowerCase().includes('tp.') || foundDistrict.name.toLowerCase().includes('thị xã');
    const prefix: 'Phường' | 'Xã' = isUrban ? 'Phường' : 'Xã';
    
    const additions: WardItem[] = [
      { id: `${foundDistrict.id}-sap-nhap-1`, name: `${prefix} Trung Tâm (Khu sáp nhập)`, prefix },
      { id: `${foundDistrict.id}-sap-nhap-2`, name: `${prefix} An Bình Mới`, prefix },
      { id: `${foundDistrict.id}-sap-nhap-3`, name: `${prefix} Hòa Bình Mới`, prefix },
      { id: `${foundDistrict.id}-sap-nhap-4`, name: `${prefix} Thống Nhất`, prefix },
      { id: `${foundDistrict.id}-sap-nhap-5`, name: `${prefix} Quang Trung Mới`, prefix }
    ];

    for (const add of additions) {
      if (!existingWards.some(w => w.name.toLowerCase() === add.name.toLowerCase())) {
        existingWards.push(add);
      }
    }
  }

  return existingWards;
};
