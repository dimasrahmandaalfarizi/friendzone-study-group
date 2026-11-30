import { randomUUID } from "crypto";
import { Pool } from "pg";
import {
  CandidateCard,
  FeaturedCandidate,
  GlobalChatMessage,
  LandingOverview,
  Match,
  NoteBlock,
  StudyMode,
  StudySchedule,
  SwipeResponse,
  TaskNote,
  User,
} from "@/types";
import { hashPassword, signJWT, verifyPassword } from "./auth";
import {
  buildProfileSummary,
  cosineScore,
  generateEmbedding,
} from "./embedding";
import {
  DEMO_USER_ID,
  NADIA_USER_ID,
  RAKA_USER_ID,
  ALYA_USER_ID,
  SAMPLE_MATCH_ID,
  STARTER_NOTE_BLOCKS,
  StoredUser,
  getSeedChatMessages,
  getSeedSchedules,
  getSeedUsers,
} from "./seed-data";
import { broadcastGlobalChat, getSSEClientCount } from "./sse-bus";

interface MemStore {
  users: StoredUser[];
  swipes: Array<{ swiper_id: string; target_id: string; direction: "LIKE" | "PASS" }>;
  matches: Match[];
  notes: TaskNote[];
  schedules: StudySchedule[];
  evaluations: Array<{
    id: string;
    match_id: string;
    evaluator_id: string;
    evaluated_user_id: string;
    session_duration_minutes: number;
    topics_covered: string;
    rating_score: number;
    feedback_tags: string[];
    created_at: string;
  }>;
  chatMessages: GlobalChatMessage[];
}

const g = globalThis as unknown as {
  __friendzonePgPool?: Pool;
  __friendzonePgReady?: Promise<boolean>;
  __friendzoneHasPgvector?: boolean;
  __friendzoneMemStore?: MemStore;
};

function getPostgresConnectionString(): string | null {
  const raw =
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL ||
    "";
  const trimmed = raw.trim();
  if (
    !trimmed ||
    trimmed.includes("ep-your-project") ||
    trimmed.includes("your_postgres")
  ) {
    return null;
  }
  return trimmed;
}

function getPool(): Pool | null {
  const conn = getPostgresConnectionString();
  if (!conn) return null;

  if (!g.__friendzonePgPool) {
    const isLocal =
      conn.includes("localhost") || conn.includes("127.0.0.1");
    g.__friendzonePgPool = new Pool({
      connectionString: conn,
      ssl: isLocal ? undefined : { rejectUnauthorized: false },
      max: 5,
    });
  }
  return g.__friendzonePgPool;
}

function toSafeUser(u: StoredUser): User {
  const { password_hash: _p, embedding: _e, ...rest } = u;
  return rest;
}

function parseJsonField<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string") {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

function mapUserRow(row: any): StoredUser {
  return {
    id: row.id,
    email: row.email,
    password_hash: row.password_hash || "",
    full_name: row.full_name,
    university: row.university,
    faculty: row.faculty || "",
    major: row.major,
    semester: Number(row.semester || 1),
    avatar_url: row.avatar_url || "",
    bio: row.bio || "",
    study_mode: (row.study_mode || "BOTH") as StudyMode,
    learning_style: parseJsonField(row.learning_style, {
      time: "FLEXIBLE",
      place: "CAFE",
      method: "DISCUSSION",
    }),
    courses: parseJsonField<string[]>(row.courses, []),
    interests: parseJsonField<string[]>(row.interests, []),
    overall_rating: Number(row.overall_rating ?? 5.0),
    rating_count: Number(row.rating_count ?? 0),
    created_at:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at || new Date().toISOString()),
  };
}

function getMemStore(): MemStore {
  if (!g.__friendzoneMemStore) {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const users = getSeedUsers(nowIso);
    const demoUser = users.find((u) => u.id === DEMO_USER_ID);
    const nadiaUser = users.find((u) => u.id === NADIA_USER_ID);

    g.__friendzoneMemStore = {
      users,
      swipes: [
        { swiper_id: NADIA_USER_ID, target_id: DEMO_USER_ID, direction: "LIKE" },
        { swiper_id: RAKA_USER_ID, target_id: DEMO_USER_ID, direction: "LIKE" },
        { swiper_id: ALYA_USER_ID, target_id: DEMO_USER_ID, direction: "LIKE" },
      ],
      matches: [
        {
          id: SAMPLE_MATCH_ID,
          user_a_id: DEMO_USER_ID,
          user_b_id: NADIA_USER_ID,
          user_a: demoUser ? toSafeUser(demoUser) : undefined,
          user_b: nadiaUser ? toSafeUser(nadiaUser) : undefined,
          match_score: 94,
          current_streak: 5,
          last_streak_evaluated_at: nowIso,
          status: "ACTIVE",
          created_at: nowIso,
        },
      ],
      notes: [
        {
          id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          match_id: SAMPLE_MATCH_ID,
          title: "Target Belajar Bab 4: Struktur Data & Graf",
          content: STARTER_NOTE_BLOCKS,
          last_edited_by: DEMO_USER_ID,
          updated_at: nowIso,
        },
      ],
      schedules: getSeedSchedules(nowMs),
      evaluations: [],
      chatMessages: getSeedChatMessages(nowMs),
    };
  }
  return g.__friendzoneMemStore;
}

async function ensurePostgresReady(): Promise<Pool | null> {
  const pool = getPool();
  if (!pool) return null;

  if (!g.__friendzonePgReady) {
    g.__friendzonePgReady = (async () => {
      try {
        try {
          await pool.query("CREATE EXTENSION IF NOT EXISTS vector;");
          g.__friendzoneHasPgvector = true;
        } catch {
          g.__friendzoneHasPgvector = false;
        }

        const embeddingColumn = g.__friendzoneHasPgvector
          ? "embedding vector(768)"
          : "embedding jsonb";

        await pool.query(`
          CREATE TABLE IF NOT EXISTS users (
            id uuid PRIMARY KEY,
            email varchar(255) UNIQUE NOT NULL,
            password_hash varchar(255) DEFAULT '',
            full_name varchar(255) NOT NULL,
            university varchar(255) NOT NULL,
            faculty varchar(255) DEFAULT '',
            major varchar(255) NOT NULL,
            semester integer DEFAULT 1,
            avatar_url text DEFAULT '',
            bio text DEFAULT '',
            study_mode varchar(20) DEFAULT 'BOTH',
            learning_style jsonb DEFAULT '{"time":"FLEXIBLE","place":"CAFE","method":"DISCUSSION"}'::jsonb,
            courses jsonb DEFAULT '[]'::jsonb,
            interests jsonb DEFAULT '[]'::jsonb,
            ${embeddingColumn},
            overall_rating numeric(3,2) DEFAULT 5.00,
            rating_count integer DEFAULT 0,
            created_at timestamptz DEFAULT now(),
            updated_at timestamptz DEFAULT now()
          );

          CREATE TABLE IF NOT EXISTS swipes (
            id uuid PRIMARY KEY,
            swiper_id uuid NOT NULL,
            target_id uuid NOT NULL,
            direction varchar(10) NOT NULL,
            created_at timestamptz DEFAULT now(),
            UNIQUE(swiper_id, target_id)
          );

          CREATE TABLE IF NOT EXISTS matches (
            id uuid PRIMARY KEY,
            user_a_id uuid NOT NULL,
            user_b_id uuid NOT NULL,
            match_score integer NOT NULL,
            current_streak integer DEFAULT 0,
            last_streak_evaluated_at timestamptz,
            status varchar(20) DEFAULT 'ACTIVE',
            created_at timestamptz DEFAULT now(),
            updated_at timestamptz DEFAULT now(),
            UNIQUE(user_a_id, user_b_id)
          );

          CREATE TABLE IF NOT EXISTS task_notes (
            id uuid PRIMARY KEY,
            match_id uuid NOT NULL,
            title varchar(255) NOT NULL DEFAULT 'Catatan Belajar Bersama',
            content jsonb NOT NULL DEFAULT '[]'::jsonb,
            last_edited_by uuid,
            created_at timestamptz DEFAULT now(),
            updated_at timestamptz DEFAULT now()
          );

          CREATE TABLE IF NOT EXISTS study_schedules (
            id uuid PRIMARY KEY,
            match_id uuid NOT NULL,
            created_by uuid NOT NULL,
            title varchar(255) NOT NULL,
            scheduled_at timestamptz NOT NULL,
            study_mode varchar(20) NOT NULL,
            location_details text DEFAULT '',
            status varchar(20) DEFAULT 'SCHEDULED',
            created_at timestamptz DEFAULT now(),
            updated_at timestamptz DEFAULT now()
          );

          CREATE TABLE IF NOT EXISTS study_evaluations (
            id uuid PRIMARY KEY,
            match_id uuid NOT NULL,
            evaluator_id uuid NOT NULL,
            evaluated_user_id uuid NOT NULL,
            session_duration_minutes integer NOT NULL,
            topics_covered text NOT NULL,
            rating_score integer NOT NULL,
            feedback_tags jsonb DEFAULT '[]'::jsonb,
            created_at timestamptz DEFAULT now()
          );

          CREATE TABLE IF NOT EXISTS global_chat_messages (
            id uuid PRIMARY KEY,
            sender_id uuid NOT NULL,
            sender_name varchar(255) NOT NULL,
            sender_avatar text DEFAULT '',
            sender_university varchar(255) NOT NULL,
            message text NOT NULL,
            created_at timestamptz DEFAULT now()
          );
        `);

        const { rows: countRows } = await pool.query(
          "SELECT COUNT(*)::int AS cnt FROM users"
        );
        if (countRows[0]?.cnt === 0) {
          await seedPostgres(pool);
        }
        return true;
      } catch (err) {
        console.error("[FRIENDZONE] Postgres initialization error:", err);
        g.__friendzonePgReady = undefined;
        return false;
      }
    })();
  }

  const ready = await g.__friendzonePgReady;
  return ready ? pool : null;
}

async function seedPostgres(pool: Pool) {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const demoPass = await hashPassword("friendzone123");
  const users = getSeedUsers(nowIso);

  for (const u of users) {
    const vec = await generateEmbedding(buildProfileSummary(u));
    const vecValue = g.__friendzoneHasPgvector
      ? `[${vec.join(",")}]`
      : JSON.stringify(vec);

    await pool.query(
      `INSERT INTO users (
        id, email, password_hash, full_name, university, faculty, major, semester,
        avatar_url, bio, study_mode, learning_style, courses, interests, embedding,
        overall_rating, rating_count, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$18)
      ON CONFLICT (email) DO NOTHING`,
      [
        u.id,
        u.email,
        demoPass,
        u.full_name,
        u.university,
        u.faculty || "",
        u.major,
        u.semester,
        u.avatar_url || "",
        u.bio || "",
        u.study_mode,
        JSON.stringify(u.learning_style),
        JSON.stringify(u.courses),
        JSON.stringify(u.interests),
        vecValue,
        u.overall_rating,
        u.rating_count,
        nowIso,
      ]
    );
  }

  const preLikes = [NADIA_USER_ID, RAKA_USER_ID, ALYA_USER_ID];
  for (const swiperId of preLikes) {
    await pool.query(
      `INSERT INTO swipes (id, swiper_id, target_id, direction, created_at)
       VALUES ($1, $2, $3, 'LIKE', $4) ON CONFLICT DO NOTHING`,
      [randomUUID(), swiperId, DEMO_USER_ID, nowIso]
    );
  }

  await pool.query(
    `INSERT INTO matches (id, user_a_id, user_b_id, match_score, current_streak, last_streak_evaluated_at, status, created_at, updated_at)
     VALUES ($1, $2, $3, 94, 5, $4, 'ACTIVE', $4, $4) ON CONFLICT DO NOTHING`,
    [SAMPLE_MATCH_ID, DEMO_USER_ID, NADIA_USER_ID, nowIso]
  );

  await pool.query(
    `INSERT INTO task_notes (id, match_id, title, content, last_edited_by, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $6) ON CONFLICT DO NOTHING`,
    [
      "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
      SAMPLE_MATCH_ID,
      "Target Belajar Bab 4: Struktur Data & Graf",
      JSON.stringify(STARTER_NOTE_BLOCKS),
      DEMO_USER_ID,
      nowIso,
    ]
  );

  for (const s of getSeedSchedules(nowMs)) {
    await pool.query(
      `INSERT INTO study_schedules (id, match_id, created_by, title, scheduled_at, study_mode, location_details, status, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9) ON CONFLICT DO NOTHING`,
      [
        s.id,
        s.match_id,
        s.created_by,
        s.title,
        s.scheduled_at,
        s.study_mode,
        s.location_details || "",
        s.status,
        nowIso,
      ]
    );
  }

  for (const m of getSeedChatMessages(nowMs)) {
    await pool.query(
      `INSERT INTO global_chat_messages (id, sender_id, sender_name, sender_avatar, sender_university, message, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT DO NOTHING`,
      [
        m.id,
        m.sender_id,
        m.sender_name,
        m.sender_avatar || "",
        m.sender_university,
        m.message,
        m.created_at,
      ]
    );
  }
}

export async function getStorageInfo() {
  const pool = await ensurePostgresReady();
  return {
    storageMode: pool ? ("vercel_postgres" as const) : ("memory_preview" as const),
    hasPgvector: Boolean(pool && g.__friendzoneHasPgvector),
  };
}

export async function registerUser(input: {
  email: string;
  password: string;
  full_name: string;
  university: string;
  faculty?: string;
  major: string;
  semester?: number;
}): Promise<{ token: string; user: User }> {
  const pool = await ensurePostgresReady();
  const nowIso = new Date().toISOString();
  const passwordHash = await hashPassword(input.password);
  const newUser: StoredUser = {
    id: randomUUID(),
    email: input.email.trim().toLowerCase(),
    password_hash: passwordHash,
    full_name: input.full_name.trim(),
    university: input.university.trim(),
    faculty: input.faculty?.trim() || "",
    major: input.major.trim(),
    semester: Number(input.semester || 1),
    avatar_url: "",
    bio: "",
    study_mode: "BOTH",
    learning_style: { time: "FLEXIBLE", place: "CAFE", method: "DISCUSSION" },
    courses: [],
    interests: [],
    overall_rating: 5.0,
    rating_count: 0,
    created_at: nowIso,
  };
  const vec = await generateEmbedding(buildProfileSummary(newUser));
  newUser.embedding = vec;

  if (pool) {
    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [
      newUser.email,
    ]);
    if (existing.rows.length > 0) {
      throw new Error("email is already registered");
    }

    const vecVal = g.__friendzoneHasPgvector
      ? `[${vec.join(",")}]`
      : JSON.stringify(vec);
    await pool.query(
      `INSERT INTO users (
        id, email, password_hash, full_name, university, faculty, major, semester,
        avatar_url, bio, study_mode, learning_style, courses, interests, embedding,
        overall_rating, rating_count, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$18)`,
      [
        newUser.id,
        newUser.email,
        passwordHash,
        newUser.full_name,
        newUser.university,
        newUser.faculty || "",
        newUser.major,
        newUser.semester,
        "",
        "",
        newUser.study_mode,
        JSON.stringify(newUser.learning_style),
        JSON.stringify(newUser.courses),
        JSON.stringify(newUser.interests),
        vecVal,
        newUser.overall_rating,
        newUser.rating_count,
        nowIso,
      ]
    );
  } else {
    const mem = getMemStore();
    if (mem.users.some((u) => u.email === newUser.email)) {
      throw new Error("email is already registered");
    }
    mem.users.push(newUser);
    // Let Nadia pre-like new users too so demo matches work seamlessly
    mem.swipes.push({
      swiper_id: NADIA_USER_ID,
      target_id: newUser.id,
      direction: "LIKE",
    });
  }

  const token = await signJWT(newUser.id, newUser.email);
  return { token, user: toSafeUser(newUser) };
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ token: string; user: User }> {
  const normalizedEmail = email.trim().toLowerCase();
  const pool = await ensurePostgresReady();
  let found: StoredUser | undefined;

  if (pool) {
    const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [
      normalizedEmail,
    ]);
    if (rows[0]) found = mapUserRow(rows[0]);
  } else {
    found = getMemStore().users.find((u) => u.email === normalizedEmail);
  }

  if (!found || !(await verifyPassword(password, found.password_hash || ""))) {
    throw new Error("invalid email or password");
  }

  const token = await signJWT(found.id, found.email);
  return { token, user: toSafeUser(found) };
}

export async function googleLoginUser(input: {
  email: string;
  name: string;
  avatar_url?: string;
}): Promise<{ token: string; user: User }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const pool = await ensurePostgresReady();
  let found: StoredUser | undefined;

  if (pool) {
    const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [
      normalizedEmail,
    ]);
    if (rows[0]) {
      found = mapUserRow(rows[0]);
    } else {
      const nowIso = new Date().toISOString();
      const created: StoredUser = {
        id: randomUUID(),
        email: normalizedEmail,
        full_name: input.name,
        avatar_url: input.avatar_url || "",
        university: 'UPN "Veteran" Jawa Timur',
        faculty: "Ilmu Komputer",
        major: "Sains Data",
        semester: 3,
        study_mode: "BOTH",
        learning_style: { time: "FLEXIBLE", place: "CAFE", method: "POMODORO" },
        courses: ["Basis Data", "Struktur Data"],
        interests: ["AI Engineering", "Hackathon"],
        overall_rating: 5.0,
        rating_count: 0,
        created_at: nowIso,
      };
      const vec = await generateEmbedding(buildProfileSummary(created));
      const vecVal = g.__friendzoneHasPgvector
        ? `[${vec.join(",")}]`
        : JSON.stringify(vec);
      await pool.query(
        `INSERT INTO users (
          id, email, password_hash, full_name, university, faculty, major, semester,
          avatar_url, bio, study_mode, learning_style, courses, interests, embedding,
          overall_rating, rating_count, created_at, updated_at
        ) VALUES ($1,$2,'',$3,$4,$5,$6,$7,$8,'',$9,$10,$11,$12,$13,$14,$15,$16,$16)`,
        [
          created.id,
          created.email,
          created.full_name,
          created.university,
          created.faculty,
          created.major,
          created.semester,
          created.avatar_url,
          created.study_mode,
          JSON.stringify(created.learning_style),
          JSON.stringify(created.courses),
          JSON.stringify(created.interests),
          vecVal,
          created.overall_rating,
          created.rating_count,
          nowIso,
        ]
      );
      found = created;
    }
  } else {
    const mem = getMemStore();
    found = mem.users.find((u) => u.email === normalizedEmail);
    if (!found) {
      const nowIso = new Date().toISOString();
      found = {
        id: randomUUID(),
        email: normalizedEmail,
        full_name: input.name,
        avatar_url: input.avatar_url || "",
        university: 'UPN "Veteran" Jawa Timur',
        faculty: "Ilmu Komputer",
        major: "Sains Data",
        semester: 3,
        study_mode: "BOTH",
        learning_style: { time: "FLEXIBLE", place: "CAFE", method: "POMODORO" },
        courses: ["Basis Data", "Struktur Data"],
        interests: ["AI Engineering", "Hackathon"],
        overall_rating: 5.0,
        rating_count: 0,
        created_at: nowIso,
      };
      mem.users.push(found);
    }
  }

  const token = await signJWT(found.id, found.email);
  return { token, user: toSafeUser(found) };
}

export async function getUserById(userId: string): Promise<User | null> {
  const pool = await ensurePostgresReady();
  if (pool) {
    const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [
      userId,
    ]);
    return rows[0] ? toSafeUser(mapUserRow(rows[0])) : null;
  }
  const found = getMemStore().users.find((u) => u.id === userId);
  return found ? toSafeUser(found) : null;
}

export async function updateUserProfile(
  userId: string,
  input: Partial<User>
): Promise<User | null> {
  const pool = await ensurePostgresReady();
  if (pool) {
    const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [
      userId,
    ]);
    if (!rows[0]) return null;
    const current = mapUserRow(rows[0]);
    const updated: StoredUser = {
      ...current,
      full_name: input.full_name || current.full_name,
      university: input.university || current.university,
      faculty: input.faculty ?? current.faculty,
      major: input.major || current.major,
      semester: input.semester || current.semester,
      bio: input.bio ?? current.bio,
      study_mode: input.study_mode || current.study_mode,
      avatar_url: input.avatar_url ?? current.avatar_url,
      learning_style: input.learning_style || current.learning_style,
      courses: input.courses ?? current.courses,
      interests: input.interests ?? current.interests,
    };
    const vec = await generateEmbedding(buildProfileSummary(updated));
    const vecVal = g.__friendzoneHasPgvector
      ? `[${vec.join(",")}]`
      : JSON.stringify(vec);

    await pool.query(
      `UPDATE users SET
        full_name=$2, university=$3, faculty=$4, major=$5, semester=$6, bio=$7,
        study_mode=$8, avatar_url=$9, learning_style=$10, courses=$11, interests=$12,
        embedding=$13, updated_at=now()
       WHERE id=$1`,
      [
        userId,
        updated.full_name,
        updated.university,
        updated.faculty || "",
        updated.major,
        updated.semester,
        updated.bio || "",
        updated.study_mode,
        updated.avatar_url || "",
        JSON.stringify(updated.learning_style),
        JSON.stringify(updated.courses),
        JSON.stringify(updated.interests),
        vecVal,
      ]
    );
    return toSafeUser(updated);
  }

  const mem = getMemStore();
  const idx = mem.users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  const current = mem.users[idx];
  const updated: StoredUser = {
    ...current,
    full_name: input.full_name || current.full_name,
    university: input.university || current.university,
    faculty: input.faculty ?? current.faculty,
    major: input.major || current.major,
    semester: input.semester || current.semester,
    bio: input.bio ?? current.bio,
    study_mode: input.study_mode || current.study_mode,
    avatar_url: input.avatar_url || current.avatar_url,
    learning_style: input.learning_style || current.learning_style,
    courses: input.courses ?? current.courses,
    interests: input.interests ?? current.interests,
  };
  updated.embedding = await generateEmbedding(buildProfileSummary(updated));
  mem.users[idx] = updated;
  return toSafeUser(updated);
}

export async function getCandidateDeck(
  currentUserId: string,
  scopeSameCampus: boolean,
  mode: StudyMode
): Promise<CandidateCard[]> {
  const pool = await ensurePostgresReady();
  if (pool) {
    const { rows: meRows } = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [currentUserId]
    );
    if (!meRows[0]) return [];
    const me = mapUserRow(meRows[0]);
    const meVec = await generateEmbedding(buildProfileSummary(me));
    const vecLiteral = `[${meVec.join(",")}]`;

    if (g.__friendzoneHasPgvector) {
      const args: any[] = [currentUserId, vecLiteral];
      let sql = `
        SELECT u.*,
          GREATEST(0, ROUND(((1 - (u.embedding <=> $2::vector)) * 100)::numeric, 1)) AS vector_pct
        FROM users u
        WHERE u.id != $1
          AND u.id NOT IN (SELECT target_id FROM swipes WHERE swiper_id = $1)
          AND u.embedding IS NOT NULL
      `;
      let idx = 3;
      if (scopeSameCampus && me.university) {
        sql += ` AND u.university = $${idx}`;
        args.push(me.university);
        idx++;
      }
      if (mode && mode !== "BOTH") {
        sql += ` AND (u.study_mode = $${idx} OR u.study_mode = 'BOTH')`;
        args.push(mode);
        idx++;
      }
      sql += ` ORDER BY u.embedding <=> $2::vector ASC LIMIT 15`;

      try {
        const { rows } = await pool.query(sql, args);
        if (rows.length > 0) {
          return rows
            .map((row: any) => {
              const candidate = mapUserRow(row);
              const sharedCourses = (candidate.courses || []).filter((c) =>
                (me.courses || []).includes(c)
              ).length;
              const basePct = Number(row.vector_pct || 72);
              const score = Math.min(
                99,
                Math.max(60, Math.round(basePct + sharedCourses * 3))
              );
              return {
                ...toSafeUser(candidate),
                match_score: score,
              };
            })
            .sort((a, b) => b.match_score - a.match_score);
        }
      } catch (err) {
        console.warn("pgvector SQL fallback to JS cosine:", err);
      }
    }

    const args: any[] = [currentUserId];
    let sql = `
      SELECT u.* FROM users u
      WHERE u.id != $1
        AND u.id NOT IN (SELECT target_id FROM swipes WHERE swiper_id = $1)
    `;
    let idx = 2;
    if (scopeSameCampus && me.university) {
      sql += ` AND u.university = $${idx}`;
      args.push(me.university);
      idx++;
    }
    if (mode && mode !== "BOTH") {
      sql += ` AND (u.study_mode = $${idx} OR u.study_mode = 'BOTH')`;
      args.push(mode);
      idx++;
    }
    sql += ` ORDER BY u.overall_rating DESC LIMIT 15`;

    const { rows } = await pool.query(sql, args);
    const cards: CandidateCard[] = [];
    for (const row of rows) {
      const candidate = mapUserRow(row);
      const candVec = await generateEmbedding(buildProfileSummary(candidate));
      const sharedCourses = (candidate.courses || []).filter((c) =>
        (me.courses || []).includes(c)
      ).length;
      cards.push({
        ...toSafeUser(candidate),
        match_score: cosineScore(meVec, candVec, sharedCourses),
      });
    }
    return cards.sort((a, b) => b.match_score - a.match_score);
  }

  const mem = getMemStore();
  const me = mem.users.find((u) => u.id === currentUserId);
  if (!me) return [];
  const swipedSet = new Set(
    mem.swipes
      .filter((s) => s.swiper_id === currentUserId)
      .map((s) => s.target_id)
  );
  const meVec = me.embedding || (await generateEmbedding(buildProfileSummary(me)));

  return Promise.all(
    mem.users
      .filter((u) => {
        if (u.id === currentUserId || swipedSet.has(u.id)) return false;
        if (scopeSameCampus && u.university !== me.university) return false;
        if (mode !== "BOTH" && u.study_mode !== mode && u.study_mode !== "BOTH")
          return false;
        return true;
      })
      .map(async (u) => {
        const uVec = u.embedding || (await generateEmbedding(buildProfileSummary(u)));
        const overlap = (u.courses || []).filter((c) =>
          (me.courses || []).includes(c)
        ).length;
        return {
          ...toSafeUser(u),
          match_score: cosineScore(meVec, uVec, overlap),
        };
      })
  ).then((list) => list.sort((a, b) => b.match_score - a.match_score));
}

export async function recordSwipe(
  swiperId: string,
  targetId: string,
  direction: "LIKE" | "PASS"
): Promise<SwipeResponse> {
  const pool = await ensurePostgresReady();
  const nowIso = new Date().toISOString();

  if (pool) {
    await pool.query(
      `INSERT INTO swipes (id, swiper_id, target_id, direction, created_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (swiper_id, target_id) DO UPDATE SET direction = EXCLUDED.direction`,
      [randomUUID(), swiperId, targetId, direction, nowIso]
    );
    if (direction !== "LIKE") return { is_match: false };

    const { rows: mutual } = await pool.query(
      `SELECT id FROM swipes WHERE swiper_id = $1 AND target_id = $2 AND direction = 'LIKE'`,
      [targetId, swiperId]
    );
    if (mutual.length === 0) return { is_match: false };

    const { rows: existingMatch } = await pool.query(
      `SELECT * FROM matches WHERE (user_a_id=$1 AND user_b_id=$2) OR (user_a_id=$2 AND user_b_id=$1)`,
      [swiperId, targetId]
    );
    if (existingMatch[0]) {
      return {
        is_match: true,
        match_id: existingMatch[0].id,
        match_score: Number(existingMatch[0].match_score),
      };
    }

    const matchId = randomUUID();
    await pool.query(
      `INSERT INTO matches (id, user_a_id, user_b_id, match_score, current_streak, status, created_at, updated_at)
       VALUES ($1, $2, $3, 92, 0, 'ACTIVE', $4, $4)`,
      [matchId, swiperId, targetId, nowIso]
    );
    await pool.query(
      `INSERT INTO task_notes (id, match_id, title, content, last_edited_by, created_at, updated_at)
       VALUES ($1, $2, 'Catatan Belajar Bersama', $3, $4, $5, $5)`,
      [randomUUID(), matchId, JSON.stringify(STARTER_NOTE_BLOCKS), swiperId, nowIso]
    );
    return { is_match: true, match_id: matchId, match_score: 92 };
  }

  const mem = getMemStore();
  const existingSwipe = mem.swipes.find(
    (s) => s.swiper_id === swiperId && s.target_id === targetId
  );
  if (existingSwipe) {
    existingSwipe.direction = direction;
  } else {
    mem.swipes.push({ swiper_id: swiperId, target_id: targetId, direction });
  }

  if (direction !== "LIKE") return { is_match: false };

  const isMutual = mem.swipes.some(
    (s) =>
      s.swiper_id === targetId &&
      s.target_id === swiperId &&
      s.direction === "LIKE"
  );
  if (!isMutual) return { is_match: false };

  const existingMatch = mem.matches.find(
    (m) =>
      (m.user_a_id === swiperId && m.user_b_id === targetId) ||
      (m.user_a_id === targetId && m.user_b_id === swiperId)
  );
  if (existingMatch) {
    return {
      is_match: true,
      match_id: existingMatch.id,
      match_score: existingMatch.match_score,
      match: existingMatch,
    };
  }

  const userA = mem.users.find((u) => u.id === swiperId);
  const userB = mem.users.find((u) => u.id === targetId);
  const newMatch: Match = {
    id: randomUUID(),
    user_a_id: swiperId,
    user_b_id: targetId,
    user_a: userA ? toSafeUser(userA) : undefined,
    user_b: userB ? toSafeUser(userB) : undefined,
    match_score: 92,
    current_streak: 0,
    status: "ACTIVE",
    created_at: nowIso,
  };
  mem.matches.unshift(newMatch);
  mem.notes.push({
    id: randomUUID(),
    match_id: newMatch.id,
    title: "Catatan Belajar Bersama",
    content: STARTER_NOTE_BLOCKS,
    last_edited_by: swiperId,
    updated_at: nowIso,
  });

  return {
    is_match: true,
    match_id: newMatch.id,
    match_score: newMatch.match_score,
    match: newMatch,
  };
}

export async function getMatchesForUser(userId: string): Promise<Match[]> {
  const pool = await ensurePostgresReady();
  if (pool) {
    const { rows } = await pool.query(
      `SELECT * FROM matches WHERE (user_a_id=$1 OR user_b_id=$1) AND status='ACTIVE' ORDER BY created_at DESC`,
      [userId]
    );
    const out: Match[] = [];
    for (const r of rows) {
      const userA = await getUserById(r.user_a_id);
      const userB = await getUserById(r.user_b_id);
      out.push({
        id: r.id,
        user_a_id: r.user_a_id,
        user_b_id: r.user_b_id,
        user_a: userA || undefined,
        user_b: userB || undefined,
        match_score: Number(r.match_score),
        current_streak: Number(r.current_streak),
        last_streak_evaluated_at: r.last_streak_evaluated_at || undefined,
        status: r.status,
        created_at:
          r.created_at instanceof Date
            ? r.created_at.toISOString()
            : String(r.created_at),
      });
    }
    return out;
  }
  return getMemStore().matches.filter(
    (m) =>
      (m.user_a_id === userId || m.user_b_id === userId) && m.status === "ACTIVE"
  );
}

export async function getMatchDetail(matchId: string): Promise<Match | null> {
  const resolvedId =
    matchId === "demo-match-uuid-12345" ? SAMPLE_MATCH_ID : matchId;
  const pool = await ensurePostgresReady();
  if (pool) {
    const { rows } = await pool.query("SELECT * FROM matches WHERE id = $1", [
      resolvedId,
    ]);
    const r = rows[0];
    if (!r) return null;
    const userA = await getUserById(r.user_a_id);
    const userB = await getUserById(r.user_b_id);
    return {
      id: r.id,
      user_a_id: r.user_a_id,
      user_b_id: r.user_b_id,
      user_a: userA || undefined,
      user_b: userB || undefined,
      match_score: Number(r.match_score),
      current_streak: Number(r.current_streak),
      last_streak_evaluated_at: r.last_streak_evaluated_at || undefined,
      status: r.status,
      created_at:
        r.created_at instanceof Date
          ? r.created_at.toISOString()
          : String(r.created_at),
    };
  }
  return (
    getMemStore().matches.find((m) => m.id === resolvedId) ||
    getMemStore().matches[0] ||
    null
  );
}

export async function getOrCreateNote(
  matchId: string,
  userId: string
): Promise<TaskNote> {
  const resolvedId =
    matchId === "demo-match-uuid-12345" ? SAMPLE_MATCH_ID : matchId;
  const pool = await ensurePostgresReady();
  const nowIso = new Date().toISOString();

  if (pool) {
    const { rows } = await pool.query(
      "SELECT * FROM task_notes WHERE match_id = $1 LIMIT 1",
      [resolvedId]
    );
    if (rows[0]) {
      const r = rows[0];
      return {
        id: r.id,
        match_id: r.match_id,
        title: r.title,
        content: parseJsonField<NoteBlock[]>(r.content, STARTER_NOTE_BLOCKS),
        last_edited_by: r.last_edited_by || userId,
        updated_at:
          r.updated_at instanceof Date
            ? r.updated_at.toISOString()
            : String(r.updated_at),
      };
    }

    const created: TaskNote = {
      id: randomUUID(),
      match_id: resolvedId,
      title: "Catatan Belajar Bersama",
      content: STARTER_NOTE_BLOCKS,
      last_edited_by: userId,
      updated_at: nowIso,
    };
    await pool.query(
      `INSERT INTO task_notes (id, match_id, title, content, last_edited_by, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$6)`,
      [
        created.id,
        created.match_id,
        created.title,
        JSON.stringify(created.content),
        created.last_edited_by,
        nowIso,
      ]
    );
    return created;
  }

  const mem = getMemStore();
  let note = mem.notes.find((n) => n.match_id === resolvedId);
  if (!note) {
    note = {
      id: randomUUID(),
      match_id: resolvedId,
      title: "Catatan Belajar Bersama",
      content: STARTER_NOTE_BLOCKS,
      last_edited_by: userId,
      updated_at: nowIso,
    };
    mem.notes.push(note);
  }
  return note;
}

export async function updateNote(
  noteId: string,
  title: string,
  content: NoteBlock[],
  userId: string
): Promise<TaskNote | null> {
  const pool = await ensurePostgresReady();
  const nowIso = new Date().toISOString();

  if (pool) {
    const query =
      noteId === "sample-note-1"
        ? `UPDATE task_notes SET title=$2, content=$3, last_edited_by=$4, updated_at=$5
           WHERE match_id=$1 RETURNING *`
        : `UPDATE task_notes SET title=$2, content=$3, last_edited_by=$4, updated_at=$5
           WHERE id=$1 RETURNING *`;
    const paramId = noteId === "sample-note-1" ? SAMPLE_MATCH_ID : noteId;
    const { rows } = await pool.query(query, [
      paramId,
      title,
      JSON.stringify(content),
      userId,
      nowIso,
    ]);
    const r = rows[0];
    if (!r) return null;
    return {
      id: r.id,
      match_id: r.match_id,
      title: r.title,
      content: parseJsonField<NoteBlock[]>(r.content, []),
      last_edited_by: r.last_edited_by,
      updated_at: nowIso,
    };
  }

  const mem = getMemStore();
  const note =
    noteId === "sample-note-1"
      ? mem.notes.find((n) => n.match_id === SAMPLE_MATCH_ID)
      : mem.notes.find((n) => n.id === noteId);
  if (!note) return null;
  note.title = title;
  note.content = content;
  note.last_edited_by = userId;
  note.updated_at = nowIso;
  return note;
}

export async function getSchedules(matchId: string): Promise<StudySchedule[]> {
  const resolvedId =
    matchId === "demo-match-uuid-12345" ? SAMPLE_MATCH_ID : matchId;
  const pool = await ensurePostgresReady();
  if (pool) {
    const { rows } = await pool.query(
      "SELECT * FROM study_schedules WHERE match_id = $1 ORDER BY scheduled_at ASC",
      [resolvedId]
    );
    return rows.map((r) => ({
      id: r.id,
      match_id: r.match_id,
      created_by: r.created_by,
      title: r.title,
      scheduled_at:
        r.scheduled_at instanceof Date
          ? r.scheduled_at.toISOString()
          : String(r.scheduled_at),
      study_mode: r.study_mode,
      location_details: r.location_details,
      status: r.status,
    }));
  }
  return getMemStore().schedules.filter((s) => s.match_id === resolvedId);
}

export async function createSchedule(input: {
  match_id: string;
  created_by: string;
  title: string;
  scheduled_at: string;
  study_mode: StudyMode;
  location?: string;
}): Promise<StudySchedule> {
  const resolvedId =
    input.match_id === "demo-match-uuid-12345" ? SAMPLE_MATCH_ID : input.match_id;
  const schedule: StudySchedule = {
    id: randomUUID(),
    match_id: resolvedId,
    created_by: input.created_by,
    title: input.title,
    scheduled_at: input.scheduled_at,
    study_mode: input.study_mode,
    location_details: input.location || "",
    status: "SCHEDULED",
  };
  const pool = await ensurePostgresReady();
  if (pool) {
    await pool.query(
      `INSERT INTO study_schedules (id, match_id, created_by, title, scheduled_at, study_mode, location_details, status, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,now(),now())`,
      [
        schedule.id,
        schedule.match_id,
        schedule.created_by,
        schedule.title,
        schedule.scheduled_at,
        schedule.study_mode,
        schedule.location_details || "",
        schedule.status,
      ]
    );
  } else {
    getMemStore().schedules.push(schedule);
  }
  return schedule;
}

export async function submitEvaluation(input: {
  match_id: string;
  evaluator_id: string;
  evaluated_user_id: string;
  session_duration_minutes: number;
  topics_covered: string;
  rating_score: number;
  feedback_tags: string[];
}): Promise<void> {
  const resolvedMatchId =
    input.match_id === "demo-match-uuid-12345" ? SAMPLE_MATCH_ID : input.match_id;
  const pool = await ensurePostgresReady();
  const nowIso = new Date().toISOString();

  if (pool) {
    await pool.query(
      `INSERT INTO study_evaluations (id, match_id, evaluator_id, evaluated_user_id, session_duration_minutes, topics_covered, rating_score, feedback_tags, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        randomUUID(),
        resolvedMatchId,
        input.evaluator_id,
        input.evaluated_user_id,
        input.session_duration_minutes,
        input.topics_covered,
        input.rating_score,
        JSON.stringify(input.feedback_tags || []),
        nowIso,
      ]
    );

    const { rows: stats } = await pool.query(
      `SELECT COALESCE(AVG(rating_score), 5.0)::numeric(3,2) AS avg_rating, COUNT(id)::int AS total
       FROM study_evaluations WHERE evaluated_user_id = $1`,
      [input.evaluated_user_id]
    );
    if (stats[0]) {
      await pool.query(
        `UPDATE users SET overall_rating = $2, rating_count = $3 WHERE id = $1`,
        [input.evaluated_user_id, stats[0].avg_rating, stats[0].total]
      );
    }

    await pool.query(
      `UPDATE matches SET current_streak = current_streak + 1, last_streak_evaluated_at = now() WHERE id = $1`,
      [resolvedMatchId]
    );
    return;
  }

  const mem = getMemStore();
  mem.evaluations.push({
    id: randomUUID(),
    match_id: resolvedMatchId,
    evaluator_id: input.evaluator_id,
    evaluated_user_id: input.evaluated_user_id,
    session_duration_minutes: input.session_duration_minutes,
    topics_covered: input.topics_covered,
    rating_score: input.rating_score,
    feedback_tags: input.feedback_tags || [],
    created_at: nowIso,
  });

  const user = mem.users.find((u) => u.id === input.evaluated_user_id);
  if (user) {
    const prevTotal = user.overall_rating * user.rating_count;
    user.rating_count += 1;
    user.overall_rating = Number(
      ((prevTotal + input.rating_score) / user.rating_count).toFixed(2)
    );
  }
  const match = mem.matches.find((m) => m.id === resolvedMatchId);
  if (match) {
    match.current_streak += 1;
    match.last_streak_evaluated_at = nowIso;
  }
}

export async function getRecentGlobalMessages(
  limit = 50
): Promise<GlobalChatMessage[]> {
  const pool = await ensurePostgresReady();
  if (pool) {
    const { rows } = await pool.query(
      `SELECT * FROM (
         SELECT * FROM global_chat_messages ORDER BY created_at DESC LIMIT $1
       ) sub ORDER BY created_at ASC`,
      [limit]
    );
    return rows.map((r) => ({
      id: r.id,
      sender_id: r.sender_id,
      sender_name: r.sender_name,
      sender_avatar: r.sender_avatar || "",
      sender_university: r.sender_university,
      message: r.message,
      created_at:
        r.created_at instanceof Date
          ? r.created_at.toISOString()
          : String(r.created_at),
    }));
  }
  return getMemStore().chatMessages.slice(-limit);
}

export async function saveGlobalMessage(
  senderId: string,
  message: string
): Promise<GlobalChatMessage> {
  const sender = await getUserById(senderId);
  if (!sender) {
    throw new Error("User not found");
  }
  const msg: GlobalChatMessage = {
    id: randomUUID(),
    sender_id: sender.id,
    sender_name: sender.full_name,
    sender_avatar: sender.avatar_url || "",
    sender_university: sender.university,
    message,
    created_at: new Date().toISOString(),
  };

  const pool = await ensurePostgresReady();
  if (pool) {
    await pool.query(
      `INSERT INTO global_chat_messages (id, sender_id, sender_name, sender_avatar, sender_university, message, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        msg.id,
        msg.sender_id,
        msg.sender_name,
        msg.sender_avatar || "",
        msg.sender_university,
        msg.message,
        msg.created_at,
      ]
    );
  } else {
    getMemStore().chatMessages.push(msg);
  }

  broadcastGlobalChat(msg);
  return msg;
}

export async function getLandingOverview(): Promise<LandingOverview> {
  const pool = await ensurePostgresReady();
  const sseClients = getSSEClientCount();

  if (pool) {
    const [
      studentRes,
      univRes,
      matchRes,
      evalRes,
      ratingRes,
      streakRes,
      candRes,
      wsMatchRes,
      chatRes,
    ] = await Promise.all([
      pool.query("SELECT COUNT(*)::int AS cnt FROM users"),
      pool.query("SELECT COUNT(DISTINCT university)::int AS cnt FROM users"),
      pool.query(
        "SELECT COUNT(*)::int AS cnt FROM matches WHERE status = 'ACTIVE'"
      ),
      pool.query("SELECT COUNT(*)::int AS cnt FROM study_evaluations"),
      pool.query(
        "SELECT COALESCE(AVG(overall_rating), 4.95)::float AS avg FROM users"
      ),
      pool.query(
        "SELECT COALESCE(MAX(current_streak), 5)::int AS top FROM matches"
      ),
      pool.query(
        "SELECT * FROM users WHERE email != 'demo.student@kampus.id' ORDER BY rating_count DESC, overall_rating DESC LIMIT 2"
      ),
      pool.query(
        "SELECT * FROM matches WHERE status='ACTIVE' ORDER BY current_streak DESC, created_at DESC LIMIT 1"
      ),
      pool.query(
        "SELECT * FROM global_chat_messages ORDER BY created_at DESC LIMIT 1"
      ),
    ]);

    const scores = [94, 88];
    const featured: FeaturedCandidate[] = candRes.rows.map((r, i) => {
      const u = mapUserRow(r);
      return {
        id: u.id,
        full_name: u.full_name,
        university: u.university,
        major: u.major,
        study_mode: u.study_mode,
        learning_style: u.learning_style,
        courses: u.courses,
        overall_rating: u.overall_rating,
        match_score: scores[i] ?? 86,
      };
    });

    let featuredWorkspace: LandingOverview["featured_workspace"];
    const mRow = wsMatchRes.rows[0];
    if (mRow) {
      const [uA, uB, noteRows] = await Promise.all([
        getUserById(mRow.user_a_id),
        getUserById(mRow.user_b_id),
        pool.query("SELECT * FROM task_notes WHERE match_id = $1 LIMIT 1", [
          mRow.id,
        ]),
      ]);
      const blocks = noteRows.rows[0]
        ? parseJsonField<NoteBlock[]>(noteRows.rows[0].content, STARTER_NOTE_BLOCKS)
        : STARTER_NOTE_BLOCKS;
      const tasks = blocks
        .filter((b) => b.type === "checklist")
        .slice(0, 3)
        .map((b, idx) => ({
          id: b.id,
          title: b.content,
          status: b.checked
            ? ("done" as const)
            : idx === 1
            ? ("progress" as const)
            : ("todo" as const),
          owner_label: b.checked
            ? "Selesai"
            : idx === 1
            ? "Sedang Dikerjakan"
            : "Tandai Selesai",
        }));
      const para = blocks.find((b) => b.type === "paragraph")?.content;
      featuredWorkspace = {
        match_id: mRow.id,
        partner_title:
          uA && uB
            ? `${uB.full_name} & ${uA.full_name}`
            : "Nadia Putri (SI) & Dimas R. (Sains Data)",
        session_meta: "Struktur Data & Graf • Mode Hybrid (GMeet / Perpus)",
        match_score: Number(mRow.match_score || 94),
        current_streak: Number(mRow.current_streak || 5),
        note_snippet:
          para ||
          "Pertemuan Minggu 19.30 WIB via Google Meet — bahas 2 soal UTS Graf dan kompleksitas O(V log V).",
        tasks,
      };
    }

    const cRow = chatRes.rows[0];
    return {
      backend_status: "online",
      runtime: "nextjs",
      storage_mode: "vercel_postgres",
      database_engine: g.__friendzoneHasPgvector
        ? "vercel_postgres_pgvector"
        : "vercel_postgres",
      sse_active: true,
      sse_clients: sseClients,
      stats: {
        total_students: studentRes.rows[0]?.cnt || 0,
        total_universities: univRes.rows[0]?.cnt || 0,
        active_matches: matchRes.rows[0]?.cnt || 0,
        total_evaluations: evalRes.rows[0]?.cnt || 0,
        avg_rating: Number(Number(ratingRes.rows[0]?.avg || 4.95).toFixed(2)),
        top_streak: streakRes.rows[0]?.top || 5,
      },
      featured_candidates: featured,
      featured_workspace: featuredWorkspace,
      recent_chat: cRow
        ? {
            sender_name: cRow.sender_name,
            sender_university: cRow.sender_university,
            message: cRow.message,
          }
        : undefined,
    };
  }

  const mem = getMemStore();
  const univSet = new Set(mem.users.map((u) => u.university));
  const avgRating =
    mem.users.reduce((acc, u) => acc + u.overall_rating, 0) /
    Math.max(1, mem.users.length);
  const topStreak = Math.max(5, ...mem.matches.map((m) => m.current_streak));
  const featured = mem.users
    .filter((u) => u.id !== DEMO_USER_ID)
    .slice(0, 2)
    .map((u, i) => ({
      id: u.id,
      full_name: u.full_name,
      university: u.university,
      major: u.major,
      study_mode: u.study_mode,
      learning_style: u.learning_style,
      courses: u.courses,
      overall_rating: u.overall_rating,
      match_score: i === 0 ? 94 : 88,
    }));

  const m0 = mem.matches[0];
  const note0 = mem.notes.find((n) => n.match_id === m0?.id);
  const lastChat = mem.chatMessages[mem.chatMessages.length - 1];

  return {
    backend_status: "online",
    runtime: "nextjs",
    storage_mode: "memory_preview",
    database_engine: "nextjs_preview_store",
    sse_active: true,
    sse_clients: sseClients,
    stats: {
      total_students: mem.users.length,
      total_universities: univSet.size,
      active_matches: mem.matches.length,
      total_evaluations: mem.evaluations.length,
      avg_rating: Number(avgRating.toFixed(2)),
      top_streak: topStreak,
    },
    featured_candidates: featured,
    featured_workspace: m0
      ? {
          match_id: m0.id,
          partner_title:
            m0.user_a && m0.user_b
              ? `${m0.user_b.full_name} & ${m0.user_a.full_name}`
              : "Nadia Putri (SI) & Dimas R. (Sains Data)",
          session_meta: "Struktur Data & Graf • Mode Hybrid (GMeet / Perpus)",
          match_score: m0.match_score,
          current_streak: m0.current_streak,
          note_snippet:
            note0?.content.find((b) => b.type === "paragraph")?.content ||
            "Pertemuan Minggu 19.30 WIB via Google Meet.",
          tasks: (note0?.content || STARTER_NOTE_BLOCKS)
            .filter((b) => b.type === "checklist")
            .slice(0, 3)
            .map((b, idx) => ({
              id: b.id,
              title: b.content,
              status: b.checked
                ? ("done" as const)
                : idx === 1
                ? ("progress" as const)
                : ("todo" as const),
              owner_label: b.checked
                ? "Selesai"
                : idx === 1
                ? "Sedang Dikerjakan"
                : "Tandai Selesai",
            })),
        }
      : undefined,
    recent_chat: lastChat
      ? {
          sender_name: lastChat.sender_name,
          sender_university: lastChat.sender_university,
          message: lastChat.message,
        }
      : undefined,
  };
}

export interface MomentumDay {
  label: string;
  date: string;
  hours: number;
}

export interface ProfileMomentum {
  days: MomentumDay[];
  total_hours: number;
  total_sessions: number;
  top_streak: number;
}

export async function getProfileMomentum(userId: string): Promise<ProfileMomentum> {
  const today = new Date();
  const buckets = new Map<string, number>();
  const orderedDates: { key: string; label: string }[] = [];

  for (let i = 13; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400_000);
    const key = d.toISOString().slice(0, 10);
    const label = i === 0 ? "HARI INI" : `H-${i}`;
    buckets.set(key, 0);
    orderedDates.push({ key, label });
  }

  let totalSessions = 0;
  let topStreak = 0;

  const pool = await ensurePostgresReady();
  if (pool) {
    const { rows } = await pool.query(
      `SELECT TO_CHAR(created_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') AS day_key,
              SUM(session_duration_minutes)::int AS total_minutes,
              COUNT(id)::int AS cnt
       FROM study_evaluations
       WHERE (evaluator_id = $1 OR evaluated_user_id = $1)
         AND created_at >= NOW() - INTERVAL '14 days'
       GROUP BY day_key`,
      [userId]
    );
    for (const r of rows) {
      if (buckets.has(r.day_key)) {
        buckets.set(r.day_key, Number((Number(r.total_minutes || 0) / 60).toFixed(1)));
      }
      totalSessions += Number(r.cnt || 0);
    }

    const { rows: streakRows } = await pool.query(
      `SELECT COALESCE(MAX(current_streak), 0)::int AS max_streak
       FROM matches
       WHERE user_a_id = $1 OR user_b_id = $1`,
      [userId]
    );
    topStreak = Number(streakRows[0]?.max_streak || 0);
  } else {
    const mem = getMemStore();
    for (const ev of mem.evaluations) {
      if (ev.evaluator_id !== userId && ev.evaluated_user_id !== userId) continue;
      const key = ev.created_at.slice(0, 10);
      if (buckets.has(key)) {
        const prev = buckets.get(key) || 0;
        buckets.set(key, Number((prev + ev.session_duration_minutes / 60).toFixed(1)));
      }
      totalSessions += 1;
    }
    for (const m of mem.matches) {
      if (m.user_a_id === userId || m.user_b_id === userId) {
        if ((m.current_streak || 0) > topStreak) topStreak = m.current_streak;
      }
    }
  }

  const days: MomentumDay[] = orderedDates.map((d) => ({
    label: d.label,
    date: d.key,
    hours: buckets.get(d.key) || 0,
  }));

  const totalHours = Number(
    days.reduce((sum, d) => sum + d.hours, 0).toFixed(1)
  );

  return {
    days,
    total_hours: totalHours,
    total_sessions: totalSessions,
    top_streak: topStreak,
  };
}
