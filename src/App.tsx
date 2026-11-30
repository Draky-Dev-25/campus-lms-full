import { useState, type ReactNode, useEffect } from 'react';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';
import { FileOpener } from '@capacitor-community/file-opener';

type IconName =
  | 'home' | 'book' | 'calendar' | 'message' | 'user' | 'bell' | 'search' | 'arrow' | 'scan'
  | 'chart' | 'clock' | 'pin' | 'more' | 'download' | 'file' | 'play' | 'check' | 'chevron'
  | 'shield' | 'palette' | 'database' | 'help' | 'logout' | 'settings' | 'plus' | 'send' | 'trash';

type ThemeMode = 'Light' | 'Dark' | 'System';
type FontSize = 'Small' | 'Medium' | 'Large';

const formatBytes = (bytes: number) => {
  if (bytes === 0) return '0 MB';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const paths: Record<IconName, ReactNode> = {
  home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 0 4 22Z" /><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v17h4.5a2.5 2.5 0 0 1 2.5 2Z" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
  message: <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  scan: <><path d="M8 3H4a1 1 0 0 0-1 1v4M16 3h4a1 1 0 0 1 1 1v4M8 21H4a1 1 0 0 1-1-1v-4M16 21h4a1 1 0 0 0 1-1v-4" /><path d="M7 12h10" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  pin: <><path d="m12 17-5 4 1-7-4-4h6l2-7 2 7h6l-4 4 1 7Z" /></>,
  more: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
  download: <><path d="M12 3v12M7 10l5 5 5-5M4 21h16" /></>,
  file: <><path d="M6 2h8l4 4v16H6Z" /><path d="M14 2v5h5" /></>,
  play: <><circle cx="12" cy="12" r="9" /><path d="m10 8 6 4-6 4Z" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  shield: <><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="m9 12 2 2 4-5" /></>,
  palette: <><circle cx="12" cy="12" r="9" /><circle cx="8" cy="9" r="1" /><circle cx="12" cy="7" r="1" /><circle cx="16" cy="10" r="1" /><path d="M15 17c-1.5 0-2-1-2-2s1-2 2-2h4" /></>,
  database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.7 9a2.4 2.4 0 1 1 3.7 2c-1 .6-1.4 1-1.4 2M12 17h.01" /></>,
  logout: <><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M15 8l4 4-4 4M19 12H9" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
  trash: <><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></>,
};

function Icon({ name, size = 20, ...props }: { name: IconName; size?: number } & React.SVGProps<SVGSVGElement>) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>{paths[name]}</svg>;
}

const nav = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'courses', label: 'Courses', icon: 'book' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar' },
  { id: 'profile', label: 'Profile', icon: 'user' },
] as const;

function PageHeader({ title, eyebrow, action }: { title: string; eyebrow?: string; action?: ReactNode }) {
  return <header className="page-header">
    <div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1></div>
    {action}
  </header>;
}

function Home({ userName, role, courses, onNavigate, onCourse }: { userName: string; role: 'student' | 'professor'; courses: any[]; onNavigate: (p: string) => void; onCourse: (course: any) => void }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadNotifications = async () => {
      const saved = await Preferences.get({ key: 'app_notifications' });
      if (saved.value) {
        setNotifications(JSON.parse(saved.value));
      } else {
        const defaults = role === 'professor' ? [
          { id: 1, title: 'Alex Mendoza submitted COMP 201 assignment.', time: '1 hour ago', color: 'var(--green)', bg: 'var(--sage)' },
          { id: 2, title: 'Reminder: Class schedule starts tomorrow.', time: '3 hours ago', color: '#d68162', bg: 'var(--paper)' },
          { id: 3, title: 'New semester setup is complete.', time: '1 day ago', color: '#476e8c', bg: 'var(--paper)' },
        ] : [
          { id: 1, title: 'Upload deadline for COMP 201 is tomorrow.', time: '2 hours ago', color: 'var(--green)', bg: 'var(--sage)' },
          { id: 2, title: 'New material uploaded in GEED 10043.', time: '5 hours ago', color: '#d68162', bg: 'var(--paper)' },
          { id: 3, title: 'Welcome to the 1st Semester of 2025-2026!', time: '1 day ago', color: '#476e8c', bg: 'var(--paper)' },
        ];
        setNotifications(defaults);
        await Preferences.set({ key: 'app_notifications', value: JSON.stringify(defaults) });
      }
    };
    loadNotifications();
  }, [role]);

  const unreadCount = notifications.length;

  const handleMarkAllRead = async () => {
    setNotifications([]);
    setShowNotifications(false);
    await Preferences.set({ key: 'app_notifications', value: JSON.stringify([]) });
  };

  const handleDeleteNotification = async (id: number) => {
    const updated = notifications.filter(n => n.id !== id);
    setNotifications(updated);
    await Preferences.set({ key: 'app_notifications', value: JSON.stringify(updated) });
  };

  const filteredCourses = courses.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return <div className="page home-page" style={{ position: 'relative' }}>
    <header className="home-header">
      <div className="profile-intro">
        <div className="avatar">{userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}<span /></div>
        <div>
          <p>{role === 'professor' ? 'Welcome back,' : 'Good morning,'}</p>
          <h1>{userName}</h1>
        </div>
      </div>
      <button className="icon-button" aria-label="Notifications" onClick={() => setShowNotifications(true)}>
        <Icon name="bell" />
        {unreadCount > 0 && <span className="notification-dot">{unreadCount}</span>}
      </button>
    </header>

    <label className="search-box">
      <Icon name="search" size={19} />
      <input 
        placeholder={role === 'professor' ? "Search your classes or students" : "Search courses, tasks, or files"} 
        value={searchQuery} 
        onChange={e => setSearchQuery(e.target.value)} 
      />
      {searchQuery && <button onClick={() => setSearchQuery('')} style={{ background: 'none', border: 0, color: 'var(--muted)', cursor: 'pointer' }}>×</button>}
      {!searchQuery && <kbd>⌘ K</kbd>}
    </label>

    <section style={{ marginTop: '30px' }}>
      <div className="section-title">
        <div><span className="kicker">{role === 'professor' ? 'TEACHING' : 'LEARNING'}</span><h2>{role === 'professor' ? 'My Classes' : 'My courses'}</h2></div>
        <button onClick={() => onNavigate('courses')}>See all <Icon name="arrow" size={15} /></button>
      </div>
      
      {filteredCourses.length === 0 && searchQuery ? (
        <div className="empty-state" style={{ marginTop: '20px', padding: '20px' }}>
          <span><Icon name="search" size={24} /></span>
          <h2>No results found</h2>
          <p>We couldn't find any courses matching "{searchQuery}".</p>
        </div>
      ) : (
        filteredCourses.map((course, index) => {
          if (index > 1) return null; 
          return (
            <button key={course.code} className="featured-course" onClick={() => onCourse(course)} style={{ marginBottom: '10px' }}>
              <div className="course-accent" style={{ background: course.color }} />
              <div className="course-top"><span>{course.code} · BSCS 2-1</span><Icon name="more" /></div>
              <h3>{course.name}</h3>
              <div className="teacher-row"><div className="mini-avatar">{role === 'professor' ? 'ME' : 'LS'}</div><span>{role === 'professor' ? 'Instructor' : course.instructor}</span></div>
              
              {role === 'professor' ? (
                <div className="progress-meta" style={{ marginTop: '20px' }}>
                  <span><Icon name="user" size={12} /> 45 Students Enrolled</span>
                  <strong>Active</strong>
                </div>
              ) : (
                <>
                  <div className="progress-meta"><span>Course progress</span><strong>{course.progress}%</strong></div>
                  <div className="progress-bar"><span style={{ width: `${course.progress}%` }} /></div>
                </>
              )}
              <div className="course-footer"><span><Icon name="clock" size={15} /> {course.schedule}</span><em>{course.tasks} tasks</em></div>
            </button>
          );
        })
      )}
      
      {filteredCourses.length > 2 && !searchQuery && (
        <div className="due-card" style={{ justifyContent: 'center', padding: '12px', color: 'var(--muted)', cursor: 'pointer', fontSize: '10px' }} onClick={() => onNavigate('courses')}>
          <p>+ {filteredCourses.length - 2} more classes...</p>
        </div>
      )}

      {filteredCourses.length === 0 && !searchQuery && (
        <div className="due-card" style={{ justifyContent: 'center', padding: '20px', color: 'var(--muted)', cursor: 'pointer' }} onClick={() => onNavigate('courses')}>
          <p>No featured class. Tap here to add one!</p>
        </div>
      )}
    </section>

    <section>
      <div className="section-title compact"><div><span className="kicker">SHORTCUTS</span><h2>Quick actions</h2></div></div>
      <div className="quick-grid">
        <button onClick={() => onNavigate('courses')} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 9px', border: '1px solid var(--line)', borderRadius: '16px', background: 'var(--paper)', cursor: 'pointer', textAlign: 'left' }}>
          <span className="quick-icon peach"><Icon name="file" /></span>
          <div><strong>{role === 'professor' ? 'Post Material' : 'Upload PPT'}</strong><small>{role === 'professor' ? 'Share files to a class' : 'Go to a course to upload'}</small></div>
        </button>

        <button onClick={() => onNavigate('courses')} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 9px', border: '1px solid var(--line)', borderRadius: '16px', background: 'var(--paper)', cursor: 'pointer', textAlign: 'left' }}>
          <span className="quick-icon green"><Icon name="check" /></span>
          <div><strong>{role === 'professor' ? 'Grade Work' : 'Upload Exercise'}</strong><small>{role === 'professor' ? 'Review submissions' : 'Go to a course to upload'}</small></div>
        </button>
      </div>
    </section>

    {showNotifications && (
      <div className="modal-backdrop" style={{ alignItems: 'flex-start', paddingTop: 'env(safe-area-inset-top, 20px)' }} onClick={() => setShowNotifications(false)}>
        <div 
          className="notification-panel" 
          onClick={(e) => e.stopPropagation()}
          style={{
            width: '100%', maxWidth: '430px', margin: '10px', background: 'var(--paper)', 
            borderRadius: '24px', padding: '20px', boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
            animation: 'page-in 0.3s ease'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h2 style={{ fontSize: '20px', margin: 0 }}>Notifications</h2>
            <button onClick={() => setShowNotifications(false)} style={{ background: 'var(--sage)', border: 0, borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer', color: 'var(--muted)' }}>×</button>
          </div>
          
          {notifications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--muted)', fontSize: '11px' }}>
              <Icon name="bell" size={24} />
              <p style={{ marginTop: '10px' }}>No new notifications</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {notifications.map((notif) => (
                <div key={notif.id} style={{ padding: '12px', background: notif.bg, borderRadius: '14px', borderLeft: `4px solid ${notif.color}`, position: 'relative' }}>
                  <button 
                    onClick={() => handleDeleteNotification(notif.id)}
                    style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 0, color: 'var(--muted)', cursor: 'pointer' }}
                  >
                    ×
                  </button>
                  <strong style={{ fontSize: '11px', display: 'block', color: notif.color, paddingRight: '20px' }}>{notif.title}</strong>
                  <span style={{ fontSize: '9px', color: 'var(--muted)' }}>{notif.time}</span>
                </div>
              ))}
            </div>
          )}
          
          {notifications.length > 0 && (
            <button 
              onClick={handleMarkAllRead} 
              style={{ width: '100%', marginTop: '15px', padding: '10px', borderRadius: '12px', border: '1px solid var(--line)', background: 'transparent', color: 'var(--green)', fontWeight: 'bold', fontSize: '10px', cursor: 'pointer' }}
            >
              Mark all as read
            </button>
          )}
        </div>
      </div>
    )}
  </div>;
}

function Courses({ courses, onCourse, onAddCourse, role }: { courses: any[], onCourse: (course: any) => void, onAddCourse: () => void, role: 'student' | 'professor' }) {
  return <div className="page">
     <PageHeader 
      title={role === 'professor' ? "My Classes" : "My courses"} 
      eyebrow={role === 'professor' ? "PROFESSOR PORTAL" : "1ST SEMESTER · 2025–26"} 
      action={<button className="add-button" onClick={onAddCourse} aria-label="Add course"><Icon name="plus" size={18} /></button>} 
    />
    <div className="filter-row">
      <button className="active">All classes <span>{courses.length}</span></button>
      <button>Active</button>
      <button>Archived</button>
    </div>
    
    {courses.length === 0 ? (
      <div className="empty-state" style={{ marginTop: '40px' }}>
        <span><Icon name="book" size={28} /></span>
        <h2>No classes yet</h2>
        <p>Tap the + button above to add your first class.</p>
      </div>
    ) : (
      <div className="course-list">{courses.map((course) =>
        <button className="course-list-card" key={course.code} onClick={() => onCourse(course)}>
          <div className="course-band" style={{ background: course.color }}><span>{course.code}</span><Icon name="more" /><div className="course-monogram">{course.code.split(' ')[0].slice(0, 2)}</div></div>
          <div className="course-list-body">
            <div className="title-row"><div><h3>{course.name}</h3><p>{course.instructor}</p></div>{course.tasks > 0 && <span className="task-badge">{course.tasks}</span>}</div>
            <p className="schedule"><Icon name="clock" size={15} /> {course.schedule}</p>
            
            {role === 'professor' ? (
              <div className="progress-meta" style={{ marginTop: '12px' }}>
                <span><Icon name="user" size={12} /> 45 Students Enrolled</span>
                <strong>Section A</strong>
              </div>
            ) : (
              <>
                <div className="progress-meta"><span>Progress</span><strong>{course.progress}%</strong></div>
                <div className="progress-bar"><span style={{ width: `${course.progress}%`, background: course.color }} /></div>
              </>
            )}
          </div>
        </button>
      )}</div>
    )}
  </div>;
}

function AddCourseModal({ onClose, onSave }: { onClose: () => void, onSave: (course: any) => void }) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [instructor, setInstructor] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const colors = ['#1f6b4f', '#d68162', '#476e8c', '#8b6b8c', '#a4533c'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    onSave({
      code: code.toUpperCase(),
      name: name,
      instructor: instructor,
      schedule: 'TBA',
      progress: 0,
      tasks: 0,
      color: randomColor
    });
  };

  return <div className="modal-backdrop">
    <form className="action-sheet" onSubmit={handleSubmit}>
      <div className="sheet-handle" />
      <div className="action-sheet-title"><div><p className="auth-kicker">COURSES</p><h2>Add a course</h2></div><button type="button" onClick={onClose}>×</button></div>
      
      <label className="sheet-field"><span>Course Code</span><input required value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. COMP 203" /></label>
      <label className="sheet-field"><span>Course Name</span><input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Web Development" /></label>
      <label className="sheet-field"><span>Instructor</span><input required value={instructor} onChange={e => setInstructor(e.target.value)} placeholder="e.g. Prof. J. Dela Cruz" /></label>
      
      <button className="primary-auth" type="submit" style={{ marginTop: '10px' }}>Save Course <Icon name="check" size={17} /></button>
    </form>
  </div>;
}

function CourseDetail({ course, role, onBack, onDelete }: { course: any, role: 'student' | 'professor', onBack: () => void, onDelete: () => void }) {
  const [tab, setTab] = useState('Materials');
  const [files, setFiles] = useState<{name: string, size: number, type: string}[]>([]);
  const tabs = role === 'professor' ? ['Materials', 'Submissions', 'Class List'] : ['Materials', 'Assignments', 'Grades'];
  const [fileToDelete, setFileToDelete] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(`files_${course.code}`);
    if (saved) setFiles(JSON.parse(saved));
  }, [course.code]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const newFile = { 
      name: file.name, 
      size: file.size, 
      type: file.type || 'application/pdf' 
    };
    
    const updatedFiles = [...files, newFile];
    setFiles(updatedFiles);
    localStorage.setItem(`files_${course.code}`, JSON.stringify(updatedFiles));
    
    e.target.value = '';
  };

  const handleOpenFile = async (fileName: string) => {
    try {
      if (Capacitor.isNativePlatform()) {
        const fileUri = await Filesystem.getUri({ path: fileName, directory: Directory.Documents });
        await FileOpener.open({
          filePath: fileUri.uri,
          contentType: fileName.endsWith('.pdf') 
            ? 'application/pdf' 
            : 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        });
      } else {
        alert('Opening files is only supported on the mobile app.');
      }
    } catch (error) {
      alert('Error opening file: ' + error);
    }
  };

  const confirmDeleteFile = () => {
    if (!fileToDelete) return;
    const updated = files.filter(f => f.name !== fileToDelete);
    setFiles(updated);
    localStorage.setItem(`files_${course.code}`, JSON.stringify(updated));
    setFileToDelete(null);
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024, sizes = ['B', 'KB', 'MB', 'GB'], i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return <div className="page course-detail">
    <button className="back-button" onClick={onBack}><span>‹</span> All classes</button>
    
    <div className="detail-hero">
      <span className="pill light">{course.code} · BSCS 2-1</span>
      <h1>{course.name}</h1>
      <div className="teacher-row"><div className="mini-avatar">{role === 'professor' ? 'ME' : 'LS'}</div><span>{role === 'professor' ? 'Instructor' : course.instructor}</span></div>
      <div className="detail-meta"><span><Icon name="clock" size={15} /> {course.schedule}</span><strong>{role === 'professor' ? '45 Students' : `${course.progress}% complete`}</strong></div>
    </div>
    
    <div className="tab-scroll">
      {tabs.map(t => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}{t === 'Assignments' && <i>0</i>}</button>)}
    </div>
    
    {tab === 'Materials' && <div className="module-list">
      
      <label 
        className="primary-auth" 
        style={{ cursor: isUploading ? 'wait' : 'pointer', marginTop: '20px', marginBottom: '20px', opacity: isUploading ? 0.7 : 1 }}
      >
        {isUploading ? (
          <>Saving file to device...</>
        ) : (
          <><Icon name="plus" size={18} /> {role === 'professor' ? 'Upload Course Material' : 'Upload Presentation / Exercise'}</>
        )}
        <input 
          type="file" 
          accept=".ppt,.pptx,.pdf,.doc,.docx" 
          style={{ display: 'none' }} 
          onChange={handleUpload} 
          disabled={isUploading}
        />
      </label>

      <div className="section-title compact" style={{ marginTop: '0' }}>
        <div><span className="kicker">FILES</span><h2>Course Materials</h2></div>
        <span className="muted">{files.length} items</span>
      </div>
      
      {files.length === 0 ? (
        <div className="empty-state" style={{ marginTop: '20px', padding: '0 20px' }}>
          <span><Icon name="file" size={28} /></span>
          <h2>No materials yet</h2>
          <p>Upload files above to store them locally.</p>
        </div>
      ) : (
        <div className="material-list">
          {files.map((file, i) => (
            <article className="material-card" key={i} onClick={() => handleOpenFile(file.name)} style={{ cursor: 'pointer' }}>
              <span className={`file-icon ${file.name.endsWith('.pdf') ? 'pdf' : file.name.endsWith('.ppt') || file.name.endsWith('.pptx') ? 'peach' : 'doc'}`} style={{ color: file.name.endsWith('.ppt') || file.name.endsWith('.pptx') ? '#b85f46' : undefined, background: file.name.endsWith('.ppt') || file.name.endsWith('.pptx') ? 'var(--peach-pale)' : undefined }}>
                <Icon name="file" />
              </span>
              <div>
                <h3>{file.name}</h3>
                <p>{formatSize(file.size)} · Uploaded just now</p>
              </div>
              <button aria-label="Delete" onClick={(e) => { e.stopPropagation(); setFileToDelete(file.name); }}>
                <Icon name="trash" size={19} />
              </button>
            </article>
          ))}
        </div>
      )}

      <button className="logout" onClick={onDelete} style={{ marginTop: '40px', borderColor: '#e1b5a8', color: '#b5513d', background: 'var(--peach-pale)' }}>
        <Icon name="trash" size={20} /> Delete {role === 'professor' ? 'Class' : 'Course'}
      </button>
    </div>}
    
    {tab === 'Assignments' && <div className="empty-state">
      <span><Icon name="check" size={28} /></span>
      <h2>Assignments</h2>
      <p>Your assignments and progress will appear here.</p>
    </div>}

    {tab === 'Grades' && <div className="empty-state">
      <span><Icon name="chart" size={28} /></span>
      <h2>Grades</h2>
      <p>Your grades and progress will appear here.</p>
    </div>}

    {tab === 'Submissions' && <div className="empty-state">
      <span><Icon name="file" size={28} /></span>
      <h2>Student Submissions</h2>
      <p>No submissions yet. Students will upload their work here.</p>
    </div>}

    {tab === 'Class List' && <div className="empty-state">
      <span><Icon name="user" size={28} /></span>
      <h2>Enrolled Students (45)</h2>
      <p>Alex Mendoza, Jane Doe, John Smith...</p>
    </div>}

    {fileToDelete && (
      <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setFileToDelete(null)}>
        <section className="confirmation-sheet danger-sheet" role="dialog" aria-modal="true">
          <div className="sheet-handle" />
          <span className="confirmation-icon"><Icon name="trash" size={25} /></span>
          <p className="auth-kicker">DELETE FILE</p>
          <h2>Remove this file?</h2>
          <p>Are you sure you want to delete <strong>{fileToDelete}</strong> from your local storage? This cannot be undone.</p>
          <div className="sheet-actions">
            <button className="cancel-action" onClick={() => setFileToDelete(null)}>Cancel</button>
            <button className="confirm-action" onClick={confirmDeleteFile}>Yes, delete</button>
          </div>
        </section>
      </div>
    )}
  </div>;
}

function CalendarPage() {
  const [adding, setAdding] = useState(false);
  const [saved, setSaved] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date('2026-12-02T12:00:00'));
  const [events, setEvents] = useState<{id: string, title: string, course: string, date: string, time: string}[]>([]);
  const [eventToDelete, setEventToDelete] = useState<string | null>(null);
  
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [time, setTime] = useState('15:00');
  const [date, setDate] = useState('');

  useEffect(() => {
    const savedEvents = localStorage.getItem('calendar_events');
    if (savedEvents) setEvents(JSON.parse(savedEvents));
  }, []);

  const getWeekDays = (baseDate: Date) => {
    const currentDay = baseDate.getDay(); 
    const distanceToMonday = currentDay === 0 ? 6 : currentDay - 1; 
    const monday = new Date(baseDate);
    monday.setDate(baseDate.getDate() - distanceToMonday);

    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return {
        dateObj: d,
        fullDate: d.toISOString().split('T')[0],
        dayNum: d.getDate().toString(),
        dayLabel: ['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]
      };
    });
  };

  const weekDays = getWeekDays(currentDate);
  const selectedDateStr = currentDate.toISOString().split('T')[0];

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const newEvent = {
      id: Date.now().toString(),
      title: title,
      course: course,
      date: date || selectedDateStr,
      time: time
    };
    
    const updatedEvents = [...events, newEvent].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
    setEvents(updatedEvents);
    localStorage.setItem('calendar_events', JSON.stringify(updatedEvents));
    
    setAdding(false);
    setSaved(true);
    setTitle('');
    setCourse('');
    setDate('');
    setTimeout(() => setSaved(false), 3000);
  };

  const confirmDeleteEvent = () => {
    if (!eventToDelete) return;
    const updated = events.filter(ev => ev.id !== eventToDelete);
    setEvents(updated);
    localStorage.setItem('calendar_events', JSON.stringify(updated));
    setEventToDelete(null);
  };

  const changeWeek = (direction: number) => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + (direction * 7));
    setCurrentDate(newDate);
  };

  const filteredEvents = events.filter(ev => ev.date === selectedDateStr);
  const monthYear = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' }).toUpperCase();

  return <div className="page">
    <PageHeader 
      title="Calendar" 
      eyebrow={monthYear} 
      action={<button className="add-button" onClick={() => {
        setDate(selectedDateStr);
        setAdding(true);
      }} aria-label="Add calendar event"><Icon name="plus" size={18} /></button>} 
    />
    
    {saved && <div className="inline-success"><Icon name="check" size={14} /> Event added to your calendar<button onClick={() => setSaved(false)}>×</button></div>}
    
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px' }}>
      <button onClick={() => changeWeek(-1)} style={{ background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: '50%', width: '32px', height: '32px', flex: '0 0 32px', display: 'grid', placeItems: 'center', cursor: 'pointer', color: 'var(--green)' }}>
        <Icon name="chevron" size={16} />
      </button>
      
      <div className="week-strip" style={{ flex: 1, margin: 0, padding: '5px' }}>
        {weekDays.map((day) => (
          <button 
            key={day.fullDate} 
            className={selectedDateStr === day.fullDate ? 'active' : ''} 
            onClick={() => setCurrentDate(day.dateObj)}
            style={{ padding: '6px 0' }}
          >
            <span>{day.dayLabel}</span>
            <strong>{day.dayNum}</strong>
            {events.some(ev => ev.date === day.fullDate) && <i />}
          </button>
        ))}
      </div>

      <button onClick={() => changeWeek(1)} style={{ background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: '50%', width: '32px', height: '32px', flex: '0 0 32px', display: 'grid', placeItems: 'center', cursor: 'pointer', color: 'var(--green)', transform: 'rotate(180deg)' }}>
        <Icon name="chevron" size={16} />
      </button>
    </div>
    
    <div className="today-line">
      <span>{currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
      <div />
    </div>
    
    <div className="timeline">
      {filteredEvents.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)' }}>
          <Icon name="calendar" size={32} />
          <p style={{ marginTop: '10px', fontSize: '10px' }}>No events for this day. Tap the + button to add one!</p>
        </div>
      ) : (
        filteredEvents.map(ev => (
          <div className="time-row" key={ev.id}>
            <time>{ev.time}</time>
            <article className="event green-event" style={{ position: 'relative' }}>
              <span>{ev.course ? ev.course.toUpperCase() : 'PERSONAL'}</span>
              <h3>{ev.title}</h3>
              <p style={{ marginTop: '5px' }}>{ev.time} · {ev.course || 'My Schedule'}</p>
              
              <button 
                onClick={() => setEventToDelete(ev.id)} 
                style={{ position: 'absolute', top: '10px', right: '10px', background: 'var(--paper)', border: 0, borderRadius: '50%', width: '24px', height: '24px', display: 'grid', placeItems: 'center', cursor: 'pointer', color: '#b5513d', opacity: 0.85 }}
              >
                <Icon name="trash" size={14} />
              </button>
            </article>
          </div>
        ))
      )}
    </div>

    {adding && <div className="modal-backdrop">
      <form className="action-sheet" onSubmit={handleAddEvent}>
        <div className="sheet-handle" />
        <div className="action-sheet-title"><div><p className="auth-kicker">CALENDAR</p><h2>Add an event</h2></div><button type="button" onClick={() => setAdding(false)}>×</button></div>
        
        <label className="sheet-field">
          <span>Event title</span>
          <input autoFocus required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Study group" />
        </label>
        
        <label className="sheet-field">
          <span>Course</span>
          <input value={course} onChange={e => setCourse(e.target.value)} placeholder="e.g. COMP 201" />
        </label>

        <div className="sheet-field-pair">
          <label className="sheet-field">
            <span>Date</span>
            <input type="date" required value={date} onChange={e => setDate(e.target.value)} />
          </label>
          <label className="sheet-field">
            <span>Time</span>
            <input type="time" required value={time} onChange={e => setTime(e.target.value)} />
          </label>
        </div>
        
        <button className="primary-auth" type="submit">Add to calendar <Icon name="calendar" size={17} /></button>
      </form>
    </div>}

    {eventToDelete && (
      <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setEventToDelete(null)}>
        <section className="confirmation-sheet danger-sheet" role="dialog" aria-modal="true">
          <div className="sheet-handle" />
          <span className="confirmation-icon"><Icon name="calendar" size={25} /></span>
          <p className="auth-kicker">DELETE EVENT</p>
          <h2>Remove this event?</h2>
          <p>Are you sure you want to remove this event from your calendar? This cannot be undone.</p>
          <div className="sheet-actions">
            <button className="cancel-action" onClick={() => setEventToDelete(null)}>Cancel</button>
            <button className="confirm-action" onClick={confirmDeleteEvent}>Yes, delete</button>
          </div>
        </section>
      </div>
    )}
  </div>;
}

function Toggle({ on = false, onChange }: { on?: boolean; onChange?: () => void }) {
  return <button type="button" className={`toggle ${on ? 'on' : ''}`} onClick={onChange} role="switch" aria-checked={on}><span /></button>;
}

function AuthScreen({ onLogin }: { onLogin: (name: string, role: 'student' | 'professor') => void }) {
  const [view, setView] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');
  
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regRole, setRegRole] = useState<'student' | 'professor'>('student'); 
  
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginRole, setLoginRole] = useState<'student' | 'professor'>('student'); // <-- NEW: Login Role State
  const [remember, setRemember] = useState(true);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    await Preferences.set({ key: 'user_name', value: regName });
    await Preferences.set({ key: 'user_email', value: regEmail });
    await Preferences.set({ key: 'user_pass', value: regPass });
    await Preferences.set({ key: 'user_role', value: regRole });
    alert('Account created successfully! Please sign in.');
    setView('login');
    setLoginEmail(regEmail); // Pre-fill email for convenience
    setLoginRole(regRole);   // Pre-select the role they just registered as
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const savedEmail = await Preferences.get({ key: 'user_email' });
    const savedPass = await Preferences.get({ key: 'user_pass' });
    const savedName = await Preferences.get({ key: 'user_name' });

    if (!savedEmail.value) {
      setError('No account found. Please register first.');
      return;
    }
    if (loginEmail === savedEmail.value && loginPass === savedPass.value) {
      if (remember) await Preferences.set({ key: 'is_logged_in', value: 'true' });
      
      // Use the selected role from the toggle, and save it so it remembers next time
      await Preferences.set({ key: 'user_role', value: loginRole });
      onLogin(savedName.value || 'User', loginRole);
    } else {
      setError('Invalid email or password.');
    }
  };

  if (view === 'register') return <div className="auth-page register-page">
    <button className="auth-back" onClick={() => setView('login')}>‹ <span>Sign in</span></button>
    <p className="auth-kicker">JOIN PUP ISKOLAR</p>
    <h1>Create your<br />account.</h1>
    
    <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
      <button 
        type="button" 
        onClick={() => setRegRole('student')}
        style={{
          flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
          padding: '16px 12px', borderRadius: '16px', 
          border: `2px solid ${regRole === 'student' ? 'var(--green, #1f6b4f)' : 'var(--line, #dcdcdc)'}`,
          background: regRole === 'student' ? 'var(--sage, #eef5f0)' : 'var(--paper, #ffffff)', 
          cursor: 'pointer', transition: 'all 0.2s ease', position: 'relative'
        }}
      >
        <span style={{ fontSize: '24px' }}>🎓</span>
        <strong style={{ fontSize: '14px', color: 'var(--ink, #333)' }}>Student</strong>
        <small style={{ fontSize: '11px', color: 'var(--muted, #666)' }}>Join a class</small>
        {regRole === 'student' && (
          <i style={{ position: 'absolute', top: '8px', right: '8px', background: 'var(--green, #1f6b4f)', color: 'white', borderRadius: '50%', padding: '2px', display: 'grid', placeItems: 'center' }}>
            <Icon name="check" size={10} />
          </i>
        )}
      </button>

      <button 
        type="button" 
        onClick={() => setRegRole('professor')}
        style={{
          flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
          padding: '16px 12px', borderRadius: '16px', 
          border: `2px solid ${regRole === 'professor' ? 'var(--green, #1f6b4f)' : 'var(--line, #dcdcdc)'}`,
          background: regRole === 'professor' ? 'var(--sage, #eef5f0)' : 'var(--paper, #ffffff)', 
          cursor: 'pointer', transition: 'all 0.2s ease', position: 'relative'
        }}
      >
        <span style={{ fontSize: '24px' }}>👨‍🏫</span>
        <strong style={{ fontSize: '14px', color: 'var(--ink, #333)' }}>Professor</strong>
        <small style={{ fontSize: '11px', color: 'var(--muted, #666)' }}>Manage classes</small>
        {regRole === 'professor' && (
          <i style={{ position: 'absolute', top: '8px', right: '8px', background: 'var(--green, #1f6b4f)', color: 'white', borderRadius: '50%', padding: '2px', display: 'grid', placeItems: 'center' }}>
            <Icon name="check" size={10} />
          </i>
        )}
      </button>
    </div>

    <form className="auth-form" onSubmit={handleRegister}>
      <label><span>Full name</span><input required value={regName} onChange={e => setRegName(e.target.value)} placeholder="e.g. Alex Mendoza" /></label>
      <label><span>PUP webmail</span><input required type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} placeholder="name@iskolarngbayan.pup.edu.ph" /></label>
      <label><span>Password</span><input required type="password" value={regPass} onChange={e => setRegPass(e.target.value)} placeholder="At least 8 characters" /></label>
      <button className="primary-auth" type="submit">Create account <Icon name="arrow" size={17} /></button>
    </form>
    <p className="auth-switch">Already have an account? <button onClick={() => setView('login')}>Sign in</button></p>
  </div>;

  return <div className="auth-page login-page">
    <div className="brand-lockup"><span>P</span><div><strong>PUP Iskolar</strong><small>Learning, made closer.</small></div></div>
    <div className="login-art"><div className="art-card card-one"><Icon name="book" size={19} /><span>COMP 201</span><strong>72%</strong></div><div className="art-orbit"><Icon name="check" size={24} /></div><div className="art-card card-two"><Icon name="calendar" size={18} /><span>3 tasks</span></div></div>
    <p className="auth-kicker">WELCOME BACK</p>
    <h1>Learn without<br />the clutter.</h1>
    
    {error && <div className="inline-success" style={{background: 'var(--peach-pale)', color: '#b3523e'}}>{error}</div>}

    <form className="auth-form" onSubmit={handleLogin}>
      
      {/* NEW: Login Role Toggle */}
      <div style={{ display: 'flex', background: 'var(--sage)', padding: '4px', borderRadius: '12px', margin: '4px 0 10px' }}>
        <button
          type="button"
          onClick={() => setLoginRole('student')}
          style={{
            flex: 1, padding: '10px', borderRadius: '9px', fontSize: '11px', fontWeight: 'bold', border: 'none', cursor: 'pointer',
            background: loginRole === 'student' ? 'var(--paper)' : 'transparent',
            color: loginRole === 'student' ? 'var(--green)' : 'var(--muted)',
            boxShadow: loginRole === 'student' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
            transition: 'all 0.2s ease'
          }}
        >
          🎓 Student
        </button>
        <button
          type="button"
          onClick={() => setLoginRole('professor')}
          style={{
            flex: 1, padding: '10px', borderRadius: '9px', fontSize: '11px', fontWeight: 'bold', border: 'none', cursor: 'pointer',
            background: loginRole === 'professor' ? 'var(--paper)' : 'transparent',
            color: loginRole === 'professor' ? 'var(--green)' : 'var(--muted)',
            boxShadow: loginRole === 'professor' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
            transition: 'all 0.2s ease'
          }}
        >
          👨‍🏫 Teacher
        </button>
      </div>

      <label><span>Email address</span><input required type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} placeholder="name@iskolarngbayan.pup.edu.ph" /></label>
      <label><span>Password</span><input required type="password" value={loginPass} onChange={e => setLoginPass(e.target.value)} placeholder="Enter your password" /></label>
      <div className="form-options"><label className="remember"><input type="checkbox" checked={remember} onChange={() => setRemember(!remember)} /><span><Icon name="check" size={11} /></span>Remember me</label><button type="button">Forgot password?</button></div>
      <button className="primary-auth" type="submit">Sign in <Icon name="arrow" size={17} /></button>
    </form>
    <p className="auth-switch">New to PUP Iskolar? <button onClick={() => setView('register')}>Create an account</button></p>
  </div>;
}

function ConfirmationSheet({ type, onClose, onConfirm }: { type: 'logout' | 'delete' | 'course'; onClose: () => void; onConfirm: () => void }) {
  const [confirmation, setConfirmation] = useState('');
  const deleting = type === 'delete';
  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section className={`confirmation-sheet ${deleting ? 'danger-sheet' : ''}`} role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="sheet-handle" />
      <span className="confirmation-icon"><Icon name={deleting ? 'database' : type === 'course' ? 'trash' : 'logout'} size={25} /></span>
      <p className="auth-kicker">{deleting ? 'DELETE ACCOUNT' : type === 'course' ? 'DELETE COURSE' : 'END SESSION'}</p>
      <h2 id="confirm-title">{deleting ? 'Are you sure?' : type === 'course' ? 'Delete this course?' : 'Ready to log out?'}</h2>
      <p>{deleting ? "This can't be undone. Your account will be deactivated immediately and permanently deleted after 30 days." : type === 'course' ? "This will remove the course and all its materials." : 'You’ll need to sign in again to access your courses and offline files.'}</p>
      {deleting && <label className="delete-confirm"><span>Type <strong>DELETE</strong> to confirm</span><input autoFocus value={confirmation} onChange={(e) => setConfirmation(e.target.value)} placeholder="Type DELETE" /></label>}
      <div className="sheet-actions">
        <button className="cancel-action" onClick={onClose}>Cancel</button>
        <button className="confirm-action" disabled={deleting && confirmation !== 'DELETE'} onClick={onConfirm}>{deleting ? 'Delete account' : type === 'course' ? 'Yes, delete' : 'Yes, log out'}</button>
      </div>
    </section>
  </div>;
}

type SettingSection = 'account' | 'notifications' | 'appearance' | 'storage' | 'security' | 'support';

function SettingsPanel({ section, onClose, theme, setTheme, fontSize, setFontSize, appStorageUsed }: {
  section: SettingSection;
  onClose: () => void;
  theme: ThemeMode; setTheme: (t: ThemeMode) => void;
  fontSize: FontSize; setFontSize: (f: FontSize) => void;
  appStorageUsed: number;
}) {
  const [announcements, setAnnouncements] = useState(true);
  const [deadlines, setDeadlines] = useState(true);
  const [fileCount, setFileCount] = useState(0);
  const titles: Record<SettingSection, string> = { account: 'Account', notifications: 'Notifications', appearance: 'Appearance', storage: 'Data & storage', security: 'Privacy & security', support: 'Help & support' };
  const SettingRow = ({ title, detail, checked, setChecked }: { title: string; detail?: string; checked: boolean; setChecked: () => void }) =>
    <div className="interactive-setting"><div><strong>{title}</strong>{detail && <small>{detail}</small>}</div><Toggle on={checked} onChange={setChecked} /></div>;

  useEffect(() => {
    if (section === 'storage') {
      let count = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('files_')) {
          const files = JSON.parse(localStorage.getItem(key) || '[]');
          count += files.length;
        }
      }
      setFileCount(count);
    }
  }, [section]);

  return <div className="settings-overlay">
    <header className="settings-header"><button onClick={onClose}>‹</button><div><p className="auth-kicker">SETTINGS</p><h1>{titles[section]}</h1></div><span /></header>
    <div className="settings-content">
      {section === 'account' && <>
        <div className="settings-profile-summary"><div className="large-avatar">AM<span className="verified"><Icon name="check" size={12} /></span></div><div><h2>Alex Mendoza</h2><p>Student · Email verified</p></div><button>Edit</button></div>
        <div className="setting-group"><p>PERSONAL INFORMATION</p>
          <button className="value-setting"><span><strong>Full name</strong><small>Alex Mendoza</small></span><Icon name="chevron" size={17} /></button>
          <button className="value-setting"><span><strong>Contact number</strong><small>+63 917 123 4567</small></span><Icon name="chevron" size={17} /></button>
        </div>
      </>}
      {section === 'notifications' && <>
        <div className="setting-group"><p>NOTIFY ME ABOUT</p>
          <SettingRow title="Announcements" detail="New course announcements" checked={announcements} setChecked={() => setAnnouncements(!announcements)} />
          <SettingRow title="Deadlines" detail="Assignments and quizzes" checked={deadlines} setChecked={() => setDeadlines(!deadlines)} />
        </div>
      </>}
      {section === 'appearance' && <>
        <div className="setting-group">
          <p>THEME</p>
          <div className="choice-grid">
            {(['Light', 'Dark', 'System'] as ThemeMode[]).map(choice => (
              <button key={choice} className={theme === choice ? 'active' : ''} onClick={() => setTheme(choice)}>
                <span className={`theme-preview ${choice.toLowerCase()}`}><i /><i /></span>
                <strong>{choice}</strong>
                {theme === choice && <Icon name="check" size={13} />}
              </button>
            ))}
          </div>
        </div>
        <div className="setting-group">
          <p>TEXT SIZE</p>
          <div className="choice-grid">
            {(['Small', 'Medium', 'Large'] as FontSize[]).map(choice => (
              <button key={choice} className={fontSize === choice ? 'active' : ''} onClick={() => setFontSize(choice)}>
                <span className="theme-preview" style={{ fontSize: choice === 'Small' ? '11px' : choice === 'Large' ? '18px' : '14px', display: 'grid', placeItems: 'center', height: '100%' }}>Aa</span>
                <strong>{choice}</strong>
                {fontSize === choice && <Icon name="check" size={13} />}
              </button>
            ))}
          </div>
        </div>
      </>}
      {section === 'storage' && <>
        <div className="storage-card">
          <div>
            <span>Local App Data</span>
            <strong>{formatBytes(appStorageUsed)}</strong>
            <small>{fileCount} files uploaded</small>
          </div>
          <div className="storage-ring" style={{ borderColor: 'rgba(255,255,255,0.2)', borderTopColor: 'var(--peach)' }}>
            {fileCount}
          </div>
        </div>

        <button className="clear-cache" style={{ marginTop: '20px' }} onClick={() => {
          if(confirm("Are you sure you want to clear all locally saved files? This action cannot be undone.")) {
             Object.keys(localStorage).forEach(key => {
               if (key.startsWith('files_') || key.startsWith('file_data_')) localStorage.removeItem(key);
             });
             window.location.reload(); 
          }
        }}>
          Clear Local Cache <span style={{ fontWeight: 'normal' }}>Frees up {formatBytes(appStorageUsed)}</span>
        </button>
      </>}
      {section === 'security' && <>
        <div className="security-score"><span><Icon name="shield" size={27} /></span><div><p>YOUR ACCOUNT IS SECURE</p><h2>Security looks good</h2><small>Email verified · Password protected</small></div></div>
      </>}
      {section === 'support' && <>
        <div className="about-card"><div className="brand-lockup"><span>P</span><div><strong>PUP Iskolar</strong><small>Version 1.0.0</small></div></div><p>Made for the PUP community.</p></div>
      </>}
    </div>
  </div>;
}

function Profile({ userName, setUserName, role, setRole, userProgram, setUserProgram, userSection, setUserSection, onLogout, onDelete, theme, setTheme, fontSize, setFontSize, appStorageUsed }: { 
  userName: string, setUserName: (name: string) => void, 
  role: 'student' | 'professor', setRole: (r: 'student' | 'professor') => void,
  userProgram: string, setUserProgram: (prog: string) => void, 
  userSection: string, setUserSection: (sec: string) => void, 
  onLogout: () => void, onDelete: () => void,
  theme: ThemeMode, setTheme: (t: ThemeMode) => void,
  fontSize: FontSize, setFontSize: (f: FontSize) => void,
  appStorageUsed: number
}) {
  const [setting, setSetting] = useState<SettingSection | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [switchingRole, setSwitchingRole] = useState<'student' | 'professor' | null>(null);
  
  const [newName, setNewName] = useState(userName);
  const [newProgram, setNewProgram] = useState(userProgram);
  const [newSection, setNewSection] = useState(userSection);

  const settings = [
    ['bell', 'Notifications', 'Deadlines, messages', 'notifications'],
    ['palette', 'Appearance', `${theme} mode · ${fontSize} text`, 'appearance'],
    ['database', 'Data & storage', `${formatBytes(appStorageUsed)} used`, 'storage'],
    ['shield', 'Privacy & security', 'Biometric lock, devices', 'security'],
    ['help', 'Help & support', 'FAQ, accessibility, report a problem', 'support'],
  ] as [IconName, string, string, SettingSection][];
  
  const initials = userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  const openEditModal = () => {
    setNewName(userName);
    setNewProgram(userProgram);
    setNewSection(userSection);
    setIsEditing(true);
  };

  const handleSaveProfile = async () => {
    if (!newName.trim()) return;
    
    setUserName(newName);
    setUserProgram(newProgram);
    setUserSection(newSection);
    
    await Preferences.set({ key: 'user_name', value: newName });
    await Preferences.set({ key: 'user_program', value: newProgram });
    await Preferences.set({ key: 'user_section', value: newSection });
    
    setIsEditing(false);
  };

  const confirmRoleSwitch = async () => {
    if (!switchingRole) return;
    setRole(switchingRole);
    await Preferences.set({ key: 'user_role', value: switchingRole });
    setSwitchingRole(null);
  };

  return <div className="page profile-page">
    <PageHeader title="Profile" eyebrow="ACCOUNT" action={<button className="icon-button" onClick={() => setSetting('account')} aria-label="Account settings"><Icon name="settings" /></button>} />
    
    <section className="profile-card">
      <div className="large-avatar">{initials}<span className="verified"><Icon name="check" size={12} /></span></div>
      <h2>{userName}</h2><p>alex.mendoza@iskolarngbayan.pup.edu.ph</p>
      
      <div className="student-id">
        <span>{role === 'professor' ? 'FACULTY' : 'STUDENT'}</span>
        <strong>{role === 'professor' ? 'EMP-2023-0012' : '2023-00123-MN-0'}</strong>
      </div>
      
      <button onClick={openEditModal}>Edit profile</button>
    </section>
    
    <div className="account-details">
      <div><span>{role === 'professor' ? 'Department' : 'Program'}</span><strong>{userProgram}</strong></div>
      {role === 'student' && (
        <div><span>Section</span><strong>{userSection}</strong></div>
      )}
    </div>

    {/* NEW ROLE SWITCHER PANEL */}
    <div className="role-switcher-panel">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span className="setting-icon" style={{ flexShrink: 0, background: switchingRole ? 'var(--peach-pale)' : 'var(--sage)', color: switchingRole ? '#b5513d' : 'var(--green)' }}>
          <Icon name={role === 'student' ? 'user' : 'book'} size={20} />
        </span>
        <div>
          <strong style={{ display: 'block', fontSize: '11px', color: 'var(--ink)' }}>Current Mode: {role === 'student' ? 'Student' : 'Professor'}</strong>
          <small style={{ fontSize: '9px', color: 'var(--muted)' }}>Switch to {role === 'student' ? 'Professor' : 'Student'} mode</small>
        </div>
      </div>
      <button 
        className="switch-btn"
        onClick={() => setSwitchingRole(role === 'student' ? 'professor' : 'student')}
      >
        Switch
      </button>
    </div>
    
    <div className="settings-list"><h2>Settings</h2>{settings.map(([icon, title, desc, id]) =>
      <button key={title} onClick={() => setSetting(id)}><span className="setting-icon"><Icon name={icon} size={20} /></span><div><strong>{title}</strong><small>{desc}</small></div><Icon name="chevron" size={18} /></button>
    )}</div>
    
    <button className="logout" onClick={onLogout}><Icon name="logout" size={20} /> Log out</button>
    <button className="delete-account" onClick={onDelete}>Delete account</button>
    <p className="version">PUP Iskolar LMS · Version 1.0.0</p>
    
    {setting && <SettingsPanel 
      section={setting} 
      onClose={() => setSetting(null)} 
      theme={theme} setTheme={setTheme} 
      fontSize={fontSize} setFontSize={setFontSize} 
      appStorageUsed={appStorageUsed}
    />}

    {isEditing && (
      <div className="modal-backdrop">
        <form className="action-sheet" onSubmit={(e) => { e.preventDefault(); handleSaveProfile(); }}>
          <div className="sheet-handle" />
          <div className="action-sheet-title"><div><p className="auth-kicker">PROFILE</p><h2>Edit profile</h2></div><button type="button" onClick={() => setIsEditing(false)}>×</button></div>
          
          <label className="sheet-field">
            <span>Full name</span>
            <input autoFocus required value={newName} onChange={e => setNewName(e.target.value)} placeholder="Your name" />
          </label>
          
          {role === 'professor' ? (
            <label className="sheet-field">
              <span>Department</span>
              <input required value={newProgram} onChange={e => setNewProgram(e.target.value)} placeholder="e.g. College of Computer Studies" />
            </label>
          ) : (
            <div className="sheet-field-pair">
              <label className="sheet-field">
                <span>Program</span>
                <input required value={newProgram} onChange={e => setNewProgram(e.target.value)} placeholder="e.g. BSCS" />
              </label>
              <label className="sheet-field">
                <span>Section</span>
                <input required value={newSection} onChange={e => setNewSection(e.target.value)} placeholder="e.g. BSCS 2-1" />
              </label>
            </div>
          )}
          
          <button className="primary-auth" type="submit" style={{ marginTop: '10px' }}>Save Changes <Icon name="check" size={17} /></button>
        </form>
      </div>
    )}

    {/* ROLE SWITCH CONFIRMATION MODAL */}
    {switchingRole && (
      <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setSwitchingRole(null)}>
        <section className="confirmation-sheet" role="dialog" aria-modal="true">
          <div className="sheet-handle" />
          <span className="confirmation-icon"><Icon name="shield" size={25} /></span>
          <p className="auth-kicker">SWITCH ROLE</p>
          <h2>Switch to {switchingRole === 'professor' ? 'Professor' : 'Student'} mode?</h2>
          <p>This will change your dashboard, classes, and permissions. You can switch back at any time.</p>
          <div className="sheet-actions">
            <button className="cancel-action" onClick={() => setSwitchingRole(null)}>Cancel</button>
            <button className="confirm-action" onClick={confirmRoleSwitch}>Yes, switch</button>
          </div>
        </section>
      </div>
    )}
  </div>;
}

export default function App() {
  const [role, setRole] = useState<'student' | 'professor'>('student');
  const [page, setPage] = useState('home');
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [loggedIn, setLoggedIn] = useState(false); 
  const [userName, setUserName] = useState('Student');
  const [userProgram, setUserProgram] = useState('BS Computer Science');
  const [userSection, setUserSection] = useState('BSCS 2-1');
  const [confirmation, setConfirmation] = useState<'logout' | 'delete' | 'course' | null>(null);
  const [notice, setNotice] = useState('');
  const [addingCourse, setAddingCourse] = useState(false);
  
  const [coursesList, setCoursesList] = useState<any[]>([]);
  const [appStorageUsed, setAppStorageUsed] = useState(0);

  const [theme, setTheme] = useState<ThemeMode>('Light');
  const [fontSize, setFontSize] = useState<FontSize>('Medium');
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      const isLogged = await Preferences.get({ key: 'is_logged_in' });
      if (isLogged.value === 'true') {
        const name = await Preferences.get({ key: 'user_name' });
        const prog = await Preferences.get({ key: 'user_program' });
        const sec = await Preferences.get({ key: 'user_section' });
        
        setUserName(name.value || 'User');
        if (prog.value) setUserProgram(prog.value);
        if (sec.value) setUserSection(sec.value);
        setLoggedIn(true);
      }

      const savedTheme = await Preferences.get({ key: 'app_theme' });
      const savedFont = await Preferences.get({ key: 'app_font_size' });
      
      if (savedTheme.value === 'Light' || savedTheme.value === 'Dark' || savedTheme.value === 'System') setTheme(savedTheme.value);
      if (savedFont.value === 'Small' || savedFont.value === 'Medium' || savedFont.value === 'Large') setFontSize(savedFont.value);
      
      setSettingsLoaded(true);

      const savedRole = await Preferences.get({ key: 'user_role' });
      if (savedRole.value === 'professor' || savedRole.value === 'student') {
        setRole(savedRole.value);
      }

    };
    loadUser();

    const savedCourses = localStorage.getItem('user_courses');
    if (savedCourses) {
      setCoursesList(JSON.parse(savedCourses));
    }
  }, []);

  useEffect(() => {
    let totalBytes = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('files_')) {
        const files = JSON.parse(localStorage.getItem(key) || '[]');
        files.forEach((file: any) => { totalBytes += file.size || 0; });
      }
    }
    setAppStorageUsed(totalBytes);
  }, [loggedIn, selectedCourse]); 

  useEffect(() => {
    if (!settingsLoaded) return;
    const root = document.documentElement;
    const applyResolved = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const resolved = theme === 'System' ? (prefersDark ? 'Dark' : 'Light') : theme;
      root.setAttribute('data-theme', resolved.toLowerCase());
    };
    applyResolved();

    if (theme === 'System') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => applyResolved();
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, [theme, settingsLoaded]);

  useEffect(() => { if (settingsLoaded) Preferences.set({ key: 'app_theme', value: theme }); }, [theme, settingsLoaded]);
  useEffect(() => { if (settingsLoaded) document.documentElement.setAttribute('data-font', fontSize.toLowerCase()); }, [fontSize, settingsLoaded]);
  useEffect(() => { if (settingsLoaded) Preferences.set({ key: 'app_font_size', value: fontSize }); }, [fontSize, settingsLoaded]);

  const navigate = (next: string) => { setPage(next); setSelectedCourse(null); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  
  const signOut = async (deleted = false) => {
    setConfirmation(null);
    setLoggedIn(false);
    setPage('home');
    setSelectedCourse(null);
    await Preferences.remove({ key: 'is_logged_in' }); 
    setNotice(deleted ? 'Account deactivated.' : '');
  };

  const handleDeleteCourse = () => {
    const updated = coursesList.filter(c => c.code !== selectedCourse.code);
    setCoursesList(updated);
    localStorage.setItem('user_courses', JSON.stringify(updated));
    setConfirmation(null);
    setSelectedCourse(null);
  };

  return <main className="app-shell">
    <div className="mobile-app">
      <div className="status-bar"><span>9:41</span><div><span className="signal">▮▮▮</span><span>Wi-Fi</span><span className="battery" /></div></div>
      <div className="screen">
        {!loggedIn ? <><AuthScreen onLogin={(name, userRole) => { setUserName(name); setRole(userRole); setLoggedIn(true); setNotice(''); }} />
          {notice && <div className="deletion-notice"><Icon name="check" size={16} />{notice}</div>}</> : selectedCourse ? <CourseDetail course={selectedCourse} role={role} onBack={() => setSelectedCourse(null)} onDelete={() => setConfirmation('course')} /> : <>
          
          {page === 'home' && <Home userName={userName} role={role} courses={coursesList} onNavigate={navigate} onCourse={(course) => setSelectedCourse(course)} />}
          
          {page === 'courses' && <Courses courses={coursesList} onCourse={(course) => setSelectedCourse(course)} onAddCourse={() => setAddingCourse(true)} role={role} />}       

          {page === 'calendar' && <CalendarPage />}
          
          {page === 'profile' && <Profile 
            userName={userName} setUserName={setUserName} 
            role={role} 
            setRole={setRole} /* <--- ADD THIS LINE */
            userProgram={userProgram} setUserProgram={setUserProgram} 
            userSection={userSection} setUserSection={setUserSection} 
            onLogout={() => setConfirmation('logout')} onDelete={() => setConfirmation('delete')}
            theme={theme} setTheme={setTheme}
            fontSize={fontSize} setFontSize={setFontSize}
            appStorageUsed={appStorageUsed}
          />}

          
        </>}
      </div>
      {loggedIn && !selectedCourse && <nav className="bottom-nav">{nav.map(item =>
        <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => navigate(item.id)}>
          <span className="nav-icon"><Icon name={item.icon} size={21} /></span><small>{item.label}</small>
        </button>
      )}</nav>}
      
      {confirmation && <ConfirmationSheet type={confirmation} onClose={() => setConfirmation(null)} onConfirm={() => {
        if (confirmation === 'course') handleDeleteCourse();
        else signOut(confirmation === 'delete');
      }} />}
      
      {addingCourse && <AddCourseModal onClose={() => setAddingCourse(false)} onSave={(newCourse) => {
        const updated = [...coursesList, newCourse];
        setCoursesList(updated);
        localStorage.setItem('user_courses', JSON.stringify(updated));
        setAddingCourse(false);
      }} />}
      
    </div>
  </main>;
}