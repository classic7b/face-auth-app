"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface FaceDetectorProps {
  mode?: "detect" | "register" | "auth";
  onFaceDetected?: (detected: boolean) => void;
  onDescriptor?: (descriptor: Float32Array) => void;
}

type LoadState = "idle" | "loading" | "ready" | "error";

export default function FaceDetector({
  mode = "detect",
  onFaceDetected,
  onDescriptor,
}: FaceDetectorProps) {
  const videoRef  = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef    = useRef<number | null>(null);
  const faceApiRef = useRef<typeof import("face-api.js") | null>(null);

  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [faceCount, setFaceCount] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);

  const capturedRef       = useRef(false);
  const captureStartedRef = useRef(false);
  const countdownRef      = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── 모델 로드 ────────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    setLoadState("loading");
    (async () => {
      try {
        const faceapi = await import("face-api.js");
        if (cancelled) return;
        faceApiRef.current = faceapi;
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri("/models"),
          faceapi.nets.faceLandmark68TinyNet.loadFromUri("/models"),
          faceapi.nets.faceRecognitionNet.loadFromUri("/models"),
        ]);
        if (!cancelled) setLoadState("ready");
      } catch (e) {
        console.error(e);
        if (!cancelled) setLoadState("error");
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // ── 카메라 ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (loadState !== "ready") return;
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch { setLoadState("error"); }
    })();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    };
  }, [loadState]);

  // ── 카운트다운 ───────────────────────────────────────────────────────────
  const startCountdown = useCallback((descriptor: Float32Array) => {
    if (captureStartedRef.current || capturedRef.current) return;
    captureStartedRef.current = true;
    let count = 3;
    setCountdown(count);
    countdownRef.current = setInterval(() => {
      count -= 1;
      if (count > 0) { setCountdown(count); }
      else {
        clearInterval(countdownRef.current!);
        countdownRef.current = null;
        setCountdown(null);
        capturedRef.current = true;
        onDescriptor?.(descriptor);
      }
    }, 1000);
  }, [onDescriptor]);

  const cancelCountdown = useCallback(() => {
    if (capturedRef.current) return;
    if (countdownRef.current) { clearInterval(countdownRef.current); countdownRef.current = null; }
    setCountdown(null);
    captureStartedRef.current = false;
  }, []);

  // ── 감지 루프 ────────────────────────────────────────────────────────────
  const startDetection = useCallback(() => {
    const video   = videoRef.current;
    const canvas  = canvasRef.current;
    const faceapi = faceApiRef.current;
    if (!video || !canvas || !faceapi) return;

    const opts = new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 });

    const detect = async () => {
      if (video.readyState < 2) { rafRef.current = requestAnimationFrame(detect); return; }

      const results = await faceapi
        .detectAllFaces(video, opts)
        .withFaceLandmarks(true)
        .withFaceDescriptors();

      const count = results.length;
      setFaceCount(count);
      onFaceDetected?.(count > 0);

      if (mode !== "detect" && !capturedRef.current) {
        if (count > 0) startCountdown(results[0].descriptor);
        else cancelCountdown();
      }

      // ── 캔버스 크기 = 비디오 실제 해상도에 맞춤 ─────────────────────────
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (canvas.width !== vw || canvas.height !== vh) {
        canvas.width  = vw;
        canvas.height = vh;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) { rafRef.current = requestAnimationFrame(detect); return; }
      ctx.clearRect(0, 0, vw, vh);

      // 셀카 좌우 반전
      ctx.save();
      ctx.scale(-1, 1);
      ctx.translate(-vw, 0);

      results.forEach(({ detection, landmarks }) => {
        const box = detection.box;
        const pad = 16;
        const bx = box.x - pad, by = box.y - pad;
        const bw = box.width + pad * 2, bh = box.height + pad * 2;
        const r  = 16;

        // 파란 바운딩 박스
        ctx.strokeStyle = "#3b82f6";
        ctx.lineWidth   = 2.5;
        ctx.shadowColor = "rgba(59,130,246,0.7)";
        ctx.shadowBlur  = 18;
        ctx.beginPath();
        ctx.moveTo(bx + r, by);
        ctx.lineTo(bx + bw - r, by);
        ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
        ctx.lineTo(bx + bw, by + bh - r);
        ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
        ctx.lineTo(bx + r, by + bh);
        ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
        ctx.lineTo(bx, by + r);
        ctx.quadraticCurveTo(bx, by, bx + r, by);
        ctx.closePath();
        ctx.stroke();

        // 신뢰도 배지
        ctx.shadowBlur  = 0;
        const label = `얼굴 감지 ${Math.round(detection.score * 100)}%`;
        ctx.font        = "bold 14px -apple-system, sans-serif";
        const tw        = ctx.measureText(label).width;
        ctx.fillStyle   = "rgba(59,130,246,0.9)";
        ctx.beginPath();
        ctx.roundRect(bx, by - 30, tw + 18, 24, 7);
        ctx.fill();
        ctx.fillStyle   = "#fff";
        ctx.fillText(label, bx + 9, by - 13);

        // 68개 특징점 (그룹별 색상)
        const pts = landmarks.positions;
        const GROUPS = [
          { g: pts.slice(0, 17),  c: "#60a5fa" },
          { g: pts.slice(17, 22), c: "#a78bfa" },
          { g: pts.slice(22, 27), c: "#a78bfa" },
          { g: pts.slice(27, 36), c: "#34d399" },
          { g: pts.slice(36, 42), c: "#f472b6" },
          { g: pts.slice(42, 48), c: "#f472b6" },
          { g: pts.slice(48, 68), c: "#fb923c" },
        ];
        GROUPS.forEach(({ g, c }) => {
          ctx.beginPath();
          ctx.strokeStyle = c + "70";
          ctx.lineWidth = 1;
          g.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
          ctx.stroke();
          g.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = c;
            ctx.shadowColor = c; ctx.shadowBlur = 5;
            ctx.fill(); ctx.shadowBlur = 0;
          });
        });
      });

      ctx.restore();
      rafRef.current = requestAnimationFrame(detect);
    };

    rafRef.current = requestAnimationFrame(detect);
  }, [mode, onFaceDetected, startCountdown, cancelCountdown]);

  const handleVideoReady = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    startDetection();
  }, [startDetection]);

  useEffect(() => () => {
    if (rafRef.current)    cancelAnimationFrame(rafRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    // 부모가 fullscreen 컨테이너를 제공 → 여기선 inset-0 으로 꽉 채움
    <div className="absolute inset-0 bg-black overflow-hidden">

      {/* 카메라 비디오 — object-cover 로 화면 꽉 채움, 셀카 반전 */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        onLoadedData={handleVideoReady}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: "scaleX(-1)" }}
      />

      {/* 감지 캔버스 */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ objectFit: "cover" }}
      />

      {/* 모델 로딩 */}
      {loadState === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/90 gap-4">
          <div className="w-12 h-12 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-white/70 text-sm font-medium">AI 모델 로딩 중...</p>
          <p className="text-white/30 text-xs">얼굴 인식 엔진을 준비합니다</p>
        </div>
      )}

      {/* 에러 */}
      {loadState === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/95 gap-3 px-8 text-center">
          <svg className="w-12 h-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          <p className="text-red-300 text-sm font-semibold">카메라를 시작할 수 없습니다</p>
          <p className="text-white/40 text-xs">카메라 권한을 허용한 뒤 새로고침해 주세요</p>
        </div>
      )}

      {/* 코너 가이드 마커 */}
      {loadState === "ready" && (
        <>
          {[
            "top-[20%] left-6 border-t-2 border-l-2 rounded-tl-xl",
            "top-[20%] right-6 border-t-2 border-r-2 rounded-tr-xl",
            "top-[75%] left-6 border-b-2 border-l-2 rounded-bl-xl",
            "top-[75%] right-6 border-b-2 border-r-2 rounded-br-xl",
          ].map((cls, i) => (
            <div
              key={i}
              className={`absolute w-8 h-8 transition-colors duration-300 ${cls} ${
                faceCount > 0 ? "border-blue-400" : "border-white/30"
              }`}
            />
          ))}
        </>
      )}

      {/* 카운트다운 */}
      {countdown !== null && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-28 h-28 rounded-full bg-blue-500/25 border-2 border-blue-400 flex flex-col items-center justify-center backdrop-blur-sm">
            <span className="text-white text-6xl font-bold leading-none">{countdown}</span>
            <span className="text-blue-200 text-xs font-medium mt-1">캡처</span>
          </div>
        </div>
      )}

      {/* 하단 상태 바 */}
      {loadState === "ready" && (
        <div className="absolute bottom-6 left-4 right-4">
          <div className={`rounded-2xl px-4 py-2.5 flex items-center gap-2.5 backdrop-blur-md border transition-all duration-300 ${
            faceCount > 0
              ? "bg-blue-500/30 border-blue-400/50"
              : "bg-black/40 border-white/10"
          }`}>
            <div className={`w-2 h-2 rounded-full shrink-0 ${
              faceCount > 0 ? "bg-blue-400 animate-pulse" : "bg-white/30"
            }`} />
            <span className="text-white text-xs font-medium">
              {faceCount > 0
                ? `얼굴 ${faceCount}개 감지 — 특징점 68개 추출 중`
                : "카메라 앞에 얼굴을 위치시켜 주세요"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
