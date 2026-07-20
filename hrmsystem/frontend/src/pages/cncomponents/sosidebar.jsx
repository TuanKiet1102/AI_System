import { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

const SidebarDropdown = ({ title, children, icon, collapsed, active, onExpandSidebar, nested = false }) => {
  const [open, setOpen] = useState(active);
  const isActive = open || active;

  useEffect(() => {
    if (active) {
      setOpen(true);
    }
  }, [active]);

  const handleClick = (e) => {
    if (collapsed) {
      if (onExpandSidebar) {
        onExpandSidebar();
      }
      setOpen(true);
    } else {
      setOpen((prev) => !prev);
    }
  };

  return (
    <div className={`mucmenu menuthaxuong ${collapsed ? 'thuNho' : ''} ${nested ? 'nested-dropdown' : ''}`}>
      <button
        type="button"
        className={`nutMenu nutmenuthaxuong ${isActive ? 'hoatdong' : ''} ${nested ? 'nested-button' : ''}`}
        onClick={handleClick}
      >
        <span className="bieutuongmenu">{icon || null}</span>
        <span className="chuMenu">{title}</span>
        {!collapsed && (
          <span className={`bieutongmuiten ${open ? 'mo' : ''}`}>
            <ChevronDown size={16} />
          </span>
        )}
      </button>

      {open && !collapsed && <div className={`menuCon ${nested ? 'nested-menu-con' : ''}`}>{children}</div>}
    </div>
  );
};

export default SidebarDropdown;
