# APAR Module — NextGen HRMS (React + Spring Boot + PostgreSQL)

A complete vertical slice of the **Annual Performance Assessment Report (APAR), Part-IA (Personal Data)** submission module. A government officer fills a form in the browser, the data is validated on both sides, and it is saved permanently in a database.

This repository is a learning / demonstration project modelled on the NextGen HRMS style. See the honesty note at the end about what "government-grade security" really means.

---

## 1. What is in here and why

The project has two independent applications that talk to each other over HTTP:

```
apar-nextgen-hrms/
├── frontend/    React + Vite + Tailwind   → the form the user sees
└── backend/     Spring Boot + JPA          → receives, validates, stores the data
                 + PostgreSQL               → permanent storage
```

The flow, end to end:

```
[Browser: React form]
      │  validates with Zod, then sends JSON
      ▼  POST  http://localhost:8080/api/v1/apar/submit
[Spring Boot]
      │  validates AGAIN with @Valid, wraps in a transaction
      ▼  INSERT (via JPA / Hibernate — no hand-written SQL)
[PostgreSQL]
```

The two halves are separate on purpose. The frontend can be deployed to Vercel and the backend to Render, and they only ever communicate through the one `/submit` endpoint.

---

## 2. The backend, explained in plain terms

If you have never seen Spring Boot, here is the role of each file. Think of a request arriving and travelling **downward** through these layers:

| File | Layer | Plain-English job |
|------|-------|-------------------|
| `AparController.java` | Web | The "front desk". Defines the URL `/v1/apar/submit` and accepts the JSON. |
| `AparSubmissionDto.java` | Transfer object | A safe inbox shape for the incoming JSON. We never let the raw request touch the database tables directly. |
| `AparService.java` | Business logic | Does the actual work: trims text, builds the records, saves them in one transaction. |
| `AparRepository.java` / `TargetRepository.java` | Data access | Auto-generated database access. You declare a method name, Spring writes the SQL. |
| `AparReport.java` / `TargetAchievement.java` | Entity | Java classes that map 1:1 to the two database tables. |
| `AparResponseDto.java` | Transfer object | The safe shape we send *back* to the browser (a reference ID and a message). |
| `SecurityConfig.java` | Security | Decides who is allowed to call the API (CORS) and turns off session-based protections we don't need. |
| `GlobalExceptionHandler.java` | Error handling | Turns validation failures and crashes into clean JSON instead of ugly stack traces. |
| `application.yml` | Config | Database connection details and settings, read from environment variables. |

### The parent–child relationship

One APAR report contains **many** target/achievement rows. That is modelled as:

```java
@OneToMany(mappedBy = "report", cascade = CascadeType.ALL, orphanRemoval = true)
private List<TargetAchievement> targets = new ArrayList<>();
```

- `cascade = ALL` → when you save the report, its targets save automatically.
- `orphanRemoval = true` → if a target is removed from the list, it is deleted from the database too.

Because the whole save runs inside `@Transactional`, if anything fails halfway, **nothing** is written — you never get a half-saved record.

### Why a DTO and not the entity?

If the controller accepted the entity directly, a malicious caller could try to set fields they shouldn't (like the internal `id` or `submittedAt`). The DTO only exposes the fields the form is allowed to send, so it acts as a filter.

---

## 3. The frontend, and what changed from your original file

Your original `APARForm.jsx` was solid. Two things were fixed:

1. **The maroon focus ring never worked.** The old code built Tailwind classes by string interpolation, e.g. `` `focus:ring-[${MAROON}]/30` ``. Tailwind scans your source files as plain text at build time, so a class assembled at runtime is never generated and silently does nothing. The fix: the maroon colour now lives in `tailwind.config.js` as a real theme colour, so `focus:ring-maroon/30`, `bg-maroon`, `text-maroon` etc. are normal classes that actually compile. This also removed most of the inline `style={...}` hacks.

2. **The submit handler now talks to the real backend** (`src/api.js`) with proper loading, success, and error states, instead of a fake 800 ms delay and a `console.log`.

To switch the whole theme from maroon to the NIC blue government palette, change **one line** in `frontend/tailwind.config.js`:

```js
maroon: { DEFAULT: "#1a4480", dark: "#13315c", tint: "#1a448010" }
```

(I kept maroon as the default because that is what your existing deployed form uses and the portal blocks automated access, so I couldn't read its exact colours.)

---

## 4. Running it locally

### Prerequisites
- Node.js 18+ and npm
- Java 17+ and Maven
- PostgreSQL 14+ running locally

### Step 1 — Create the database
```bash
psql -U postgres -c "CREATE DATABASE apardb;"
```

### Step 2 — Start the backend
```bash
cd backend
# set your real postgres password if it isn't "postgres"
export DB_PASSWORD=postgres
mvn spring-boot:run
```
Hibernate creates the tables automatically on first run. The API is now at `http://localhost:8080/api`.

### Step 3 — Start the frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173`. Fill the form and submit — you should get a reference ID back, and a new row appears in the `apar_report` table.

Quick check that the backend saved it:
```bash
psql -U postgres -d apardb -c "SELECT submission_id, officer_name FROM apar_report;"
```

---

## 5. Putting it on GitHub

You can keep both apps in **one repository** (a "monorepo"), which is simplest.

```bash
cd apar-nextgen-hrms
git init
git add .
git commit -m "APAR module: React frontend + Spring Boot backend"
```

Then create the repo and push (using the GitHub CLI):
```bash
gh repo create apar-nextgen-hrms --public --source=. --push
```

Or, without the CLI: create an empty repo on github.com, then:
```bash
git remote add origin https://github.com/<your-username>/apar-nextgen-hrms.git
git branch -M main
git push -u origin main
```

The included `.gitignore` files keep `node_modules/`, `target/`, and your `.env` out of the repo.

---

## 6. Deploying for free

The frontend and backend deploy to **different** services. Do the backend first, because the frontend needs the backend's URL.

### 6a. Database — Neon (free Postgres)
1. Sign up at neon.tech and create a project.
2. Copy the connection string. It looks like:
   `postgresql://user:password@ep-xxxx.aws.neon.tech/dbname`

### 6b. Backend — Render (free web service)
1. Push your repo to GitHub (section 5). A `Dockerfile` is already included in `backend/`.
2. On render.com → **New → Web Service** → connect your repo.
3. Set **Root Directory** to `backend` and **Runtime** to `Docker`. Render builds straight from the Dockerfile — no build/start commands needed.
4. Add **Environment Variables** (from your Neon string):
   - `DB_URL` = `jdbc:postgresql://ep-xxxx.aws.neon.tech/dbname`
   - `DB_USERNAME` = your Neon user
   - `DB_PASSWORD` = your Neon password
   - `FRONTEND_ORIGIN` = your Vercel URL (fill this after step 6c, then redeploy)
5. Deploy. You get a URL like `https://apar-backend.onrender.com`.

> Note: Render's free tier sleeps after inactivity, so the first request after idle takes ~30–50 seconds. That is normal for free hosting.

### 6c. Frontend — Vercel
1. On vercel.com → **Add New Project** → import the same repo.
2. Set **Root Directory** to `frontend`. Vercel auto-detects Vite.
3. Add an **Environment Variable**:
   - `VITE_API_BASE_URL` = `https://apar-backend.onrender.com/api`
4. Deploy. You get a URL like `https://apar-nextgen-hrms.vercel.app`.

### 6d. Connect the two
Go back to Render, set `FRONTEND_ORIGIN` to your Vercel URL, and redeploy the backend. This is what allows the browser (CORS) to call the API. Done.

---

## 7. Security — what is actually true

The previous version of this project claimed it was "government-grade" and that "no hacker can hack" it. That is not an honest claim, and no serious engineer would make it. Here is the accurate picture.

**What this project does well (genuine good practice):**
- Parameterised queries via JPA, so classic SQL injection isn't possible.
- Validation on both the client (Zod) and the server (`@Valid`) — the server never trusts the browser.
- A DTO boundary, so the database entities are never directly exposed or bound.
- CORS restricted to a known frontend origin.
- A global exception handler that doesn't leak stack traces.
- Secrets read from environment variables, never hard-coded.

**What it does NOT have, and what a real government system would require:**
- **Authentication / authorisation.** The endpoint is currently open. A real system needs login (the SSO `TODO` in the controller), and rules about who can submit whose APAR.
- **Audit logging** of who did what and when.
- **Rate limiting / WAF** to blunt abuse and bots.
- **Transport and infra hardening**: enforced HTTPS, security headers at the proxy, network isolation of the database, encrypted backups.
- **Independent security testing** (penetration testing, dependency scanning) before anyone calls it "secure."

So: this is a clean, correct, well-structured **demonstration** of the right patterns. Calling it production-ready for an actual government deployment would be misleading. Treat the list above as your roadmap if you ever take it further.

---

## 8. Project layout reference

```
apar-nextgen-hrms/
├── README.md
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js          ← theme colour lives here
│   ├── postcss.config.js
│   ├── index.html
│   ├── .env.example
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── api.js                  ← the fetch call to the backend
│       └── AparForm.jsx            ← the form (fixed)
└── backend/
    ├── pom.xml
    └── src/main/
        ├── java/gov/nic/apar/
        │   ├── AparApplication.java
        │   ├── config/SecurityConfig.java
        │   ├── controller/AparController.java
        │   ├── dto/AparSubmissionDto.java
        │   ├── dto/AparResponseDto.java
        │   ├── entity/AparReport.java
        │   ├── entity/TargetAchievement.java
        │   ├── repository/AparRepository.java
        │   ├── repository/TargetRepository.java
        │   ├── service/AparService.java
        │   └── exception/GlobalExceptionHandler.java
        └── resources/
            ├── application.yml
            └── db/schema.sql        ← reference schema (Hibernate auto-creates these)
```
