import type { FaceUser } from "./supabase";

/**
 * 유클리드 거리 → 유사도 퍼센트 변환
 *
 * face-api.js 동일 인물 거리: ~0.1-0.3 (좋은 조건)
 * 매핑:
 *   distance 0.0  → 100%
 *   distance 0.3  →  90%  ← 인증 통과 기준
 *   distance 0.6  →   0%
 */
export function distanceToSimilarity(distance: number): number {
  if (distance <= 0.3) {
    // 0 ~ 0.3  →  90% ~ 100%
    return Math.round(90 + ((0.3 - distance) / 0.3) * 10);
  } else if (distance <= 0.6) {
    // 0.3 ~ 0.6  →  0% ~ 90%
    return Math.round(((0.6 - distance) / 0.3) * 90);
  }
  return 0;
}

export interface MatchResult {
  matched: boolean;
  name: string;
  similarity: number;
  distance: number;
}

/**
 * 카메라 얼굴 descriptor를 DB의 모든 사용자와 비교
 * 가장 높은 유사도를 가진 사용자 반환
 */
export function findBestMatch(
  queryDescriptor: Float32Array,
  users: FaceUser[],
  threshold = 90
): MatchResult {
  if (users.length === 0) {
    return { matched: false, name: "등록된 사용자 없음", similarity: 0, distance: 1 };
  }

  let best: MatchResult = {
    matched: false,
    name: "",
    similarity: 0,
    distance: Infinity,
  };

  for (const user of users) {
    const stored = new Float32Array(user.descriptor);
    const distance = euclideanDistance(queryDescriptor, stored);
    const similarity = distanceToSimilarity(distance);

    if (distance < best.distance) {
      best = {
        matched: similarity >= threshold,
        name: user.name,
        similarity,
        distance,
      };
    }
  }

  return best;
}

function euclideanDistance(a: Float32Array, b: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return Math.sqrt(sum);
}
