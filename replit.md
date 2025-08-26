# Overview

SIMPERA is a web-based document exchange platform designed for communication between the Religious Court of Tutuyan (PA Tutuyan) and the Regional Government of East Bolaang Mongondow (Pemda Boltim). The application facilitates secure document sharing, notifications, and real-time communication for legal proceedings involving government employees.

The system supports three user roles: admin, PA Tutuyan staff (pa_tutuyan), and Pemda Boltim staff (pemda_boltim). Key features include document upload/sharing for court decisions, ASN-related notifications, PTSP online meeting management, and real-time chat functionality.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Framework**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: React Query (TanStack Query) for server state management
- **Routing**: Wouter for client-side routing
- **Form Handling**: React Hook Form with Zod schema validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Authentication**: Passport.js with local strategy and session-based auth
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **File Uploads**: Multer for handling document uploads (PDF, DOCX formats)
- **WebSocket**: Real-time chat functionality using native WebSocket API

## Database Design
- **Database**: PostgreSQL with Drizzle ORM
- **Key Tables**:
  - `users`: Three role-based user types with authentication
  - `documents`: Court decisions and legal documents with metadata
  - `notifications`: System notifications and alerts
  - `chat_messages`: Real-time messaging between users
  - `asn_permits`: ASN-related permits and documentation
  - `ptsp_meetings`: Online meeting coordination via Zoom integration
- **Schema Validation**: Drizzle-Zod for runtime type checking

## Security & Authentication
- **Password Security**: Scrypt-based password hashing with salt
- **Session Management**: Express-session with PostgreSQL store
- **CAPTCHA**: Custom CAPTCHA implementation for login security
- **File Upload Security**: File type validation and size limits
- **Role-based Access Control**: Route-level authorization based on user roles

## Real-time Features
- **WebSocket Chat**: WhatsApp-style floating chat widget
- **Live Notifications**: Real-time document and message notifications
- **Status Updates**: Live document processing status tracking

## Document Management
- **File Processing**: Support for PDF and Microsoft Word documents
- **Metadata Tracking**: Case classification, numbers, parties involved
- **Status Workflow**: Pending → Sent → Received → Processed states
- **ASN Integration**: Tracking of involved government employees

## Integration Features
- **PTSP Online**: Zoom meeting integration for remote court proceedings
- **Government Branding**: Dual logo system for both institutions
- **Legal Workflow**: Court-specific case classifications and processing

# External Dependencies

## Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection via Neon
- **drizzle-orm**: Type-safe database ORM with PostgreSQL dialect
- **drizzle-kit**: Database migration and schema management tools

## Authentication & Security
- **passport**: Authentication middleware
- **passport-local**: Local username/password authentication strategy
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

## File Handling
- **multer**: Multipart form data and file upload handling
- **@types/multer**: TypeScript definitions for multer

## Frontend Libraries
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Comprehensive UI component library
- **react-hook-form**: Form state management and validation
- **@hookform/resolvers**: Form validation resolvers
- **zod**: Runtime type validation and schema definition
- **wouter**: Lightweight client-side routing

## UI & Styling
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **clsx**: Conditional CSS class management
- **lucide-react**: Icon library

## Development Tools
- **vite**: Fast build tool and development server
- **@vitejs/plugin-react**: React support for Vite
- **typescript**: Type checking and compilation
- **esbuild**: Fast JavaScript bundler for production builds

## Optional Integrations
- **WebSocket API**: Native browser WebSocket for real-time chat
- **Zoom API**: External video conferencing integration for PTSP meetings