import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

const App = () => {
    const [score, setScore] = useState(0); // Placeholder state

    return (
        <div style={{ width: '300px', padding: '16px', fontFamily: 'sans-serif' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Dopamine Score</h2>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#6366f1' }}>{score}</div>
            <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#4b5563' }}>Tracking Active</p>
        </div>
    );
};

const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(<App />);
}
