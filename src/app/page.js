'use client';

import { useState } from 'react';
import Head from 'next/head';

export default function Dashboard() {
  const [keyword, setKeyword] = useState('');
  const [paaQuestions, setPaaQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [feedbacks, setFeedbacks] = useState({});
  const [correctingIndex, setCorrectingIndex] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!keyword.trim()) return;

    setLoading(true);
    setError('');
    setPaaQuestions([]);
    setFeedbacks({});
    setCorrectingIndex(null);

    try {
      const paaResponse = await fetch('/api/router', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: keyword }),
      });

      if (!paaResponse.ok) throw new Error('Failed to fetch PAA questions');

      const { data } = await paaResponse.json();
      if (!data || data.length === 0) {
        setError('No "People Also Ask" questions found for this keyword.');
        return;
      }

      setPaaQuestions(data);

    } catch (err) {
      console.error(err);
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCorrection = (index) => {
    setCorrectingIndex(index);
  };

  const handleFeedbackChange = (index, value) => {
    setFeedbacks(prev => ({ ...prev, [index]: value }));
  };

  const submitCorrection = async (index) => {
    const feedback = feedbacks[index];
    if (!feedback || !feedback.trim()) {
      alert('Please provide feedback before submitting.');
      return;
    }

    try {
      const res = await fetch('/api/correction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: paaQuestions[index].question, feedback }),
      });
      const data = await res.json();

      setPaaQuestions(prev => {
        const newArr = [...prev];
        newArr[index].answer = data.answer;
        return newArr;
      });

      setFeedbacks(prev => ({ ...prev, [index]: '' }));
      setCorrectingIndex(null);
    } catch (err) {
      console.error(err);
      alert('Failed to regenerate answer. Please try again.');
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: 'auto', fontFamily: 'sans-serif' }}>
      <Head>
        <title>Next.js PAA Dashboard</title>
      </Head>

      <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>PAA Dashboard</h1>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Enter a keyword..."
          style={{ flexGrow: 1, padding: '0.5rem', fontSize: '1rem' }}
        />
        <button type="submit" disabled={loading} style={{ padding: '0.5rem 1rem', fontSize: '1rem', cursor: 'pointer' }}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}

      {paaQuestions.length > 0 && (
        <div style={{ borderTop: '1px solid #ccc', paddingTop: '1rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>People Also Ask for "{keyword}"</h2>
          {paaQuestions.map((paa, index) => (
            <div key={index} style={{ marginBottom: '1.5rem', padding: '1rem', border: '1px solid #eee', borderRadius: '8px' }}>
              <h3 style={{ marginTop: 0 }}>Q: {paa.question}</h3>
              <p><strong>A:</strong> {paa.answer}</p>

              {correctingIndex === index ? (
                <>
                  <textarea
                    placeholder="Feedback: what's wrong or needs improvement?"
                    value={feedbacks[index] || ''}
                    onChange={(e) => handleFeedbackChange(index, e.target.value)}
                    rows={3}
                    style={{ width: '100%', marginTop: '0.5rem' }}
                  />
                  <button
                    onClick={() => submitCorrection(index)}
                    style={{ marginTop: '0.5rem', padding: '0.4rem 0.8rem', cursor: 'pointer' }}
                  >
                    Submit Feedback
                  </button>
                </>
              ) : (
                <button
                  onClick={() => handleCorrection(index)}
                  style={{ marginTop: '0.5rem', padding: '0.4rem 0.8rem', cursor: 'pointer' }}
                >
                  Request Correction
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
