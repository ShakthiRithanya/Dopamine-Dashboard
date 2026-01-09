import React from 'react';
import { createRoot } from 'react-dom/client';

const App = () => {
    return (
        <div style={{ padding: '24px', fontFamily: 'sans-serif' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Settings</h1>
            <p>Manage your dopamine sites here.</p>
        </div>
    );
};

const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(<App />);
}
