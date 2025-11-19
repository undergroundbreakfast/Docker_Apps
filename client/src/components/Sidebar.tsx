import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import ucsfLogo from "@assets/image_1757975114614.png";

export default function Sidebar() {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();

  const navigationItems = [
    { path: "/", icon: "fas fa-home", label: "Dashboard", active: location === "/" },
    { path: "/chat", icon: "fas fa-comments", label: "AI Assistant", active: location === "/chat" },
    { path: "/projects", icon: "fas fa-folder", label: "Projects", active: location === "/projects" },
    { path: "/compliance", icon: "fas fa-clipboard-check", label: "Compliance", active: location === "/compliance" },
    { path: "/deadlines", icon: "fas fa-calendar-alt", label: "Deadlines", active: location === "/deadlines" },
    { path: "/budget", icon: "fas fa-calculator", label: "Budget Tools", active: location === "/budget" },
    { path: "/grant-generator", icon: "fas fa-file-alt", label: "Grant Generator", active: location === "/grant-generator" },
  ];

  const handleLogout = () => {
    // For demo: clear login flag and force reload to landing page
    sessionStorage.removeItem('demo-logged-in');
    window.location.href = "/";
  };

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col" data-testid="sidebar">
      <div className="p-6">
        {/* Logo and Title */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center">
            <img 
              src={ucsfLogo} 
              alt="UCSF Logo" 
              className="w-10 h-10 object-contain"
              data-testid="img-ucsf-logo"
            />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-foreground">My Research Assistant</h1>
            <p className="text-xs text-muted-foreground">UCSF Research Portal</p>
          </div>
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg mb-6">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            {user?.profileImageUrl ? (
              <img 
                src={user.profileImageUrl} 
                alt="Profile" 
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <i className="fas fa-user text-primary-foreground text-sm"></i>
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-black" data-testid="text-user-name">
              {user?.firstName && user?.lastName 
                ? `Dr. ${user.firstName} ${user.lastName}` 
                : user?.email?.split('@')[0] || "Researcher"
              }
            </p>
            <p className="text-xs text-gray-600" data-testid="text-user-role">
              {user?.role === "pi" ? "Principal Investigator" : "Researcher"}
            </p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-2">
          {navigationItems.map((item) => (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg w-full text-left transition-colors ${
                item.active
                  ? "bg-primary text-primary-foreground font-medium"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
              data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <i className={`${item.icon} w-4`}></i>
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Settings and Logout at bottom */}
      <div className="mt-auto p-6 space-y-2">
        <button 
          className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors w-full text-left"
          data-testid="button-settings"
        >
          <i className="fas fa-cog"></i>
          <span className="text-sm">Settings</span>
        </button>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors w-full text-left"
          data-testid="button-logout"
        >
          <i className="fas fa-sign-out-alt"></i>
          <span className="text-sm">Logout</span>
        </button>
      </div>
    </div>
  );
}
