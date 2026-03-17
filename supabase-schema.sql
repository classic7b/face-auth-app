-- face_users 테이블 생성
CREATE TABLE IF NOT EXISTS face_users (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  name        TEXT        NOT NULL,
  descriptor  FLOAT8[]    NOT NULL,   -- 128차원 얼굴 특징 벡터
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- RLS(Row Level Security) 활성화
ALTER TABLE face_users ENABLE ROW LEVEL SECURITY;

-- 데모용: anon 사용자에게 전체 접근 허용
CREATE POLICY "allow_all" ON face_users
  FOR ALL
  USING (true)
  WITH CHECK (true);
