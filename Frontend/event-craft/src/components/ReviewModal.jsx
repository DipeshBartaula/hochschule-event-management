import React, { useState } from "react";
import { FaStar } from "react-icons/fa";
import Swal from "sweetalert2";

const ReviewModal = ({ eventId, user, onClose, onSaved }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const handleSubmit = () => {
    if (rating === 0 || !comment.trim()) {
      Swal.fire("Error", "Please add rating and review", "error");
      return;
    }

    const stored = JSON.parse(localStorage.getItem("eventReviews")) || {};

    const reviewsForEvent = stored[eventId] || [];

    // this is to prevent duplicate review
    if (reviewsForEvent.some(r => r.userId === user.user_id)) {
      Swal.fire("Info", "You already reviewed this event", "info");
      return;
    }

    const newReview = {
      userId: user.user_id,
      userName: user.fullName || "User",
      rating,
      comment,
      createdAt: new Date().toISOString()
    };

    stored[eventId] = [...reviewsForEvent, newReview];
    localStorage.setItem("eventReviews", JSON.stringify(stored));

    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-[400px]">
        <h3 className="text-xl font-bold mb-4">Add Review</h3>

        <div className="flex gap-2 mb-4">
          {[1,2,3,4,5].map(i => (
            <FaStar
              key={i}
              size={24}
              className={`cursor-pointer ${i <= rating ? "text-yellow-400" : "text-gray-300"}`}
              onClick={() => setRating(i)}
            />
          ))}
        </div>

        <textarea
          rows="4"
          className="w-full border rounded-lg p-2"
          placeholder="Write your review..."
          value={comment}
          onChange={e => setComment(e.target.value)}
        />

        <div className="flex justify-end gap-3 mt-4">
          <button onClick={onClose} className="px-4 py-2 border rounded-lg">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-black text-white rounded-lg"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
