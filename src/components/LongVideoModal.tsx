import React, { useState } from 'react';
import { 
  X, 
  Heart, 
  Share2, 
  Bookmark, 
  MessageCircle, 
  ShieldCheck, 
  CheckCircle2, 
  MapPin, 
  DollarSign, 
  Maximize, 
  Calendar, 
  ExternalLink,
  Sparkles,
  Send,
  Building,
  Check
} from 'lucide-react';
import { ArvVideo } from '../types';
import { buildVideoShareUrl, copyShareUrl } from '../utils/shareLink';

interface LongVideoModalProps {
  video: ArvVideo;
  onClose: () => void;
  onOpenPropertyDetails?: (propertyId: string) => void;
  onScheduleViewing?: (propertySnippet: ArvVideo['propertySnippet']) => void;
}

export const LongVideoModal: React.FC<LongVideoModalProps> = ({
  video,
  onClose,
  onOpenPropertyDetails,
  onScheduleViewing,
}) => {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(video.likes);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState(video.comments || [
    {
      id: 'c1',
      userName: 'Hoàng Minh Tuấn',
      userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
      comment: 'Video quay flycam rất sắc nét, góc quay thấy rõ toàn cảnh dự án và quy hoạch đường giao thông kết nối!',
      createdAt: '1 ngày trước',
      likes: 12
    }
  ]);

  const handleLike = () => {
    if (isLiked) {
      setLikeCount(prev => prev - 1);
      setIsLiked(false);
    } else {
      setLikeCount(prev => prev + 1);
      setIsLiked(true);
    }
  };

  const handleShare = async () => {
    const url = buildVideoShareUrl(video.id);
    await copyShareUrl(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setComments(prev => [
      {
        id: `c-${Date.now()}`,
        userName: 'Bạn (Thành viên ARV)',
        userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
        comment: newComment.trim(),
        createdAt: 'Vừa xong',
        likes: 0
      },
      ...prev
    ]);
    setNewComment('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-slate-900 rounded-3xl max-w-5xl w-full overflow-hidden shadow-2xl border border-slate-800 flex flex-col text-white max-h-[94vh] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80 sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-bold text-orange-400 uppercase tracking-wider">
              ARV 4K Video Tour • Đối Soát Thực Tế
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto flex-1">
          {/* 16:9 Video Player */}
          <div className="relative aspect-video w-full bg-black">
            <video
              src={video.videoUrl}
              poster={video.thumbnail}
              controls
              autoPlay
              className="w-full h-full object-cover"
            />
          </div>

          {/* Video Metadata & Actions Row */}
          <div className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    ARV Score: {video.arvScore}/100
                  </span>
                  <span className="text-xs text-slate-400">
                    {video.views.toLocaleString()} lượt xem • {video.createdAt}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
                  {video.title}
                </h2>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={handleLike}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    isLiked
                      ? 'bg-rose-600 border-rose-500 text-white shadow-md shadow-rose-600/30'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-white' : ''}`} />
                  <span>{likeCount}</span>
                </button>

                <button
                  onClick={() => setIsBookmarked(!isBookmarked)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    isBookmarked
                      ? 'bg-amber-500 border-amber-400 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-white' : ''}`} />
                  <span>{isBookmarked ? 'Đã lưu' : 'Lưu video'}</span>
                </button>

                <button
                  onClick={handleShare}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                  <span>{copied ? 'Đã sao chép link' : 'Chia sẻ'}</span>
                </button>
              </div>
            </div>

            {/* Grid Layout: Left Description & Creator; Right Linked Property */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Creator and Details */}
              <div className="lg:col-span-7 space-y-5">
                {/* Creator Card */}
                <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-2xl border border-slate-800">
                  <div className="flex items-center gap-3">
                    <img
                      src={video.creator.avatar}
                      alt={video.creator.name}
                      className="w-12 h-12 rounded-xl object-cover border border-orange-500/50"
                    />
                    <div>
                      <div className="text-sm font-bold text-white flex items-center gap-1.5">
                        <span>{video.creator.name}</span>
                        {video.creator.isVerified && (
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        )}
                      </div>
                      <div className="text-xs text-orange-400 font-semibold">
                        {video.creator.role}
                      </div>
                    </div>
                  </div>

                  <a
                    href={`tel:${video.creator.phone.replace(/\s+/g, '')}`}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <span>Gọi {video.creator.phone}</span>
                  </a>
                </div>

                {/* Description */}
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Thông tin chi tiết video
                  </div>
                  <p className="text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                    {video.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {video.tags.map((tag, i) => (
                      <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-slate-900 text-slate-300 border border-slate-800">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Comments Section */}
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <MessageCircle className="w-4 h-4 text-orange-400" />
                      <span>Thảo luận & Đánh giá ({comments.length})</span>
                    </h4>
                  </div>

                  {/* Comment Input */}
                  <form onSubmit={handleAddComment} className="flex gap-2">
                    <input
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Đặt câu hỏi về bất động sản trong video..."
                      className="flex-1 py-2.5 px-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-white focus:outline-hidden focus:ring-1 focus:ring-orange-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Gửi</span>
                    </button>
                  </form>

                  {/* Comment list */}
                  <div className="space-y-3 pt-2">
                    {comments.map(c => (
                      <div key={c.id} className="flex items-start gap-3 text-xs bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
                        <img
                          src={c.userAvatar}
                          alt={c.userName}
                          className="w-8 h-8 rounded-full object-cover shrink-0"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-white">{c.userName}</span>
                            <span className="text-[10px] text-slate-500">{c.createdAt}</span>
                          </div>
                          <p className="text-slate-300 leading-relaxed">{c.comment}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: DIRECT LINKED PROPERTY ON ARV */}
              <div className="lg:col-span-5 bg-gradient-to-b from-orange-500/10 via-slate-950 to-slate-950 p-5 rounded-2xl border border-orange-500/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-orange-400 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-orange-500" />
                    <span>Bất Động Sản Trong Thước Phim Này</span>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                    Đã kiểm duyệt ARV
                  </span>
                </div>

                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-amber-400">
                      {video.propertySnippet.price}
                    </span>
                    <span className="text-xs font-semibold text-slate-300">
                      Diện tích: {video.propertySnippet.area} m²
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white line-clamp-2">
                    {video.propertySnippet.title}
                  </h3>

                  <div className="flex items-start gap-2 text-xs text-slate-300">
                    <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                    <span>{video.propertySnippet.address}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
                    <div>
                      <span className="text-slate-500 block text-[11px]">Pháp lý:</span>
                      <span className="font-semibold text-emerald-400">{video.propertySnippet.legal}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Hình thức:</span>
                      <span className="font-semibold text-white">
                        {video.propertySnippet.purpose === 'sale' ? 'Mua bán' : 'Cho thuê'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* CTAs */}
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (video.linkedPropertyId && onOpenPropertyDetails) {
                        onClose();
                        onOpenPropertyDetails(video.linkedPropertyId);
                      } else {
                        alert(`Đang mở chi tiết tin đăng tại ${video.propertySnippet.address}`);
                      }
                    }}
                    className="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Xem Hồ Sơ & Giá Niêm Yết Đầy Đủ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (onScheduleViewing) {
                        onClose();
                        onScheduleViewing(video.propertySnippet);
                      } else {
                        alert(`Đã gửi yêu cầu xem nhà cho môi giới: ${video.creator.phone}`);
                      }
                    }}
                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Calendar className="w-4 h-4 text-amber-400" />
                    <span>Đặt Lịch Đi Xem Thực Tế Ngay</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
