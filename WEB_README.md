# Photo Filter Booth - Web Application

A modern web-based photo filter application that allows users to apply real-time filters to uploaded images or webcam feeds. Built with Flask, OpenCV, and vanilla JavaScript.

## 🌟 Features

### Two Modes of Operation
- **📁 Upload Mode**: Upload images from your device and apply filters
- **📷 Webcam Mode**: Real-time filter application on webcam feed

### Available Filters
- **No Filter**: Original image
- **Gaussian Blur**: Smooth blur effect (15×15 kernel)
- **Box Blur**: 5×5 convolution blur with uniform averaging
- **Sharpen**: Enhance edges and details using kernel convolution
- **Edge Detection**: Canny edge detection (100/200 thresholds)
- **Canny Edge**: Canny edge detection (80/150 thresholds)

### Modern UI Features
- Clean, responsive design that works on desktop and mobile
- Drag & drop image upload
- Real-time webcam processing (~30 FPS)
- Loading states and error handling
- Download processed images
- Intuitive filter selection

## 📋 Requirements

- Python 3.8 or higher
- Webcam (for webcam mode)
- Modern web browser with JavaScript enabled

## 🚀 Installation

### 1. Clone or Download the Project

```bash
cd FilterPhotoBooth
```

### 2. Create a Virtual Environment (Recommended)

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

This will install:
- `opencv-python` - Image processing
- `numpy` - Numerical operations
- `Flask` - Web framework
- `Flask-CORS` - Cross-origin resource sharing
- `Werkzeug` - WSGI utilities

## 🎮 Running the Application

### Start the Server

```bash
python server.py
```

You should see output like:

```
==================================================
🎨 Photo Filter Booth Web Server
==================================================
📁 Upload folder: C:\...\FilterPhotoBooth\uploads
🌐 Server starting at: http://localhost:5000
📝 Available filters: 6
==================================================

 * Running on all addresses (0.0.0.0)
 * Running on http://127.0.0.1:5000
 * Running on http://192.168.x.x:5000
```

### Access the Web Interface

Open your web browser and navigate to:

```
http://localhost:5000
```

## 📖 How to Use

### Upload Mode

1. Click the **"📁 Upload Image"** button at the top
2. Either:
   - Click the upload area to select an image
   - Drag and drop an image onto the upload area
3. Select a filter from the filter grid
4. View the processed image in the preview section
5. Click **"💾 Download"** to save the filtered image

**Supported formats**: PNG, JPG, JPEG, GIF, BMP, WEBP (max 16MB)

### Webcam Mode

1. Click the **"📷 Webcam"** button at the top
2. Click **"Start Webcam"** and allow camera access when prompted
3. Select a filter from the filter grid
4. The filter is applied in real-time to your webcam feed
5. Click **"Stop Webcam"** when finished

## 🏗️ Project Structure

```
FilterPhotoBooth/
├── server.py                  # Flask backend server
├── filter_processor.py        # Image processing module
├── photo_filter_app.py        # Original CLI application
├── requirements.txt           # Python dependencies
├── templates/
│   └── index.html            # Main HTML template
├── static/
│   ├── style.css             # Styling
│   └── script.js             # Client-side JavaScript
├── uploads/                   # Temporary upload folder (auto-created)
├── README.md                  # CLI application documentation
└── WEB_README.md             # This file (web app documentation)
```

## 🔧 API Endpoints

The Flask server provides the following REST API endpoints:

### `GET /`
Serves the main web interface.

### `GET /api/filters`
Returns list of available filters.

**Response:**
```json
{
  "success": true,
  "filters": [
    {
      "id": "none",
      "name": "No Filter",
      "description": "Original image"
    },
    ...
  ]
}
```

### `POST /api/process-image`
Process an uploaded image with a filter.

**Request:**
- `image`: Image file (multipart/form-data)
- `filter`: Filter name (form field)

**Response:**
```json
{
  "success": true,
  "message": "Image processed successfully",
  "filter": "blur",
  "image": "data:image/jpeg;base64,..."
}
```

### `POST /api/process-webcam`
Process a webcam frame with a filter.

**Request:**
```json
{
  "image": "base64_encoded_image_data",
  "filter": "sharpen"
}
```

**Response:**
```json
{
  "success": true,
  "image": "data:image/jpeg;base64,..."
}
```

### `GET /api/health`
Health check endpoint.

**Response:**
```json
{
  "success": true,
  "status": "running",
  "version": "1.0.0"
}
```

## 🎨 Customization

### Adding New Filters

1. **Add filter method to `filter_processor.py`:**

```python
def apply_custom_filter(self, image: np.ndarray) -> np.ndarray:
    """Apply custom filter."""
    # Your filter logic here
    return processed_image
```

2. **Update `apply_filter()` method:**

```python
elif filter_name == "custom":
    return self.apply_custom_filter(image)
```

3. **Add filter to `get_available_filters()`:**

```python
{"id": "custom", "name": "Custom Filter", "description": "My custom filter"}
```

### Changing Server Port

Edit `server.py` at the bottom:

```python
app.run(debug=True, host='0.0.0.0', port=8080)  # Change port here
```

### Adjusting Upload Limits

Edit `server.py` configuration:

```python
MAX_FILE_SIZE = 32 * 1024 * 1024  # Change to 32MB
```

## 🐛 Troubleshooting

### Webcam Not Working

- **Permission denied**: Ensure your browser has camera permissions
- **Already in use**: Close other applications using the webcam
- **HTTPS required**: Some browsers require HTTPS for camera access. Use `localhost` for development.

### Server Won't Start

- **Port already in use**: Change the port in `server.py`
- **Module not found**: Ensure all dependencies are installed: `pip install -r requirements.txt`
- **Python version**: Verify you're using Python 3.8+

### Image Upload Fails

- **File too large**: Maximum size is 16MB by default
- **Unsupported format**: Use PNG, JPG, JPEG, GIF, BMP, or WEBP
- **CORS errors**: Flask-CORS is configured to allow all origins in development

### Slow Processing

- Images are automatically processed at reasonable resolution
- For faster webcam processing, reduce the video resolution in `script.js`:
  ```javascript
  video: { width: 320, height: 240 }  // Lower resolution
  ```

## 🔒 Security Notes

**This application is designed for LOCAL USE ONLY.**

For production deployment:
- Remove `debug=True` from `server.py`
- Configure proper CORS settings
- Add authentication/authorization
- Implement rate limiting
- Use HTTPS
- Validate and sanitize all inputs
- Set up proper file upload security

## 📱 Browser Compatibility

- **Chrome/Edge**: ✅ Full support
- **Firefox**: ✅ Full support
- **Safari**: ✅ Full support (may need HTTPS for webcam)
- **Mobile browsers**: ✅ Responsive design, webcam support varies

## 🤝 Integration with CLI Application

The original CLI application (`photo_filter_app.py`) is preserved and can still be used:

```bash
python photo_filter_app.py
```

The web application uses the refactored `filter_processor.py` module which contains the core filtering logic.

## 📄 License

This project is provided as-is for educational and personal use.

## 🙏 Acknowledgments

- **OpenCV**: Computer vision and image processing
- **Flask**: Lightweight web framework
- **NumPy**: Numerical computing

---

**Enjoy filtering! 🎨📸**

For issues or questions, check the troubleshooting section or review the code comments.
