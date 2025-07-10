import React from 'react';
import './CalendarPage.css';

const CalendarPage = () => {
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mealTypes = ['Breakfast', 'Lunch', 'Dinner'];

  return (
    <div className="calendar-page">
      <div className="calendar-header">
        <h1>Weekly Calendar</h1>
        <button className="add-meal-btn">+ Add Meal</button>
      </div>

      <div className="calendar-container">
        <div className="calendar-grid">
          {/* Header row with days */}
          <div className="calendar-header-row">
            <div className="time-column-header"></div>
            {daysOfWeek.map(day => (
              <div key={day} className="day-header">
                <h3>{day}</h3>
                <span className="date">Dec 16</span>
              </div>
            ))}
          </div>

          {/* Meal rows */}
          {mealTypes.map(mealType => (
            <div key={mealType} className="meal-row">
              <div className="meal-type-label">{mealType}</div>
              {daysOfWeek.map(day => (
                <div key={`${day}-${mealType}`} className="meal-slot">
                  <div className="meal-card">
                    <h4>Spaghetti Carbonara</h4>
                    <p>Mom's recipe</p>
                    <div className="meal-actions">
                      <button className="edit-meal-btn">Edit</button>
                      <button className="remove-meal-btn">×</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CalendarPage; 