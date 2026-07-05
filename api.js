import axios from 'axios';

// IMPORTANT: When testing on a real phone with Expo Go, "localhost" refers to
// the phone itself, not your computer. Replace this with your computer's
// LAN IP address, e.g. 'http://192.168.1.15:4000'. You can find your IP with
// `ipconfig` (Windows) or `ifconfig` / `ipconfig getifaddr en0` (Mac).
const API_BASE_URL = 'http://192.168.1.100:4000';

export async function analyzeImage(imageUri) {
  const formData = new FormData();
  formData.append('image', {
    uri: imageUri,
    name: 'machine.jpg',
    type: 'image/jpeg',
  });

  const response = await axios.post(`${API_BASE_URL}/api/analyze`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000,
  });

  return response.data;
}
