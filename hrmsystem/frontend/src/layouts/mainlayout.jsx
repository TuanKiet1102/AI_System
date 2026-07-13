import { useState } from 'react';
import Sidebar from '../pages/components/sidebar/sidebar';
import Navbar from '../pages/components/navbar/navbar';
import Content from '../pages/components/content/content';
import './mainlayout.css';

const MainLayout = () => {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    return (
        <div className={`layout-container ${sidebarCollapsed ? 'collapsed' : ''}`}>
            <Navbar onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)} />

            <div className="thanThe">
                <Sidebar collapsed={sidebarCollapsed} />
                <Content />
            </div>
        </div>
    );
};

export default MainLayout;