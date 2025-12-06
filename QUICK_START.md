# Quick Start Guide

## 🚀 Get Started in 3 Steps

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Run the Application
```bash
python run.py
```

### 3. Open Your Browser
Navigate to: **http://localhost:5000**

---

## 🎯 First Time Setup

### Prerequisites
- Python 3.8 or higher
- Webcam (optional, for live filtering)
- Modern web browser (Chrome, Firefox, Edge)

### Installation
```bash
# Clone or download the repository
cd FilterPhotoBooth

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the application
python run.py
```

---

## 📸 Using the Application

### Upload Mode
1. Click **"📤 Upload Image"**
2. Select an image from your computer
3. Choose a filter from the grid
4. Click **"💾 Save Image"** to download

### Webcam Mode
1. Click **"📷 Webcam"**
2. Allow camera permissions
3. Press number keys (1-7) to apply filters
4. Click **"💾 Save Image"** to capture

### Comparison View
1. Upload an image
2. Click **"🔍 Compare Filters"**
3. View all filters side-by-side
4. Download individual or collage

---

## ⌨️ Keyboard Shortcuts

| Key | Filter |
|-----|--------|
| **1** | Gaussian Blur |
| **2** | Box Blur |
| **3** | Sharpen |
| **4** | Edge Detection |
| **5** | Canny Edge |
| **6** | Sobel Edge |
| **7** | Original (No Filter) |

---

## 🎨 Available Filters

### Gaussian Blur
Smooth, natural blur effect
- Best for: Portraits, backgrounds
- Intensity: Medium

### Box Blur
Customizable blur with kernel size
- Best for: Adjustable blur effects
- Intensity: 3×3 to 51×51

### Sharpen
Enhance edges and details
- Best for: Text, fine details
- Intensity: High

### Edge Detection
Highlight edges and contours
- Best for: Outlines, sketches
- Intensity: High contrast

### Canny Edge
Advanced edge detection
- Best for: Technical drawings
- Intensity: Precise edges

### Sobel Edge
Gradient-based edge detection
- Best for: Directional edges
- Intensity: Smooth gradients

---

## 💾 Saving Images

### Quick Download
- One-click download
- Auto-named with timestamp
- JPEG format

### Custom Save
- Custom filename
- Choose format (JPEG, PNG, WebP)
- Adjust quality (1-100%)
- Optional timestamp

### Batch Download
- Compare view: Download all filters
- Collage: Single image with all versions

---

## 🔧 Troubleshooting

### Webcam Not Working
- Check browser permissions
- Close other apps using webcam
- Try different browser
- Refresh the page

### Slow Performance
- Reduce image size
- Use lighter filters (avoid edge detection)
- Close other browser tabs
- Check FPS counter (target: 28-30 FPS)

### Upload Fails
- Check file size (max 16MB)
- Supported formats: JPG, PNG, GIF, BMP, WebP
- Try different image

### Server Won't Start
- Check if port 5000 is available
- Install all dependencies
- Check Python version (3.8+)

---

## 📱 Mobile Usage

The web interface is responsive and works on mobile devices:
- Touch-friendly buttons
- Responsive grid layout
- Mobile camera access
- Optimized for small screens

---

## 🎯 Tips & Tricks

**Performance**
- Use 640×480 resolution for best FPS
- Lighter filters = faster processing
- Close comparison view when not needed

**Quality**
- Use PNG for lossless quality
- Use JPEG for smaller files
- Use WebP for best compression

**Workflow**
1. Upload image
2. Try different filters with keyboard
3. Use comparison view to decide
4. Save your favorite

**Keyboard Shortcuts**
- Press 1-7 rapidly to preview filters
- Works in both upload and webcam mode
- No need to click buttons

---

## 🆘 Need Help?

Check the documentation:
- **README.md** - General overview
- **WEB_README.md** - Web app details
- **PROJECT_STRUCTURE.md** - Code organization

---

## 🎉 You're Ready!

Start filtering your photos now:
```bash
python run.py
```

Open **http://localhost:5000** and enjoy! 🎨✨
