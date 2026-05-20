// Sidebar.jsx
import React from 'react';

import graduation from "../../../assets/icons/graduation.png"
import Dashboard from "../../../assets/icons/dashboard.png"
import Clipboard from "../../../assets/icons/clipboard.png"
import Processing from "../../../assets/icons/processing.png"
import Release from "../../../assets/icons/release.png"
import Analytics from "../../../assets/icons/analytics.png"
import History from "../../../assets/icons/history.png"
import Document from "../../../assets/icons/new-document.png"
import Tracking from "../../../assets/icons/tracking.png"
import Logout from "../../../assets/icons/logout.png"

import './Sidebar.css';
import '../../../assets/Global.css';

// Menu items per role
const MENU_ITEMS = {
  staff: [
    { id: 'dashboard',           label: 'Dashboard',            icon: Dashboard  },
    { id: 'verification-queue',  label: 'Verification Queue',   icon: Clipboard  },
    { id: 'processing-queue',    label: 'Processing Queue',     icon: Processing },
    { id: 'document-releases',   label: 'Document Releases',    icon: Release    },
    { id: 'reports-analytics',   label: 'Reports and Analytics',icon: Analytics  },
    { id: 'transaction-history', label: 'Transaction History',  icon: History    },
  ],
  student: [
    { id: 'dashboard',    label: 'Dashboard',         icon: Dashboard },
    { id: 'new-request',  label: 'New Request',        icon: Document  },
    { id: 'tracking',     label: 'Tracking',           icon: Tracking  },
    { id: 'transactions', label: 'Transaction History',icon: History   },
  ],
  alumni: [
    { id: 'dashboard',    label: 'Dashboard',         icon: Dashboard },
    { id: 'new-request',  label: 'New Request',        icon: Document  },
    { id: 'tracking',     label: 'Tracking',           icon: Tracking  },
    { id: 'transactions', label: 'Transaction History',icon: History   },
  ],
};

const Sidebar = ({
  role = 'student',         // 'student' | 'alumni' | 'staff'
  activeItem = 'dashboard',
  onNavigate,
  onLogout,
  userName = 'John Doe',
  userDetail = 'student@uep.edu.ph',
}) => {
  const menuItems = MENU_ITEMS[role] ?? MENU_ITEMS.student;
  const roleTag = role.toUpperCase();

  return (
    <aside className="sidebar">

      <div className="sidebar-role-tag-container">
        <span className="sidebar-role-tag">{roleTag}</span>
      </div>

      <div className="sidebar-top">
        <div className="sidebar-header">
          <img src={graduation} alt="Graduation" className="sidebar-header-icon" />
          <h1 className="sidebar-logo">
            <span className="sidebar-logo-uep">UEP</span>
            <span className="sidebar-logo-credly">  CREDLY</span>
          </h1>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate?.(item.id)}
              className={`sidebar-nav-item ${activeItem === item.id ? 'sidebar-nav-item-active' : ''}`}
            >
              <span className="sidebar-nav-icon">
                <img src={item.icon} alt={item.label} className="sidebar-icon-img" />
              </span>
              <span className="sidebar-nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <hr className="sidebar-divider" />

        <div 
          className={`sidebar-user-profile ${activeItem === 'profile' ? 'sidebar-nav-item-active' : ''}`} 
          onClick={() => onNavigate?.("profile")}>
          <div className="sidebar-user-avatar">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="sidebar-user-info">
            <p className="sidebar-user-name">{userName}</p>
            <p className="sidebar-user-detail">{userDetail}</p>
          </div>
        </div>
      </div>

      <div className="sidebar-bottom">
        <button onClick={onLogout} className="sidebar-logout-btn">
          <img src={Logout} alt="Logout" className="sidebar-logout-icon" />
          <span>LOG OUT</span>
        </button>
      </div>

    </aside>
  );
};

export default Sidebar;