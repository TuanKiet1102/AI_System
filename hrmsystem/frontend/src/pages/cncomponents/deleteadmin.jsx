import { useState, useEffect } from 'react';

export const useDeleteAdmin = () => {
    const [isXoaDuoc, setIsXoaDuoc] = useState(false);

    useEffect(() => {
        const handleKeyDown = (e) => {
            // Nhấn Ctrl + Shift + D
            if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
                e.preventDefault();
                setIsXoaDuoc((prev) => {
                    if (prev) {
                        alert("Đã khóa chức năng xóa nhân viên!");
                        return false;
                    } else {
                        const mk = prompt("Nhập mật khẩu admin để mở khóa chức năng xóa:");
                        if (mk === 'Tuankiet@2004') {
                            alert("Mở khóa chức năng xóa thành công!");
                            return true;
                        } else {
                            if (mk !== null) alert("Mật khẩu không chính xác!");
                            return false;
                        }
                    }
                });
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return isXoaDuoc;
};
