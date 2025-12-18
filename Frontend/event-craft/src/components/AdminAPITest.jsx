import React, { useState } from 'react';
import { testAdminAPI, fetchPendingEvents, fetchEventsByStatus } from '../lib/api';
import { useAuth } from '../context/AuthProvider';

export default function AdminAPITest() {
  const { user } = useAuth();
  const [testResults, setTestResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const runTests = async () => {
    setLoading(true);
    const results = {};
    
    try {
      console.log("Current user:", user);
      console.log("User role:", user?.role);
      console.log("Token in localStorage:", localStorage.getItem("accessToken"));
      
      // Test basic API connectivity
      results.apiTest = await testAdminAPI();
      
      // Test pending events
      try {
        results.pendingEvents = await fetchPendingEvents();
      } catch (error) {
        results.pendingEventsError = error.response?.data || error.message;
      }
      
      // Test approved events
      try {
        results.approvedEvents = await fetchEventsByStatus("Approved");
      } catch (error) {
        results.approvedEventsError = error.response?.data || error.message;
      }
      
      // Test disapproved events
      try {
        results.disapprovedEvents = await fetchEventsByStatus("Disapproved");
      } catch (error) {
        results.disapprovedEventsError = error.response?.data || error.message;
      }
      
    } catch (error) {
      results.generalError = error.message;
    }
    
    setTestResults(results);
    setLoading(false);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-sm border">
      <h2 className="text-xl font-semibold mb-4">Admin API Test</h2>
      
      <div className="mb-4">
        <p><strong>Current User:</strong> {user?.full_name || user?.email || 'Not logged in'}</p>
        <p><strong>User Role:</strong> {user?.role || 'No role'}</p>
        <p><strong>Token Present:</strong> {localStorage.getItem("accessToken") ? 'Yes' : 'No'}</p>
      </div>
      
      <button
        onClick={runTests}
        disabled={loading}
        className="px-4 py-2 cursor-pointer bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Running Tests...' : 'Run API Tests'}
      </button>
      
      {testResults && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-2">Test Results:</h3>
          <pre className="bg-gray-100 p-4 rounded-md overflow-auto text-sm">
            {JSON.stringify(testResults, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}