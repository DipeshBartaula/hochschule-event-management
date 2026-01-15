import React, { createContext, useContext, useState } from "react";
import {getEventReviews,addReview } from "../lib/api";

const ReviewContext = createContext();

export const ReviewProvider = ({ children }) => {
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(null);
  const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

  const loadReviews = async (eventId) => {
    setLoading(true);
    try {
      const data = await getEventReviews(eventId);
      setReviews(data.reviews);
      setAvgRating(data.averageRating);
    } finally {
      setLoading(false);
    }
  };

  const createReview = async (payload) => {
      console.log("Sending review:", payload);

    const review = await addReview(payload);
      console.log("Backend returned:", review);

    setReviews(prev => [review, ...prev]);
  };

  return (
    <ReviewContext.Provider value={{
      reviews,
      avgRating,
      loading,
      loadReviews,
      createReview
    }}>
      {children}
    </ReviewContext.Provider>
  );
};

export const useReviews = () => useContext(ReviewContext);
