# NextHire – Student & Employee Recruitment Management System

A modern, full-stack recruitment and campus placement management web application connecting **Students/Job Seekers**, **Employees/Recruiters**, **Companies**, and **Colleges/Institutions** on one centralized platform with complete **Superadmin governance**.

---

## 🚀 Terminal Commands (प्रोजेक्ट चलाने के Commands)

### 1. Project Run करने के लिए (Start Server):
```bash
npm --prefix backend start
```
> Server start hone ke baad browser me open karein: **[http://localhost:4000](http://localhost:4000)**

---

### 2. Development Mode (Auto-Reload Server):
```bash
npm --prefix backend run dev
```

---

### 3. Frontend Build करने के लिए (Build React Client):
```bash
npm --prefix backend run build
```
*(Frontend code change karne ke baad yeh command run karein)*

---

### 4. Automated Tests Run करने के लिए:
```bash
npm --prefix backend test
```

### Frontend Development Server:
```bash
npm --prefix frontend run dev
```

## Deploying to Netlify

The Netlify build configuration is in `netlify.toml`; the API service is
configured as a Render Blueprint in `render.yaml`.

1. Create a MongoDB Atlas database and copy its connection string.
2. In Render, create a Blueprint from this repository and set `MONGO_URI` to
   the Atlas connection string. Render generates `JWT_SECRET` automatically.
3. Copy the deployed Render service URL (for example,
   `https://nexthire-job-portal-api.onrender.com`).
4. Import this repository into Netlify. In the site's environment variables,
   set `VITE_API_URL` to the Render service URL, then trigger a deploy.

The free Render service may sleep when idle, so the first API request can take
longer. Resume uploads currently use the server's local filesystem and are not
persistent across service restarts; use persistent/object storage before
relying on uploaded resumes in production.

### Environment Configuration

Copy `.env.example` to `.env` in the project root, then set a unique, long
`JWT_SECRET` before starting the backend. Keep `.env` private; it is excluded
from Git. Set `MONGO_URI` if your MongoDB instance is not running locally.

---

## ⚡ 1-Click Demo Accounts (Presentation Logins)

Aap bina password type kiye navbar ya login page par **"Demo Logins"** button par click karke login kar sakte hain:

| Role | Name | Email | Password | Features |
| :--- | :--- | :--- | :--- | :--- |
| **🎓 Student** | Priya Sharma | `student@jobportal.com` | `password123` | Profile, CGPA, Resume upload, Job Search, 1-Click Apply, Live Tracking |
| **💼 Recruiter** | Rahul Mehta (Google Cloud) | `recruiter@jobportal.com` | `password123` | Post Jobs, Candidate Roster, Resume Download, Schedule Google Meet, Offers |
| **🏢 Company** | Microsoft IDC India | `company@jobportal.com` | `password123` | Corporate Branding, Job Openings, Candidate Review, Offer Management |
| **🏛️ College** | Delhi Tech University (DTU) | `college@jobportal.com` | `password123` | Student Placement Register, Eligibility Cutoffs, Placement Stats |
| **🛡️ Admin** | Chief Administrator | `admin@jobportal.com` | `password123` | User Verification, Job Moderation, System-wide Health & Stats |

---

## 🛠️ Technology Stack

- **Frontend**: React 19, Tailwind CSS v3.4, Lucide React Icons, Plus Jakarta Sans
- **Backend**: Node.js, Express.js, JWT Authentication (Cookies & Bearer tokens), Multer (Resume PDF Storage)
- **Database**: MongoDB (Mongoose ODM) with pre-seeded campus recruitment data & synchronized fallback engine
- **Port**: `4000` (`http://localhost:4000`)

Repository: `job-portal-system-`
