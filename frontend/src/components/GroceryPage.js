import React, { useState, useEffect } from 'react';
import { useFamily } from '../context/FamilyContext';
import './GroceryPage.css';

const GroceryPage = () => {
  const { currentFamily } = useFamily();
  const [groceryList, setGroceryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentFamily) {
      fetchGroceryList();
    }
  }, [currentFamily]);

  const fetchGroceryList = async () => {
    try {
      setLoading(true);
      // This would be replaced with actual API call
      // const response = await axios.get(`/api/families/${currentFamily._id}/grocery`);
      // setGroceryList(response.data);
      
      // Placeholder data for now
      setGroceryList([
        {
          _id: '1',
          name: 'Milk',
          amount: 2,
          unit: 'L',
          category: 'Dairy',
          priority: 'high',
          addedBy: 'Mom'
        },
        {
          _id: '2',
          name: 'Bread',
          amount: 1,
          unit: 'loaf',
          category: 'Bakery',
          priority: 'medium',
          addedBy: 'Dad'
        },
        {
          _id: '3',
          name: 'Apples',
          amount: 6,
          unit: 'pieces',
          category: 'Fruits',
          priority: 'low',
          addedBy: 'Mom'
        }
      ]);
    } catch (error) {
      setError('Failed to load grocery list');
      console.error('Error fetching grocery list:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleItemComplete = (itemId) => {
    setGroceryList(prev => 
      prev.map(item => 
        item._id === itemId 
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  if (loading) {
    return (
      <div className="grocery-loading">
        <div className="loading-spinner"></div>
        <p>Loading grocery list...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="grocery-error">
        <p>{error}</p>
        <button onClick={fetchGroceryList}>Try Again</button>
      </div>
    );
  }

  const completedItems = groceryList.filter(item => item.completed);
  const pendingItems = groceryList.filter(item => !item.completed);

  return (
    <div className="grocery-page">
      <div className="grocery-header">
        <h1>Grocery List</h1>
        <button className="add-item-btn">+ Add Item</button>
      </div>

      <div className="grocery-filters">
        <select className="filter-select">
          <option value="">All Categories</option>
          <option value="Dairy">Dairy</option>
          <option value="Bakery">Bakery</option>
          <option value="Fruits">Fruits</option>
          <option value="Vegetables">Vegetables</option>
          <option value="Meat">Meat</option>
          <option value="Pantry">Pantry</option>
        </select>
        
        <input
          type="text"
          placeholder="Search items..."
          className="search-input"
        />
      </div>

      <div className="grocery-content">
        {/* Pending Items */}
        <div className="grocery-section">
          <h2>To Buy ({pendingItems.length})</h2>
          <div className="grocery-list">
            {pendingItems.length === 0 ? (
              <div className="no-items">
                <p>No items to buy!</p>
              </div>
            ) : (
              pendingItems.map((item) => (
                <div key={item._id} className="grocery-item">
                  <div className="item-checkbox">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => toggleItemComplete(item._id)}
                    />
                  </div>
                  <div className="item-info">
                    <h3 className="item-name">{item.name}</h3>
                    <div className="item-details">
                      <span className="item-amount">{item.amount} {item.unit}</span>
                      <span className="item-category">{item.category}</span>
                      <span className="item-priority priority-{item.priority}">{item.priority}</span>
                    </div>
                    <div className="item-added-by">Added by {item.addedBy}</div>
                  </div>
                  <div className="item-actions">
                    <button className="edit-item-btn">Edit</button>
                    <button className="remove-item-btn">Remove</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Completed Items */}
        {completedItems.length > 0 && (
          <div className="grocery-section completed-section">
            <h2>Completed ({completedItems.length})</h2>
            <div className="grocery-list completed-list">
              {completedItems.map((item) => (
                <div key={item._id} className="grocery-item completed">
                  <div className="item-checkbox">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => toggleItemComplete(item._id)}
                    />
                  </div>
                  <div className="item-info">
                    <h3 className="item-name">{item.name}</h3>
                    <div className="item-details">
                      <span className="item-amount">{item.amount} {item.unit}</span>
                      <span className="item-category">{item.category}</span>
                    </div>
                  </div>
                  <div className="item-actions">
                    <button className="remove-item-btn">Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GroceryPage; 