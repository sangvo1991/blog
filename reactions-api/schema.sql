CREATE TABLE IF NOT EXISTS votes (
  post TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  choice TEXT NOT NULL CHECK (choice IN ('like', 'love', 'insightful')),
  ip_hash TEXT NOT NULL,
  day TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (post, visitor_id)
);

CREATE INDEX IF NOT EXISTS votes_post_ip_day ON votes (post, day, ip_hash);
