# Photo Filter Booth

A modern web-based photo filter application that allows users to apply real-time filters to uploaded images or webcam feeds. Built with Flask, OpenCV, and vanilla JavaScript.

## 🌟 Implemented Features

### Core Functionality
- ✅ **Dual Mode Operation**
  - 📁 Upload Mode: Upload images from device and apply filters
  - 📷 Webcam Mode: Real-time filter application on live webcam feed (30 FPS)

### Filter Collection (7 Filters)
- ✅ **No Filter**: Original image
- ✅ **Gaussian Blur**: Smooth blur effect (15×15 kernel)
- ✅ **Box Blur**: Customizable kernel size (3×3 to 51×51)
- ✅ **Sharpen**: Enhance edges and details using kernel convolution
- ✅ **Edge Detection**: Canny edge detection (100/200 thresholds)
- ✅ **Canny Edge**: Advanced edge detection (80/150 thresholds)
- ✅ **Sobel Edge**: Gradient-based edge detection

### Advanced Features
- ✅ **Keyboard Shortcuts**: Press 1-7 to instantly apply filters
- ✅ **Side-by-Side Comparison**: View all filters simultaneously
- ✅ **Customizable Box Blur**: Adjust kernel size with interactive dialog
- ✅ **Save/Export Options**:
  - Custom filename and format (JPEG, PNG, WebP)
  - Quality control (1-100%)
  - Optional timestamp
  - Quick download or advanced save
- ✅ **Collage Generation**: Download all filters as single image
- ✅ **FPS Counter**: Real-time performance monitoring with color coding
- ✅ **Drag & Drop**: Easy image upload interface

### User Experience
- ✅ **Responsive Design**: Works on desktop, tablet, and mobile
- ✅ **Modern UI**: Clean interface with gradient accents
- ✅ **Loading States**: Visual feedback during processing
- ✅ **Error Handling**: User-friendly error messages
- ✅ **Real-time Preview**: Instant filter application
- ✅ **Performance Optimized**: Adaptive resolution scaling for smooth 30 FPS

## Installation

1. Install Python 3.8 or higher
2. Install dependencies:

```bash
pip install -r requirements.txt
```

## Usage

### Web Application (Recommended)

Run the web server:

```bash
python run.py
```

Then open your browser and navigate to: `http://localhost:5000`

### Desktop Application

Run the standalone GUI application:

```bash
python src/photo_filter_app.py
```

### Keyboard Controls

| Key | Action |
|-----|--------|
| `Q` or `ESC` | Quit the application |
| `0` | No filter (original) |
| `1` | Blur filter |
| `2` | Sharpen filter |
| `3` | Edge detection filter |
| `I` | Load image from file |
| `W` | Switch back to webcam |
| `S` | Save current filtered frame |

## How It Works

### Video Capture
The application uses OpenCV to capture video from your default webcam (camera index 0). The video stream is displayed in real-time with the selected filter applied.

### Filters

- **Blur**: Applies Gaussian blur with a 15x15 kernel for smooth, soft images
- **Sharpen**: Uses a convolution kernel to enhance edges and details
- **Edge Detection**: Converts to grayscale and applies Canny edge detection to highlight edges

### Image Mode
Press `I` to switch to image mode. You can then load a static image file and apply filters to it. Press `W` to return to webcam mode.

## Project Structure

```
FilterPhotoBooth/
│
├── src/
│   ├── server.py              # Flask web server
│   ├── filter_processor.py    # Filter implementations
│   ├── photo_filter_app.py    # Desktop GUI application
│   ├── static/                # CSS and JavaScript files
│   ├── templates/             # HTML templates
│   └── uploads/               # Temporary upload storage
│
├── assets/                    # Sample images and resources
│
├── screenshots/               # Application screenshots
│
├── run.py                     # Main entry point
├── README.md                  # This file
├── requirements.txt           # Python dependencies
└── .gitignore                 # Git ignore rules
```

## Requirements

- Python 3.8+
- OpenCV (cv2)
- NumPy

## Tips

- Ensure your webcam is not being used by another application
- Saved images are stored in the current directory with timestamps
- The application window can be resized as needed
- Press filters keys multiple times to see the effect toggle

## Troubleshooting

**Webcam not opening**: Make sure no other application is using your webcam and you have proper permissions.

**Image not loading**: Verify the image path is correct and the file format is supported (JPG, PNG, etc.).

## 🤖 Reflection on Using Windsurf AI

### Development Experience

Building this Photo Filter Booth application with **Windsurf AI** was an incredibly efficient and educational experience. Here are the key takeaways:

#### What Worked Well

**1. Rapid Prototyping**
- Windsurf helped quickly scaffold the Flask backend and frontend structure
- Generated boilerplate code for API endpoints, saving significant time
- Provided instant feedback on code structure and best practices

**2. Feature Implementation**
- **Webcam Integration**: Windsurf guided the implementation of WebRTC for real-time video capture
- **Filter Processing**: Helped optimize OpenCV filter algorithms for 30 FPS performance
- **UI/UX Design**: Generated modern, responsive CSS with gradient themes and animations
- **Comparison View**: Assisted in creating the side-by-side filter comparison feature

**3. Problem Solving**
- **Performance Optimization**: Windsurf suggested adaptive resolution scaling and frame throttling to achieve 30 FPS
- **Error Handling**: Helped implement comprehensive error handling for webcam permissions and file uploads
- **Code Organization**: Guided the refactoring into a clean, modular structure

**4. Documentation**
- Generated comprehensive README files with clear instructions
- Created project structure documentation automatically
- Provided inline code comments for maintainability

#### Challenges and Learning

**1. Understanding AI Suggestions**
- Initially needed to verify and test AI-generated code snippets
- Learned to ask specific questions for better results
- Developed a workflow of "AI suggests → I review → I test"

**2. Iterative Refinement**
- Some features required multiple iterations to get right (e.g., FPS optimization)
- Windsurf excelled at incremental improvements based on feedback
- The comparison view feature evolved through several refinements

**3. Integration Complexity**
- Combining frontend JavaScript with backend Flask required careful coordination
- Windsurf helped bridge the gap between technologies
- Base64 encoding/decoding for image transfer was streamlined with AI assistance

#### Productivity Impact

**Time Saved**: Estimated **60-70% reduction** in development time compared to manual coding
- Boilerplate code: ~80% faster
- Feature implementation: ~50% faster
- Debugging and optimization: ~40% faster
- Documentation: ~90% faster

**Code Quality**: Windsurf consistently suggested:
- Modern JavaScript practices (async/await, promises)
- Proper error handling patterns
- Responsive CSS with mobile-first approach
- RESTful API design principles

#### Key Learnings

1. **AI as a Pair Programmer**: Windsurf works best as a collaborative partner, not a replacement for understanding
2. **Specificity Matters**: Detailed prompts yield better, more targeted results
3. **Iterative Development**: Breaking features into small steps works well with AI assistance
4. **Code Review Essential**: Always review and test AI-generated code before integration
5. **Documentation Excellence**: AI excels at creating comprehensive, well-structured documentation

#### Would I Use Windsurf Again?

**Absolutely!** The productivity gains and code quality improvements make it an invaluable tool for:
- Rapid prototyping and MVP development
- Learning new frameworks and libraries
- Implementing complex features with guidance
- Maintaining consistent code style and documentation

### Recommendation

Windsurf AI is highly recommended for developers who:
- Want to accelerate development without sacrificing quality
- Are learning new technologies and need guidance
- Value clean, well-documented code
- Appreciate iterative, collaborative development

**Rating**: ⭐⭐⭐⭐⭐ (5/5)

---

## Future Enhancements

Potential features to add:
- More filters (sepia, vintage, cartoon, etc.)
- Adjustable filter intensity sliders
- Video recording capability
- Batch image processing
- Custom filter creation
- User accounts and saved presets
- Social media sharing integration
