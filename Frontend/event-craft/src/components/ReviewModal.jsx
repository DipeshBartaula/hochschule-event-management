import React, { useState } from "react";
import { FaStar, FaTimes, FaSpinner } from "react-icons/fa";
import Swal from "sweetalert2";
import { useReviews } from "../context/ReviewContext";

const ReviewModal = ({ eventId, user, onClose }) => {
  const { createReview } = useReviews();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0); // For star hover effect
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  // Dynamic label based on star count
  const getRatingLabel = () => {
    switch (hover || rating) {
      case 1: return "Terrible";
      case 2: return "Bad";
      case 3: return "Okay";
      case 4: return "Good";
      case 5: return "Amazing!";
      default: return "How was your experience?";
    }
  };

  const handleSubmit = async () => {
    if (!rating) {
      Swal.fire({
        icon: 'warning',
        title: 'Rating Required',
        text: 'Please select a star rating.',
        confirmButtonColor: '#059669'
      });
      return;
    }
    
    if (!comment.trim()) {
       Swal.fire({
        icon: 'warning',
        title: 'Review Required',
        text: 'Please write a short review.',
        confirmButtonColor: '#059669'
      });
      return;
    }

    try {
      setLoading(true);
      await createReview({
        eventId,
        userId: user.user_id,
        rating,
        comment,
      });

      Swal.fire({
        icon: 'success',
        title: 'Thank you!',
        text: 'Your review has been submitted.',
        confirmButtonColor: '#059669',
        timer: 2000
      });
      onClose();
    } catch (err) {
      if (err.response?.status === 409) {
        Swal.fire("Info", "You already reviewed this event", "info");
      } else {
        Swal.fire("Error", "Failed to submit review", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop with Blur */}
      <div 
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl transform transition-all scale-100 overflow-hidden">
        
        {/* Header pattern/color */}
        <div className="h-24 bg-gradient-to-br from-emerald-500 to-emerald-700 relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-black/10 hover:bg-black/20 rounded-full p-2 transition-all"
          >
            <FaTimes size={16} />
          </button>
          <div className="absolute -bottom-8 left-0 right-0 flex justify-center">
             <div className="bg-white p-2 rounded-full shadow-lg">
                <div className="bg-emerald-50 w-16 h-16 rounded-full flex items-center justify-center text-emerald-600">
                    <FaStar size={32} />
                </div>
             </div>
          </div>
        </div>

        {/* Body */}
        <div className="pt-12 pb-8 px-8 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-1">Write a Review</h3>
          <p className="text-gray-500 text-sm mb-6">Share your thoughts with the community</p>

          {/* Star Rating Section */}
          <div className="flex flex-col items-center gap-2 mb-8">
            <div className="flex gap-2" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="transition-transform hover:scale-110 focus:outline-none"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHover(star)}
                >
                  <FaStar
                    size={36}
                    className={`transition-colors duration-200 ${
                      star <= (hover || rating)
                        ? "text-yellow-400 drop-shadow-sm"
                        : "text-gray-200"
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className={`text-sm font-bold transition-all duration-300 ${rating || hover ? 'text-emerald-600' : 'text-gray-400'}`}>
              {getRatingLabel()}
            </span>
          </div>

          {/* Comment Box */}
          <div className="relative">
            <textarea
              rows="4"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all resize-none text-sm"
              placeholder="Tell us about your experience..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            {comment.length > 0 && (
                <span className="absolute bottom-3 right-3 text-xs text-gray-400">
                    {comment.length} chars
                </span>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-gray-50 px-8 py-5 flex gap-4">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <FaSpinner className="animate-spin" /> : "Submit Review"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;