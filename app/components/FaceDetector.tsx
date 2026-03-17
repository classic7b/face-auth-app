"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface FaceDetectorProps {
  mode?: "detect" | "register" | "auth";
  onFaceDetected?: (detected: boolean) => void;
  /** 얼굴 캡처 완료 시 128D descriptor 전달 */
  onDescriptor?: (descriptor: Float32Array) => void;
}

type LoadState = "idle" | "loading" | "ready" | "error";

export default function FaceDetector({
  mode = "detect",
  onFaceDetected,
  onDescriptor,
}: FaceDetectorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const faceApiRef = useRef<typeof import("face-api.js") | null>(null);

  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [faceCount, setFaceCount] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);

  const capturedRef = useRef(false);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const captureStartedRef = useRef(false);

  // ── 1. 모델 로드 ────────────────────────────────────────────────────────────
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
        console.error("face-api load error", e);
        if (!cancelled) setLoadState("error");
      }
    })();

    return () => { cancelled = true; };
  }, []);

  // ── 2. 카메라 시작 ────────────────────────────────────────────────────────
  useEffect(() => {
    if (loadState !== "ready") return;
    let cancelled = false;

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch {
        setLoadState("error");
      }
    })();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [loadState]);

  // ── 3. 카운트다운 타이머 ──────────────────────────────────────────────────
  const startCountdown = useCallback((descriptor: Float32Array) => {
    if (captureStartedRef.current || capturedRef.current) return;
    captureStartedRef.current = true;

    let count = 3;
    setCountdown(count);

    countdownRef.current = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
      } else {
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
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    setCountdown(null);
    captureStartedRef.current = false;
  }, []);

  // ── 4. 실시간 감지 루프 ──────────────────────────────────────────────────
  const startDetection = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const faceapi = faceApiRef.current;
    if (!video || !canvas || !faceapi) return;

    const detectorOptions = new faceapi.TinyFaceDetectorOptions({
      inputSize: 320,
      scoreThreshold: 0.5,
    });

    // 마지막으로 캡처에 사용한 descriptor (카운트다운 중 갱신)
    let latestDescriptor: Float32Array | null = null;

    const detect = async () => {
      if (video.readyState < 2) {
        rafRef.current = requestAnimationFrame(detect);
        return;
      }

      const results = await faceapi
        .detectAllFaces(video, detectorOptions)
        .withFaceLandmarks(true)
        .withFaceDescriptors();

      const count = results.length;
      setFaceCount(count);
      onFaceDetected?.(count > 0);

      // 자동 캡처 (register / auth 모드)
      if (mode !== "detect" && !capturedRef.current) {
        if (count > 0) {
          latestDescriptor = results[0].descriptor;
          startCountdown(latestDescriptor);
        } else {
          latestDescriptor = null;
          cancelCountdown();
        }
      }

      // ── 캔버스 그리기 ─────────────────────────────────────────────────────
      const displaySize = { width: video.videoWidth, height: video.videoHeight };
      if (canvas.width !== displaySize.width || canvas.height !== displaySize.height) {
        faceapi.matchDimensions(canvas, displaySize);
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) { rafRef.current = requestAnimationFrame(detect); return; }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      // 좌우 반전 (셀카 미러)
      ctx.scale(-1, 1);
      ctx.translate(-canvas.width, 0);

      results.forEach(({ detection, landmarks }) => {
        const box = detection.box;
        const pad = 14;
        const bx = box.x - pad;
        const by = box.y - pad;
        const bw = box.width + pad * 2;
        const bh = box.height + pad * 2;
        const r = 14;

        // ── 바운딩 박스 (파란색 글로우) ────────────────────────────────────
        ctx.strokeStyle = "#3b82f6";
        ctx.lineWidth = 2.5;
        ctx.shadowColor = "rgba(59,130,246,0.7)";
        ctx.shadowBlur = 16;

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

        // ── 신뢰도 배지 ────────────────────────────────────────────────────
        ctx.shadowBlur = 0;
        const score = Math.round(detection.score * 100);
        const label = `얼굴 감지 ${score}%`;
        ctx.font = "bold 13px -apple-system, sans-serif";
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = "rgba(59,130,246,0.85)";
        ctx.beginPath();
        ctx.roundRect(bx, by - 28, tw + 16, 22, 6);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillText(label, bx + 8, by - 11);

        // ── 68개 특징점 ─────────────────────────────────────────────────────
        const pts = landmarks.positions;
        const GROUPS: { pts: typeof pts; color: string }[] = [
          { pts: pts.slice(0, 17),  color: "#60a5fa" }, // 얼굴 윤곽
          { pts: pts.slice(17, 22), color: "#a78bfa" }, // 왼쪽 눈썹
          { pts: pts.slice(22, 27), color: "#a78bfa" }, // 오른쪽 눈썹
          { pts: pts.slice(27, 36), color: "#34d399" }, // 코
          { pts: pts.slice(36, 42), color: "#f472b6" }, // 왼쪽 눈
          { pts: pts.slice(42, 48), color: "#f472b6" }, // 오른쪽 눈
          { pts: pts.slice(48, 68), color: "#fb923c" }, // 입
        ];

        GROUPS.forEach(({ pts: gpts, color }) => {
          // 연결선
          ctx.beginPath();
          ctx.strokeStyle = color + "70";
          ctx.lineWidth = 1;
          gpts.forEach((p, i) => {
            i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
          });
          ctx.stroke();

          // 점
          gpts.forEach((p) => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 5;
            ctx.fill();
            ctx.shadowBlur = 0;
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

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden bg-slate-900">
      {/* 비디오 (셀카 반전) */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        onLoadedData={handleVideoReady}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: "scaleX(-1)" }}
      />

      {/* 감지 오버레이 캔버스 */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ objectFit: "cover" }}
      />

      {/* 모델 로딩 */}
      {loadState === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/85 gap-3">
          <div className="w-10 h-10 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-white/60 text-sm">AI 모델 로딩 중...</p>
          <p className="text-white/30 text-xs">얼굴 인식 엔진을 준비합니다</p>
        </div>
      )}

      {/* 에러 */}
      {loadState === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/90 gap-3 px-6 text-center">
          <svg className="w-10 h-10 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          <p className="text-red-300 text-sm">카메라를 시작할 수 없습니다</p>
          <p className="text-white/30 text-xs">카메라 권한을 허용해 주세요</p>
        </div>
      )}

      {/* 코너 가이드 마커 */}
      {loadState === "ready" && (
        <div className="absolute inset-0 pointer-events-none">
          {[
            "top-3 left-3 border-t-2 border-l-2 rounded-tl-xl",
            "top-3 right-3 border-t-2 border-r-2 rounded-tr-xl",
            "bottom-12 left-3 border-b-2 border-l-2 rounded-bl-xl",
            "bottom-12 right-3 border-b-2 border-r-2 rounded-br-xl",
          ].map((cls, i) => (
            <div
              key={i}
              className={`absolute w-7 h-7 transition-colors duration-300 ${cls} ${
                faceCount > 0 ? "border-blue-400" : "border-white/25"
              }`}
            />
          ))}
        </div>
      )}

      {/* 카운트다운 */}
      {countdown !== null && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-24 h-24 rounded-full bg-blue-500/20 border-2 border-blue-400 flex flex-col items-center justify-center backdrop-blur-sm gap-0.5">
            <span className="text-white text-5xl font-bold leading-none">{countdown}</span>
            <span className="text-blue-200 text-[10px] font-medium">캡처</span>
          </div>
        </div>
      )}

      {/* 하단 상태 바 */}
      {loadState === "ready" && (
        <div className="absolute bottom-0 left-0 right-0 p-2.5">
          <div className={`rounded-xl px-3 py-2 flex items-center gap-2 backdrop-blur-md border transition-all duration-300 ${
            faceCount > 0
              ? "bg-blue-500/25 border-blue-400/40"
              : "bg-black/40 border-white/10"
          }`}>
            <div className={`w-2 h-2 rounded-full shrink-0 transition-colors duration-300 ${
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
