# 🎓 PUP Iskolar LMS

A modern, offline-first mobile Learning Management System (LMS) built for the Polytechnic University of the Philippines (PUP) community. Designed with a focus on clean UI, low data usage, and seamless role switching between Students and Professors.

![React](https://img.shields.io/badge/React-18-blue?style=flat&logo=react)
![Vite](https://img.shields.io/badge/Vite-5-purple?style=flat&logo=vite)
![Capacitor](https://img.shields.io/badge/Capacitor-5-blue?style=flat&logo=capacitor)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat&logo=typescript)

## ✨ Features

### Dual-Role Experience
- **Students:** Track class progress, view course materials, manage deadlines, and check grades.
- **Professors:** Manage classes, track student enrollments, upload course materials, and view submissions.
- **Quick Switch:** Seamlessly toggle between Student and Professor modes from the login screen or the Profile page.

### Core Functionality
- 📱 **Mobile-First Design:** Built with a responsive, native-feeling UI.
- 📂 **Offline Storage:** Uses `@capacitor/preferences` and `localStorage` to cache user data, themes, and file metadata.
- 📅 **Interactive Calendar:** Add, delete, and track class events and personal schedules.
- 🔔 **Smart Notifications:** Real-time alerts for deadlines and new materials.
- 🎨 **Dynamic Theming:** Supports Light, Dark, and System auto-themes, plus adjustable font sizes.
- 🔒 **Secure Auth:** Local user authentication with role-based access control.

## 🛠️ Tech Stack

- **Frontend:** React 18, TypeScript, Vite
- **Styling:** Custom CSS (Tailwind utility classes included)
- **Native Features:** Capacitor (Core, Filesystem, Preferences, File Opener)
- **Icons:** Custom SVG implementation

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/campus-lms-full.git
   cd campus-lms-full

2. Install dependencies:

npm install

3. Start the development server:

npm run dev

4. Open http://localhost:5173 in your browser.

Building for Mobile (Capacitor)

To build and run the app on an Android or iOS device:

npm run build
npx cap add android
npx cap sync
npx cap open android

📂 Project Structure

src/
├── App.tsx          # Main application logic, routing, and state
├── index.css        # Global styles, themes, and variables
└── main.tsx         # React entry point

🤝 Contributing
Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

