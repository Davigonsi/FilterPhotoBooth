"""
Flask server for Photo Filter Booth web application.
"""
from flask import Flask, request, jsonify, send_from_directory, render_template
from flask_cors import CORS
from werkzeug.utils import secure_filename
import os
import cv2
import base64
import numpy as np
from filter_processor import FilterProcessor

app = Flask(__name__, static_folder='static', template_folder='templates')
CORS(app)

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'}
MAX_FILE_SIZE = 16 * 1024 * 1024  # 16MB

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE

# Create upload folder if it doesn't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Initialize filter processor
processor = FilterProcessor()


def allowed_file(filename):
    """Check if file extension is allowed."""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route('/')
def index():
    """Serve the main page."""
    return render_template('index.html')


@app.route('/api/filters', methods=['GET'])
def get_filters():
    """Get list of available filters."""
    try:
        filters = processor.get_available_filters()
        return jsonify({
            'success': True,
            'filters': filters
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/process-image', methods=['POST'])
def process_image():
    """Process uploaded image with selected filter."""
    try:
        # Check if file is present
        if 'image' not in request.files:
            return jsonify({
                'success': False,
                'error': 'No image file provided'
            }), 400
        
        file = request.files['image']
        filter_name = request.form.get('filter', 'none')
        kernel_size = int(request.form.get('kernel_size', 5))
        
        # Check if file is selected
        if file.filename == '':
            return jsonify({
                'success': False,
                'error': 'No file selected'
            }), 400
        
        # Validate file type
        if not allowed_file(file.filename):
            return jsonify({
                'success': False,
                'error': f'Invalid file type. Allowed: {", ".join(ALLOWED_EXTENSIONS)}'
            }), 400
        
        # Read image from upload
        file_bytes = np.frombuffer(file.read(), np.uint8)
        image = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
        
        if image is None:
            return jsonify({
                'success': False,
                'error': 'Failed to decode image'
            }), 400
        
        # Apply filter with kernel size
        filtered_image = processor.apply_filter(image, filter_name, kernel_size)
        
        # Encode to base64
        _, buffer = cv2.imencode('.jpg', filtered_image)
        image_base64 = base64.b64encode(buffer).decode('utf-8')
        
        return jsonify({
            'success': True,
            'message': 'Image processed successfully',
            'filter': filter_name,
            'image': f'data:image/jpeg;base64,{image_base64}'
        })
    
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Server error: {str(e)}'
        }), 500


@app.route('/api/process-webcam', methods=['POST'])
def process_webcam():
    """Process webcam frame with selected filter - optimized for real-time performance."""
    try:
        data = request.get_json()
        
        if not data or 'image' not in data:
            return jsonify({
                'success': False,
                'error': 'No image data provided'
            }), 400
        
        filter_name = data.get('filter', 'none')
        kernel_size = int(data.get('kernel_size', 5))
        image_data = data['image']
        
        # Remove data URL prefix if present
        if ',' in image_data:
            image_data = image_data.split(',')[1]
        
        # Decode base64 (optimized)
        image_bytes = base64.b64decode(image_data)
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            return jsonify({
                'success': False,
                'error': 'Failed to decode image'
            }), 400
        
        # Apply filter with kernel size
        filtered_image = processor.apply_filter(image, filter_name, kernel_size)
        
        # Encode back to base64 with optimized quality for speed (30 FPS target)
        # Lower quality = faster encoding/decoding = higher FPS
        encode_params = [
            cv2.IMWRITE_JPEG_QUALITY, 70,  # Reduced to 70 for 30 FPS
            cv2.IMWRITE_JPEG_OPTIMIZE, 0    # Disable optimization for speed
        ]
        _, buffer = cv2.imencode('.jpg', filtered_image, encode_params)
        image_base64 = base64.b64encode(buffer).decode('utf-8')
        
        return jsonify({
            'success': True,
            'image': f'data:image/jpeg;base64,{image_base64}'
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Server error: {str(e)}'
        }), 500


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'success': True,
        'status': 'running',
        'version': '1.0.0'
    })


@app.errorhandler(413)
def request_entity_too_large(error):
    """Handle file too large error."""
    return jsonify({
        'success': False,
        'error': f'File too large. Maximum size is {MAX_FILE_SIZE // (1024*1024)}MB'
    }), 413


if __name__ == '__main__':
    print("\n" + "="*50)
    print("🎨 Photo Filter Booth Web Server")
    print("="*50)
    print(f"📁 Upload folder: {os.path.abspath(UPLOAD_FOLDER)}")
    print(f"🌐 Server starting at: http://localhost:5000")
    print(f"📝 Available filters: {len(processor.get_available_filters())}")
    print("="*50 + "\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
