-- Which paid pages an account opened today, to stop bulk copying. Older days are deleted.
CREATE TABLE reads (user_id TEXT NOT NULL, day TEXT NOT NULL, page TEXT NOT NULL, PRIMARY KEY (user_id, day, page));
