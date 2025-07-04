import React, { useEffect, useState } from 'react';

function App() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    // UPDATED: Fetch from the backend API using a relative path, which will be proxied
    fetch('/api')
      .then(res => res.text())
      .then(data => setMessage(data))
      .catch(err => console.error("Error fetching from backend:", err));
  }, []);

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', textAlign: 'center', marginTop: '50px' }}>
      <h1>FamilyFood App</h1>
      <p>Message from Backend: {message}</p>
      <p>Hello from the Frontend!</p>
    </div>
  );
}

export default App;