"use client";

import Link from "next/link";
import { useState } from "react";
import FaceDetector from "../components/FaceDetector";
import { saveFaceUser } from "../lib/supabase";

type Step = "name" | "scanning" | "saving" | "done" | "error";

export default function RegisterPage() {
  const [step, setStep] = useState<Step>("name");
  const [name, setName] = useState("");
  const [faceDetected, setFaceDetected] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleNameSubmit = () => {
    if (name.trim().length < 2) return;
    setStep("scanning");
  };

  const handleDescriptor = async (descriptor: Float32Array) => {
    setStep("saving");
    const { error } = await saveFaceUser(name.trim(), descriptor);
    if (error) {
      setErrorMsg(error);
      setStep("error");
    } else {
      setStep("done");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-14 pb-4">
        <Link
          href="/"
          className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center active:bg-white/20 transition-colors"
        >
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </Link>
        <span className="text-white font-semibold text-base">얼굴 등록</span>
        <div className="w-9 h-9" />
      </div>

      {/* 단계 표시 */}
      <div className="flex items-center justify-center gap-2 px-5 pb-5">
        {(["name", "scanning", "done"] as const).map((s, i) => {
          const steps = ["name", "scanning", "saving", "done", "error"];
          const curIdx = steps.indexOf(step);
          const thisIdx = ["name", "scanning", "done"].indexOf(s);
          return (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                thisIdx === (curIdx > 2 ? 2 : curIdx)
                  ? "w-8 bg-blue-400"
                  : thisIdx < (curIdx > 2 ? 2 : curIdx)
                  ? "w-4 bg-blue-400/40"
                  : "w-4 bg-white/15"
              }`}
            />
          );
        })}
      </div>

      <div className="flex-1 flex flex-col px-5 gap-4">

        {/* ── Step 1: 이름 입력 ── */}
        {step === "name" && (
          <>
            <div className="flex justify-center py-6">
              <div className="w-28 h-28 rounded-full bg-blue-500/10 border-2 border-blue-400/30 flex items-center justify-center">
                <svg className="w-14 h-14 text-blue-300/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
              </div>
            </div>

            <div className="text-center mb-2">
              <h2 className="text-white text-xl font-bold mb-1">이름을 입력해 주세요</h2>
              <p className="text-white/40 text-sm">등록 시 사용할 이름입니다</p>
            </div>

            <div className="bg-slate-800/60 border border-white/5 rounded-2xl p-5 flex flex-col gap-4">
              <div>
                <label className="text-white/50 text-xs font-semibold mb-2 block">이름</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleNameSubmit()}
                  placeholder="홍길동"
                  maxLength={20}
                  className="w-full bg-slate-700/60 border border-white/10 rounded-xl px-4 py-3 text-white text-base placeholder-white/20 outline-none focus:border-blue-400/60 focus:ring-1 focus:ring-blue-400/30 transition-all"
                />
              </div>

              <div className="bg-slate-700/40 rounded-xl p-3 flex flex-col gap-2">
                <p className="text-white/40 text-xs font-semibold">등록 안내</p>
                {[
                  "밝은 환경에서 정면을 바라봐 주세요",
                  "안경·마스크를 벗어주세요",
                  "얼굴 감지 후 3초 카운트다운",
                ].map((t, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0">
                      <span className="text-blue-400 text-[9px] font-bold">{i + 1}</span>
                    </div>
                    <span className="text-white/35 text-xs">{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ── Step 2: 얼굴 스캔 ── */}
        {step === "scanning" && (
          <>
            <div className="bg-blue-500/10 border border-blue-400/20 rounded-xl p-3 flex items-center gap-2.5">
              <svg className="w-4 h-4 text-blue-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
              <p className="text-blue-200 text-xs font-medium">
                <span className="text-blue-300 font-bold">{name}</span>님의 얼굴을 등록합니다
              </p>
            </div>

            <FaceDetector
              mode="register"
              onFaceDetected={setFaceDetected}
              onDescriptor={handleDescriptor}
            />

            <div className={`rounded-xl p-3 flex items-center gap-2.5 border transition-all duration-300 ${
              faceDetected
                ? "bg-blue-500/10 border-blue-400/30"
                : "bg-slate-800/60 border-white/5"
            }`}>
              <div className={`w-2 h-2 rounded-full shrink-0 ${
                faceDetected ? "bg-blue-400 animate-pulse" : "bg-white/20"
              }`} />
              <p className="text-white/50 text-xs">
                {faceDetected
                  ? "얼굴 감지됨 — 3초 후 자동 등록됩니다"
                  : "카메라 앞에 얼굴을 위치시켜 주세요"}
              </p>
            </div>
          </>
        )}

        {/* ── Step 3: 저장 중 ── */}
        {step === "saving" && (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 py-12">
            <div className="w-16 h-16 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-white/60 text-sm">Supabase에 저장 중...</p>
            <p className="text-white/30 text-xs">얼굴 특징값 128개를 암호화합니다</p>
          </div>
        )}

        {/* ── Step 4: 완료 ── */}
        {step === "done" && (
          <>
            <div className="flex justify-center py-8">
              <div className="w-28 h-28 rounded-full bg-emerald-500/10 border-2 border-emerald-400/50 flex items-center justify-center">
                <svg className="w-14 h-14 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
            </div>
            <div className="text-center mb-2">
              <h2 className="text-emerald-300 text-xl font-bold mb-1">등록 완료!</h2>
              <p className="text-white/40 text-sm">
                <span className="text-white/70 font-semibold">{name}</span>님의 얼굴이 저장되었습니다
              </p>
            </div>
            <div className="bg-emerald-500/10 border border-emerald-400/20 rounded-2xl p-4 flex flex-col gap-2.5">
              {[
                { label: "저장 위치", value: "Supabase DB" },
                { label: "특징점 수", value: "128개 (Float32)" },
                { label: "등록자", value: name },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center">
                  <span className="text-emerald-300/60 text-xs">{label}</span>
                  <span className="text-emerald-200 text-xs font-semibold">{value}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── Step 5: 에러 ── */}
        {step === "error" && (
          <>
            <div className="flex justify-center py-8">
              <div className="w-28 h-28 rounded-full bg-red-500/10 border-2 border-red-400/50 flex items-center justify-center">
                <svg className="w-14 h-14 text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
              </div>
            </div>
            <div className="text-center mb-2">
              <h2 className="text-red-300 text-xl font-bold mb-1">저장 실패</h2>
              <p className="text-white/40 text-sm">데이터베이스 저장 중 오류가 발생했습니다</p>
            </div>
            <div className="bg-red-500/10 border border-red-400/20 rounded-xl p-3">
              <p className="text-red-300/70 text-xs font-mono break-all">{errorMsg}</p>
            </div>
          </>
        )}
      </div>

      {/* 하단 버튼 */}
      <div className="px-5 pb-10 pt-4">
        {step === "name" && (
          <button
            onClick={handleNameSubmit}
            disabled={name.trim().length < 2}
            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold text-base py-4 rounded-2xl shadow-lg shadow-blue-900/40 active:scale-95 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            다음 — 얼굴 촬영
          </button>
        )}
        {step === "scanning" && (
          <button
            onClick={() => setStep("name")}
            className="w-full bg-white/5 border border-white/10 text-white/50 font-medium text-base py-4 rounded-2xl"
          >
            이름 변경
          </button>
        )}
        {step === "done" && (
          <div className="flex flex-col gap-3">
            <Link href="/register">
              <div
                onClick={() => { setStep("name"); setName(""); setFaceDetected(false); }}
                className="w-full bg-white/5 border border-white/10 text-white/50 font-medium text-base py-3.5 rounded-2xl text-center"
              >
                추가 등록
              </div>
            </Link>
            <Link href="/" className="block">
              <div className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold text-base py-4 rounded-2xl text-center shadow-lg shadow-emerald-900/40 active:scale-95 transition-transform duration-150">
                홈으로
              </div>
            </Link>
          </div>
        )}
        {(step === "error") && (
          <button
            onClick={() => { setStep("scanning"); }}
            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold text-base py-4 rounded-2xl shadow-lg shadow-blue-900/40"
          >
            다시 시도
          </button>
        )}
      </div>
    </div>
  );
}
