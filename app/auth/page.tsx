"use client";

import Link from "next/link";
import { useState } from "react";
import FaceDetector from "../components/FaceDetector";
import { fetchFaceUsers } from "../lib/supabase";
import { findBestMatch, type MatchResult } from "../lib/faceUtils";

type Step = "ready" | "scanning" | "processing" | "success" | "fail";

const SIMILARITY_THRESHOLD = 90;

export default function AuthPage() {
  const [step, setStep] = useState<Step>("ready");
  const [faceDetected, setFaceDetected] = useState(false);
  const [match, setMatch] = useState<MatchResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleStart = () => {
    setFaceDetected(false);
    setMatch(null);
    setStep("scanning");
  };

  const handleDescriptor = async (descriptor: Float32Array) => {
    setStep("processing");
    try {
      const { data, error } = await fetchFaceUsers();
      if (error) throw new Error(error);
      if (data.length === 0) throw new Error("등록된 사용자가 없습니다. 먼저 얼굴을 등록해 주세요.");

      const result = findBestMatch(descriptor, data, SIMILARITY_THRESHOLD);
      setMatch(result);
      setStep(result.matched ? "success" : "fail");
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "알 수 없는 오류");
      setStep("fail");
    }
  };

  const handleRetry = () => {
    setFaceDetected(false);
    setMatch(null);
    setErrorMsg("");
    setStep("ready");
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
        <span className="text-white font-semibold text-base">얼굴 인증</span>
        <div className="w-9 h-9" />
      </div>

      <div className="flex-1 flex flex-col px-5 gap-4">

        {/* ── 대기 화면 ── */}
        {step === "ready" && (
          <>
            <div className="flex justify-center py-6">
              <div className="w-28 h-28 rounded-full bg-blue-500/10 border-2 border-blue-400/30 flex items-center justify-center">
                <svg className="w-14 h-14 text-blue-300/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.864 4.243A7.5 7.5 0 0119.5 10.5c0 2.92-.556 5.709-1.568 8.268M5.742 6.364A7.465 7.465 0 004.5 10.5a7.464 7.464 0 01-1.15 3.993m1.989 3.559A11.209 11.209 0 008.25 10.5a3.75 3.75 0 117.5 0c0 .527-.021 1.049-.064 1.565M12 10.5a14.94 14.94 0 01-3.6 9.75m6.633-4.596a18.666 18.666 0 01-2.485 5.33" />
                </svg>
              </div>
            </div>
            <div className="text-center mb-1">
              <h2 className="text-white text-xl font-bold mb-1">얼굴 인증</h2>
              <p className="text-white/40 text-sm">
                등록된 얼굴과 비교하여 본인 확인
              </p>
            </div>
            <div className="bg-slate-800/60 border border-white/5 rounded-2xl p-4 flex flex-col gap-2.5">
              <p className="text-white/40 text-xs font-semibold">인증 기준</p>
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-slate-700/60 rounded-lg h-2 overflow-hidden">
                  <div className="h-full w-[90%] bg-gradient-to-r from-blue-500 to-emerald-400 rounded-lg" />
                </div>
                <span className="text-white/60 text-xs font-bold w-10 text-right">90%</span>
              </div>
              <p className="text-white/25 text-xs">일치율 90% 이상이면 인증이 완료됩니다</p>
            </div>
          </>
        )}

        {/* ── 스캔 화면 ── */}
        {step === "scanning" && (
          <>
            <FaceDetector
              mode="auth"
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
                  ? "얼굴 분석 중 — 3초 후 DB와 비교합니다"
                  : "카메라 앞에 얼굴을 위치시켜 주세요"}
              </p>
            </div>
          </>
        )}

        {/* ── 처리 중 ── */}
        {step === "processing" && (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 py-12">
            <div className="relative w-16 h-16">
              <div className="w-16 h-16 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
              <div className="absolute inset-2 border border-blue-300/40 border-t-transparent rounded-full animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
            </div>
            <p className="text-white/60 text-sm">DB와 얼굴을 비교하는 중...</p>
            <p className="text-white/30 text-xs">128D 특징벡터 유클리드 거리 계산</p>
          </div>
        )}

        {/* ── 인증 성공 ── */}
        {step === "success" && match && (
          <>
            <div className="flex justify-center py-6">
              <div className="relative">
                <div className="w-28 h-28 rounded-full bg-emerald-500/10 border-2 border-emerald-400/50 flex items-center justify-center">
                  <svg className="w-14 h-14 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
                {/* 일치율 배지 */}
                <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full px-2 py-0.5 border-2 border-slate-800">
                  <span className="text-white text-xs font-bold">{match.similarity}%</span>
                </div>
              </div>
            </div>

            <div className="text-center mb-1">
              <h2 className="text-emerald-300 text-xl font-bold mb-1">인증 성공!</h2>
              <p className="text-white/50 text-sm">
                <span className="text-white font-bold">{match.name}</span>님으로 확인되었습니다
              </p>
            </div>

            {/* 인증 결과 카드 */}
            <div className="bg-emerald-500/10 border border-emerald-400/20 rounded-2xl p-4 flex flex-col gap-3">
              <p className="text-emerald-300/70 text-xs font-semibold">인증 결과</p>

              {/* 일치율 게이지 */}
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-white/50 text-xs">일치율</span>
                  <span className="text-emerald-300 text-xs font-bold">{match.similarity}%</span>
                </div>
                <div className="h-2 bg-slate-700/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-1000"
                    style={{ width: `${match.similarity}%` }}
                  />
                </div>
                <div className="flex justify-end mt-1">
                  <span className="text-white/20 text-[10px]">임계값 90%</span>
                </div>
              </div>

              <div className="border-t border-emerald-400/10 pt-3 grid grid-cols-2 gap-2">
                {[
                  { label: "인증자", value: match.name },
                  { label: "유클리드 거리", value: match.distance.toFixed(4) },
                  { label: "인증 기준", value: "≥ 90%" },
                  { label: "시간", value: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }) },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-emerald-300/40 text-[10px]">{label}</p>
                    <p className="text-emerald-200 text-xs font-semibold">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ── 인증 실패 ── */}
        {step === "fail" && (
          <>
            <div className="flex justify-center py-6">
              <div className="relative">
                <div className="w-28 h-28 rounded-full bg-red-500/10 border-2 border-red-400/50 flex items-center justify-center">
                  <svg className="w-14 h-14 text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                {match && (
                  <div className="absolute -bottom-1 -right-1 bg-red-500 rounded-full px-2 py-0.5 border-2 border-slate-800">
                    <span className="text-white text-xs font-bold">{match.similarity}%</span>
                  </div>
                )}
              </div>
            </div>

            <div className="text-center mb-1">
              <h2 className="text-red-300 text-xl font-bold mb-1">인증 실패</h2>
              <p className="text-white/40 text-sm">
                {errorMsg || "일치율이 90% 미만입니다"}
              </p>
            </div>

            {match && !errorMsg && (
              <div className="bg-red-500/10 border border-red-400/20 rounded-2xl p-4 flex flex-col gap-3">
                <p className="text-red-300/70 text-xs font-semibold">인증 결과</p>
                <div>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-white/50 text-xs">최근접 일치율</span>
                    <span className="text-red-300 text-xs font-bold">{match.similarity}%</span>
                  </div>
                  <div className="h-2 bg-slate-700/60 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full"
                      style={{ width: `${match.similarity}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-white/20 text-[10px]">현재 {match.similarity}%</span>
                    <span className="text-white/20 text-[10px]">기준 90%</span>
                  </div>
                </div>
                <p className="text-red-300/50 text-xs text-center">
                  밝은 환경에서 정면으로 다시 시도해 주세요
                </p>
              </div>
            )}

            {errorMsg && (
              <div className="bg-red-500/10 border border-red-400/20 rounded-xl p-3">
                <p className="text-red-300/70 text-xs">{errorMsg}</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* 하단 버튼 */}
      <div className="px-5 pb-10 pt-4 flex flex-col gap-3">
        {step === "ready" && (
          <button
            onClick={handleStart}
            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold text-base py-4 rounded-2xl shadow-lg shadow-blue-900/40 active:scale-95 transition-transform duration-150"
          >
            인증 시작
          </button>
        )}
        {step === "scanning" && (
          <button
            onClick={handleRetry}
            className="w-full bg-white/5 border border-white/10 text-white/50 font-medium text-base py-4 rounded-2xl"
          >
            취소
          </button>
        )}
        {step === "success" && (
          <Link href="/" className="block">
            <div className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold text-base py-4 rounded-2xl text-center shadow-lg shadow-emerald-900/40 active:scale-95 transition-transform duration-150">
              확인
            </div>
          </Link>
        )}
        {step === "fail" && (
          <>
            <button
              onClick={handleRetry}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold text-base py-4 rounded-2xl shadow-lg shadow-blue-900/40 active:scale-95 transition-transform duration-150"
            >
              다시 시도
            </button>
            <Link href="/" className="block">
              <div className="w-full bg-white/5 border border-white/10 text-white/50 font-medium text-base py-3.5 rounded-2xl text-center">
                취소
              </div>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
