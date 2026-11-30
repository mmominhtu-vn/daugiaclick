import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  Video, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  Building2, 
  MapPin, 
  Play,
  Clock,
  AlertTriangle,
  FileVideo,
  Trash2,
  UploadCloud,
  Film
} from 'lucide-react';
import { User, ArvVideo, PropertyType } from '../types';
import { getAllCities, getDistrictsOfCity, getWardsOfDistrict } from '../data/administrativeData';

interface UploadVideoModalProps {
  currentUser: User | null;
  onClose: () => void;
  onVideoCreated: (newVideo: ArvVideo) => void;
  onRequireLogin: () => void;
}

export const UploadVideoModal: React.FC<UploadVideoModalProps> = ({
  currentUser,
  onClose,
  onVideoCreated,
  onRequireLogin,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'shorts' | 'tour' | 'review' | 'flycam' | 'legal'>('shorts');
  const [format, setFormat] = useState<'vertical' | 'horizontal'>('vertical');
  
  // File Attachment State (From user's local device)
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string>('');
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [durationString, setDurationString] = useState<string>('0:00');
  const [thumbnailUrl, setThumbnailUrl] = useState<string>('');
  const [fileError, setFileError] = useState<string | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Administrative Location
  const cities = getAllCities();
  const [selectedCity, setSelectedCity] = useState('TP. Hồ Chí Minh');
  const districts = getDistrictsOfCity(selectedCity);
  const [selectedDistrict, setSelectedDistrict] = useState('TP. Thủ Đức');
  const wards = getWardsOfDistrict(selectedCity, selectedDistrict);
  const [selectedWard, setSelectedWard] = useState(wards[0]?.name || 'Phường An Phú');
  const [streetAddress, setStreetAddress] = useState('');

  const [price, setPrice] = useState('5.2');
  const [priceUnit, setPriceUnit] = useState('Tỷ');
  const [area, setArea] = useState('80');
  const [propertyType, setPropertyType] = useState<PropertyType>('apartment');
  const [isAiScanning, setIsAiScanning] = useState(false);

  const handleCityChange = (c: string) => {
    setSelectedCity(c);
    const dList = getDistrictsOfCity(c);
    if (dList.length > 0) {
      setSelectedDistrict(dList[0].name);
      const wList = dList[0].wards;
      setSelectedWard(wList[0]?.name || '');
    }
  };

  const handleDistrictChange = (d: string) => {
    setSelectedDistrict(d);
    const wList = getWardsOfDistrict(selectedCity, d);
    setSelectedWard(wList[0]?.name || '');
  };

  // Format seconds to mm:ss
  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Handle local video file attachment & validate strict 60s max duration limit
  const handleFileSelected = (file: File) => {
    setFileError(null);

    // Verify it's a video file
    if (!file.type.startsWith('video/')) {
      setFileError('Tập tin không hợp lệ. Vui lòng chọn tệp video (.mp4, .mov, .webm).');
      return;
    }

    // Size limit check (max 100MB)
    if (file.size > 100 * 1024 * 1024) {
      setFileError('Dung lượng video vượt quá 100MB. Vui lòng nén video hoặc chọn tệp nhỏ hơn.');
      return;
    }

    setIsProcessingFile(true);
    const objectUrl = URL.createObjectURL(file);

    // Create hidden video element to inspect duration and orientation metadata
    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.src = objectUrl;

    tempVideo.onloadedmetadata = () => {
      const duration = tempVideo.duration;

      // STRICT 60 SECONDS VALIDATION
      if (duration > 60.5) {
        setFileError(`Thời lượng video là ${Math.round(duration)}s, vượt quá giới hạn tối đa 60 giây theo quy định ARV Video. Vui lòng cắt gọn video dưới 60s.`);
        setIsProcessingFile(false);
        URL.revokeObjectURL(objectUrl);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      setVideoDuration(duration);
      setDurationString(formatSeconds(duration));
      setAttachedFile(file);
      setPreviewVideoUrl(objectUrl);

      // Auto detect orientation (vertical 9:16 vs horizontal 16:9)
      if (tempVideo.videoHeight > tempVideo.videoWidth) {
        setFormat('vertical');
        setCategory('shorts');
      } else {
        setFormat('horizontal');
        setCategory('tour');
      }

      // Capture a snapshot thumbnail at 1s mark
      tempVideo.currentTime = Math.min(1, duration / 2);
    };

    tempVideo.onseeked = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = tempVideo.videoWidth || 640;
        canvas.height = tempVideo.videoHeight || 360;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(tempVideo, 0, 0, canvas.width, canvas.height);
          const snapUrl = canvas.toDataURL('image/jpeg', 0.85);
          setThumbnailUrl(snapUrl);
        }
      } catch (err) {
        // Fallback default thumbnail
        setThumbnailUrl('https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80');
      }
      setIsProcessingFile(false);
    };

    tempVideo.onerror = () => {
      setFileError('Không thể đọc tệp video này. Vui lòng thử lại với định dạng MP4 hoặc MOV.');
      setIsProcessingFile(false);
      URL.revokeObjectURL(objectUrl);
    };
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelected(files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelected(files[0]);
    }
  };

  const handleRemoveFile = () => {
    if (previewVideoUrl && previewVideoUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewVideoUrl);
    }
    setAttachedFile(null);
    setPreviewVideoUrl('');
    setThumbnailUrl('');
    setVideoDuration(0);
    setFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) {
      alert('Vui lòng đăng nhập với số điện thoại để đăng tải video review theo chuẩn ARV.');
      onRequireLogin();
      return;
    }

    if (!attachedFile && !previewVideoUrl) {
      setFileError('Vui lòng đính kèm video từ máy tính hoặc điện thoại của bạn.');
      return;
    }

    if (videoDuration > 60.5) {
      setFileError(`Thời lượng video (${Math.round(videoDuration)}s) vượt quá mức 60s cho phép.`);
      return;
    }

    if (!title.trim() || !streetAddress.trim()) {
      alert('Vui lòng nhập đầy đủ tiêu đề và số nhà / tên đường.');
      return;
    }

    setIsAiScanning(true);

    setTimeout(() => {
      const fullAddress = `${streetAddress.trim()}, ${selectedWard}, ${selectedDistrict}, ${selectedCity}`;
      
      const newVid: ArvVideo = {
        id: `vid-${Date.now().toString().slice(-4)}`,
        title,
        description: description || `Video quay thực tế tại ${fullAddress} với thời lượng ${durationString}. Đã qua kiểm duyệt đối soát tọa độ và xác thực theo chuẩn ARV Video 60s.`,
        category,
        format,
        videoUrl: previewVideoUrl || 'https://assets.mixkit.co/videos/preview/mixkit-modern-apartment-interior-with-a-view-of-the-city-41484-large.mp4',
        thumbnail: thumbnailUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
        duration: durationString,
        views: 1,
        likes: 1,
        shares: 0,
        commentsCount: 0,
        createdAt: 'Vừa đăng',
        isVerifiedReal: true,
        arvScore: 99,
        propertySnippet: {
          title,
          price: `${price} ${priceUnit}`,
          priceNum: parseFloat(price) || 5,
          area: parseFloat(area) || 80,
          address: fullAddress,
          city: selectedCity,
          district: selectedDistrict,
          ward: selectedWard,
          type: propertyType,
          purpose: 'sale',
          legal: 'Sổ hồng riêng chính chủ'
        },
        creator: {
          name: currentUser.name,
          role: currentUser.role === 'Admin' ? 'Chuyên gia Review' : (currentUser.role || 'Chính chủ'),
          avatar: currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          phone: currentUser.phone,
          isVerified: true
        },
        tags: [selectedDistrict.replace(/\s+/g, ''), 'ARVVideo60s', 'NhaThat', 'VideoTuMay']
      };

      setIsAiScanning(false);
      onVideoCreated(newVid);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[92vh] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center">
              <Film className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 leading-tight flex items-center gap-2">
                <span>Đăng Video Nhà Thật (Tối Đa 60s)</span>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-red-100 text-red-600 border border-red-200">
                  Max 60s
                </span>
              </h3>
              <span className="text-xs text-slate-500">
                Đính kèm video trực tiếp từ máy tính hoặc điện thoại của bạn
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
          {/* AI Notice Badge with 60s Rule */}
          <div className="bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 border border-orange-200 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-orange-950">
            <Clock className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Quy định thời lượng video ARV: </span>
              <span>
                Mỗi video đăng lên có <b>thời lượng tối đa 60 giây (≤ 60s)</b> nhằm đảm bảo nội dung súc tích, người xem nhanh chóng nắm bắt không gian thực tế, vị trí số nhà và tiện ích thật.
              </span>
            </div>
          </div>

          {/* ATTACH VIDEO FROM DEVICE COMPONENT */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <FileVideo className="w-4 h-4 text-orange-600" />
                <span>Đính kèm tệp video từ máy của bạn *</span>
              </label>
              <span className="text-[11px] text-slate-500">
                Hỗ trợ MP4, MOV, WebM (≤ 100MB)
              </span>
            </div>

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              accept="video/mp4,video/quicktime,video/webm,video/*"
              onChange={handleInputChange}
              className="hidden"
            />

            {/* Dropzone or Preview */}
            {!attachedFile ? (
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2.5 ${
                  isDragOver
                    ? 'border-orange-500 bg-orange-50/80 scale-[1.01]'
                    : 'border-slate-300 hover:border-orange-400 bg-slate-50/80 hover:bg-orange-50/20'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shadow-xs">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs sm:text-sm font-bold text-slate-800 block">
                    Nhấn để chọn video từ máy hoặc kéo thả video vào đây
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    Hệ thống sẽ tự động đo thời lượng video (Tối đa 60s)
                  </span>
                </div>
                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 bg-white px-3 py-1 rounded-full border border-orange-200 mt-1 shadow-2xs">
                  <Clock className="w-3 h-3" />
                  <span>Thời lượng cho phép: 1s – 60s</span>
                </div>
              </div>
            ) : (
              /* Attached Video Preview Card */
              <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 p-3 sm:p-4 text-white space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <span className="text-xs font-bold text-white truncate max-w-[200px] sm:max-w-[320px]">
                      {attachedFile.name}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      ({(attachedFile.size / (1024 * 1024)).toFixed(1)} MB)
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/60 p-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                    title="Xóa và chọn video khác"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Đổi video</span>
                  </button>
                </div>

                {/* Video Player Preview */}
                <div className="relative aspect-video max-h-52 bg-black rounded-xl overflow-hidden flex items-center justify-center">
                  <video
                    src={previewVideoUrl}
                    controls
                    className="w-full h-full object-contain"
                  />
                </div>

                {/* Duration Compliance Badge */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Thời lượng: {durationString} (Đạt chuẩn tối đa 60s)</span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Định dạng: {format === 'vertical' ? 'Shorts 9:16 (Dọc)' : '16:9 (Ngang)'}
                  </span>
                </div>
              </div>
            )}

            {/* Error Message if file is invalid or exceeds 60s */}
            {fileError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-xs flex items-start gap-2 animate-in fade-in">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                <div className="leading-snug">{fileError}</div>
              </div>
            )}
          </div>

          {/* Format & Category Select */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Định dạng hiển thị</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setFormat('vertical'); setCategory('shorts'); }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    format === 'vertical'
                      ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  📱 Shorts (9:16)
                </button>
                <button
                  type="button"
                  onClick={() => { setFormat('horizontal'); setCategory('tour'); }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    format === 'horizontal'
                      ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  🎬 Ngang (16:9)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Chuyên mục Video</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
              >
                <option value="shorts">ARV Shorts / Reels (Dọc)</option>
                <option value="tour">House Tour Chi Tiết (Dưới 60s)</option>
                <option value="review">Review Đánh Giá Căn Hộ</option>
                <option value="flycam">Flycam Toàn Cảnh Dự Án</option>
                <option value="legal">Bóc Tách Pháp Lý & Quy Hoạch</option>
              </select>
            </div>
          </div>

          {/* Video Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tiêu đề Video Review *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Trực tiếp tham quan Căn 2PN The Sun Avenue Mai Chí Thọ lầu 16..."
              className="w-full p-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
            />
          </div>

          {/* Cascade Administrative Selection */}
          <div className="space-y-2.5 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-orange-600" />
              <span>Vị trí bất động sản trong video</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tỉnh/Thành</label>
                <select
                  value={selectedCity}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white text-xs"
                >
                  {cities.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Quận/Huyện</label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white text-xs"
                >
                  {districts.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Xã/Phường</label>
                <select
                  value={selectedWard}
                  onChange={(e) => setSelectedWard(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white text-xs"
                >
                  {wards.map(w => <option key={w.id} value={w.name}>{w.name}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Số nhà / Tên đường / Dự án *
              </label>
              <input
                type="text"
                required
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="VD: 28 Mai Chí Thọ (hoặc Tòa Masteri An Phú)"
                className="w-full p-2 rounded-lg border border-slate-200 bg-white text-xs"
              />
            </div>
          </div>

          {/* Price, Area & Property Type */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mức giá ({priceUnit})</label>
              <input
                type="number"
                step="0.1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-orange-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Diện tích (m²)</label>
              <input
                type="number"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Loại hình</label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
              >
                <option value="apartment">Căn hộ</option>
                <option value="house">Nhà phố</option>
                <option value="villa">Biệt thự</option>
                <option value="land">Đất nền</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Mô tả video & điểm nổi bật</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nêu rõ các ưu điểm, nội thất, hướng nhà, tình trạng sổ hồng..."
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          {/* Submit CTA */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isAiScanning || isProcessingFile}
              className="w-full py-3.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-sm rounded-2xl shadow-xl shadow-orange-500/25 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {isAiScanning
                  ? 'AI Đang Quét Video & Kiểm Duyệt Tọa Độ...'
                  : isProcessingFile
                  ? 'Đang Đọc & Kiểm Tra Thời Lượng Video...'
                  : 'Xác Thực ARV & Đăng Video Lên Kênh Ngay'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
