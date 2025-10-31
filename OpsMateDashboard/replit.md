# OPsMate.ai - One-Person Company AI Manager

## Overview

OPsMate.ai is a comprehensive React dashboard designed specifically for one-person companies, offering AI-powered business management tools. The application integrates various AI capabilities including email generation, meeting notes processing, task management, data visualization, and voice assistant functionality. Built with modern web technologies, it provides a centralized platform for managing all aspects of a solo business operation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built using React 18 with TypeScript, implementing a component-based architecture with modern development practices:

- **Routing**: Uses Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and data fetching
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: TailwindCSS with CSS variables for theming
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
The server follows a RESTful API design using Node.js and Express:

- **Runtime**: Node.js with Express.js framework
- **Database Layer**: In-memory storage implementation with interface abstraction for easy database swapping
- **File Handling**: Multer middleware for file uploads (audio files, CSV/Excel)
- **API Design**: RESTful endpoints with proper error handling and response formatting

### Data Storage Strategy
The application uses a flexible storage abstraction pattern:

- **Current Implementation**: In-memory storage for development and testing
- **Database Schema**: Drizzle ORM with PostgreSQL schema definitions
- **Migration Ready**: Configured for easy migration to PostgreSQL in production
- **Data Models**: Users, Tasks, Reminders, Business News, and Strategy Digests

### AI Integration Architecture
The system integrates with external AI services through webhook patterns:

- **n8n Integration**: Configurable webhook URLs for AI workflow processing
- **Service Separation**: AI processing handled by external services, keeping the main application lightweight
- **Async Processing**: Non-blocking API calls with proper loading states and error handling

### Authentication & Session Management
Currently implemented with basic session handling, designed for single-user scenarios typical of one-person companies.

### Voice & Speech Features
Browser-native speech capabilities are integrated:

- **Speech Recognition**: Web Speech API for voice input
- **Text-to-Speech**: Browser's speechSynthesis API for voice output
- **Fallback Handling**: Graceful degradation when speech APIs are unavailable

## External Dependencies

### Core Development Dependencies
- **@neondatabase/serverless**: PostgreSQL database connector for production deployment
- **drizzle-orm**: Type-safe SQL query builder and ORM
- **@tanstack/react-query**: Server state management and data fetching
- **axios**: HTTP client for API requests

### UI & Styling Dependencies
- **@radix-ui/react-***: Comprehensive set of unstyled, accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for creating variant-based component APIs
- **lucide-react**: Icon library

### Chart & Visualization
- **chart.js**: Powerful charting library for data visualization
- **react-chartjs-2**: React wrapper for Chart.js

### File Processing
- **multer**: Middleware for handling multipart/form-data file uploads

### Development Tools
- **vite**: Build tool and development server
- **typescript**: Type checking and enhanced developer experience
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay for Replit environment

### External API Integrations
- **n8n Webhooks**: Configurable webhook URLs for AI-powered email generation, meeting notes processing, and data analysis
- **Business News API**: External service for fetching business news and strategy insights (URL configurable via environment variables)
- **OpenAI/LLM API**: For voice assistant chatbot functionality (API key configurable via environment variables)

### Browser APIs
- **Web Speech API**: For voice recognition and text-to-speech capabilities
- **File API**: For handling file uploads and processing