# Radio Calico 🐱🎵

A web-based internet radio streaming application featuring high-quality audio streaming, real-time metadata updates, and user rating functionality.

## Features

- **High-Quality Audio Streaming**: HLS lossless audio streaming (24-bit / 48 kHz)
- **Real-time Metadata**: Live track information updates every 10 seconds
- **User Rating System**: Anonymous thumbs up/down rating using browser fingerprinting
- **Album Artwork**: Dynamic album art display with fallback placeholders
- **Recently Played**: Shows the last 5 tracks that were played
- **Responsive Design**: Mobile-friendly interface with responsive breakpoints
- **Clean UI**: Music-focused design following the Radio Calico brand guidelines

## Technology Stack

### Backend
- **Node.js** with Express.js web framework
- **SQLite** database for user ratings storage
- **CORS** enabled for cross-origin requests

### Frontend
- **Vanilla JavaScript** with ES6+ features
- **HLS.js** for HTTP Live Streaming support
- **CSS3** with CSS custom properties (variables)
- **Responsive design** with mobile breakpoints

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/radiocalico.git
cd radiocalico
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

4. Open your browser and navigate to `http://localhost:3000`

## Development

The application follows a clean separation of concerns:

- `public/index.html` - HTML structure and content
- `public/styles.css` - All styling and visual presentation  
- `public/script.js` - Complete JavaScript functionality
- `server.js` - Express.js backend server
- `CLAUDE.md` - Development documentation for AI assistants

### API Endpoints

- `GET /api/ratings/:songId` - Get aggregate ratings for a track
- `POST /api/ratings` - Submit a rating (1 for thumbs up, -1 for thumbs down)
- `GET /api/user-rating/:songId/:userFingerprint` - Get user's rating for a track
- `GET /api/users` - Get all users (unused by frontend)
- `POST /api/users` - Create a new user (unused by frontend)

### External Dependencies

The application relies on these external services:
- **Audio Stream**: CloudFront HLS endpoint
- **Metadata API**: Real-time track information
- **Album Art**: Dynamic cover art images
- **IP Address API**: For user fingerprinting

## Design System

Radio Calico follows a cohesive brand design:

### Colors
- **Mint**: `#D8F2D5` - Background fills and accents
- **Forest Green**: `#1F4E23` - Primary buttons and headings
- **Teal**: `#38A29D` - Interactive elements
- **Calico Orange**: `#EFA63C` - Call-to-action elements
- **Charcoal**: `#231F20` - Body text and outlines
- **Cream**: `#F5EADA` - Secondary backgrounds

### Typography
- **Headings**: Montserrat (500-700 weight)
- **Body Text**: Open Sans (400 weight)
- **Fallback**: System fonts for better performance

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License - see the [package.json](package.json) file for details.

## Acknowledgments

- HLS.js library for HTTP Live Streaming support
- Google Fonts for Montserrat and Open Sans typography
- Brand design and style guide included in `/RadioCalicoStyle/`