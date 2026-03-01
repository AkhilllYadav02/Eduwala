import React from 'react';

export function Spinner() {
    return (
        <div className="inline-block">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
        </div>
    );
}

export default Spinner;
