import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
    return (
        <div className="w-full max-w-3xl space-y-4 lg:space-y-8 mt-20 ml-30 ">
            <div className="bg-primary/5 border-primary/10 relative flex h-64 items-center justify-center overflow-hidden rounded-lg border sm:h-80">
                <div className="absolute inset-0 grid grid-cols-10 grid-rows-10 opacity-10"></div>
                <div className="relative z-10 text-center">
                    <div className="text-primary mb-4 text-8xl font-black tracking-tighter sm:text-9xl text-blue-500">404</div>
                    <div className="text-foreground text-xl font-medium sm:text-2xl">Page Not Found</div>
                </div>
                <div className="from-background/80 absolute right-0 bottom-0 left-0 h-1/3 bg-gradient-to-t to-transparent"></div>
            </div>
            <div className="flex justify-center">
                {/* You can add navigation links or buttons here */}
                <Link
                    to="/"
                    className="inline-block rounded-lg bg-black px-6 py-2 text-white text-sm font-semibold shadow hover:bg-gray-800 transition">
                    Go to Home
                </Link>
            </div>
        </div>
    );
};

export default NotFoundPage;