import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ucsfLogo from "@assets/image_1757975114614.png";
import ucsfStudents from "@assets/ucsf_students_banner.png";

import { useLocation } from "wouter";

export default function Landing() {
  const [, setLocation] = useLocation();
  
  const handleLogin = () => {
    // For demo: set login flag and navigate to dashboard
    sessionStorage.setItem('demo-logged-in', 'true');
    // Force navigation by reloading or using explicit route
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center">
              <img 
                src={ucsfLogo} 
                alt="UCSF Logo" 
                className="w-16 h-16 object-contain"
                data-testid="img-ucsf-logo-landing"
              />
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-bold text-foreground">My Research Assistant</h1>
              <p className="text-muted-foreground">UCSF Research Portal</p>
            </div>
          </div>
          
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-12">
            Streamline your research lifecycle with AI-powered guidance for grants, compliance, 
            budgets, and project management at UCSF
          </p>
          
          {/* Hero Image Section */}
          <div className="relative max-w-5xl mx-auto mb-8">
            <div className="relative overflow-hidden rounded-2xl shadow-2xl">
              <img 
                src={ucsfStudents} 
                alt="UCSF Students and Researchers" 
                className="w-full h-64 md:h-80 object-cover"
                data-testid="img-ucsf-students-banner"
              />
              {/* Dark overlay for text readability */}
              <div className="absolute inset-0 bg-black/50"></div>
              {/* Overlay content */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white px-6">
                  <div className="inline-block bg-black/60 backdrop-blur-sm rounded-xl px-6 py-4 shadow-lg ring-1 ring-white/20">
                    <h2 className="text-2xl md:text-3xl font-bold mb-3">
                      Empowering UCSF Researchers
                    </h2>
                    <p className="text-lg md:text-xl max-w-2xl">
                      Join thousands of researchers advancing science with intelligent research management
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="hover-lift">
            <CardHeader>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-robot text-primary text-xl"></i>
              </div>
              <CardTitle>AI-Powered Assistance</CardTitle>
              <CardDescription>
                Get intelligent guidance on grant preparation, compliance requirements, and research workflows
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Grant application support</li>
                <li>• IRB and IACUC guidance</li>
                <li>• RPPR outline generation</li>
                <li>• Policy citation and retrieval</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-project-diagram text-green-600 text-xl"></i>
              </div>
              <CardTitle>Project Management</CardTitle>
              <CardDescription>
                Track your research portfolio, deadlines, and compliance requirements in one place
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Portfolio dashboard</li>
                <li>• Task and milestone tracking</li>
                <li>• Deadline notifications</li>
                <li>• Progress visualization</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-calculator text-blue-600 text-xl"></i>
              </div>
              <CardTitle>Budget Planning</CardTitle>
              <CardDescription>
                Calculate ARS service costs and plan your research budget with precision
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• ARS service calculator</li>
                <li>• Budget line item tracking</li>
                <li>• Cost estimation tools</li>
                <li>• Export to CSV/PDF</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-shield-alt text-purple-600 text-xl"></i>
              </div>
              <CardTitle>Compliance Tracking</CardTitle>
              <CardDescription>
                Stay compliant with UCSF and federal requirements through automated monitoring
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• IRB protocol management</li>
                <li>• IACUC compliance tracking</li>
                <li>• Expiration monitoring</li>
                <li>• Renewal reminders</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-file-export text-orange-600 text-xl"></i>
              </div>
              <CardTitle>Document Generation</CardTitle>
              <CardDescription>
                Generate checklists, reports, and documentation with structured AI outputs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Checklist PDF exports</li>
                <li>• RPPR outline templates</li>
                <li>• Budget CSV exports</li>
                <li>• Compliance reports</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader>
              <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-search text-teal-600 text-xl"></i>
              </div>
              <CardTitle>Knowledge Retrieval</CardTitle>
              <CardDescription>
                Access UCSF policies and procedures through intelligent search and citation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Policy document search</li>
                <li>• Accurate citations</li>
                <li>• Version tracking</li>
                <li>• Source verification</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="text-2xl">Ready to streamline your research?</CardTitle>
              <CardDescription className="text-base">
                Get started with My Research Assistant demo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleLogin} 
                size="lg"
                className="text-lg px-8 py-3"
                data-testid="button-login"
              >
                <i className="fas fa-arrow-right mr-2"></i>
                Get Started
              </Button>
              <p className="text-xs text-muted-foreground mt-4">
                Experience the UCSF Research Assistant demo
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
