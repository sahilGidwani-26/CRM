import { Card } from '@/components/ui/card';
import React from 'react';
import { Link } from 'react-router-dom';

const NoAuthorization = () => {
  return (
    <div className="text-center flex flex-col items-center justify-center min-h-screen px-4">
      <figure className="w-40 lg:w-60">
        <img src="https://pic.onlinewebfonts.com/svg/img_116050.svg" alt="Warning Illustration" />
      </figure>

      <div className="mt-6 space-y-4 lg:mt-8">
        <h1 className="text-3xl font-bold tracking-tight lg:text-5xl">
          No Authorization
        </h1>
        <p className="text-muted-foreground">
          You do not appear to have permission to access this page
        </p>
      </div>

      <div className="mt-6 lg:mt-8">
        <Link
          to="/"
          className="inline-block rounded-lg bg-black px-6 py-2 text-white text-sm font-semibold shadow hover:bg-gray-800 transition">
          Go to Home
        </Link>
      </div>
    </div>
  );
};

export default NoAuthorization;
