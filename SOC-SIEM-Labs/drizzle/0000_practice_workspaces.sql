CREATE TABLE practice_workspaces (
  user_id TEXT PRIMARY KEY NOT NULL,
  revision INTEGER NOT NULL,
  workspace_json TEXT NOT NULL
);
