import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const FamilyContext = createContext();

export const useFamily = () => {
  const context = useContext(FamilyContext);
  if (!context) {
    throw new Error('useFamily must be used within a FamilyProvider');
  }
  return context;
};

export const FamilyProvider = ({ children }) => {
  const [currentFamily, setCurrentFamily] = useState(null);
  const [userFamilies, setUserFamilies] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, token } = useAuth();

  // Fetch user's families when authenticated
  useEffect(() => {
    if (isAuthenticated && token) {
      fetchUserFamilies();
    } else {
      setUserFamilies([]);
      setCurrentFamily(null);
      setLoading(false);
    }
  }, [isAuthenticated, token]);

  const fetchUserFamilies = async () => {
    try {
      setLoading(true);
      console.log('Fetching user families...');
      const response = await axios.get('/api/families/user');
      console.log('User families response:', response.data);
      setUserFamilies(response.data);
      
      // Set current family to the first one if available
      if (response.data.length > 0 && !currentFamily) {
        setCurrentFamily(response.data[0]);
      }
    } catch (error) {
      console.error('Error fetching user families:', error);
      console.error('Error response:', error.response?.data);
      setUserFamilies([]);
    } finally {
      setLoading(false);
    }
  };

  const createFamily = async (familyData) => {
    try {
      console.log('Creating family with data:', familyData);
      const response = await axios.post('/api/families', familyData);
      console.log('Create family response:', response.data);
      const newFamily = response.data;
      setUserFamilies(prev => [...prev, newFamily]);
      setCurrentFamily(newFamily);
      return newFamily;
    } catch (error) {
      console.error('Error creating family:', error);
      console.error('Error response:', error.response?.data);
      throw error;
    }
  };

  const joinFamily = async (familyCode) => {
    try {
      console.log('Joining family with code:', familyCode);
      const response = await axios.post('/api/families/join', { familyCode });
      console.log('Join family response:', response.data);
      const joinedFamily = response.data;
      setUserFamilies(prev => [...prev, joinedFamily]);
      setCurrentFamily(joinedFamily);
      return joinedFamily;
    } catch (error) {
      console.error('Error joining family:', error);
      console.error('Error response:', error.response?.data);
      throw error;
    }
  };

  const switchFamily = (family) => {
    setCurrentFamily(family);
  };

  const value = {
    currentFamily,
    userFamilies,
    loading,
    createFamily,
    joinFamily,
    switchFamily,
    fetchUserFamilies
  };

  return (
    <FamilyContext.Provider value={value}>
      {children}
    </FamilyContext.Provider>
  );
}; 