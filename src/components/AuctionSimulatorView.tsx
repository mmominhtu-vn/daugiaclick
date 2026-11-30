import React, { useState, useEffect, useRef } from 'react';
import { 
  Gavel, 
  ShieldCheck, 
  Clock, 
  Users, 
  User as UserIcon, 
  Award, 
  Flame, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight, 
  ArrowRight, 
  Sparkles, 
  RefreshCw, 
  Trophy, 
  FileText, 
  Building2, 
  MapPin, 
  DollarSign, 
  Layers,
  Check,
  X,
  Volume2,
  ArrowUpRight,
  QrCode,
  CreditCard,
  Key,
  Home,
  Download,
  Calendar,
  BadgeCheck,
  ExternalLink,
  PenTool,
  Copy,
  Landmark,
  Share2,
  PhoneCall,
  UploadCloud,
  FileCheck2,
  Receipt
} from 'lucide-react';
import { Property, User } from '../types';

interface AuctionSimulatorViewProps {
  properties: Property[];
  currentUser: User | null;
  onRequireLogin: (reason?: string) => void;
  onOpenPropertyDetail: (property: Property) => void;
}

interface BidRecord {
  id: string;
  bidderId: string;
  bidderName: string;
  bidderRole: string;
  bidderCity: string;
  isCurrentUser: boolean;
  amount: number;
  stepAmount: number;
  time: string;
}

interface Competitor {
  id: string;
  name: string;
  city: string;
  avatar: string;
  bidSpeed: number; // ms delay
  maxBudgetPercent: number; // e.g. 15% - 20%
}

const POOL_OF_COMPETITORS: Competitor[] = [
  { id: 'cmp-1', name: 'Nguyễn Văn Nam', city: 'Hà Nội', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', bidSpeed: 2500, maxBudgetPercent: 18.5 },
  { id: 'cmp-2', name: 'Lê Hoàng Anh', city: 'Đà Nẵng', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80', bidSpeed: 3000, maxBudgetPercent: 19.2 },
  { id: 'cmp-3', name: 'Trần Thị Mai', city: 'TP. Hồ Chí Minh', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80', bidSpeed: 2000, maxBudgetPercent: 20.0 },
  { id: 'cmp-4', name: 'Đặng Quốc Huy', city: 'Bình Dương', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80', bidSpeed: 3500, maxBudgetPercent: 16.0 },
  { id: 'cmp-5', name: 'Phạm Minh Tuấn', city: 'Hải Phòng', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80', bidSpeed: 2800, maxBudgetPercent: 19.8 },
];

export const AuctionSimulatorView: React.FC<AuctionSimulatorViewProps> = ({
  properties,
  currentUser,
  onRequireLogin,
  onOpenPropertyDetail,
}) => {
  // Step in auction flow:
  // 1: 'select' -> 2: 'deposit' -> 3: 'waiting' -> 4: 'mode' -> 5: 'bidding' -> 6: 'result' -> 7: 'pay90' -> 8: 'contract_handover' -> 9: 'completed'
  const [step, setStep] = useState<
    'select' | 'deposit' | 'waiting' | 'mode' | 'bidding' | 'result' | 'pay90' | 'contract_handover' | 'completed'
  >('select');

  // Selected property for auction
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(properties[0]?.id || '');
  const selectedProperty = properties.find(p => p.id === selectedPropertyId) || properties[0];

  // Auction configurations
  const STEP_PRICE = 5_000_000; // 5 triệu / 1 lần trả giá (theo yêu cầu đề bài)
  
  // Starting price in VNĐ (e.g. 4.65 Tỷ -> 4,650,000,000 VNĐ)
  const startingPriceVND = Math.round((selectedProperty?.price || 4.5) * 1_000_000_000);
  
  // Ceiling max price: maximum 20% over starting price (theo yêu cầu: "tối đa không quá 20% giá khởi điểm")
  const maxPriceVND = Math.round(startingPriceVND * 1.20);
  const ceilingIncrement = maxPriceVND - startingPriceVND; // exactly 20%

  // 10% Deposit (theo yêu cầu: "khách hàng mua hồ sơ đấu giá nộp 10% ký quỹ")
  const depositVND = Math.round(startingPriceVND * 0.10);

  // Auction mode: 'solo' (1 người 1 tài sản) | 'multi' (2-5 người ngẫu nhiên)
  const [auctionMode, setAuctionMode] = useState<'solo' | 'multi'>('multi');
  const [competitors, setCompetitors] = useState<Competitor[]>([]);

  // Waiting room countdown
  const [waitingCountdown, setWaitingCountdown] = useState<number>(5);

  // Live bidding state
  const [currentBid, setCurrentBid] = useState<number>(startingPriceVND);
  const [bidHistory, setBidHistory] = useState<BidRecord[]>([]);
  const [secondsLeft, setSecondsLeft] = useState<number>(15);
  const [winner, setWinner] = useState<BidRecord | null>(null);
  const [hammerStatus, setHammerStatus] = useState<string>('Đang mở trả giá');
  const [isAudioGavel, setIsAudioGavel] = useState<boolean>(true);

  // Bidder identity
  const bidderCode = `ĐGV-${(currentUser?.phone || '8821').slice(-4)}`;
  const bidderName = currentUser?.name || 'Nguyễn Văn Minh (Bạn)';

  // ==================== BƯỚC 7: NỘP 90% SỐ TIỀN CÒN LẠI (TRONG 3 NGÀY) ====================
  const [pay90Method, setPay90Method] = useState<'vietqr' | 'loan' | 'direct'>('vietqr');
  const [pay90HoursLeft, setPay90HoursLeft] = useState<number>(71);
  const [pay90MinutesLeft, setPay90MinutesLeft] = useState<number>(58);
  const [pay90SecondsLeft, setPay90SecondsLeft] = useState<number>(45);
  const [hasUploadedReceipt, setHasUploadedReceipt] = useState<boolean>(true);
  const [receiptFileName, setReceiptFileName] = useState<string>('UNC_Vietcombank_BaoChung_ARV.pdf');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [agreeTermsPay90, setAgreeTermsPay90] = useState<boolean>(true);

  // ==================== BƯỚC 8: KÝ HỢP ĐỒNG & BÀN GIAO NHÀ/ĐẤT ====================
  const [signType, setSignType] = useState<'smartca' | 'direct'>('smartca');
  const [signerName, setSignerName] = useState<string>(currentUser?.name || 'Nguyễn Văn Minh');
  const [signerPhone, setSignerPhone] = useState<string>(currentUser?.phone || '0988 888 999');
  const [signerCccd, setSignerCccd] = useState<string>('079090012345');
  const [handoverAppointmentDate, setHandoverAppointmentDate] = useState<string>('2026-11-16');
  const [handoverAppointmentTime, setHandoverAppointmentTime] = useState<string>('09:30');
  const [hasDigitalSignature, setHasDigitalSignature] = useState<boolean>(true);
  const [checkedHandoverItems, setCheckedHandoverItems] = useState<{ [key: string]: boolean }>({
    boundaries: true,
    keys: true,
    pinkBook: true,
    utilities: true,
  });

  // ==================== BƯỚC 9: HOÀN TẤT & TẢI HỒ SƠ ====================
  const [downloadSuccessToast, setDownloadSuccessToast] = useState<string | null>(null);

  // 3-day countdown timer effect for Step 7
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 'pay90') {
      timer = setInterval(() => {
        setPay90SecondsLeft(prev => {
          if (prev > 0) return prev - 1;
          setPay90MinutesLeft(m => {
            if (m > 0) return m - 1;
            setPay90HoursLeft(h => (h > 0 ? h - 1 : 0));
            return 59;
          });
          return 59;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step]);

  // Copy helper with visual feedback
  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2500);
  };

  // Financial amounts for Step 7, 8, 9
  const winAmount = winner ? winner.amount : maxPriceVND;
  const depositPaid = depositVND; // 10% already deposited
  const remaining90Amount = Math.max(0, winAmount - depositPaid);

  // Reset to initial property on mount
  useEffect(() => {
    if (properties.length > 0 && !selectedPropertyId) {
      setSelectedPropertyId(properties[0].id);
    }
  }, [properties]);

  // Handle waiting countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 'waiting') {
      if (waitingCountdown > 0) {
        timer = setTimeout(() => {
          setWaitingCountdown(prev => prev - 1);
        }, 1000);
      } else {
        setStep('mode');
      }
    }
    return () => clearTimeout(timer);
  }, [step, waitingCountdown]);

  // Start auction preparation
  const handleStartDepositFlow = (propertyId: string) => {
    setSelectedPropertyId(propertyId);
    setStep('deposit');
  };

  // Submit 10% deposit
  const handleConfirmDeposit = () => {
    if (!currentUser) {
      onRequireLogin('để nộp 10% ký quỹ và nhận mã đấu giá viên hợp lệ');
      return;
    }
    setWaitingCountdown(4);
    setStep('waiting');
  };

  // Setup mode & start bidding
  const handleSelectModeAndStart = (mode: 'solo' | 'multi') => {
    setAuctionMode(mode);

    // Randomize 2 to 5 competitors if multi
    if (mode === 'multi') {
      const count = Math.floor(Math.random() * 4) + 2; // 2, 3, 4, or 5 competitors
      const shuffled = [...POOL_OF_COMPETITORS].sort(() => 0.5 - Math.random());
      setCompetitors(shuffled.slice(0, count));
    } else {
      setCompetitors([]);
    }

    // Initialize bid values
    // Thời gian đấu giá: 30 phút trong thực tế (nhưng giả định nên chỉ diễn ra trong 3 phút = 180 giây)
    setCurrentBid(startingPriceVND);
    setSecondsLeft(180);
    setWinner(null);
    setHammerStatus('Phiên đấu giá đang diễn ra (Thời lượng: 3 phút)');

    const initialRecord: BidRecord = {
      id: 'bid-0',
      bidderId: 'system',
      bidderName: 'Hội Đồng Đấu Giá ARV',
      bidderRole: 'Công Bố Giá Khởi Điểm',
      bidderCity: selectedProperty.city,
      isCurrentUser: false,
      amount: startingPriceVND,
      stepAmount: 0,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };

    setBidHistory([initialRecord]);
    setStep('bidding');
  };

  // Helper format MM:SS for 3-minute auction
  const formatAuctionTimer = (seconds: number) => {
    const m = Math.floor(Math.max(0, seconds) / 60);
    const s = Math.max(0, seconds) % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // User places a bid: Bước giá cố định 5.000.000 VNĐ / 1 lần trả giá
  const handlePlaceBid = (stepsCount = 1) => {
    const increment = STEP_PRICE * stepsCount; // 5.000.000 VNĐ * số bước
    const nextAmount = currentBid + increment;

    if (nextAmount <= currentBid) return;

    const newRecord: BidRecord = {
      id: `bid-${Date.now()}`,
      bidderId: bidderCode,
      bidderName: `${bidderName}`,
      bidderRole: 'Đấu giá viên (Bạn)',
      bidderCity: 'Đang online',
      isCurrentUser: true,
      amount: nextAmount,
      stepAmount: increment,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };

    setCurrentBid(nextAmount);
    setBidHistory(prev => [newRecord, ...prev]);
    setHammerStatus(`Bạn vừa trả giá: +${increment.toLocaleString('vi-VN')} đ (Đang dẫn đầu)`);
  };

  // Gõ búa & Kết thúc phiên đấu giá ngay (Tua nhanh thời gian mà không cần đợi đủ 3 phút)
  const handleEndAuctionNow = () => {
    if (winner || step !== 'bidding') return;
    const highestBidder = bidHistory[0];
    if (highestBidder) {
      setHammerStatus('HẾT GIỜ ĐẤU GIÁ - GÕ BÚA TRÚNG ĐẤU GIÁ THÀNH CÔNG!');
      setWinner(highestBidder);
      setTimeout(() => {
        setStep('result');
      }, 1500);
    }
  };

  // Bidding 3-minute countdown timer (180 giây)
  // ĐIỀU KIỆN TRÚNG: Ai là người trả giá cuối cùng và cao nhất sẽ là người trúng đấu giá
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (step === 'bidding' && !winner) {
      interval = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            // Hết 3 phút -> Ai là người trả giá cuối cùng và cao nhất sẽ trúng!
            const highestBidder = bidHistory[0];
            if (highestBidder) {
              setWinner(highestBidder);
              setHammerStatus('HẾT GIỜ 3 PHÚT - GÕ BÚA TRÚNG ĐẤU GIÁ THÀNH CÔNG!');
              setTimeout(() => {
                setStep('result');
              }, 1800);
            }
            return 0;
          }

          if (prev === 15) {
            setHammerStatus('Còn 15 giây: Chuẩn bị gõ búa chốt giá!');
          } else if (prev === 10) {
            setHammerStatus('Gõ búa lần thứ nhất!');
          } else if (prev === 5) {
            setHammerStatus('Gõ búa lần thứ hai!');
          } else if (prev === 2) {
            setHammerStatus('Gõ búa lần thứ ba!');
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [step, winner, bidHistory]);

  // Competitor random bids in 'multi' mode during the 3 minutes
  useEffect(() => {
    let botTimer: NodeJS.Timeout;

    if (step === 'bidding' && auctionMode === 'multi' && !winner && competitors.length > 0 && secondsLeft > 4) {
      const randomBot = competitors[Math.floor(Math.random() * competitors.length)];
      // Random delay between 4s and 9s for bot bids
      const delay = Math.random() * 4500 + 4000;

      botTimer = setTimeout(() => {
        if (step !== 'bidding' || winner) return;

        const nextAmount = currentBid + STEP_PRICE;
        const botRecord: BidRecord = {
          id: `bid-bot-${Date.now()}`,
          bidderId: `ĐGV-${randomBot.id.slice(-3)}`,
          bidderName: randomBot.name,
          bidderRole: `Đấu giá viên (${randomBot.city})`,
          bidderCity: randomBot.city,
          isCurrentUser: false,
          amount: nextAmount,
          stepAmount: STEP_PRICE,
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        };

        setCurrentBid(nextAmount);
        setBidHistory(prev => [botRecord, ...prev]);
        setHammerStatus(`${randomBot.name} vừa trả giá +5.000.000 đ`);
      }, delay);
    }

    return () => clearTimeout(botTimer);
  }, [step, auctionMode, currentBid, competitors, winner, secondsLeft]);

  // Current percentage increase
  const currentIncreasePercent = Math.min(
    20,
    Number((((currentBid - startingPriceVND) / startingPriceVND) * 100).toFixed(2))
  );

  return (
    <div className="space-y-8 animate-in fade-in pb-16">
      {/* Top Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-slate-900 border border-slate-800 text-white shadow-2xl p-6 sm:p-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-orange-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold border border-amber-500/30">
              <Gavel className="w-4 h-4 text-amber-400 animate-bounce" />
              <span>SÀN ĐẤU GIÁ BẤT ĐỘNG SẢN TRỰC TUYẾN ARV AI</span>
              <span className="text-white/40">•</span>
              <span className="text-emerald-400">LUẬT ĐẤU GIÁ MINH BẠCH</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
              Mô Phỏng Đấu Giá <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-300 to-amber-500">Bất Động Sản Trực Tuyến</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl font-normal leading-relaxed">
              Trải nghiệm quy trình đấu giá tài sản thực tế: Nộp 10% ký quỹ bảo lãnh, tham gia phòng đấu giá 1 người hoặc 2-5 người ngẫu nhiên. Bước giá cố định <strong>5.000.000 VNĐ / 1 lần trả giá</strong>, thời gian đấu giá trong <strong>30 phút thực tế (giả định mô phỏng diễn ra trong 3 phút)</strong>. Điều kiện trúng đấu giá: <strong>Ai là người trả giá cuối cùng và cao nhất sẽ là người trúng đấu giá!</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {step !== 'select' && (
              <button
                type="button"
                onClick={() => setStep('select')}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Chọn tài sản khác</span>
              </button>
            )}
          </div>
        </div>

        {/* Full Auction Lifecycle Indicator Bar (7 key stages) */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mt-8 pt-6 border-t border-slate-800/80 text-xs">
          <div className={`p-2.5 rounded-2xl border transition-all ${
            step === 'select' ? 'bg-orange-600/30 border-orange-500 text-white font-bold ring-1 ring-orange-500' : 'bg-white/5 border-white/10 text-slate-400'
          }`}>
            <div className="text-[10px] text-amber-400 uppercase font-black">Bước 1</div>
            <div className="mt-0.5 truncate text-[11px]">Chọn BĐS sàn</div>
          </div>

          <div className={`p-2.5 rounded-2xl border transition-all ${
            step === 'deposit' || step === 'waiting' ? 'bg-orange-600/30 border-orange-500 text-white font-bold ring-1 ring-orange-500' : 'bg-white/5 border-white/10 text-slate-400'
          }`}>
            <div className="text-[10px] text-amber-400 uppercase font-black">Bước 2-3</div>
            <div className="mt-0.5 truncate text-[11px]">Ký quỹ 10%</div>
          </div>

          <div className={`p-2.5 rounded-2xl border transition-all ${
            step === 'mode' || step === 'bidding' ? 'bg-orange-600/30 border-orange-500 text-white font-bold ring-1 ring-orange-500' : 'bg-white/5 border-white/10 text-slate-400'
          }`}>
            <div className="text-[10px] text-amber-400 uppercase font-black">Bước 4-5</div>
            <div className="mt-0.5 truncate text-[11px]">Sàn đấu (3 phút)</div>
          </div>

          <div className={`p-2.5 rounded-2xl border transition-all ${
            step === 'result' ? 'bg-orange-600/30 border-orange-500 text-white font-bold ring-1 ring-orange-500' : 'bg-white/5 border-white/10 text-slate-400'
          }`}>
            <div className="text-[10px] text-amber-400 uppercase font-black">Bước 6</div>
            <div className="mt-0.5 truncate text-[11px]">Chứng nhận trúng</div>
          </div>

          <div className={`p-2.5 rounded-2xl border transition-all ${
            step === 'pay90' ? 'bg-orange-600/30 border-orange-500 text-white font-bold ring-1 ring-orange-500' : 'bg-white/5 border-white/10 text-slate-400'
          }`}>
            <div className="text-[10px] text-amber-400 uppercase font-black flex items-center justify-between">
              <span>Bước 7</span>
              <span className="text-[9px] bg-red-600 text-white px-1 rounded">3 ngày</span>
            </div>
            <div className="mt-0.5 truncate text-[11px]">Nộp 90% còn lại</div>
          </div>

          <div className={`p-2.5 rounded-2xl border transition-all ${
            step === 'contract_handover' ? 'bg-orange-600/30 border-orange-500 text-white font-bold ring-1 ring-orange-500' : 'bg-white/5 border-white/10 text-slate-400'
          }`}>
            <div className="text-[10px] text-amber-400 uppercase font-black">Bước 8</div>
            <div className="mt-0.5 truncate text-[11px]">Ký HĐ & Nhận nhà</div>
          </div>

          <div className={`p-2.5 rounded-2xl border transition-all ${
            step === 'completed' ? 'bg-emerald-600/30 border-emerald-500 text-white font-bold ring-1 ring-emerald-500' : 'bg-white/5 border-white/10 text-slate-400'
          }`}>
            <div className="text-[10px] text-emerald-400 uppercase font-black">Bước 9</div>
            <div className="mt-0.5 truncate text-[11px]">Hoàn tất 100%</div>
          </div>
        </div>
      </div>

      {/* ===================== BƯỚC 1: CHỌN TÀI SẢN ===================== */}
      {step === 'select' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Danh Sách Tài Sản Đang Mở Đấu Giá Trên Sàn ARV
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Các bất động sản thật 100% có sổ hồng và quy hoạch rõ ràng, được cấp phép bán đấu giá công khai.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {properties.map((prop) => {
              const pStartVND = Math.round(prop.price * 1_000_000_000);
              const pDepositVND = Math.round(pStartVND * 0.10);
              const pMaxVND = Math.round(pStartVND * 1.20);

              return (
                <div
                  key={prop.id}
                  className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col group"
                >
                  <div className="relative aspect-16/10 bg-slate-100 overflow-hidden">
                    <img
                      src={prop.images[0]}
                      alt={prop.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md text-amber-400 text-xs font-black px-2.5 py-1 rounded-xl border border-amber-400/30 flex items-center gap-1.5">
                      <Gavel className="w-3.5 h-3.5" />
                      <span>ĐẤU GIÁ CÔNG KHAI</span>
                    </div>

                    <div className="absolute bottom-2.5 left-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl text-white text-[11px] flex items-center justify-between">
                      <span className="text-emerald-300 font-bold">Ký quỹ 10%: {(pDepositVND / 1_000_000).toLocaleString('vi-VN')} tr</span>
                      <span className="text-amber-300 font-semibold">3 phút (30p thực tế)</span>
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-1 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Giá khởi điểm:</span>
                        <span className="text-xl font-black text-orange-600">
                          {prop.price} {prop.priceUnit}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-slate-500">
                        {prop.area} m² • {prop.bedrooms} PN
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 line-clamp-2 leading-snug">
                      {prop.title}
                    </h3>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                      <span className="truncate">{prop.address}</span>
                    </div>

                    <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-50 p-2 rounded-xl">
                        <span className="text-[10px] text-slate-400 block">Bước giá cố định:</span>
                        <strong className="text-slate-800 font-bold">5.000.000 đ/lần</strong>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-xl">
                        <span className="text-[10px] text-slate-400 block">Thời lượng đấu:</span>
                        <strong className="text-emerald-700 font-bold">3 phút (180s)</strong>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center gap-2 mt-auto">
                      <button
                        type="button"
                        onClick={() => onOpenPropertyDetail(prop)}
                        className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        Soi sổ & Xem chi tiết
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartDepositFlow(prop.id)}
                        className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-black text-xs shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Gavel className="w-3.5 h-3.5" />
                        <span>Tham gia đấu giá</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================== BƯỚC 2: MUA HỒ SƠ & NỘP 10% KÝ QUỸ ===================== */}
      {step === 'deposit' && (
        <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">Hồ Sơ Đấu Giá & Ký Quỹ</span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
                Nộp 10% Tiền Đặt Cọc Ký Quỹ Bảo Lãnh
              </h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </div>

          {/* Selected Property Snippet */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
            <img
              src={selectedProperty.images[0]}
              alt={selectedProperty.title}
              className="w-24 h-20 rounded-xl object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs text-orange-600 font-bold">Mã tài sản: {selectedProperty.id.toUpperCase()}</div>
              <h4 className="text-sm font-bold text-slate-900 truncate mt-0.5">{selectedProperty.title}</h4>
              <div className="text-xs text-slate-500 truncate mt-0.5">{selectedProperty.address}</div>
            </div>
            <div className="text-right shrink-0">
              <span className="text-xs text-slate-400 block">Giá khởi điểm:</span>
              <span className="text-lg font-black text-slate-900">{selectedProperty.price} {selectedProperty.priceUnit}</span>
            </div>
          </div>

          {/* Deposit Calculation Box */}
          <div className="space-y-3 bg-gradient-to-r from-orange-50 to-amber-50 p-5 rounded-2xl border border-orange-200">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-slate-600 font-medium">1. Phí mua hồ sơ tham gia đấu giá:</span>
              <span className="font-bold text-slate-900">500.000 VNĐ</span>
            </div>
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-slate-600 font-medium">2. Tỷ lệ tiền đặt cọc ký quỹ (Bắt buộc theo Luật):</span>
              <span className="font-bold text-orange-700">10% Giá khởi điểm</span>
            </div>
            <div className="w-full h-px bg-orange-200 my-2" />
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-sm sm:text-base font-black text-slate-900 block">Tổng tiền ký quỹ nộp vào tài khoản bảo lãnh:</span>
                <span className="text-xs text-slate-500">Hoàn lại 100% trong 24h nếu không trúng đấu giá</span>
              </div>
              <span className="text-2xl sm:text-3xl font-black text-orange-600">
                {depositVND.toLocaleString('vi-VN')} VNĐ
              </span>
            </div>
          </div>

          {/* Participant Info */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Thông Tin Đấu Giá Viên</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl border border-slate-200 bg-white">
                <span className="text-slate-400 block text-[10px]">Họ và tên:</span>
                <strong className="text-slate-800 text-sm">{currentUser?.name || 'Nguyễn Văn Minh (Bạn)'}</strong>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 bg-white">
                <span className="text-slate-400 block text-[10px]">Số điện thoại đăng ký:</span>
                <strong className="text-orange-600 text-sm">{currentUser?.phone || '0988 234 567'}</strong>
              </div>
            </div>
          </div>

          {/* Legal Rules Consent */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Quy chế đấu giá trực tuyến minh bạch ARV:</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              • Bước giá cố định: <strong>5.000.000 VNĐ / 1 lần trả giá</strong>.<br />
              • Thời gian đấu giá: <strong>30 phút trong thực tế (nhưng giả định nên chỉ diễn ra trong 3 phút : 180 giây)</strong>.<br />
              • Điều kiện trúng đấu giá: <strong>Ai là người trả giá cuối cùng và cao nhất sẽ là người trúng đấu giá!</strong>
            </p>
          </div>

          {/* CTA Button */}
          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('select')}
              className="px-5 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Quay lại chọn tài sản
            </button>

            <button
              type="button"
              onClick={handleConfirmDeposit}
              className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-black text-sm shadow-xl shadow-orange-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Nộp 10% Ký Quỹ & Mua Hồ Sơ Tham Gia Ngay</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ===================== PHÒNG CHỜ (WAITING ROOM) ===================== */}
      {step === 'waiting' && (
        <div className="max-w-xl mx-auto bg-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-2xl border border-slate-800 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-orange-600/20 border-2 border-orange-500 text-orange-400 flex items-center justify-center mx-auto text-3xl font-black animate-pulse">
            {waitingCountdown}
          </div>

          <div className="space-y-2">
            <h3 className="text-xl sm:text-2xl font-black text-white">
              Đang Xác Thực Ký Quỹ 10% & Chuẩn Bị Phòng Đấu Giá...
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Hệ thống đang kết nối dữ liệu mạng đấu giá bảo mật và cấp chứng thư số cho đấu giá viên <strong>{bidderCode}</strong>.
            </p>
          </div>

          <div className="space-y-2 text-xs text-left bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Đã nhận 10% tiền ký quỹ: {depositVND.toLocaleString('vi-VN')} VNĐ</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Đã khóa tài khoản ký quỹ ARV Escrow an toàn</span>
            </div>
            <div className="flex items-center gap-2 text-amber-400">
              <Clock className="w-4 h-4 animate-spin" />
              <span>Đang mở cổng phiên đấu giá sau {waitingCountdown} giây...</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep('mode')}
            className="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl shadow-lg transition-colors cursor-pointer"
          >
            Vào phòng đấu giá ngay (Không cần đợi)
          </button>
        </div>
      )}

      {/* ===================== BƯỚC 3: CHỌN 2 CHẾ ĐỘ ĐẤU GIÁ ===================== */}
      {step === 'mode' && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">Chọn Chế Độ Phiên Đấu Giá</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Lựa Chọn Phương Thức Đấu Giá Bất Động Sản
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
              Theo quy chế ARV, bạn có 2 lựa chọn: Đấu giá độc bản 1 người hoặc đấu giá cạnh tranh từ 2 đến 5 người ngẫu nhiên mỗi lần.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Option 1: 1 Person 1 Property */}
            <div 
              onClick={() => handleSelectModeAndStart('solo')}
              className="bg-white rounded-3xl border-2 border-slate-200 hover:border-orange-500 p-6 shadow-md hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <UserIcon className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                    Lựa chọn 1
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-1">
                    Đấu Giá Độc Bản (1 Người 1 Tài Sản)
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Bạn trực tiếp tham gia phiên đấu giá với Hội đồng sàn trong 3 phút (30 phút thực tế). Bạn chủ động nâng bước giá 5.000.000 đ/lần. Người trả giá cuối cùng và cao nhất khi hết giờ sẽ trúng đấu giá.
                  </p>
                </div>

                <div className="space-y-1.5 text-xs text-slate-700 bg-slate-50 p-3 rounded-2xl">
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Không có đối thủ cạnh tranh cướp lượt</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Toàn quyền kiểm soát mức giá trả</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="mt-6 w-full py-3 rounded-xl bg-slate-900 group-hover:bg-orange-600 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Bắt đầu đấu giá 1 người (3 phút)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Option 2: 2 - 5 Random People */}
            <div 
              onClick={() => handleSelectModeAndStart('multi')}
              className="bg-white rounded-3xl border-2 border-orange-500 p-6 shadow-xl hover:shadow-2xl transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden"
            >
              <span className="absolute top-4 right-4 text-[10px] bg-red-600 text-white font-black px-2 py-0.5 rounded-full animate-pulse">
                HOT • CẠNH TRANH CAO
              </span>

              <div className="space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-md">
                  <Users className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md">
                    Lựa chọn 2
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-1">
                    Đấu Giá Cạnh Tranh (2 - 5 Người Ngẫu Nhiên)
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Hệ thống tự động xếp phòng ngẫu nhiên từ 2 đến 5 người đấu giá khác từ khắp các tỉnh thành. Các đối thủ sẽ trả giá luân phiên kịch tính theo bước giá 5.000.000 VNĐ trong 3 phút (30 phút thực tế).
                  </p>
                </div>

                <div className="space-y-1.5 text-xs text-slate-700 bg-orange-50/60 p-3 rounded-2xl border border-orange-100">
                  <div className="flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-red-500" />
                    <span>Mỗi phiên random số lượng 2 - 5 đối thủ khác nhau</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Gavel className="w-3.5 h-3.5 text-orange-600" />
                    <span>Người trả giá cuối cùng & cao nhất khi hết 3 phút sẽ trúng</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-white font-bold text-xs shadow-md shadow-orange-500/30 flex items-center justify-center gap-1.5"
              >
                <span>Vào sàn đấu giá cạnh tranh (3 phút)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== BƯỚC 5: SÀN ĐẤU GIÁ TRỰC TIẾP ===================== */}
      {step === 'bidding' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Property & Live Gavel Arena (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Property Quick Glance */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row items-center gap-4">
              <img
                src={selectedProperty.images[0]}
                alt={selectedProperty.title}
                className="w-full sm:w-36 h-28 rounded-2xl object-cover shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded">
                    Mã: {selectedProperty.id.toUpperCase()}
                  </span>
                  <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                    Chế độ: {auctionMode === 'solo' ? '1 Người 1 Tài sản' : `${competitors.length + 1} Người Đấu Giá`}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base line-clamp-1">{selectedProperty.title}</h3>
                <div className="text-xs text-slate-500 truncate flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span className="truncate">{selectedProperty.address}</span>
                </div>
                <div className="text-xs font-semibold text-slate-700">
                  Khởi điểm: <strong className="text-slate-900">{startingPriceVND.toLocaleString('vi-VN')} đ</strong> • Ký quỹ 10%: <strong className="text-orange-600">{depositVND.toLocaleString('vi-VN')} đ</strong>
                </div>
              </div>
            </div>

            {/* Current Highest Bid Board (Live Screen) */}
            <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />

              {/* Status & 3-Minute Auction Countdown Timer */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping shrink-0" />
                  <span className="text-xs font-black uppercase text-amber-400 tracking-wider">
                    {hammerStatus}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 bg-slate-800/90 px-4 py-2 rounded-2xl border border-slate-700 shadow-inner">
                  <Clock className={`w-4 h-4 ${secondsLeft <= 15 ? 'text-red-500 animate-spin' : 'text-amber-400'}`} />
                  <div className="flex flex-col text-right">
                    <div className="flex items-baseline gap-1.5 justify-end">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Thời gian còn:</span>
                      <span className={`text-lg font-black font-mono tracking-wider ${
                        secondsLeft <= 15 ? 'text-red-500 animate-pulse' : 'text-amber-400'
                      }`}>
                        {formatAuctionTimer(secondsLeft)}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">/ 03:00</span>
                    </div>
                    <span className="text-[9px] text-slate-400">
                      (30p thực tế • Mô phỏng 3 phút)
                    </span>
                  </div>
                </div>
              </div>

              {/* 3-Minute Progress Bar */}
              <div className="space-y-1.5">
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 rounded-full ${
                      secondsLeft <= 15 ? 'bg-red-500' : 'bg-gradient-to-r from-emerald-500 via-amber-500 to-orange-500'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, (secondsLeft / 180) * 100))}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>Bắt đầu (03:00)</span>
                  <span className="text-amber-400 font-bold">
                    {secondsLeft <= 15 ? '⚠️ SẮP HẾT GIỜ - CHUẨN BỊ GÕ BÚA!' : 'Bước giá cố định: 5.000.000 VNĐ / lần'}
                  </span>
                  <span>Hết giờ (00:00)</span>
                </div>
              </div>

              {/* Main Price Numbers */}
              <div className="text-center py-2 space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                  Mức Giá Đang Trả Cao Nhất Hiện Tại
                </span>
                <div className="text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 tracking-tight font-mono">
                  {currentBid.toLocaleString('vi-VN')} VNĐ
                </div>
                <div className="text-xs text-slate-400 pt-1">
                  Giá khởi điểm: <strong className="text-slate-300">{startingPriceVND.toLocaleString('vi-VN')} đ</strong> • Đã tăng: <strong className="text-amber-400">+{(currentBid - startingPriceVND).toLocaleString('vi-VN')} đ</strong> (+{currentIncreasePercent}%)
                </div>
              </div>

              {/* Winning Condition Banner (Theo yêu cầu) */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-amber-400">
                  <Gavel className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="uppercase text-[11px] tracking-wide">Điều Kiện Trúng Đấu Giá:</span>
                </div>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  <strong>Ai là người trả giá cuối cùng và cao nhất</strong> khi hết thời gian 3 phút (hoặc khi gõ búa kết thúc phiên) sẽ chính thức là người trúng đấu giá tài sản.
                </p>
              </div>

              {/* Current Top Bidder Indicator */}
              <div className="flex items-center justify-between bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700/80">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-orange-600 text-white flex items-center justify-center font-bold text-xs">
                    <Trophy className="w-4 h-4 text-amber-300" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Người đang trả giá cao nhất:</span>
                    <strong className="text-xs text-white">
                      {bidHistory[0]?.bidderName || bidderName} ({bidHistory[0]?.bidderId || bidderCode})
                    </strong>
                  </div>
                </div>

                {bidHistory[0]?.isCurrentUser ? (
                  <span className="text-xs bg-emerald-500/20 text-emerald-400 font-bold px-3 py-1.5 rounded-xl border border-emerald-500/30 flex items-center gap-1.5 animate-pulse">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Bạn đang dẫn đầu (Sẽ trúng nếu hết giờ)</span>
                  </span>
                ) : (
                  <span className="text-xs bg-amber-500/20 text-amber-400 font-bold px-3 py-1.5 rounded-xl border border-amber-500/30">
                    Đối thủ đang dẫn đầu • Hãy trả thêm 5tr!
                  </span>
                )}
              </div>

              {/* Action Buttons: 5.000.000 VNĐ Fixed Steps */}
              <div className="space-y-3 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Primary 1 Step: +5.000.000 VNĐ */}
                  <button
                    type="button"
                    onClick={() => handlePlaceBid(1)}
                    disabled={!!winner}
                    className="sm:col-span-1 py-4 px-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-black text-sm shadow-xl shadow-orange-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <Gavel className="w-4 h-4" />
                    <span>Trả giá +5.000.000 đ</span>
                  </button>

                  {/* 2 Steps (+10.000.000 VNĐ) */}
                  <button
                    type="button"
                    onClick={() => handlePlaceBid(2)}
                    disabled={!!winner}
                    className="py-4 px-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>+10.000.000 đ (2 bước)</span>
                  </button>

                  {/* 3 Steps (+15.000.000 VNĐ) */}
                  <button
                    type="button"
                    onClick={() => handlePlaceBid(3)}
                    disabled={!!winner}
                    className="py-4 px-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>+15.000.000 đ (3 bước)</span>
                  </button>
                </div>

                {/* Instant Gavel / Finish Option for convenience */}
                <button
                  type="button"
                  onClick={handleEndAuctionNow}
                  disabled={!!winner}
                  className="w-full py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white font-bold text-xs border border-slate-700/80 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Gavel className="w-3.5 h-3.5 text-amber-400" />
                  <span>Gõ búa & Kết thúc phiên ngay (Người trả giá cao nhất hiện tại sẽ trúng)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Live Bidding History Log & Competitors (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Competitors in Room (If multi mode) */}
            {auctionMode === 'multi' && (
              <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-orange-600" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Đấu Giá Viên Trong Phòng ({competitors.length + 1} người)
                    </h4>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                    Đã nộp 10% ký quỹ
                  </span>
                </div>

                <div className="space-y-2">
                  {/* You */}
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-orange-50/80 border border-orange-200 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-orange-600 text-white flex items-center justify-center font-bold text-[11px]">
                        Bạn
                      </div>
                      <div>
                        <strong className="text-slate-900 block leading-tight">{bidderName}</strong>
                        <span className="text-[10px] text-orange-700 font-mono font-semibold">{bidderCode}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200">
                      Sẵn sàng ra giá
                    </span>
                  </div>

                  {/* Competitors */}
                  {competitors.map((c) => (
                    <div key={c.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                      <div className="flex items-center gap-2">
                        <img
                          src={c.avatar}
                          alt={c.name}
                          className="w-7 h-7 rounded-lg object-cover border border-slate-200"
                        />
                        <div>
                          <strong className="text-slate-800 block leading-tight">{c.name}</strong>
                          <span className="text-[10px] text-slate-400">{c.city} • ĐGV-{c.id.slice(-3)}</span>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-500 font-medium">
                        Tự động trả giá
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Live Bids History Log */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Gavel className="w-4 h-4 text-orange-600" />
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Nhật Ký Trả Giá Thời Gian Thực
                  </h4>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  {bidHistory.length} lượt trả
                </span>
              </div>

              <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                {bidHistory.map((rec, idx) => (
                  <div
                    key={rec.id}
                    className={`p-3 rounded-2xl border text-xs transition-all flex items-center justify-between ${
                      idx === 0 
                        ? 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-100' 
                        : 'bg-slate-50/60 border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[10px] ${
                        idx === 0 ? 'bg-orange-600 text-white' : 'bg-slate-200 text-slate-700'
                      }`}>
                        #{bidHistory.length - idx}
                      </span>
                      <div>
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <span>{rec.bidderName}</span>
                          {rec.isCurrentUser && (
                            <span className="text-[9px] bg-orange-600 text-white font-black px-1.5 py-0.2 rounded">
                              BẠN
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {rec.time} • {rec.bidderRole}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="font-black text-slate-900 text-xs sm:text-sm block font-mono">
                        {rec.amount.toLocaleString('vi-VN')} đ
                      </span>
                      {rec.stepAmount > 0 && (
                        <span className="text-[10px] font-bold text-emerald-600 block">
                          +{rec.stepAmount.toLocaleString('vi-VN')} đ
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== BƯỚC 6: CHỨNG NHẬN TRÚNG ĐẤU GIÁ ===================== */}
      {step === 'result' && winner && (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-2xl text-center space-y-6 animate-in zoom-in-95">
          {winner.isCurrentUser ? (
            <div className="space-y-4">
              <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
                <Trophy className="w-10 h-10 animate-bounce" />
              </div>

              <div>
                <span className="text-xs font-black uppercase text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  BƯỚC 6: CHỨNG NHẬN TRÚNG ĐẤU GIÁ
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                  Chúc Mừng! Bạn Đã Trúng Đấu Giá Bất Động Sản!
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                  Mức giá trúng đấu giá chính thức: <strong className="text-orange-600 font-mono text-base">{winner.amount.toLocaleString('vi-VN')} VNĐ</strong>.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="w-20 h-20 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                <Gavel className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-bold uppercase text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                  BƯỚC 6: CHỨNG NHẬN TRÚNG ĐẤU GIÁ
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                  Người Trúng: {winner.bidderName} ({winner.bidderId})
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Mức giá trúng chính thức: <strong className="text-slate-900 font-mono">{winner.amount.toLocaleString('vi-VN')} VNĐ</strong>.
                  Khoản tiền 10% ký quỹ của bạn ({depositVND.toLocaleString('vi-VN')} VNĐ) được giải tỏa và hoàn trả 100% về tài khoản!
                </p>
              </div>
            </div>
          )}

          {/* Formal ARV Auction Certificate Preview */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-amber-50/50 to-orange-50/30 border-2 border-amber-200 text-left space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-amber-200">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <span className="text-xs font-black text-slate-900 uppercase">Chứng Thư Đấu Giá Trực Tuyến ARV</span>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-500">MÃ: ARV-AUC-{selectedProperty.id.toUpperCase()}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block">Tài sản:</span>
                <strong className="text-slate-800 line-clamp-1">{selectedProperty.title}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Giá khởi điểm:</span>
                <strong className="text-slate-800">{startingPriceVND.toLocaleString('vi-VN')} đ</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Người trúng:</span>
                <strong className="text-slate-800">{winner.bidderName} ({winner.bidderId})</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Giá trúng cuối cùng:</span>
                <strong className="text-orange-600 font-black">{winner.amount.toLocaleString('vi-VN')} đ</strong>
              </div>
            </div>

            <div className="pt-2 border-t border-amber-200/60 text-[11px] text-slate-500">
              {winner.isCurrentUser ? (
                <span>Số tiền ký quỹ 10% ({depositVND.toLocaleString('vi-VN')} đ) đã được tự động chuyển thành tiền đặt cọc ký hợp đồng mua bán chính thức.</span>
              ) : (
                <span>Khoản tiền 10% ký quỹ bảo lãnh được hoàn trả 100% trong 24 giờ làm việc theo quy chế.</span>
              )}
            </div>
          </div>

          {/* Important Legal Notice for Step 7 */}
          <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200 text-left flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-xs text-blue-900">
              <span className="font-bold block">Quy định bước tiếp theo (Luật Đấu giá tài sản số 01/2016/QH14):</span>
              Người trúng đấu giá có nghĩa vụ nộp <strong>90% số tiền còn lại</strong> ({remaining90Amount.toLocaleString('vi-VN')} VNĐ) trong thời hạn <strong>03 ngày làm việc (72 giờ)</strong> để chuyển sang ký hợp đồng mua bán công chứng và nhận bàn giao nhà/đất thực địa.
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {/* Primary Action Button: Proceed to Step 7 */}
            <button
              type="button"
              onClick={() => setStep('pay90')}
              className="w-full px-6 py-4 rounded-2xl bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-black text-sm flex items-center justify-center gap-2.5 shadow-xl shadow-orange-500/25 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Chuyển sang Bước 7: Nộp 90% số tiền còn lại (Thời hạn 3 ngày)</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  alert(`Đã xuất văn bản Chứng nhận trúng đấu giá ARV mã số ARV-AUC-${selectedProperty.id.toUpperCase()}. Hồ sơ đã lưu trữ vào tài khoản của bạn.`);
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Tải biên bản chứng nhận đấu giá (PDF)</span>
              </button>

              <button
                type="button"
                onClick={() => setStep('select')}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Đấu giá tài sản khác</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== BƯỚC 7: NỘP 90% SỐ TIỀN CÒN LẠI (TRONG 3 NGÀY) ===================== */}
      {step === 'pay90' && (
        <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-2xl space-y-8 animate-in fade-in">
          {/* Header */}
          <div className="text-center space-y-3 pb-6 border-b border-slate-100">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-bold">
              <Clock className="w-3.5 h-3.5 text-orange-600 animate-spin" />
              <span>BƯỚC 7 TRÊN 9 • THỜI HẠN THANH TOÁN 03 NGÀY (72 GIỜ)</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Nộp 90% Số Tiền Còn Lại Để Hoàn Tất Nghĩa Vụ Mua Đấu Giá
            </h2>

            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto">
              Theo quy định của Luật Đấu giá tài sản và Quy chế sàn DAUGIA.CLICK, người trúng đấu giá cần hoàn tất thanh toán 90% giá trị còn lại vào tài khoản bảo chứng Escrow trong vòng 3 ngày làm việc để tiến hành ký hợp đồng công chứng và bàn giao nhà/đất.
            </p>
          </div>

          {/* 3-Day Countdown Timer Card */}
          <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-slate-800 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Đồng Hồ Đếm Ngược Thời Hạn Nộp 90%
                  </span>
                </div>
                <div className="text-xs text-slate-300">
                  Hạn chót thanh toán: <strong className="text-white">15/11/2026 lúc 17:00:00</strong> (Đúng 72 giờ theo quy chế)
                </div>
              </div>

              {/* Countdown Digits */}
              <div className="flex items-center gap-2">
                <div className="bg-white/10 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-white/15 text-center min-w-[70px]">
                  <div className="text-xl sm:text-2xl font-black font-mono text-white">
                    02
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Ngày</div>
                </div>
                <span className="text-xl font-bold text-amber-400">:</span>
                <div className="bg-white/10 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-white/15 text-center min-w-[70px]">
                  <div className="text-xl sm:text-2xl font-black font-mono text-amber-400">
                    {String(pay90HoursLeft % 24).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Giờ</div>
                </div>
                <span className="text-xl font-bold text-amber-400">:</span>
                <div className="bg-white/10 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-white/15 text-center min-w-[70px]">
                  <div className="text-xl sm:text-2xl font-black font-mono text-white">
                    {String(pay90MinutesLeft).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Phút</div>
                </div>
                <span className="text-xl font-bold text-amber-400">:</span>
                <div className="bg-white/10 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-white/15 text-center min-w-[70px]">
                  <div className="text-xl sm:text-2xl font-black font-mono text-emerald-400">
                    {String(pay90SecondsLeft).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Giây</div>
                </div>
              </div>
            </div>

            {/* Time progress bar */}
            <div className="mt-4 pt-3 border-t border-slate-800/80">
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                <span>Tiến độ thời hạn 72h</span>
                <span className="text-amber-400 font-bold">Còn 98.2% thời gian</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 via-amber-500 to-orange-500 rounded-full w-[98%]" />
              </div>
            </div>
          </div>

          {/* Financial Breakdown Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-400 font-bold uppercase block">
                1. Giá trúng đấu giá chính thức:
              </span>
              <span className="text-xl font-black text-slate-900 font-mono mt-1 block">
                {winAmount.toLocaleString('vi-VN')} đ
              </span>
              <span className="text-[11px] text-slate-500 mt-1 block">
                Bất động sản: {selectedProperty.title}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-emerald-700 font-bold uppercase block">
                  2. Ký quỹ 10% (Đã nộp):
                </span>
                <span className="text-[10px] bg-emerald-200 text-emerald-800 px-1.5 py-0.2 rounded font-bold">
                  Đã khóa cọc
                </span>
              </div>
              <span className="text-xl font-black text-emerald-700 font-mono mt-1 block">
                -{depositPaid.toLocaleString('vi-VN')} đ
              </span>
              <span className="text-[11px] text-emerald-600 mt-1 block">
                Tự động cấn trừ vào tiền cọc mua bán
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-orange-50 border-2 border-orange-300 ring-2 ring-orange-100">
              <span className="text-[11px] text-orange-700 font-black uppercase block">
                3. Số tiền 90% còn lại phải nộp:
              </span>
              <span className="text-2xl font-black text-orange-600 font-mono mt-1 block">
                {remaining90Amount.toLocaleString('vi-VN')} đ
              </span>
              <span className="text-[11px] text-orange-700 font-bold mt-1 block">
                Hạn chót: Trong vòng 3 ngày làm việc
              </span>
            </div>
          </div>

          {/* Payment Method Selector Tabs */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-orange-600" />
              <span>Lựa chọn phương thức nộp 90% số tiền còn lại:</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setPay90Method('vietqr')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  pay90Method === 'vietqr' 
                    ? 'bg-orange-50/80 border-orange-500 ring-2 ring-orange-200 shadow-sm' 
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                    Khuyên Dùng
                  </span>
                </div>
                <div className="mt-3">
                  <div className="text-sm font-bold text-slate-900">Chuyển khoản VietQR Escrow</div>
                  <div className="text-xs text-slate-500 mt-0.5">Xác nhận tự động trong 30 giây</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPay90Method('loan')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  pay90Method === 'loan' 
                    ? 'bg-blue-50/80 border-blue-500 ring-2 ring-blue-200 shadow-sm' 
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded-xl bg-blue-100 text-blue-600">
                    <Landmark className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                    Vay 70%
                  </span>
                </div>
                <div className="mt-3">
                  <div className="text-sm font-bold text-slate-900">Bảo lãnh Ngân Hàng</div>
                  <div className="text-xs text-slate-500 mt-0.5">VCB, BIDV giải ngân song song 24h</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPay90Method('direct')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  pay90Method === 'direct' 
                    ? 'bg-amber-50/80 border-amber-500 ring-2 ring-amber-200 shadow-sm' 
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded-xl bg-amber-100 text-amber-600">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    Trực Tiếp
                  </span>
                </div>
                <div className="mt-3">
                  <div className="text-sm font-bold text-slate-900">Tại Trung Tâm ARV</div>
                  <div className="text-xs text-slate-500 mt-0.5">Nộp tiền mặt / séc bảo chi tại Sala</div>
                </div>
              </button>
            </div>

            {/* Tab 1: VietQR Escrow Content */}
            {pay90Method === 'vietqr' && (
              <div className="p-5 sm:p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-5 animate-in fade-in">
                <div className="flex flex-col md:flex-row items-center gap-6">
                  {/* Dynamic VietQR Code Box */}
                  <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-md text-center shrink-0">
                    <div className="w-44 h-44 bg-slate-900 rounded-xl p-2 flex items-center justify-center relative overflow-hidden">
                      {/* Stylized QR Code image */}
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=https://daugia.click/pay/auc/${selectedProperty.id}?amount=${remaining90Amount}`}
                        alt="Mã QR Chuyển Khoản Bảo Chứng ARV"
                        className="w-full h-full object-contain rounded-lg"
                      />
                    </div>
                    <div className="mt-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>VIETQR PRO CHUẨN NAPAS</span>
                    </div>
                  </div>

                  {/* Escrow Account Details */}
                  <div className="flex-1 space-y-3 w-full">
                    <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">Ngân hàng thụ hưởng:</span>
                        <span className="text-xs font-bold text-slate-900">Vietcombank - CN Sở Giao Dịch TP.HCM</span>
                      </div>
                      <span className="text-xs bg-slate-100 font-bold px-2 py-1 rounded text-slate-600">VCB</span>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">Số tài khoản Escrow (Bảo chứng đấu giá):</span>
                        <span className="text-sm font-black text-orange-600 font-mono">1900 888 999 888</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy('1900888999888', 'stk')}
                        className="px-2.5 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-600 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedField === 'stk' ? 'Đã chép!' : 'Sao chép'}</span>
                      </button>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">Tên tài khoản thụ hưởng:</span>
                        <span className="text-xs font-bold text-slate-900">TRUNG TAM DAU GIA BAT DONG SAN ARV VIETNAM</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy('TRUNG TAM DAU GIA BAT DONG SAN ARV VIETNAM', 'name')}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedField === 'name' ? 'Đã chép!' : 'Sao chép'}</span>
                      </button>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">Nội dung chuyển khoản (Bắt buộc):</span>
                        <span className="text-xs font-black text-slate-900 font-mono">
                          ARV AUC {selectedProperty.id.toUpperCase()} NOP 90 PHAN TRAM
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(`ARV AUC ${selectedProperty.id.toUpperCase()} NOP 90 PHAN TRAM`, 'content')}
                        className="px-2.5 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-600 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedField === 'content' ? 'Đã chép!' : 'Sao chép'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Upload Receipt / Proof of Payment */}
                <div className="pt-4 border-t border-slate-200">
                  <div className="p-4 rounded-2xl bg-white border border-dashed border-slate-300 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                        <FileCheck2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <span>Chứng từ thanh toán:</span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.2 rounded font-bold">
                            Đã đính kèm ủy nhiệm chi
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">{receiptFileName} (1.4 MB)</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer flex items-center gap-1.5 transition-colors">
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>Tải lại ảnh/PDF khác</span>
                        <input 
                          type="file" 
                          className="hidden" 
                          accept="image/*,application/pdf"
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              setReceiptFileName(e.target.files[0].name);
                              setHasUploadedReceipt(true);
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Bank Loan Content */}
            {pay90Method === 'loan' && (
              <div className="p-5 sm:p-6 rounded-3xl bg-blue-50/60 border border-blue-200 space-y-4 animate-in fade-in">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-blue-100 text-blue-600 shrink-0">
                    <Landmark className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-blue-950">
                      Gói Tài Trợ Vốn Mua BĐS Đấu Giá Trả Góp (Bảo lãnh giải ngân 24h)
                    </h4>
                    <p className="text-xs text-blue-700 mt-1">
                      Hợp tác với các ngân hàng lớn (Vietcombank, BIDV, Techcombank). Hỗ trợ vay tối đa 70% giá trị tài sản trúng đấu giá, thẩm định hồ sơ trước và phát hành cam kết giải ngân đúng thời hạn 3 ngày.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-3 bg-white rounded-xl border border-blue-100">
                    <span className="text-[10px] text-slate-400 block font-bold">Lãi suất ưu đãi:</span>
                    <strong className="text-sm text-blue-600">5.9% / năm</strong>
                    <span className="text-[10px] text-slate-500 block">Cố định 24 tháng đầu</span>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-blue-100">
                    <span className="text-[10px] text-slate-400 block font-bold">Thời hạn vay:</span>
                    <strong className="text-sm text-slate-800">Lên đến 25 năm</strong>
                    <span className="text-[10px] text-slate-500 block">Ân hạn nợ gốc 12 tháng</span>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-blue-100">
                    <span className="text-[10px] text-slate-400 block font-bold">Thời gian phê duyệt:</span>
                    <strong className="text-sm text-emerald-600">Cam kết 24h</strong>
                    <span className="text-[10px] text-slate-500 block">Kịp thời hạn nộp 3 ngày</span>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-xl border border-blue-200 flex items-center justify-between text-xs">
                  <span className="text-slate-600">Hotline Giám đốc Khối Tín dụng Đấu giá ARV:</span>
                  <a href="tel:1900888999" className="font-bold text-orange-600 flex items-center gap-1">
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>1900 888 999 (Nhánh 2)</span>
                  </a>
                </div>
              </div>
            )}

            {/* Tab 3: Direct Payment Content */}
            {pay90Method === 'direct' && (
              <div className="p-5 sm:p-6 rounded-3xl bg-amber-50/60 border border-amber-200 space-y-4 animate-in fade-in">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700 shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Nộp trực tiếp tại Trụ sở Trung Tâm Dịch Vụ Đấu Giá ARV
                    </h4>
                    <p className="text-xs text-slate-600 mt-1">
                      Quý khách có thể nộp tiền mặt, séc bảo chi ngân hàng hoặc cà thẻ POS tại quầy tài chính của sàn ARV.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-white rounded-xl border border-amber-100 space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                    <span className="font-bold text-slate-900">Địa chỉ:</span>
                    <span className="text-slate-600">Tòa nhà ARV Tower, 88 Nguyễn Cơ Thạch, KĐT Sala, An Lợi Đông, TP. Thủ Đức, TP.HCM</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="font-bold text-slate-900">Giờ làm việc:</span>
                    <span className="text-slate-600">8:00 - 17:30 (Thứ Hai đến Thứ Bảy, không nghỉ trưa)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="font-bold text-slate-900">Giấy tờ mang theo:</span>
                    <span className="text-slate-600">CCCD gốc, Chứng thư trúng đấu giá điện tử (mã ARV-AUC-{selectedProperty.id.toUpperCase()})</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Legal Acknowledgement Checkbox */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreeTermsPay90}
                onChange={(e) => setAgreeTermsPay90(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded text-orange-600 focus:ring-orange-500 cursor-pointer"
              />
              <span className="text-xs text-slate-700 leading-relaxed">
                Tôi xác nhận đã nộp đầy đủ 90% số tiền còn lại <strong>({remaining90Amount.toLocaleString('vi-VN')} VNĐ)</strong> vào tài khoản bảo chứng của Trung tâm Đấu giá ARV đúng theo quy định trong thời hạn 03 ngày làm việc và cam kết tính hợp pháp của nguồn tiền thanh toán.
              </span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setStep('result')}
              className="px-5 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs transition-colors cursor-pointer order-2 sm:order-1"
            >
              ← Quay lại Bước 6 (Chứng thư trúng giá)
            </button>

            <button
              type="button"
              disabled={!agreeTermsPay90}
              onClick={() => {
                setStep('contract_handover');
              }}
              className={`w-full sm:w-auto px-8 py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2.5 shadow-xl transition-all cursor-pointer order-1 sm:order-2 ${
                agreeTermsPay90
                  ? 'bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white shadow-orange-500/30 transform hover:-translate-y-0.5'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>Xác nhận đã nộp 90% & Chuyển sang Bước 8 (Ký HĐ & Bàn giao)</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* ===================== BƯỚC 8: KÝ HỢP ĐỒNG MUA BÁN & BÀN GIAO NHÀ/ĐẤT ===================== */}
      {step === 'contract_handover' && (
        <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-2xl space-y-8 animate-in fade-in">
          {/* Header */}
          <div className="text-center space-y-3 pb-6 border-b border-slate-100">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>BƯỚC 8 TRÊN 9 • KÝ HỢP ĐỒNG MUA BÁN & BÀN GIAO THỰC ĐỊA</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Ký Hợp Đồng Mua Bán Công Chứng & Bàn Giao Nhà/Đất
            </h2>

            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto">
              Hệ thống đã xác nhận bạn hoàn thành nộp đủ 100% nghĩa vụ tài chính (10% ký quỹ + 90% đợt cuối). Tiến hành ký Hợp đồng mua bán chuyển nhượng công chứng và lập Biên bản bàn giao tài sản thực tế.
            </p>
          </div>

          {/* Payment 100% Full Cleared Badge */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-900">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <span className="font-bold block">Tình trạng tài chính: ĐÃ THANH TOÁN 100% GIÁ TRỊ</span>
                <span className="text-[11px] text-emerald-700">
                  Số tiền: <strong>{winAmount.toLocaleString('vi-VN')} VNĐ</strong> (Tài khoản Escrow ARV đã khóa bảo chứng chuyển tiền).
                </span>
              </div>
            </div>
            <span className="text-[10px] bg-emerald-600 text-white font-bold px-2.5 py-1 rounded-full uppercase tracking-wider hidden sm:inline-block">
              Hợp Lệ 100%
            </span>
          </div>

          {/* Section 1: Hợp đồng mua bán tài sản đấu giá */}
          <div className="p-6 rounded-3xl bg-gradient-to-b from-amber-50/40 via-white to-amber-50/30 border-2 border-amber-200/80 space-y-5 relative">
            <div className="text-center space-y-1 pb-4 border-b border-amber-200/70">
              <div className="text-[11px] font-bold text-slate-700 uppercase tracking-widest">
                CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
              </div>
              <div className="text-[10px] text-slate-600 italic">
                Độc lập - Tự do - Hạnh phúc
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 uppercase mt-2">
                HỢP ĐỒNG MUA BÁN BẤT ĐỘNG SẢN QUA ĐẤU GIÁ CÔNG KHAI
              </h3>
              <div className="text-[11px] font-mono text-slate-500">
                Số: HĐMB-ARV-2026/AUC-{selectedProperty.id.toUpperCase()}
              </div>
            </div>

            {/* Contract Body Information */}
            <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-white border border-amber-100">
                <div>
                  <span className="font-bold text-slate-900 uppercase text-[11px] block text-orange-700">
                    BÊN A: BÊN BÁN & TỔ CHỨC ĐẤU GIÁ
                  </span>
                  <div className="mt-1 space-y-0.5 text-[11px]">
                    <div><strong>Tổ chức:</strong> Công ty Đấu giá Hợp danh BĐS Công nghệ ARV Việt Nam</div>
                    <div><strong>Đại diện:</strong> Ông Nguyễn Thế Khang - Giám đốc Trung tâm</div>
                    <div><strong>Địa chỉ:</strong> Tòa nhà ARV Tower, KĐT Sala, TP. Thủ Đức, TP.HCM</div>
                    <div><strong>Mã số thuế:</strong> 0317888999 do Sở KH&ĐT cấp</div>
                  </div>
                </div>

                <div>
                  <span className="font-bold text-slate-900 uppercase text-[11px] block text-blue-700">
                    BÊN B: BÊN MUA (NGƯỜI TRÚNG ĐẤU GIÁ)
                  </span>
                  <div className="mt-1 space-y-0.5 text-[11px]">
                    <div><strong>Họ và tên:</strong> {signerName}</div>
                    <div><strong>Số CCCD:</strong> {signerCccd} (Cấp bởi Cục CSQLHC về TTXH)</div>
                    <div><strong>Số điện thoại:</strong> {signerPhone}</div>
                    <div><strong>Mã đấu giá viên:</strong> {bidderCode}</div>
                  </div>
                </div>
              </div>

              {/* Core Articles */}
              <div className="space-y-2.5 text-xs">
                <div>
                  <strong className="text-slate-900 font-bold block">Điều 1: Đối tượng bất động sản mua bán</strong>
                  <p className="text-slate-600 mt-0.5">
                    Bên A chuyển nhượng quyền sử dụng đất và tài sản gắn liền với đất tại địa chỉ: <strong>{selectedProperty.address}</strong>. Diện tích: <strong>{selectedProperty.area} m²</strong>, loại hình: <strong>{selectedProperty.type === 'apartment' ? 'Căn hộ chung cư' : selectedProperty.type === 'house' ? 'Nhà phố đô thị' : selectedProperty.type === 'villa' ? 'Biệt thự' : 'Đất nền thổ cư'}</strong>. Giấy tờ pháp lý: Giấy chứng nhận quyền sử dụng đất số phát hành CQ-889922 (Sổ hồng chính chủ, không tranh chấp, không kê biên).
                  </p>
                </div>

                <div>
                  <strong className="text-slate-900 font-bold block">Điều 2: Giá mua bán và phương thức thanh toán</strong>
                  <p className="text-slate-600 mt-0.5">
                    Giá bán tài sản là giá trúng đấu giá chính thức: <strong>{winAmount.toLocaleString('vi-VN')} VNĐ</strong>. Bên B đã hoàn thành thanh toán 100% nghĩa vụ tài chính (bao gồm 10% tiền ký quỹ bảo lãnh ban đầu và 90% số tiền đợt 2 trong thời hạn 3 ngày).
                  </p>
                </div>

                <div>
                  <strong className="text-slate-900 font-bold block">Điều 3: Bàn giao thực địa và hoàn tất thủ tục cấp sổ hồng</strong>
                  <p className="text-slate-600 mt-0.5">
                    Bên A có trách nhiệm bàn giao hiện trạng nhà/đất thực tế, chìa khóa, trích lục bản đồ mốc giới và toàn bộ hồ sơ gốc cho Bên B. Bên A đại diện thực hiện thủ tục đăng ký biến động đất đai tại Văn phòng Đăng ký Đất đai để cấp Sổ hồng mang tên Bên B.
                  </p>
                </div>
              </div>

              {/* Signing Method & Electronic Signature Box */}
              <div className="pt-3 border-t border-amber-200/70 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-xs">Phương thức ký hợp đồng:</span>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="signtype"
                        checked={signType === 'smartca'}
                        onChange={() => setSignType('smartca')}
                        className="text-orange-600 focus:ring-orange-500 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-700">Ký số điện tử SmartCA (Khuyên dùng)</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="signtype"
                        checked={signType === 'direct'}
                        onChange={() => setSignType('direct')}
                        className="text-orange-600 focus:ring-orange-500 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-700">Ký tại Phòng Công chứng</span>
                    </label>
                  </div>
                </div>

                {/* Digital Signature Pad Representation */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 text-center">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">ĐẠI DIỆN BÊN BÁN (ARV VIỆT NAM)</span>
                    <div className="h-20 flex flex-col items-center justify-center">
                      <div className="w-12 h-12 rounded-full border-2 border-red-500 flex items-center justify-center text-red-600 font-bold text-[9px] uppercase rotate-[-12deg]">
                        ĐÃ KÝ DUYỆT
                      </div>
                      <span className="text-xs font-black text-slate-800 mt-1">Nguyễn Thế Khang</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">Dấu kiểm thực: ARV-LEGAL-VERIFIED</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-orange-50/50 border-2 border-dashed border-orange-300 text-center relative">
                    <span className="text-[10px] font-bold uppercase text-orange-600 block">
                      CHỮ KÝ BÊN MUA (NGƯỜI TRÚNG ĐẤU GIÁ)
                    </span>
                    <div className="h-20 flex flex-col items-center justify-center">
                      <div className="font-serif italic text-xl text-slate-900 font-bold tracking-wider">
                        {signerName}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-emerald-700 font-bold mt-1">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        <span>Ký số SmartCA xác thực OTP SMS thành công</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">Chứng thư số: VNPT-CA-ARV-{selectedProperty.id.toUpperCase()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Biên bản bàn giao nhà/đất thực địa & Chìa khóa */}
          <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900 uppercase">
                  Biên Bản Bàn Giao Hiện Trạng Nhà/Đất Thực Địa & Chìa Khóa
                </h3>
              </div>
              <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2.5 py-0.5 rounded-full">
                Bàn giao thực tế 100%
              </span>
            </div>

            <div className="space-y-3">
              <span className="text-xs font-semibold text-slate-700 block">
                Danh mục bàn giao theo quy chuẩn ARV (Vui lòng kiểm tra các hạng mục):
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <label className="p-3 bg-white rounded-xl border border-slate-200 flex items-center gap-2.5 cursor-pointer hover:border-orange-300 transition-colors">
                  <input
                    type="checkbox"
                    checked={checkedHandoverItems.boundaries}
                    onChange={(e) => setCheckedHandoverItems({ ...checkedHandoverItems, boundaries: e.target.checked })}
                    className="w-4 h-4 text-orange-600 rounded cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-slate-800 block">1. Mốc giới & Ranh thửa đất</span>
                    <span className="text-[11px] text-slate-500">Đo đạc thực địa theo trích lục bản đồ 1:500</span>
                  </div>
                </label>

                <label className="p-3 bg-white rounded-xl border border-slate-200 flex items-center gap-2.5 cursor-pointer hover:border-orange-300 transition-colors">
                  <input
                    type="checkbox"
                    checked={checkedHandoverItems.keys}
                    onChange={(e) => setCheckedHandoverItems({ ...checkedHandoverItems, keys: e.target.checked })}
                    className="w-4 h-4 text-orange-600 rounded cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-slate-800 block">2. Chìa khóa & Thẻ từ thông minh</span>
                    <span className="text-[11px] text-slate-500">03 bộ chìa khóa nhà thật + Thẻ từ ra vào</span>
                  </div>
                </label>

                <label className="p-3 bg-white rounded-xl border border-slate-200 flex items-center gap-2.5 cursor-pointer hover:border-orange-300 transition-colors">
                  <input
                    type="checkbox"
                    checked={checkedHandoverItems.pinkBook}
                    onChange={(e) => setCheckedHandoverItems({ ...checkedHandoverItems, pinkBook: e.target.checked })}
                    className="w-4 h-4 text-orange-600 rounded cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-slate-800 block">3. Bản chính Sổ hồng & Hồ sơ thiết kế</span>
                    <span className="text-[11px] text-slate-500">Bàn giao hồ sơ gốc và bản vẽ hoàn công</span>
                  </div>
                </label>

                <label className="p-3 bg-white rounded-xl border border-slate-200 flex items-center gap-2.5 cursor-pointer hover:border-orange-300 transition-colors">
                  <input
                    type="checkbox"
                    checked={checkedHandoverItems.utilities}
                    onChange={(e) => setCheckedHandoverItems({ ...checkedHandoverItems, utilities: e.target.checked })}
                    className="w-4 h-4 text-orange-600 rounded cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-slate-800 block">4. Chỉ số điện nước & Không nợ cước</span>
                    <span className="text-[11px] text-slate-500">Chốt chỉ số đồng hồ điện, nước tại nhà</span>
                  </div>
                </label>
              </div>

              {/* Handover Appointment Schedule */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Ngày hẹn bàn giao thực tế:</span>
                  <input
                    type="date"
                    value={handoverAppointmentDate}
                    onChange={(e) => setHandoverAppointmentDate(e.target.value)}
                    className="mt-1 w-full p-2 rounded-lg border border-slate-200 font-semibold text-slate-800 text-xs focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Khung giờ tiếp nhận:</span>
                  <input
                    type="text"
                    value={handoverAppointmentTime}
                    onChange={(e) => setHandoverAppointmentTime(e.target.value)}
                    className="mt-1 w-full p-2 rounded-lg border border-slate-200 font-semibold text-slate-800 text-xs focus:ring-1 focus:ring-orange-500"
                    placeholder="VD: 09:30 Sáng"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Chuyên viên ARV đồng hành:</span>
                  <div className="mt-1 font-bold text-slate-900 flex items-center gap-1.5">
                    <UserIcon className="w-3.5 h-3.5 text-orange-600" />
                    <span>Luật sư Trần Hải Nam (ARV Legal)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setStep('pay90')}
              className="px-5 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs transition-colors cursor-pointer order-2 sm:order-1"
            >
              ← Quay lại Bước 7 (Nộp 90% còn lại)
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('completed');
              }}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm flex items-center justify-center gap-2.5 shadow-xl shadow-emerald-500/30 transition-all cursor-pointer transform hover:-translate-y-0.5 order-1 sm:order-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Ký Hợp Đồng, Nhận Bàn Giao Nhà/Đất & Hoàn Tất Quy Trình Mua</span>
            </button>
          </div>
        </div>
      )}

      {/* ===================== BƯỚC 9: HOÀN TẤT QUY TRÌNH MUA ĐẤU GIÁ ===================== */}
      {step === 'completed' && (
        <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-2xl space-y-8 animate-in zoom-in-95 text-center">
          {/* Confetti & Celebration Header */}
          <div className="space-y-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-400 via-orange-500 to-emerald-500 text-white flex items-center justify-center mx-auto shadow-2xl shadow-orange-500/30 p-1">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-orange-600">
                <Trophy className="w-12 h-12 text-amber-500 animate-bounce" />
              </div>
            </div>

            <div>
              <span className="text-xs font-black uppercase text-emerald-700 bg-emerald-100 px-4 py-1.5 rounded-full border border-emerald-300">
                BƯỚC 9: HOÀN TẤT 100% QUY TRÌNH MUA ĐẤU GIÁ BẤT ĐỘNG SẢN
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 mt-3">
                Chúc Mừng Tân Chủ Sở Hữu Hợp Pháp!
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 max-w-xl mx-auto">
                Bạn đã hoàn thành trọn vẹn toàn bộ quy trình mua đấu giá bất động sản minh bạch trên sàn DAUGIA.CLICK. Hợp đồng mua bán đã công chứng, bàn giao nhà/đất thực địa hoàn tất và Sổ hồng mới đã được cấp hợp pháp!
              </p>
            </div>
          </div>

          {/* Sổ Hồng Mới 2026 - Giấy chứng nhận quyền sử dụng đất điện tử */}
          <div className="p-6 sm:p-8 rounded-3xl bg-rose-50/60 border-2 border-rose-300 text-left space-y-5 relative shadow-inner overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-rose-200/30 rounded-full blur-3xl pointer-events-none" />

            <div className="text-center space-y-1 pb-4 border-b border-rose-200">
              <div className="text-[11px] font-bold text-slate-700 uppercase tracking-widest">
                CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
              </div>
              <div className="text-[10px] text-slate-600 italic">
                Độc lập - Tự do - Hạnh phúc
              </div>
              <h3 className="text-sm sm:text-base font-black text-rose-900 uppercase mt-2">
                GIẤY CHỨNG NHẬN QUYỀN SỬ DỤNG ĐẤT, QUYỀN SỞ HỮU NHÀ Ở VÀ TÀI SẢN KHÁC GẮN LIỀN VỚI ĐẤT
              </h3>
              <div className="text-[10px] font-mono text-rose-700 font-bold">
                MÃ ĐỊNH DANH SỔ HỒNG: SH-ARV-2026-{selectedProperty.id.toUpperCase()}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-800">
              <div className="p-4 bg-white/90 rounded-2xl border border-rose-200/80 space-y-1.5">
                <span className="text-[10px] text-rose-700 font-black uppercase block">
                  I. NGƯỜI SỬ DỤNG ĐẤT, CHỦ SỞ HỮU NHÀ Ở
                </span>
                <div><strong>Họ và tên:</strong> {signerName}</div>
                <div><strong>Số CCCD:</strong> {signerCccd}</div>
                <div><strong>Số điện thoại:</strong> {signerPhone}</div>
                <div><strong>Hình thức sở hữu:</strong> Sở hữu riêng 100%</div>
              </div>

              <div className="p-4 bg-white/90 rounded-2xl border border-rose-200/80 space-y-1.5">
                <span className="text-[10px] text-rose-700 font-black uppercase block">
                  II. THỬA ĐẤT & TÀI SẢN GẮN LIỀN
                </span>
                <div className="truncate"><strong>Tài sản:</strong> {selectedProperty.title}</div>
                <div className="truncate"><strong>Địa chỉ:</strong> {selectedProperty.address}</div>
                <div><strong>Diện tích:</strong> {selectedProperty.area} m² (Đất ở đô thị - Thời hạn lâu dài)</div>
                <div><strong>Nguồn gốc:</strong> Trúng đấu giá công khai theo Luật Đấu giá tài sản</div>
              </div>
            </div>

            {/* Seals & Verified Stamps */}
            <div className="pt-3 border-t border-rose-200/80 flex flex-wrap items-center justify-between text-xs text-slate-600 gap-3">
              <div className="flex items-center gap-2 text-emerald-700 font-bold">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <span>Đã cập nhật cơ sở dữ liệu địa chính quốc gia & Sàn DAUGIA.CLICK</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-[8px] uppercase text-center leading-none p-1 shadow-sm">
                  ARV ĐÃ CẤP SỔ
                </div>
                <div className="text-[11px] text-slate-500">
                  Ngày cấp: <strong>12/11/2026</strong>
                </div>
              </div>
            </div>
          </div>

          {/* 7 Milestones Completed Timeline */}
          <div className="p-5 sm:p-6 rounded-3xl bg-slate-50 border border-slate-200 text-left space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Hành trình đấu giá đã hoàn thành xuất sắc (7/7 mốc pháp lý):</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-white rounded-xl border border-emerald-200 flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block font-bold">1. Ký quỹ 10%</strong>
                  <span className="text-[11px] text-slate-500">Nộp {depositPaid.toLocaleString('vi-VN')} đ</span>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-emerald-200 flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block font-bold">2. Phiên đấu trực tiếp</strong>
                  <span className="text-[11px] text-slate-500">Bước giá 5tr / Thời gian 3 phút</span>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-emerald-200 flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block font-bold">3. Chứng nhận trúng</strong>
                  <span className="text-[11px] text-slate-500">Mã ARV-AUC-{selectedProperty.id.toUpperCase()}</span>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-emerald-200 flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block font-bold">4. Nộp 90% (3 ngày)</strong>
                  <span className="text-[11px] text-slate-500">Đã thanh toán đủ 100%</span>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-emerald-200 flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block font-bold">5. HĐ Công chứng</strong>
                  <span className="text-[11px] text-slate-500">Ký điện tử SmartCA</span>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-emerald-200 flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block font-bold">6. Bàn giao nhà & chìa khóa</strong>
                  <span className="text-[11px] text-slate-500">3 bộ chìa khóa + mốc đất</span>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-emerald-200 flex items-start gap-2 sm:col-span-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block font-bold">7. Cấp Giấy chứng nhận (Sổ hồng mới)</strong>
                  <span className="text-[11px] text-slate-500">Chính thức mang tên chủ sở hữu: {signerName}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Download Legal Documents Bundle */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider text-center">
              Bộ Hồ Sơ Pháp Lý Đã Được Đóng Gói Hoàn Chỉnh
            </h4>

            {downloadSuccessToast && (
              <div className="p-3 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold animate-in fade-in flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{downloadSuccessToast}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <button
                type="button"
                onClick={() => {
                  setDownloadSuccessToast('Đã tải xuống: Bien_Ban_Trung_Dau_Gia_ARV.pdf');
                  setTimeout(() => setDownloadSuccessToast(null), 3000);
                }}
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-3 transition-colors cursor-pointer text-left"
              >
                <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 line-clamp-1">Biên bản trúng đấu giá</div>
                  <div className="text-[10px] text-slate-400">PDF • 1.2 MB</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDownloadSuccessToast('Đã tải xuống: Hoa_Don_Tai_Chinh_100_Phan_Tram.pdf');
                  setTimeout(() => setDownloadSuccessToast(null), 3000);
                }}
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-3 transition-colors cursor-pointer text-left"
              >
                <div className="p-2 rounded-xl bg-blue-100 text-blue-600">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 line-clamp-1">Hóa đơn nộp 100% tiền</div>
                  <div className="text-[10px] text-slate-400">PDF • 850 KB</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDownloadSuccessToast('Đã tải xuống: Hop_Dong_Mua_Ban_Cong_Chung.pdf');
                  setTimeout(() => setDownloadSuccessToast(null), 3000);
                }}
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-3 transition-colors cursor-pointer text-left"
              >
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-600">
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 line-clamp-1">HĐ mua bán công chứng</div>
                  <div className="text-[10px] text-slate-400">PDF • 2.4 MB</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDownloadSuccessToast('Đã tải xuống: Bien_Ban_Ban_Giao_Nha_Dat_Thuc_Dia.pdf');
                  setTimeout(() => setDownloadSuccessToast(null), 3000);
                }}
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-3 transition-colors cursor-pointer text-left"
              >
                <div className="p-2 rounded-xl bg-amber-100 text-amber-600">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 line-clamp-1">Biên bản bàn giao nhà/đất</div>
                  <div className="text-[10px] text-slate-400">PDF • 1.8 MB</div>
                </div>
              </button>
            </div>
          </div>

          {/* Navigation Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onOpenPropertyDetail(selectedProperty)}
              className="px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              <span>Xem thông tin chi tiết bất động sản này trên ARV</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('select');
              }}
              className="px-6 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-lg shadow-orange-500/20"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Khám phá & Đấu giá tài sản khác</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
