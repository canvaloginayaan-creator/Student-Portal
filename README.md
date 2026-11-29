# Bano Qabil — Student & Faculty Portal (Supabase Edition)

A full-stack Student & Faculty Portal built with **React 18, TypeScript, Vite, Tailwind CSS, and Supabase** (PostgreSQL + `pgcrypto` Auth RPCs + Row Level Security + Supabase Cloud Storage), redesigned with a modern **Royal Indigo & Obsidian Slate** aesthetic (supporting both **Dark Mode** and **Light Mode**).

## Quick Demo Credentials

### Student Portal (`/login` & `/register`)
- **Pre-seeded Student**:
  - **Student ID**: `504096` (Syed Muhammad Aayan)
  - **4-Digit PIN**: `1234`
- **Additional Classmates**: `504091`, `504092`, `504093` (PIN: `1234`)
- **New Student Registration**: Click **Create account** on `/login` (or enroll from the Faculty Panel) to generate a new unique **6-digit Student ID** and **4-digit PIN** stored in Supabase.

### Faculty Panel (`/faculty/login`)
- **Lead Instructor**:
  - **Email**: `basit.hussain@banoqabil.pk`
  - **Password**: `Faculty@2026`
- **UI/UX Instructor**:
  - **Email**: `sara.ahmed@banoqabil.pk`
  - **Password**: `Faculty@2026`
- Additional instructors can be issued their own Email & Password directly inside **Faculty Panel → Faculty Team** (`/faculty/team`).

## Features Overview

### Student Portal
- **Two-Step Login & Registration**: 6-digit Student ID verification → 4-digit PIN input boxes with visibility toggle, PIN reset, and instant ID + PIN issuance on signup.
- **Home Dashboard**: Live greeting & clock, expandable `Up Next` class card, live `Attendance` progress bar, and 6 classroom shortcuts.
- **Classroom**:
  - **Assignments**: Filter by `All`, `Pending`, `Submitted`; upload files (ZIP, PDF, code, images) to Supabase Storage + submit GitHub/Vercel URLs when open; view final submission lock after deadline; view Instructor marks & feedback once graded.
  - **Quizzes**: Filter by `All`, `Open`, `Upcoming`, `Attempted`, `Missed`; take timed interactive MCQ quizzes with instant auto-grading; review answers (`All`, `Wrong`, `Correct`) with explanations.
  - **Progress Report**: Circular score ring, Pass/Fail status, `Score per item` bar chart with 60% pass threshold, proportional `Marks breakdown` bar (`Earned`, `Lost`, `Awaiting grading`, `Still to come`), and paginated item marksheet.
  - **Attendance & Class Forum**: Session-by-session attendance history and collaborative student/instructor forum.
- **Study Guides, Course History, Balance & Fees, Official Student ID Card (PDF & PNG export), Refund Status, Course/Campus Change Requests, Complaints, Profile (with photo upload & PIN update), and Notifications**.

### Faculty Panel (`/faculty`)
- **Overview Dashboard**: Live KPIs, awaiting-grading submission queue, teaching register slots, and quick actions.
- **Batches & Students**: Create batches, search enrolled students, view/reset Student PINs, and enroll new students with auto-issued Student ID + PIN.
- **Assignments & Grading Studio**: Upload new assignments (with starter file attachments in Supabase Storage), inspect student repos/deployments/files, and publish marks + feedback that immediately update student Progress Reports & Notifications.
- **Quizzes & Question Builder**: Build multi-question MCQ quizzes with timers & deadlines and inspect class score analytics.
- **Attendance Register**: Log class sessions and mark student roll call (`Present`, `Late`, `Absent`).
- **Study Guides, Forum Moderation, Broadcast Announcements, Requests & Complaints Desk, and Faculty Team Credential Issuance**.

## Local Development

```bash
npm install
npm run dev
```
