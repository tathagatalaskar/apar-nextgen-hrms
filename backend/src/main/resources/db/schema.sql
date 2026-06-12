-- Reference schema. With ddl-auto=update Hibernate generates these automatically.
-- Kept here as documentation and as a starting point for a Flyway migration.

CREATE TABLE IF NOT EXISTS apar_report (
    id               BIGSERIAL PRIMARY KEY,
    submission_id    UUID         NOT NULL UNIQUE,
    officer_name     VARCHAR(100) NOT NULL,
    dob              DATE         NOT NULL,
    department       VARCHAR(150) NOT NULL,
    present_posting  VARCHAR(150) NOT NULL,
    pay_grade        VARCHAR(60)  NOT NULL,
    qualifications   TEXT,
    submitted_at     TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS target_achievement (
    id               BIGSERIAL PRIMARY KEY,
    report_id        BIGINT       NOT NULL REFERENCES apar_report(id) ON DELETE CASCADE,
    target           TEXT         NOT NULL,
    achievement      TEXT         NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_apar_submission_id ON apar_report(submission_id);
CREATE INDEX IF NOT EXISTS idx_target_report      ON target_achievement(report_id);
