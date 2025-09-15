# Overview

My Research Assistant is a comprehensive AI-powered web application designed for UCSF researchers to streamline their research lifecycle management. The system serves as a centralized dashboard that helps researchers navigate grant preparation, compliance requirements, budget planning, and project tracking. Built as a full-stack TypeScript application, it integrates with UCSF's existing research infrastructure systems including eProposal, OnCore, IRB systems, and Academic Research Systems (ARS).

The application provides intelligent guidance through AI-powered chat interactions, automated compliance tracking, budget calculation tools, and deadline management. It aims to reduce administrative burden on researchers while ensuring compliance with institutional and federal requirements.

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