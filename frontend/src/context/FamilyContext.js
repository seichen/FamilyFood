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
      fetchCurrentFamily();
    } else {
      setUserFamilies([]);
      setCurrentFamily(null);
      setLoading(false);
    }
  }, [isAuthenticated, token]);

  const fetchUserFamilies = async () => {
    try {
      console.log('Fetching user families...');
      const response = await axios.get('/api/families/user');
      console.log('User families response:', response.data);
      setUserFamilies(response.data);
    } catch (error) {
      console.error('Error fetching user families:', error);
      console.error('Error response:', error.response?.data);
      setUserFamilies([]);
    }
  };

  const fetchCurrentFamily = async () => {
    try {
      setLoading(true);
      console.log('Fetching current family...');
      const response = await axios.get('/api/families/current');
      console.log('Current family response:', response.data);
      setCurrentFamily(response.data);
    } catch (error) {
      console.error('Error fetching current family:', error);
      console.error('Error response:', error.response?.data);
      setCurrentFamily(null);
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

  const joinFamily = async (familyCode, relation) => {
    try {
      console.log('Joining family with code:', familyCode);
      const response = await axios.post('/api/families/join', { familyCode, relation });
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

  const switchFamily = async (family) => {
    try {
      console.log('Switching to family:', family._id);
      // Update the user's lastFamilyVisited by making a request to the backend
      await axios.post(`/api/families/${family._id}/set-current`);
      setCurrentFamily(family);
    } catch (error) {
      console.error('Error switching family:', error);
      // Still update the local state even if the backend call fails
      setCurrentFamily(family);
    }
  };

  const value = {
    currentFamily,
    userFamilies,
    loading,
    createFamily,
    joinFamily,
    switchFamily,
    fetchUserFamilies,
    fetchCurrentFamily
  };

  return (
    <FamilyContext.Provider value={value}>
      {children}
    </FamilyContext.Provider>
  );
}; 