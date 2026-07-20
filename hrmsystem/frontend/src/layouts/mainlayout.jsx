import { useState } from 'react';
import Sidebar from '../pages/components/sidebar/sidebar';
import Navbar from '../pages/components/navbar/navbar';
import Content from '../pages/components/content/content';


const MainLayout = () => {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    return (
        <div className={`khunglayout ${sidebarCollapsed ? 'thuNho' : ''}`}>
            <Navbar onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)} />

            <div className="thanThe">
                <Sidebar collapsed={sidebarCollapsed} onExpandSidebar={() => setSidebarCollapsed(false)} />
                <Content />
            </div>
        </div>
    );
};

export default MainLayout;