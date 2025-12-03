import React from 'react';
import { useParams } from 'react-router-dom';
import apiService from '../services/api';

const EventDetails = () => {
    const { id } = useParams();
    const event = apiService.getEventById(id);

    if (!event) {
        return <pre>{JSON.stringify({ error: "Event not found" }, null, 2)}</pre>;
    }

    // Render ONLY the raw JSON data
    return (
        <div style={{ padding: '20px', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
            {JSON.stringify(event, null, 2)}
        </div>
    );
};

export default EventDetails;
