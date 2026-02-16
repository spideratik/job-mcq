import React, { useState, useEffect } from 'react';
import questionsData from './data/master_bank.json';

// --- Interface definition ---
interface Question {
  SL: number;
  Topic: string;
  Question: string;
  "Option A": string;
  "Option B": string;
  "Option C": string;
  "Option D": string;
  "Correct Answer": string;
  Description: string;
}

function App() {
  // --- States ---
  const [isStarted, setIsStarted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [limit, setLimit] = useState<number>(10);
  const [minutes, setMinutes] = useState<number>(10);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [selectedQuestions, setSelectedQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [score, setScore] = useState(0);

  // --- FORCE BACKGROUND THEME ---
useEffect(() => {
  // This applies the background to the entire browser window
  document.body.style.margin = "0";
  document.body.style.padding = "0";
  document.body.style.background = "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)";
  document.body.style.backgroundAttachment = "fixed";
  document.body.style.fontFamily = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
}, []);
  // --- Logic: Start Exam ---
  const startExam = () => {
    const data = questionsData as Question[];
    const shuffled = [...data].sort(() => 0.5 - Math.random());
    setSelectedQuestions(shuffled.slice(0, limit));
    
    setScore(0);
    setUserAnswers({});
    setTimeLeft(minutes * 60);
    setIsStarted(true);
    setShowResults(false);
  };

  // --- Logic: Timer ---
  useEffect(() => {
    if (isStarted && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && isStarted) {
      handleScore(); // Auto-submit when time is up
    }
  }, [isStarted, timeLeft]);

  // --- Logic: Calculate Score ---
  const handleScore = () => {
    let currentScore = 0;
    selectedQuestions.forEach((q) => {
      if (userAnswers[q.SL] === q["Correct Answer"]) {
        currentScore++;
      }
    });
    setScore(currentScore);
    setIsStarted(false);
    setShowResults(true);
    window.scrollTo(0, 0); // Scroll to top to see results
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // --- 1. SETUP INTERFACE ---
  if (!isStarted && !showResults) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'Arial' }}>
        <h1>Electric MCQ Portal</h1>
        <p>তুমি কতগুলো প্রশ্ন তৈরি করতে চাও?</p>
        <input type="number" value={limit} onChange={(e) => setLimit(Number(e.target.value))} style={inputStyle} />
        <p>তোমার কত সময় দরকার? (মিনিট)</p>
        <input type="number" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} style={inputStyle} />
        <br /><br />
        <button onClick={startExam} style={btnStartStyle}>পরীক্ষা শুরু করো</button>
      </div>
    );
  }

  // --- 2. RESULTS INTERFACE ---
  if (showResults) {
    return (
      <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', fontFamily: 'Arial' }}>
        <div style={resultSummaryStyle}>
          <h1>পরীক্ষার ফলাফল</h1>
          <h2 style={{ color: '#28a745' }}>তোমার স্কোর: {score} / {selectedQuestions.length}</h2>
          <button onClick={() => setShowResults(false)} style={btnStartStyle}>আবার চেষ্টা করো</button>
        </div>

        <h3>প্রশ্নের উত্তর বিশ্লেষণ (Review):</h3>
        {selectedQuestions.map((q, index) => {
          const isCorrect = userAnswers[q.SL] === q["Correct Answer"];
          return (
            <div key={q.SL} style={{ ...questionBoxStyle, borderLeft: isCorrect ? '10px solid #28a745' : '10px solid #dc3545' }}>
              <p><strong>{index + 1}. {q.Question}</strong></p>
              <p style={{ color: isCorrect ? '#28a745' : '#dc3545' }}>
                তোমার উত্তর: {userAnswers[q.SL] || "উত্তর দাওনি"} {isCorrect ? '✅' : '❌'}
              </p>
              {!isCorrect && (
                <div style={explanationStyle}>
                  <p><strong>সঠিক উত্তর:</strong> {q["Correct Answer"]} - {q[`Option ${q["Correct Answer"]}` as keyof Question]}</p>
                  <p><strong>ব্যাখ্যা:</strong> {q.Description}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // --- 3. EXAM INTERFACE ---
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', fontFamily: 'Arial' }}>
      <div style={timerHeaderStyle}>
        <h2 style={{ margin: 0 }}>সময় বাকি: {formatTime(timeLeft)}</h2>
      </div>

      {selectedQuestions.map((q, index) => (
        <div key={q.SL} style={questionBoxStyle}>
          <p><strong>{index + 1}. {q.Question}</strong></p>
          <div style={{ display: 'grid', gap: '10px' }}>
            {['A', 'B', 'C', 'D'].map((opt) => (
              <label key={opt} style={optionLabelStyle}>
                <input 
                  type="radio" 
                  name={`q-${q.SL}`} 
                  checked={userAnswers[q.SL] === opt}
                  onChange={() => setUserAnswers({ ...userAnswers, [q.SL]: opt })} 
                /> {q[`Option ${opt}` as keyof Question]}
              </label>
            ))}
          </div>
        </div>
      ))}
      <button onClick={handleScore} style={btnSubmitStyle}>পরীক্ষা জমা দাও (Submit)</button>
    </div>
  );
}

// --- Theme Styles ---
const pageBackgroundStyle: React.CSSProperties = {
  minHeight: '100vh',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', // Deep Blue-Purple Gradient
  padding: '20px',
  fontFamily: 'Arial, sans-serif'
};

const containerStyle: React.CSSProperties = {
  maxWidth: '850px',
  margin: '0 auto',
};

const cardStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.9)',
  padding: '30px',
  borderRadius: '15px',
  boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
  marginTop: '20px'
};

const headerStyle = { color: 'white', textShadow: '2px 2px 4px rgba(0,0,0,0.3)' };

const questionBoxStyle: React.CSSProperties = { 
  background: 'rgba(255, 255, 255, 0.95)', 
  padding: '20px', 
  margin: '20px 0', 
  borderRadius: '10px', 
  boxShadow: '0 4px 6px rgba(0,0,0,0.1)' 
};

const timerHeaderStyle: React.CSSProperties = { 
  position: 'sticky', 
  top: '10px', 
  backgroundColor: '#fff', 
  color: '#dc3545', 
  padding: '15px', 
  borderRadius: '10px', 
  textAlign: 'center', 
  zIndex: 100, 
  boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
  border: '2px solid #dc3545'
};

const inputStyle = { padding: '10px', width: '120px', fontSize: '16px', borderRadius: '8px', border: '1px solid #ddd', textAlign: 'center' as const };
const btnStartStyle = { padding: '12px 40px', fontSize: '18px', backgroundColor: '#00c853', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '30px', fontWeight: 'bold' };
const btnSubmitStyle = { width: '100%', padding: '15px', fontSize: '18px', backgroundColor: '#3f51b5', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' };
const optionLabelStyle = { padding: '12px', background: '#f1f3f9', borderRadius: '8px', cursor: 'pointer', display: 'block', transition: '0.3s' };
const resultSummaryStyle: React.CSSProperties = { textAlign: 'center', background: '#fff', padding: '30px', borderRadius: '15px', marginBottom: '30px' };
const explanationStyle: React.CSSProperties = { background: '#fff3cd', padding: '15px', marginTop: '10px', borderRadius: '8px', borderLeft: '5px solid #ffc107', fontSize: '14px' };

export default App;