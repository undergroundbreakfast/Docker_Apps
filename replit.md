# Overview

My Research Assistant is a comprehensive AI-powered web application designed for UCSF researchers to streamline their research lifecycle management. The system serves as a centralized dashboard that helps researchers navigate grant preparation, compliance requirements, budget planning, and project tracking. Built as a full-stack TypeScript application, it integrates with UCSF's existing research infrastructure systems including eProposal, OnCore, IRB systems, and Academic Research Systems (ARS).

The application provides intelligent guidance through AI-powered chat interactions, automated compliance tracking, budget calculation tools, and deadline management. It aims to reduce administrative burden on researchers while ensuring compliance with institutional and federal requirements.

# Recent Changes

## Application Journey Visualization (November 2025)
Added an interactive Application Journey tab to the Grant Generator section to help researchers understand the complete NIH grant application process at UCSF:

### Visual Process Guide
- **Tabbed Interface**: Grant Generator now features two tabs - "Generate Application" and "Application Journey"
- **NIH Process Diagram**: Professional infographic illustrating the 5-step grant application journey from research idea to funded award
- **Interactive Step Cards**: Six informational cards detailing each phase:
  1. Research Idea & Stakeholders
  2. Proposal & Budgeting (Complex!)
  3. IRB & Ethics Approval
  4. Submission to NIH
  5. Review & Outcome
  6. Funded! (Award management)
- **OSR Guidance**: Prominent reminder about UCSF's Office of Sponsored Research support and 5-business-day submission deadline

### User Experience
- Seamless tab navigation between grant generation and process guidance
- Professional layout matching UCSF branding
- Accessible, informative content to demystify the grant application workflow
- Integrated help resources linking to OSR support

## UCSF-Specific Enhancements (October 2025)
Based on reviewer feedback, the following UCSF-specific features were added to enhance the demo:

### AI System Intelligence
- Enhanced system prompts with comprehensive UCSF guidance including:
  - OSR pre-award timelines (5 business days for budget/proposal, 3 days for research plan)
  - PI certification requirements and responsibilities
  - Four cost principles (Allowable, Reasonable, Allocable, Consistent)
  - IRB fee schedules and multi-site (sIRB) requirements
  - OSR Grants Officer consultation recommendations

### Budget Planning Tools
- **Cost Principles Card**: Prominent display of UCSF's four cost principles with definitions
- **IRB Fee Calculator**: Accurate UCSF HRPP fee estimation
  - Industry-funded: $3,930 initial full committee review, $2,140 annual renewals
  - Federal investigator-initiated: No fees
  - Multi-site studies (UCSF as sIRB): $1,230 per participating site
- **OSR Timeline Calculator**: Pre-award deadline tracking tool showing:
  - Budget/proposal submission deadlines (5 business days before sponsor deadline)
  - Research plan submission deadlines (3 business days before sponsor deadline)
  - PI certification and OSR consultation reminders
  - Visual timeline with upcoming deadline alerts

### UCSF Resource Integration
Dashboard Quick Actions now includes direct links to:
- RDO Grant Templates (Research Development Office)
- PIVOT Funding Database
- OSR Contacts (Find your Grants Officer)
- HRPP/IRB Portal (Protocol submissions and sIRB consultations)
- NIH Funding Deadlines

### Schema Updates
- Added "GrantsOfficer" as a valid owner role for tasks and checklist items
- Supports delegation to OSR Grants Officers and Specialists

## Grant Application Generator (November 2025)
Implemented comprehensive grant application generation feature to streamline NIH R01 grant writing:

### AI-Powered Grant Writing
- **OpenAI Integration**: Uses GPT-4 to generate professional NIH R01-style grant applications
- **Intelligent Content Generation**: Creates complete grant sections including:
  - Project Title, Activity Code, Project Period
  - Principal Investigator details
  - Project Summary and Narrative
  - Specific Aims, Significance, Innovation, Approach sections
- **Context-Aware Generation**: Optionally incorporates existing project data, budget information, and compliance requirements

### Robust Error Handling
- **Custom Error Classes**: AIResponseError and NormalizationError for precise error categorization
- **User-Friendly Messages**: Clear feedback for different failure modes (HTTP 422 for invalid AI output, HTTP 503 for service errors)
- **Response Normalization**: Automatic conversion of arrays/objects from OpenAI to readable formatted strings
- **Structured Logging**: Detailed error tracking with error.name, error.message, and stack traces

### Export Capabilities
- **PDF Export**: Professional NIH R01-formatted PDF documents using pdfkit
  - **Budget Integration**: Automatically includes detailed budget information from the selected project
  - When a project is selected, the PDF includes a "Section 5: Detailed Budget Information" with:
    - A. 5-Year Budget Summary table (category breakdowns by year)
    - B. Line-Item Budget Detail (full descriptions, rates, basis, notes)
  - Works seamlessly with the prepopulated Cancer Immunotherapy Study budget ($500K, 14 line items)
- **Input Validation**: Validates grant data structure before PDF generation
- **Download Functionality**: Instant download with timestamped filenames

### Technical Implementation
- Custom error classes (AIResponseError, NormalizationError) for robust error handling
- Normalization logic handles null/undefined/arrays/objects gracefully
- API endpoints: POST /api/grant/generate and POST /api/grant/export-pdf
- End-to-end tested with Playwright for reliability

## Budget Export Tools (November 2025)
Implemented comprehensive multi-year budget planning and export capabilities to support NIH R&R-style budget preparation:

### Full Budget Editor
- **Project-Based Budget Loading**: Load existing budget data from projects or create new budgets from scratch
- **Multi-Year Budget Planning**: Support for 5-year budget planning with year-specific amounts (year1Amount through year5Amount)
- **Category Organization**: Budget lines organized by Personnel, ARS Services, Other Direct Costs, with dynamic support for custom categories
- **5-Year Summary View**: Automatic calculation of category totals and grand totals across all years
- **Line-Item Management**: Add, edit, and delete budget line items with subcategory support, rates, basis, and notes

### Export Capabilities
- **Excel (.xlsx) Export**: Professional NIH R&R-formatted Excel workbooks using exceljs
  - 5-Year Summary sheet with category totals and grand totals
  - Line-Item Budget Detail sheet with full breakdown by category
  - Proper Excel formulas for automatic calculation
  - Professional formatting with currency formats and borders
- **PDF Export**: NIH R&R-style PDF documents using pdfkit
  - 5-Year summary table with category breakdowns
  - Detailed line-item budget organized by category
  - Professional formatting suitable for grant submissions

### Technical Implementation
- **Database Schema**: Multi-year budget support with year1Amount through year5Amount decimal columns
- **Dynamic Category Handling**: Both frontend UI and backend exports dynamically derive categories from budget lines
- **Input Validation**: Zod schemas validate export payloads (max 1000 budget lines) with proper error handling
- **Defensive Number Coercion**: All parseFloat operations use `|| 0` fallback to prevent NaN propagation
- **API Endpoints**: 
  - POST /api/budget/export-excel - Generates Excel workbook
  - POST /api/budget/export-pdf - Generates PDF document
- **User Awareness**: Warning displayed to inform users that budget changes are not automatically saved
- End-to-end tested with Playwright for reliability

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built with React 18 and TypeScript, utilizing a modern component-based architecture with Vite as the build tool. The UI framework is built on shadcn/ui components with Radix UI primitives, providing an accessible and consistent design system. TailwindCSS handles styling with a custom design token system for UCSF branding.

Key architectural decisions:
- **Single Page Application (SPA)**: Uses Wouter for lightweight client-side routing, avoiding the complexity of Next.js while maintaining fast navigation
- **Component Library**: shadcn/ui provides pre-built, accessible components that can be customized while maintaining consistency
- **State Management**: React Query handles server state management and caching, eliminating the need for additional state management libraries
- **Styling Strategy**: TailwindCSS with CSS custom properties for theming, allowing for easy brand customization and dark mode support

## Backend Architecture
The server uses Express.js with TypeScript in ESM module format, providing a RESTful API architecture. The system is designed as a modular monolith with clear separation of concerns between routing, business logic, and data access.

Core architectural patterns:
- **Express.js REST API**: Provides standard HTTP endpoints for all client interactions
- **Modular Structure**: Separate modules for authentication, storage, AI integration, and export functionality
- **TypeScript Strict Mode**: Ensures type safety across the entire backend codebase
- **Error Handling**: Centralized error handling middleware with proper HTTP status codes

## Data Storage Solutions
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema is designed to support research project lifecycles with proper relationships between users, projects, tasks, and compliance items.

Database design decisions:
- **PostgreSQL**: Chosen for its reliability, ACID compliance, and excellent support for JSON data types
- **Drizzle ORM**: Provides type-safe database operations with minimal runtime overhead compared to heavier ORMs
- **Schema Design**: Normalized design with proper foreign key relationships, supporting complex research project structures
- **Session Storage**: Uses connect-pg-simple for PostgreSQL-backed session storage, ensuring session persistence

## Authentication and Authorization
Authentication is handled through Replit's OpenID Connect (OIDC) integration with Passport.js. The system supports UCSF's authentication requirements while maintaining session security.

Security architecture:
- **OIDC Integration**: Leverages Replit's authentication infrastructure for secure user verification
- **Session Management**: Secure session handling with PostgreSQL storage and configurable TTL
- **Role-Based Access**: User roles (researcher, PI, admin, study_official) control feature access
- **API Security**: All API endpoints require authentication with proper error handling for unauthorized access

## AI Integration Architecture
The system integrates OpenAI's GPT models with a Retrieval-Augmented Generation (RAG) system for providing contextual, policy-aware responses to user queries. The AI system is designed to provide accurate guidance based on UCSF's specific policies and procedures.

AI system components:
- **RAG System**: Combines document retrieval with AI generation for policy-accurate responses
- **Structured Output**: Uses Zod schemas to ensure AI responses follow consistent formats
- **Context Management**: Maintains conversation context while respecting token limits
- **Document Corpus**: Includes UCSF-specific policy documents, forms, and procedural guidance

## External Dependencies

### Database Services
- **Neon Database**: PostgreSQL hosting with connection pooling and serverless scaling
- **Drizzle Kit**: Database migration and schema management tools

### AI and ML Services
- **OpenAI API**: GPT models for natural language processing and structured output generation
- **Custom RAG System**: Document embedding and retrieval for policy-aware responses

### UI and Component Libraries
- **Radix UI**: Accessible, unstyled component primitives for building the design system
- **shadcn/ui**: Pre-built component library built on Radix UI with consistent styling
- **Lucide React**: Icon library providing consistent iconography throughout the application
- **TailwindCSS**: Utility-first CSS framework for responsive design and theming

### Development and Build Tools
- **Vite**: Fast build tool with hot module replacement for development
- **TypeScript**: Static type checking across frontend and backend
- **Replit Integration**: Development environment plugins for enhanced debugging and deployment

### Research Infrastructure Integration
- **UCSF eProposal System**: Grant application routing and approval workflows
- **OnCore Clinical Trial Management**: Study build and data management platform  
- **IRB Systems**: Human subjects research protocol review and approval
- **IACUC/RIO Systems**: Animal research protocol management
- **Academic Research Systems (ARS)**: Statistical, bioinformatics, and research support services

### Authentication and Session Management
- **Replit Auth**: OIDC-based authentication system
- **Passport.js**: Authentication middleware for Express.js
- **connect-pg-simple**: PostgreSQL session store for persistent sessions