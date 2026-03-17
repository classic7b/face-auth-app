import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex flex-col">
      {/* Status Bar */}
      <div className="h-12 flex items-center justify-between px-6 pt-2">
        <span className="text-white/60 text-xs font-medium">9:41</span>
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5 items-end h-3.5">
            <div className="w-0.5 h-1 bg-white/60 rounded-sm"></div>
            <div className="w-0.5 h-2 bg-white/60 rounded-sm"></div>
            <div className="w-0.5 h-2.5 bg-white/60 rounded-sm"></div>
            <div className="w-0.5 h-3.5 bg-white/60 rounded-sm"></div>
          </div>
          <div className="w-5 h-2.5 border border-white/60 rounded-sm relative">
            <div className="absolute inset-0.5 bg-white/60 rounded-sm w-3/4"></div>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="px-6 pt-8 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-6 h-6 rounded-full bg-blue-400 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-white"></div>
          </div>
          <span className="text-white/70 text-sm font-semibold tracking-widest">FACE BANK</span>
        </div>
        <h1 className="text-white text-2xl font-bold tracking-tight mt-2">안면인증 서비스</h1>
        <p className="text-white/40 text-sm mt-1">생체인증으로 더 안전하게 이용하세요</p>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col px-5 pt-2 gap-4">

        {/* 보안 상태 배너 */}
        <div className="bg-blue-500/10 border border-blue-400/20 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-400/20 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
          </div>
          <div>
            <p className="text-blue-200 text-sm font-semibold">보안 준비됨</p>
            <p className="text-blue-300/60 text-xs mt-0.5">얼굴 데이터는 기기에만 저장됩니다</p>
          </div>
        </div>

        {/* 서비스 선택 카드 */}
        <div className="bg-slate-800/80 border border-white/5 rounded-3xl p-5 flex flex-col gap-4">
          <div className="mb-1">
            <p className="text-white/80 text-sm font-semibold">서비스 선택</p>
            <p className="text-white/30 text-xs mt-0.5">원하시는 서비스를 선택해 주세요</p>
          </div>

          {/* 얼굴등록 버튼 */}
          <Link href="/register" className="group block">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-5 shadow-lg shadow-blue-900/40 active:scale-95 transition-transform duration-150">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-white font-bold text-base">얼굴 등록</p>
                    <p className="text-white/60 text-xs mt-0.5">최초 1회 등록 필요</p>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </div>
              </div>
              <div className="mt-3 flex gap-1">
                <div className="h-1 flex-1 rounded-full bg-white/30"></div>
                <div className="h-1 flex-1 rounded-full bg-white/15"></div>
                <div className="h-1 flex-1 rounded-full bg-white/15"></div>
              </div>
            </div>
          </Link>

          {/* 인증시작 버튼 */}
          <Link href="/auth" className="group block">
            <div className="bg-gradient-to-br from-slate-700 to-slate-600 border border-white/10 rounded-2xl p-5 active:scale-95 transition-transform duration-150">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-400/15 flex items-center justify-center">
                    <svg className="w-6 h-6 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7.864 4.243A7.5 7.5 0 0119.5 10.5c0 2.92-.556 5.709-1.568 8.268M5.742 6.364A7.465 7.465 0 004.5 10.5a7.464 7.464 0 01-1.15 3.993m1.989 3.559A11.209 11.209 0 008.25 10.5a3.75 3.75 0 117.5 0c0 .527-.021 1.049-.064 1.565M12 10.5a14.94 14.94 0 01-3.6 9.75m6.633-4.596a18.666 18.666 0 01-2.485 5.33" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-white font-bold text-base">인증 시작</p>
                    <p className="text-white/40 text-xs mt-0.5">얼굴로 빠르게 인증</p>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/15 transition-colors">
                  <svg className="w-4 h-4 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </div>
              </div>
              <div className="mt-3 flex gap-1">
                <div className="h-1 flex-1 rounded-full bg-emerald-400/40"></div>
                <div className="h-1 flex-1 rounded-full bg-emerald-400/40"></div>
                <div className="h-1 flex-1 rounded-full bg-white/10"></div>
              </div>
            </div>
          </Link>
        </div>

        {/* 안내 문구 */}
        <div className="flex items-start gap-2.5 px-1">
          <svg className="w-4 h-4 text-white/25 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
          </svg>
          <p className="text-white/25 text-xs leading-relaxed">
            얼굴인증은 안전한 암호화 기술을 통해 처리되며, 개인정보는 기기 외부로 전송되지 않습니다.
          </p>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="px-5 pb-8 pt-4">
        <div className="bg-slate-800/60 border border-white/5 rounded-2xl px-6 py-3 flex justify-around items-center">
          <button className="flex flex-col items-center gap-1">
            <svg className="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z" />
              <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198c.03-.028.061-.056.091-.086L12 5.43z" />
            </svg>
            <span className="text-blue-400 text-[10px] font-semibold">홈</span>
          </button>
          <button className="flex flex-col items-center gap-1">
            <svg className="w-5 h-5 text-white/25" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-white/25 text-[10px] font-medium">기록</span>
          </button>
          <button className="flex flex-col items-center gap-1">
            <svg className="w-5 h-5 text-white/25" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
            <span className="text-white/25 text-[10px] font-medium">내 정보</span>
          </button>
        </div>
      </div>
    </div>
  );
}
