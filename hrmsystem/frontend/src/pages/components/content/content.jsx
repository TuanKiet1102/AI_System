import React from 'react';
import { Outlet } from 'react-router-dom';
import './content.css';

const Content = () => {
  return (
    <main className="phannoidung">
      <div className="khungphu">
        <Outlet />
      </div>
    </main>
  );
};

export default Content;
