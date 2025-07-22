import React from 'react';
import { Link } from 'react-router-dom';

const ServerError = () => {
    return (
        <div className="flex items-center justify-center min-h-screen  px-4">
            <div className="w-full max-w-3xl space-y-4 lg:space-y-8">
                <div className="relative flex h-64  items-center justify-center overflow-hidden rounded-lg border border-red-200 bg-white sm:h-80 shadow-lg">
                    <div className="absolute inset-0 bg-red-400 grid grid-cols-10 grid-rows-10 opacity-10" />
                    <div className="relative z-10 text-center">
                        <div className="text-7xl font-extrabold text-red-600">500</div>
                        <div className="mt-4 text-2xl font-semibold text-gray-800">Server Error</div>
                    </div>
                    <div className="from-white/80 absolute right-0 bottom-0 left-0 h-1/3 bg-gradient-to-t to-transparent" />
                </div>
                <div className="flex justify-center">

                </div>
            </div>
        </div>
    );
};

export default ServerError;