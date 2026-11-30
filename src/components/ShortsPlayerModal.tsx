import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Heart, 
  Share2, 
  MessageCircle, 
  Bookmark, 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  ChevronUp, 
  ChevronDown, 
  ShieldCheck, 
  MapPin, 
  Phone, 
  Calendar, 
  ExternalLink,
  Send,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { ArvVideo, Property } from '../types';
import { buildVideoShareUrl, copyShareUrl } from '../utils/shareLink';

interface ShortsPlayerModalProps {
  videos: ArvVideo[];
  initialVideoId: string;
  onClose: () => void;
  onOpenPropertyDetails?: (propertyId: string) => void;
  onScheduleViewing?: (propertySnippet: ArvVideo['propertySnippet']) => void;
}

export const ShortsPlayerModal: React.FC<ShortsPlayerModalProps> = ({
  videos,
  initialVideoId,
  onClose,
  onOpenPropertyDetails,
  onScheduleViewing,
}) => {
  const shortsList = videos.filter(v => v.format === 'vertical');
  const initialIndex = shortsList.findIndex(v => v.id === initialVideoId);
  const [currentIndex, setCurrentIndex] = useState(initialIndex >= 0 ? initialIndex : 0);

  const currentVideo = shortsList[currentIndex] || shortsList[0];

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [localComments, setLocalComments] = useState(currentVideo?.comments || []);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(currentVideo?.likes || 0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  // Sync state when currentIndex changes
  useEffect(() => {
    if (currentVideo) {
      setLocalComments(currentVideo.comments || []);
      setLikeCount(currentVideo.likes || 0);
      setIsLiked(false);
      setIsBookmarked(false);
      setIsPlaying(true);
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {
          // Autoplay policy fallback: mute and play
          setIsMuted(true);
          if (videoRef.current) {
            videoRef.current.muted = true;
            videoRef.current.play().catch(() => {});
          }
        });
      }
    }
  }, [currentIndex, currentVideo]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleNext = () => {
    if (currentIndex < shortsList.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentIndex(0); // loop back
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    } else {
      setCurrentIndex(shortsList.length - 1);
    }
  };

  const handleToggleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLiked) {
      setLikeCount(prev => prev - 1);
      setIsLiked(false);
    } else {
      setLikeCount(prev => prev + 1);
      setIsLiked(true);
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = buildVideoShareUrl(currentVideo.id);
    await copyShareUrl(url);
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2000);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const added = {
      id: `c-${Date.now()}`,
      userName: 'Bạn (Người dùng ARV)',
      userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      comment: newComment.trim(),
      createdAt: 'Vừa xong',
      likes: 0
    };

    setLocalComments(prev => [added, ...prev]);
    setNewComment('');
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') handleNext();
      if (e.key === 'ArrowUp') handlePrev();
      if (e.key === 'Escape') onClose();
      if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, isPlaying]);

  if (!currentVideo) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-0 sm:p-4 overflow-hidden select-none animate-in fade-in duration-200">
      {/* Top Controls: Close button & ARV Video Branding */}
      <div className="absolute top-4 left-4 z-30 flex items-center gap-3">
        <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 text-white text-xs font-bold">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          <span className="text-orange-400">ARV Shorts</span>
          <span>•</span>
          <span className="text-slate-300">Nhà Thật Video Thật</span>
        </div>
      </div>

      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-30 p-2.5 rounded-full bg-black/60 hover:bg-white/20 text-white backdrop-blur-md transition-all cursor-pointer border border-white/10"
        title="Đóng (Esc)"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Vertical Navigation Buttons (Up / Down) */}
      <div className="hidden md:flex flex-col gap-3 absolute right-6 top-1/2 -translate-y-1/2 z-30">
        <button
          onClick={handlePrev}
          className="p-3 rounded-full bg-white/10 hover:bg-white/25 text-white backdrop-blur-md transition-all cursor-pointer border border-white/20"
          title="Video trước (Phím Mũi Tên Lên)"
        >
          <ChevronUp className="w-6 h-6" />
        </button>
        <button
          onClick={handleNext}
          className="p-3 rounded-full bg-white/10 hover:bg-white/25 text-white backdrop-blur-md transition-all cursor-pointer border border-white/20"
          title="Video tiếp theo (Phím Mũi Tên Xuống)"
        >
          <ChevronDown className="w-6 h-6" />
        </button>
      </div>

      {/* Main Video Frame (9:16 Aspect Ratio) */}
      <div 
        className="relative w-full max-w-[420px] h-full sm:h-[92vh] max-h-[850px] bg-slate-950 sm:rounded-3xl overflow-hidden shadow-2xl border border-white/10 flex flex-col justify-end"
        onClick={togglePlay}
      >
        {/* HTML5 Video Element */}
        <video
          ref={videoRef}
          src={currentVideo.videoUrl}
          poster={currentVideo.thumbnail}
          className="absolute inset-0 w-full h-full object-cover cursor-pointer"
          loop
          playsInline
          autoPlay
          muted={isMuted}
        />

        {/* Play / Pause Overlay Indicator */}
        {!isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
            <div className="w-16 h-16 rounded-full bg-black/60 text-white flex items-center justify-center backdrop-blur-md border border-white/20 animate-scale">
              <Play className="w-8 h-8 fill-white ml-1" />
            </div>
          </div>
        )}

        {/* Top Floating Controls on Video */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          <button
            onClick={toggleMute}
            className="p-2 rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black/80 transition-colors cursor-pointer"
            title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>

        {/* Top Creator Info Bar */}
        <div className="absolute top-4 left-4 right-16 z-20 flex items-center gap-2.5 bg-gradient-to-b from-black/80 to-transparent p-2 rounded-2xl pointer-events-none">
          <img
            src={currentVideo.creator.avatar}
            alt={currentVideo.creator.name}
            className="w-9 h-9 rounded-full object-cover border-2 border-orange-500"
          />
          <div className="overflow-hidden">
            <div className="text-xs font-bold text-white flex items-center gap-1.5 leading-tight">
              <span className="truncate">{currentVideo.creator.name}</span>
              {currentVideo.creator.isVerified && (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              )}
            </div>
            <div className="text-[10px] text-orange-300 font-semibold leading-tight">
              {currentVideo.creator.role} • SĐT: {currentVideo.creator.phone}
            </div>
          </div>
        </div>

        {/* Right Interaction Sidebar (Like, Comment, Share, Save) */}
        <div className="absolute right-3 bottom-28 sm:bottom-32 z-20 flex flex-col items-center gap-4 text-white">
          {/* Like */}
          <button
            onClick={handleToggleLike}
            className="flex flex-col items-center gap-1 group cursor-pointer"
          >
            <div className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${
              isLiked 
                ? 'bg-rose-600/90 border-rose-500 text-white scale-110 shadow-lg shadow-rose-600/40' 
                : 'bg-black/40 border-white/20 text-white hover:bg-black/60'
            }`}>
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-white' : ''}`} />
            </div>
            <span className="text-[11px] font-bold drop-shadow-md">
              {likeCount >= 1000 ? `${(likeCount / 1000).toFixed(1)}k` : likeCount}
            </span>
          </button>

          {/* Comment */}
          <button
            onClick={(e) => { e.stopPropagation(); setShowComments(!showComments); }}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-black/40 border border-white/20 flex items-center justify-center backdrop-blur-md hover:bg-black/60 transition-all">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <span className="text-[11px] font-bold drop-shadow-md">
              {localComments.length}
            </span>
          </button>

          {/* Bookmark */}
          <button
            onClick={(e) => { e.stopPropagation(); setIsBookmarked(!isBookmarked); }}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <div className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${
              isBookmarked 
                ? 'bg-amber-500/90 border-amber-400 text-white' 
                : 'bg-black/40 border-white/20 text-white hover:bg-black/60'
            }`}>
              <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-white' : ''}`} />
            </div>
            <span className="text-[11px] font-bold drop-shadow-md">Lưu</span>
          </button>

          {/* Share */}
          <button
            onClick={handleShare}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-black/40 border border-white/20 flex items-center justify-center backdrop-blur-md hover:bg-black/60 transition-all">
              <Share2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-[11px] font-bold drop-shadow-md">Chia sẻ</span>
          </button>
        </div>

        {/* Bottom Video Information & Floating Property Card */}
        <div 
          className="relative z-10 p-4 pt-8 bg-gradient-to-t from-black via-black/85 to-transparent text-white space-y-3"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Title & Tags */}
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/90 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                ARV {currentVideo.arvScore}/100
              </span>
              <span className="text-[10px] text-slate-300">
                {currentVideo.views.toLocaleString()} lượt xem
              </span>
            </div>
            <h3 className="text-sm font-bold text-white line-clamp-2 leading-snug">
              {currentVideo.title}
            </h3>
            <p className="text-xs text-slate-300 line-clamp-2 mt-1 leading-relaxed font-normal">
              {currentVideo.description}
            </p>
          </div>

          {/* FLOATING ARV PROPERTY SNIPPET CARD */}
          <div className="bg-white/95 backdrop-blur-xl text-slate-900 rounded-2xl p-3 border border-white/40 shadow-xl space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-base font-black text-orange-600">
                    {currentVideo.propertySnippet.price}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">
                    • {currentVideo.propertySnippet.area} m²
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 truncate mt-0.5">
                  {currentVideo.propertySnippet.title}
                </h4>
                <div className="flex items-center gap-1 text-[11px] text-slate-500 truncate mt-0.5">
                  <MapPin className="w-3 h-3 text-orange-500 shrink-0" />
                  <span className="truncate">{currentVideo.propertySnippet.address}</span>
                </div>
              </div>
            </div>

            {/* Quick Action CTA buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  if (currentVideo.linkedPropertyId && onOpenPropertyDetails) {
                    onOpenPropertyDetails(currentVideo.linkedPropertyId);
                  } else {
                    alert(`Đang mở chi tiết bất động sản tại ${currentVideo.propertySnippet.address}`);
                  }
                }}
                className="py-2 px-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Xem tin này</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onScheduleViewing) {
                    onScheduleViewing(currentVideo.propertySnippet);
                  } else {
                    alert(`Đã gửi yêu cầu xem nhà cho môi giới: ${currentVideo.creator.phone}`);
                  }
                }}
                className="py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                <span>Đặt lịch xem</span>
              </button>
            </div>
          </div>
        </div>

        {/* Toast copied link notification */}
        {shareToast && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 bg-black/90 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-2xl border border-white/20 animate-in fade-in">
            ✓ Đã sao chép liên kết video ARV!
          </div>
        )}

        {/* COMMENTS BOTTOM DRAWER OVERLAY */}
        {showComments && (
          <div 
            className="absolute inset-x-0 bottom-0 top-1/3 bg-slate-950/95 backdrop-blur-xl z-40 rounded-t-3xl border-t border-slate-800 flex flex-col p-4 animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-orange-400" />
                Bình luận ({localComments.length})
              </span>
              <button
                onClick={() => setShowComments(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Comments list */}
            <div className="flex-1 overflow-y-auto py-3 space-y-3">
              {localComments.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">
                  Chưa có bình luận nào. Hãy là người đầu tiên nhận xét về căn nhà này!
                </div>
              ) : (
                localComments.map((c) => (
                  <div key={c.id} className="flex items-start gap-2.5 text-xs">
                    <img
                      src={c.userAvatar}
                      alt={c.userName}
                      className="w-7 h-7 rounded-full object-cover shrink-0"
                    />
                    <div className="flex-1 bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-white">{c.userName}</span>
                        <span className="text-[10px] text-slate-500">{c.createdAt}</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">{c.comment}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Comment form */}
            <form onSubmit={handleAddComment} className="pt-2 border-t border-slate-800 flex items-center gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Đặt câu hỏi về pháp lý, giá chốt hoặc căn hộ..."
                className="flex-1 py-2 px-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:ring-1 focus:ring-orange-500"
              />
              <button
                type="submit"
                className="p-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
