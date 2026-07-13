import React from 'react';
import { Outlet } from 'react-router-dom';
import './content.css';

const Content = () => {
  return (
    <main className="main-content">
      <div className="card">
        <Outlet />
      </div>
    </main>
  );
};

export default Content;
