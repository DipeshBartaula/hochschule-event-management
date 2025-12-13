const API_URL = import.meta.env.VITE_API_BASE_URL || 'https://gdsd-project-group-3.onrender.com';

export const generateEventBanner = async (eventName, category, description) => {
  try {
    const response = await fetch(`${API_URL}/events/generate-banner`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ eventName, category, description }),
    });

    if (!response.ok) {
      throw new Error(`AI generation failed: ${response.statusText}`);
    }

    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error('Error generating banner:', error);
    throw error;
  }
};
