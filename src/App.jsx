import { useState, useEffect, useMemo, useRef } from 'react';
import Confetti from 'react-confetti';
import './App.css';

const CATEGORIES = {
  Work: { color: '#3b82f6' },
  Personal: { color: '#ec4899' },
  Health: { color: '#10b981' },
  Other: { color: '#8b5cf6' }
};

function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('todo-dashboard');
    if (saved) return JSON.parse(saved);
    return [
      { id: 1, text: 'Review quarterly architecture designs', category: 'Work', completed: false },
      { id: 2, text: 'Morning workout session', category: 'Health', completed: true },
      { id: 3, text: 'Buy groceries for the week', category: 'Personal', completed: false },
    ];
  });
  
  const [inputValue, setInputValue] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Work');
  const [filter, setFilter] = useState('all'); 
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  const mainInputRef = useRef(null);

  useEffect(() => {
    const handleResize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    localStorage.setItem('todo-dashboard', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (mainInputRef.current) mainInputRef.current.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;
  const progressPercent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  useEffect(() => {
    if (progressPercent === 100 && totalCount > 0) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 5000);
      return () => clearTimeout(timer);
    } else {
      setShowConfetti(false);
    }
  }, [progressPercent, totalCount]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning,';
    if (hour < 18) return 'Good Afternoon,';
    return 'Good Evening,';
  };

  const getFormattedDate = () => {
    return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    const newTask = {
      id: Date.now(),
      text: inputValue.trim(),
      category: selectedCategory,
      completed: false
    };
    
    setTasks([newTask, ...tasks]);
    setInputValue('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const filteredTasks = useMemo(() => {
    if (filter === 'active') return tasks.filter(t => !t.completed);
    if (filter === 'completed') return tasks.filter(t => t.completed);
    return tasks;
  }, [tasks, filter]);

  const dashArray = 251.2; // 2 * pi * r (r=40)
  const dashOffset = dashArray - (dashArray * progressPercent) / 100;

  return (
    <>
      {showConfetti && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1000, pointerEvents: 'none' }}>
          <Confetti width={windowSize.width} height={windowSize.height} recycle={false} numberOfPieces={600} gravity={0.2} />
        </div>
      )}
      
      <div className="dashboard-layout">
        
        <aside className="sidebar">
          <div className="logo">TaskFlow.</div>
          <ul className="nav-menu">
            <li className={`nav-item ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
              Dashboard
            </li>
            <li className={`nav-item ${filter === 'active' ? 'active' : ''}`} onClick={() => setFilter('active')}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              Active Tasks
            </li>
            <li className={`nav-item ${filter === 'completed' ? 'active' : ''}`} onClick={() => setFilter('completed')}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
              Completed
            </li>
          </ul>
        </aside>

        <main className="main-content">
          <section className="header-section">
            <div className="greeting">
              <h1>{getGreeting()}</h1>
              <p className="date-text">Today is {getFormattedDate()}</p>
            </div>
            
            <div className="progress-widget">
              <div className="widget-text">
                <h3>Daily Progress</h3>
                <p>{completedCount} of {totalCount} tasks done</p>
              </div>
              <svg viewBox="0 0 100 100" className="circular-chart" width="70" height="70">
                <path className="circle-bg" d="M50,10 a 40,40 0 1,0 0,80 a 40,40 0 1,0 0,-80" />
                <path className="circle" stroke="url(#gradient)" strokeDasharray={`${dashArray}`} strokeDashoffset={`${dashOffset}`} d="M50,10 a 40,40 0 1,0 0,80 a 40,40 0 1,0 0,-80" />
                <text x="50" y="55" className="percentage">{progressPercent}%</text>
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </section>

          <form className="add-task-container" onSubmit={addTask}>
            <input 
              ref={mainInputRef}
              type="text" 
              className="main-input" 
              placeholder="What needs to be done? (Ctrl+Enter)" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <select 
              className="category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {Object.keys(CATEGORIES).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <button type="submit" className="submit-btn">Create Task</button>
          </form>

          <div className="tasks-grid">
            {filteredTasks.map((task, index) => (
              <div 
                key={task.id} 
                className={`task-card ${task.completed ? 'completed' : ''}`}
                style={{ 
                  '--cat-color': CATEGORIES[task.category]?.color || '#fff',
                  animationDelay: `${index * 0.05}s`
                }}
              >
                <div className="card-header">
                  <span className="cat-badge">{task.category}</span>
                  <button className="delete-btn" onClick={() => deleteTask(task.id)} title="Delete Task">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                  </button>
                </div>
                
                <h3 className="task-title">{task.text}</h3>
                
                <div className="card-footer">
                  <label className="checkbox-custom">
                    <input 
                      type="checkbox" 
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                    />
                    <span className="checkmark"></span>
                    {task.completed ? 'Done' : 'Mark complete'}
                  </label>
                </div>
              </div>
            ))}
          </div>

        </main>
      </div>
    </>
  );
}

export default App;
