import React, { useState } from 'react';
import { useFamily } from '../context/FamilyContext';
import './NoFamilyPage.css';

const NoFamilyPage = () => {
  const { createFamily, joinFamily } = useFamily();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [formData, setFormData] = useState({
    familyName: '',
    familyCode: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleCreateFamily = async (e) => {
    e.preventDefault();
    if (!formData.familyName.trim()) {
      setError('Please enter a family name');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await createFamily({ name: formData.familyName.trim() });
      setShowCreateForm(false);
      setFormData({ familyName: '', familyCode: '' });
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create family');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinFamily = async (e) => {
    e.preventDefault();
    if (!formData.familyCode.trim()) {
      setError('Please enter a family code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await joinFamily(formData.familyCode.trim());
      setShowJoinForm(false);
      setFormData({ familyName: '', familyCode: '' });
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to join family');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="no-family-container">
      <div className="no-family-content">
        <div className="no-family-icon">🏠</div>
        <h1 className="no-family-title">Welcome to FamilyFood!</h1>
        <p className="no-family-message">
          You're not in a family yet. Either create a new one or enter a code to join an existing one.
        </p>

        <div className="no-family-actions">
          <button
            className="action-button create-button"
            onClick={() => {
              setShowCreateForm(true);
              setShowJoinForm(false);
              setError('');
            }}
          >
            Create New Family
          </button>
          
          <button
            className="action-button join-button"
            onClick={() => {
              setShowJoinForm(true);
              setShowCreateForm(false);
              setError('');
            }}
          >
            Join Existing Family
          </button>
        </div>

        {/* Create Family Form */}
        {showCreateForm && (
          <div className="form-overlay">
            <div className="form-modal">
              <h2>Create New Family</h2>
              <form onSubmit={handleCreateFamily}>
                <div className="form-group">
                  <label htmlFor="familyName">Family Name</label>
                  <input
                    type="text"
                    id="familyName"
                    name="familyName"
                    value={formData.familyName}
                    onChange={handleInputChange}
                    placeholder="Enter family name"
                    disabled={loading}
                  />
                </div>
                
                {error && <div className="error-message">{error}</div>}
                
                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={() => {
                      setShowCreateForm(false);
                      setError('');
                      setFormData({ familyName: '', familyCode: '' });
                    }}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="submit-button"
                    disabled={loading}
                  >
                    {loading ? 'Creating...' : 'Create Family'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Join Family Form */}
        {showJoinForm && (
          <div className="form-overlay">
            <div className="form-modal">
              <h2>Join Existing Family</h2>
              <form onSubmit={handleJoinFamily}>
                <div className="form-group">
                  <label htmlFor="familyCode">Family Code</label>
                  <input
                    type="text"
                    id="familyCode"
                    name="familyCode"
                    value={formData.familyCode}
                    onChange={handleInputChange}
                    placeholder="Enter family code"
                    disabled={loading}
                  />
                </div>
                
                {error && <div className="error-message">{error}</div>}
                
                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={() => {
                      setShowJoinForm(false);
                      setError('');
                      setFormData({ familyName: '', familyCode: '' });
                    }}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="submit-button"
                    disabled={loading}
                  >
                    {loading ? 'Joining...' : 'Join Family'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NoFamilyPage; 