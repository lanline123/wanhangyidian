CREATE TABLE oss_config (
  id INTEGER PRIMARY KEY,
  endpoint TEXT NOT NULL DEFAULT '',
  bucket TEXT NOT NULL DEFAULT '',
  access_key_id TEXT NOT NULL DEFAULT '',
  access_key_secret TEXT NOT NULL DEFAULT '',
  public_domain TEXT NOT NULL DEFAULT '',
  prefix TEXT NOT NULL DEFAULT 'site-images',
  updated_at INTEGER NOT NULL
);
