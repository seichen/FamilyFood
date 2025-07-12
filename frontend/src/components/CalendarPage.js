import React, { useState, useEffect } from 'react';
import { useFamily } from '../context/FamilyContext';
import { useAuth } from '../context/AuthContext';
import RecipeSearchModal from './RecipeSearchModal';
import './CalendarPage.css';

const CalendarPage = () => {
  const { currentFamily } = useFamily();
  const { token } = useAuth();
  const [scheduledRecipes, setScheduledRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mealTypes = ['Breakfast', 'Lunch', 'Dinner'];

  // Get current week dates
  const getCurrentWeekDates = () => {
    const today = new Date();
    const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay; // Adjust for Monday start
    
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);
    
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      weekDates.push(date);
    }
    
    return weekDates;
  };

  const weekDates = getCurrentWeekDates();

  useEffect(() => {
    if (currentFamily) {
      fetchScheduledRecipes();
    }
  }, [currentFamily]);

  const fetchScheduledRecipes = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`/api/families/${currentFamily._id}/scheduledRecipes`, {
        credentials: 'include',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error('Failed to fetch scheduled recipes');
      const data = await response.json();
      setScheduledRecipes(data);
    } catch (error) {
      setError('Failed to load scheduled recipes');
      console.error('Error fetching scheduled recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRecipe = (day, mealType) => {
    setSelectedSlot({ day, mealType });
    setIsModalOpen(true);
  };

  const handleRecipeSelected = async (recipeId) => {
    try {
      const response = await fetch(`/api/families/${currentFamily._id}/scheduledRecipes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        credentials: 'include',
        body: JSON.stringify({
          recipe: recipeId,
          weekday: selectedSlot.day,
          meal: selectedSlot.mealType
        })
      });
      
      if (!response.ok) throw new Error('Failed to schedule recipe');
      
      fetchScheduledRecipes();
      setIsModalOpen(false);
      setSelectedSlot(null);
    } catch (error) {
      setError('Failed to schedule recipe');
      console.error('Error scheduling recipe:', error);
    }
  };

  const handleRemoveRecipe = async (day, mealType) => {
    try {
      const recipeToRemove = scheduledRecipes.find(
        sr => sr.weekday === day && sr.meal === mealType
      );
      
      if (!recipeToRemove) return;

      const response = await fetch(`/api/families/${currentFamily._id}/scheduledRecipes/${recipeToRemove.recipe._id}`, {
        method: 'DELETE',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        credentials: 'include',
      });
      
      if (!response.ok) throw new Error('Failed to remove scheduled recipe');
      
      fetchScheduledRecipes();
    } catch (error) {
      setError('Failed to remove recipe');
      console.error('Error removing recipe:', error);
    }
  };

  const getRecipeForSlot = (day, mealType) => {
    return scheduledRecipes.find(
      sr => sr.weekday === day && sr.meal === mealType
    );
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="calendar-loading">
        <div className="loading-spinner"></div>
        <p>Loading calendar...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="calendar-error">
        <p>{error}</p>
        <button onClick={fetchScheduledRecipes}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="calendar-page">
      <div className="calendar-header">
        <h1>Weekly Calendar</h1>
      </div>

      <div className="calendar-container">
        <div className="calendar-grid">
          {/* Header row with days */}
          <div className="calendar-header-row">
            <div className="time-column-header"></div>
            {daysOfWeek.map((day, index) => (
              <div key={day} className="day-header">
                <h3>{day}</h3>
                <span className="date">{formatDate(weekDates[index])}</span>
              </div>
            ))}
          </div>

          {/* Meal rows */}
          {mealTypes.map(mealType => (
            <div key={mealType} className="meal-row">
              <div className="meal-type-label">{mealType}</div>
              {daysOfWeek.map(day => {
                const scheduledRecipe = getRecipeForSlot(day, mealType);
                return (
                  <div key={`${day}-${mealType}`} className="meal-slot">
                    {scheduledRecipe ? (
                      <div className="meal-card">
                        <h4>{scheduledRecipe.recipe?.name || 'Unknown Recipe'}</h4>
                        <p>{scheduledRecipe.recipe?.creatorId?.name || 'Unknown'}</p>
                        <div className="meal-actions">
                          <button 
                            className="remove-meal-btn"
                            onClick={() => handleRemoveRecipe(day, mealType)}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="meal-slot-empty">
                        <button 
                          className="add-meal-slot-btn"
                          onClick={() => handleAddRecipe(day, mealType)}
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <RecipeSearchModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedSlot(null);
        }}
        onRecipeAdded={handleRecipeSelected}
        title={`Add Recipe to ${selectedSlot?.day} ${selectedSlot?.mealType}`}
      />
    </div>
  );
};

export default CalendarPage; 