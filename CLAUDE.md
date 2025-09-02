# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm start` or `npm run dev` - Starts the Express.js server on port 3000 (or PORT env variable)
- Server serves static files from `/public` directory and provides REST API endpoints
- SQLite database is automatically created at `./database.sqlite` if it doesn't exist

## Architecture Overview

**Radio Calico** is a web-based internet radio streaming application with user rating functionality.

### Backend (server.js)
- **Express.js server** with CORS enabled
- **SQLite database** with two main tables:
  - `users` - Basic user information (currently unused by frontend)
  - `song_ratings` - Track ratings with user fingerprinting (thumbs up/down)
- **REST API endpoints**:
  - `/api/ratings/:songId` - GET aggregate ratings for a track
  - `/api/ratings` - POST to submit a rating
  - `/api/user-rating/:songId/:userFingerprint` - GET user's rating for a track
  - `/api/users` - GET/POST user management (unused by frontend)

### Frontend (public/ directory)
- **Single-page application** with HTML (`index.html`), external CSS (`styles.css`), and external JavaScript (`script.js`)
- **HLS.js integration** for streaming audio from CloudFront CDN
- **User fingerprinting** using browser characteristics + IP address for anonymous rating system
- **Real-time metadata fetching** every 10 seconds from external metadata API
- **Responsive design** with mobile breakpoints

### Key Frontend Components
- `RadioPlayer` class manages audio streaming, metadata updates, and user interactions
- Album art display with fallback placeholder
- Track information section (artist, title, album, quality info)
- Audio player controls (play/pause, volume, time display)
- Rating system (thumbs up/down with counts)
- Previous tracks listing

### External Dependencies
- **Audio Stream**: CloudFront HLS endpoint (`https://d3d4yli4hf5bmh.cloudfront.net/hls/live.m3u8`)
- **Metadata API**: `https://d3d4yli4hf5bmh.cloudfront.net/metadatav2.json`
- **Album Art**: `https://d3d4yli4hf5bmh.cloudfront.net/cover.jpg`
- **IP Address API**: `https://api.ipify.org` for user fingerprinting

### Design System
Brand colors and typography are defined in CSS variables following the Radio Calico style guide:
- Colors: Mint (#D8F2D5), Forest Green (#1F4E23), Teal (#38A29D), Calico Orange (#EFA63C), Charcoal (#231F20), Cream (#F5EADA)
- Fonts: Montserrat for headings, Open Sans for body text
- Layout uses flexbox with 1200px max width and responsive mobile design

The application follows a clean, music-focused design with large album artwork and minimal interface elements.