import React, { useState } from "react";

export default function RejectionForm({ initialMessage = "", onCancel, onSubmit, submitLabel = "Submit" }) {
  const [message, setMessage] = useState(initialMessage);

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-2">Reason / Message</label>
      <textarea
        className="w-full border rounded-md p-3 text-sm resize-vertical focus:outline-none focus:ring-2 focus:ring-indigo-200"
        rows={6}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Enter reason for rejection or details to request changes..."
      />
      <div className="mt-4 flex justify-end gap-3">
        <button onClick={onCancel} type="button" className="px-4 py-2 cursor-pointer rounded-md bg-gray-100 border">
          Cancel
        </button>
        <button onClick={() => onSubmit(message)} type="button" className="px-4 cursor-pointer py-2 rounded-md bg-red-600 text-white">
          {submitLabel}
        </button>
      </div>
    </div>
  );
}
