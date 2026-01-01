# CXG Decision Trace

AI-assisted survey validation platform for luxury retail evaluations. This tool helps quality teams validate mystery shopping surveys by providing AI-powered analysis of potential inconsistencies, then learning from human expert decisions.

![CXG Decision Trace](https://img.shields.io/badge/React-18-blue) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-blue) ![Vite](https://img.shields.io/badge/Vite-5-purple)

## Features

- **Survey Queue**: View and filter surveys pending validation
- **AI Analysis**: Automated detection of score-narrative mismatches, plausibility issues, terminology problems
- **Expert Review**: Three-option assessment (Agree/Disagree/Partial) with reasoning capture
- **Learning Feedback**: Real-time visualization of AI learning from human decisions
- **Dashboard**: Track accuracy improvements and learned patterns

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete Digital Ocean hosting instructions.

### Quick Deploy to Digital Ocean App Platform

1. Push this repo to GitHub
2. Go to [Digital Ocean App Platform](https://cloud.digitalocean.com/apps)
3. Connect your GitHub repo
4. Set build command: `npm run build`
5. Set output directory: `dist`
6. Deploy!

## Tech Stack

- **React 18** - UI framework
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **Vite** - Build tool

## Project Structure

```
cxg-deploy/
├── src/
│   ├── App.jsx          # Main application component
│   ├── main.jsx         # React entry point
│   └── index.css        # Tailwind + custom styles
├── index.html           # HTML template
├── package.json         # Dependencies
├── vite.config.js       # Vite configuration
├── tailwind.config.js   # Tailwind configuration
├── Dockerfile           # Docker deployment
├── nginx.conf           # Nginx configuration
└── DEPLOYMENT.md        # Deployment guide
```

## Demo Data

The app includes 20 synthetic luxury retail surveys with realistic:
- Brands (Maison Lumière, Casa Valentina, Royal Heritage, etc.)
- Locations (Dubai Mall, Place Vendôme, Ginza, Bond Street, etc.)
- Planted issues (score mismatches, terminology, plausibility concerns)
- Regional context (Gulf, European, APAC calibration differences)

## License

MIT
