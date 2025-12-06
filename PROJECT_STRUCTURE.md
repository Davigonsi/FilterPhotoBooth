# Photo Filter Booth - Project Structure

## 📁 Directory Organization

```
FilterPhotoBooth/
│
├── src/                           # Source code directory
│   ├── server.py                  # Flask web server (main web app)
│   ├── filter_processor.py        # Filter implementations and processing logic
│   ├── photo_filter_app.py        # Desktop GUI application (OpenCV)
│   │
│   ├── static/                    # Frontend assets
│   │   ├── script.js              # JavaScript for web interface
│   │   └── style.css              # CSS styling
│   │
│   ├── templates/                 # HTML templates
│   │   └── index.html             # Main web interface
│   │
│   └── uploads/                   # Temporary upload storage
│       └── .gitkeep               # Keep directory in git
│
├── assets/                        # Sample images and resources
│   └── README.md                  # Assets documentation
│
├── screenshots/                   # Application screenshots
│   └── README.md                  # Screenshots documentation
│
├── run.py                         # Main entry point (starts web server)
├── README.md                      # Project documentation
├── WEB_README.md                  # Web application specific docs
├── requirements.txt               # Python dependencies
├── .gitignore                     # Git ignore rules
└── git-push.bat                   # Git push automation script
```

## 🎯 File Descriptions

### Core Application Files

**`run.py`**
- Main entry point for the web application
- Starts the Flask server on port 5000
- Adds src directory to Python path

**`src/server.py`**
- Flask web server implementation
- API endpoints for image processing
- Handles file uploads and filter application
- Serves static files and templates

**`src/filter_processor.py`**
- Filter implementation class
- Contains all image processing algorithms:
  - Gaussian Blur
  - Box Blur (customizable kernel)
  - Sharpen
  - Edge Detection (Canny)
  - Sobel Edge Detection
- Optimized for real-time processing

**`src/photo_filter_app.py`**
- Standalone desktop GUI application
- Uses OpenCV for webcam capture
- Keyboard-based filter controls
- Direct image saving

### Frontend Files

**`src/static/script.js`**
- Web interface JavaScript
- Webcam handling and frame processing
- Filter selection and application
- Comparison view generation
- Save/export functionality
- FPS counter and performance monitoring

**`src/static/style.css`**
- Modern, responsive styling
- Dark theme with gradient accents
- Modal dialogs and animations
- Grid layouts for filters and comparisons

**`src/templates/index.html`**
- Main web interface HTML
- Filter selection grid
- Preview section
- Comparison view
- Modal dialogs (save, kernel size)

### Configuration Files

**`requirements.txt`**
```
flask==3.0.0
flask-cors==4.0.0
opencv-python==4.8.1.78
numpy==1.24.3
```

**`.gitignore`**
- Python cache files
- Virtual environments
- Upload directories
- IDE configurations
- OS-specific files

## 🚀 Running the Application

### Web Application
```bash
python run.py
```
Access at: `http://localhost:5000`

### Desktop Application
```bash
python src/photo_filter_app.py
```

## 📦 Key Features by File

### server.py
- `/api/filters` - Get available filters
- `/api/process-image` - Process uploaded images
- `/api/process-webcam` - Process webcam frames
- Optimized for 30 FPS webcam processing

### filter_processor.py
- Dynamic kernel size for box blur
- Efficient filter switching
- Grayscale conversion for edge detection
- Sobel gradient calculation

### script.js
- Real-time webcam processing
- Keyboard shortcuts (1-7 for filters)
- Side-by-side comparison view
- Collage generation
- Custom save options (format, quality, naming)
- FPS monitoring with color coding

## 🎨 Design Patterns

**Separation of Concerns**
- Backend: Python/Flask (server.py, filter_processor.py)
- Frontend: HTML/CSS/JS (templates/, static/)
- Desktop: Standalone OpenCV app (photo_filter_app.py)

**Modular Architecture**
- Filter logic isolated in filter_processor.py
- Web server separate from filter implementation
- Reusable components across web and desktop

**Performance Optimization**
- Adaptive resolution scaling
- Frame rate throttling
- Parallel filter processing for comparisons
- Efficient JPEG encoding

## 📝 Development Notes

**Adding New Filters**
1. Add method to `FilterProcessor` class in `filter_processor.py`
2. Register in `get_available_filters()` method
3. Update `apply_filter()` method
4. Frontend will automatically detect new filter

**Modifying UI**
- Edit `templates/index.html` for structure
- Edit `static/style.css` for styling
- Edit `static/script.js` for functionality

**Changing Server Configuration**
- Port: Modify `run.py` (default: 5000)
- Upload limits: Modify `server.py` MAX_FILE_SIZE
- CORS settings: Modify `server.py` CORS configuration

## 🔧 Maintenance

**Cleaning Up**
```bash
# Remove Python cache
rm -rf __pycache__ src/__pycache__

# Clear uploads
rm -rf src/uploads/*
```

**Updating Dependencies**
```bash
pip install -r requirements.txt --upgrade
```

## 📊 Project Statistics

- **Total Python Files**: 3 (server.py, filter_processor.py, photo_filter_app.py)
- **Total JavaScript Files**: 1 (script.js)
- **Total CSS Files**: 1 (style.css)
- **Total HTML Files**: 1 (index.html)
- **Filters Available**: 7 (None, Gaussian Blur, Box Blur, Sharpen, Edge, Canny, Sobel)
- **API Endpoints**: 3

## 🎯 Future Enhancements

**Potential Structure Changes**
- Add `tests/` directory for unit tests
- Add `docs/` directory for detailed documentation
- Add `config/` directory for configuration files
- Add `logs/` directory for application logs
- Split `script.js` into modules (filters.js, webcam.js, ui.js)

**Feature Additions**
- Add `src/models/` for ML-based filters
- Add `src/utils/` for helper functions
- Add `src/middleware/` for authentication
- Add database integration for user preferences
