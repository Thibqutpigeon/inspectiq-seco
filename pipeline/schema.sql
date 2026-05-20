-- Schéma de la base unifiée InspectIQ

CREATE TABLE IF NOT EXISTS buildings (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    address     TEXT NOT NULL,
    city        TEXT NOT NULL,
    country     TEXT NOT NULL,
    year        INTEGER,
    surface     INTEGER,
    units       INTEGER,
    type        TEXT,
    heating     TEXT,
    peb_class   TEXT,
    peb_value   INTEGER,
    score       INTEGER,
    capex       INTEGER
);

CREATE TABLE IF NOT EXISTS defects (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    building_id INTEGER NOT NULL REFERENCES buildings(id),
    poste       TEXT,
    severity    INTEGER,
    note        TEXT
);

CREATE TABLE IF NOT EXISTS diagnostics (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    building_id INTEGER NOT NULL REFERENCES buildings(id),
    title       TEXT,
    urgency     TEXT,
    driver      TEXT,
    deadline    TEXT,
    mission     TEXT
);
