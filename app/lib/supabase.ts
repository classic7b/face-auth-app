import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface FaceUser {
  id?: string;
  name: string;
  descriptor: number[]; // 128D Float32Array → number[]
  created_at?: string;
}

/** 얼굴 특징값 저장 */
export async function saveFaceUser(
  name: string,
  descriptor: Float32Array
): Promise<{ error: string | null }> {
  const { error } = await supabase.from("face_users").insert({
    name,
    descriptor: Array.from(descriptor),
  });
  return { error: error?.message ?? null };
}

/** 등록된 모든 얼굴 특징값 조회 */
export async function fetchFaceUsers(): Promise<{
  data: FaceUser[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from("face_users")
    .select("id, name, descriptor, created_at")
    .order("created_at", { ascending: false });
  return {
    data: (data as FaceUser[]) ?? [],
    error: error?.message ?? null,
  };
}
