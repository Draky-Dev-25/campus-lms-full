
---

### 2. Technical Documentation (`DOCUMENTATION.md`)
This goes in a `docs/` folder or the root. It is meant for other developers who might work on the code, explaining **how** the app works under the hood.

```markdown
# PUP Iskolar - Technical Documentation

This document outlines the architecture, state management, and core logic of the PUP Iskolar LMS.

## 🏗 Architecture Overview

The app is built as a **Single Page Application (SPA)** using React. It does not use a traditional router (like React Router); instead, it relies on a centralized state machine in `App.tsx` to handle navigation.

### Core State (`App.tsx`)
The `App` component acts as the "brain" of the application. It holds the following global states:
- `loggedIn`: Boolean determining if the Auth screen or the Main app renders.
- `role`: `'student'` | `'professor'`. Changes the entire UI context.
- `page`: Current active tab (`'home'`, `'courses'`, `'calendar'`, `'profile'`).
- `selectedCourse`: If not null, renders the `CourseDetail` view instead of the tabs.
- `theme`: `'Light' | 'Dark' | 'System'`.
- `coursesList`: Array of course objects.

## 💾 Data Persistence

The app uses a hybrid storage approach:
1. **`@capacitor/preferences`**: Used for sensitive user data (auth, user settings, theme).
2. **`window.localStorage`**: Used for heavier data structures (course lists, calendar events, file metadata).

### Data Keys
| Key | Storage Type | Description |
|-----|--------------|-------------|
| `user_name`, `user_email`, `user_pass`, `user_role` | Preferences | Auth credentials |
| `is_logged_in` | Preferences | Session token |
| `app_theme`, `app_font_size` | Preferences | User visual preferences |
| `user_courses` | LocalStorage | Array of enrolled/taught courses |
| `calendar_events` | LocalStorage | Array of calendar event objects |
| `files_[COURSE_CODE]` | LocalStorage | Array of file metadata for a specific course |

## 🔐 Role-Based UI Rendering

The app conditionally renders UI elements based on the `role` prop. 

### In `Profile.tsx`
- **Student:** Shows "Program" and "Section" fields (e.g., BSCS 2-1).
- **Professor:** Shows "Department" field and hides "Section". Changes ID badge to "FACULTY".

### In `CourseDetail.tsx`
- **Student Tabs:** `Materials`, `Assignments`, `Grades`.
- **Professor Tabs:** `Materials`, `Submissions`, `Class List`.

## 📂 File Management Logic

Because this is an offline-first app, file uploads are handled differently than a standard web app.

1. **Uploading:** When a user selects a file, the app **does not** read the file contents (to prevent memory crashes). It only extracts the `name`, `size`, and `type` and stores this metadata in `localStorage`.
2. **Opening:** When a file is clicked, the app uses `@capacitor-community/file-opener` to open the file natively. 
   *Note: On the web, this triggers an alert because native file opening is only supported on mobile devices.*

## 🎨 Theming System

Theming is handled via CSS variables in `index.css`.
- The `<html>` element receives `data-theme="light"` or `data-theme="dark"`.
- The `<html>` element receives `data-font="small"`, `medium`, or `large`.
- The `App.tsx` `useEffect` hooks monitor changes to the `theme` state and update the HTML attributes dynamically.

## 🛠 Adding a New Feature (Checklist)

If you want to add a new page (e.g., "Settings"):
1. Create the component (e.g., `SettingsPage.tsx`).
2. Add a new tab to the `nav` array in `App.tsx`.
3. Add the conditional render: `{page === 'settings' && <SettingsPage />}`.
4. Ensure it's properly passed any required state (like `userName` or `role`).

## 🐛 Known Limitations

- **File Size:** Since metadata is stored in `localStorage`, uploading files larger than 5MB may cause the app to hit the storage quota. Consider migrating to `@capacitor/filesystem` for actual file storage in future updates.
- **Auth:** Passwords are stored in plain text in Capacitor Preferences. For a production app, this should be replaced with a proper backend (e.g., Firebase Auth or Supabase).