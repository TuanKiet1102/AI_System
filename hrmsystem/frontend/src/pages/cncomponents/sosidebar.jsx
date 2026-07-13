import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const SidebarDropdown = ({ title, children, icon, collapsed, active }) => {
  const [open, setOpen] = useState(false);
  const isActive = open || active;

  return (
    <div className={`itemMenu menuDropdown ${collapsed ? 'thuNho' : ''}`}>
      <button
        type="button"
        className={`nutMenu nutMenuDrop ${isActive ? 'active' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="iconMenu">{icon || null}</span>
        <span className="chuMenu">{title}</span>
        {!collapsed && (
          <span className={`muiTen ${open ? 'open' : ''}`}>
            <ChevronDown size={16} />
          </span>
        )}
      </button>

      {open && !collapsed && <div className="menuCon">{children}</div>}
    </div>
  );
};

export default SidebarDropdown;
