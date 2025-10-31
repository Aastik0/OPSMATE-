# OPsMate.ai - One-Person Company AI Manager

A comprehensive React dashboard designed for one-person companies, featuring AI-powered email generation, meeting notes processing, task management, data visualization, and voice assistant capabilities.

## Features

### 🤖 AI-Powered Tools
- **Email Generator**: Generate professional emails using AI via n8n webhook integration
- **Meeting Notes Processor**: Upload audio files to extract and automatically schedule tasks
- **Voice Assistant**: Interactive chatbot with speech recognition and text-to-speech
- **Data Visualization**: Upload CSV/Excel files to generate interactive charts

### 📊 Business Management
- **Task Manager**: Complete CRUD operations for tasks with priority levels and due dates
- **Reminder System**: Automatic notifications for upcoming and overdue tasks
- **Business News**: Live feed of relevant business news and updates
- **Weekly Strategy Digest**: AI-curated business insights and recommendations

### 🎨 Modern Interface
- **Responsive Design**: Mobile-friendly interface built with TailwindCSS
- **Real-time Updates**: Live data updates using React Query
- **Interactive Charts**: Powered by Chart.js for data visualization
- **Voice Recognition**: Web Speech API integration for hands-free interaction

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **TailwindCSS** for styling
- **Wouter** for routing
- **TanStack Query** for data fetching
- **Chart.js** for data visualization
- **shadcn/ui** components
- **Web Speech API** for voice features

### Backend
- **Node.js** with Express
- **SQLite** with in-memory storage
- **Multer** for file uploads
- **Axios** for HTTP requests
- **n8n webhook** integrations

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd opsmate-ai
