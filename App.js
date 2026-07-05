import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import HomeScreen from './src/screens/HomeScreen';
import ResultScreen from './src/screens/ResultScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import { saveScan } from './src/services/storage';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [resultData, setResultData] = useState(null);
  const [imageUri, setImageUri] = useState(null);

  const handleResult = async (data, uri) => {
    setResultData(data);
    setImageUri(uri);
    setScreen('result');
    try {
      await saveScan(data, uri);
    } catch (e) {
      console.warn('Could not save scan to history', e);
    }
  };

  const handleBack = () => {
    setScreen('home');
    setResultData(null);
    setImageUri(null);
  };

  const handleOpenHistory = () => setScreen('history');

  const handleSelectHistoryItem = (item) => {
    setResultData(item.data);
    setImageUri(item.imageUri);
    setScreen('result');
  };

  return (
    <>
      <StatusBar style="dark" />
      {screen === 'home' && (
        <HomeScreen onResult={handleResult} onOpenHistory={handleOpenHistory} />
      )}
      {screen === 'result' && (
        <ResultScreen data={resultData} imageUri={imageUri} onBack={handleBack} />
      )}
      {screen === 'history' && (
        <HistoryScreen onSelect={handleSelectHistoryItem} onBack={handleBack} />
      )}
    </>
  );
}
