"""
Main entry point for Photo Filter Booth application.
Starts the Flask web server.
"""
import sys
import os

# Get the directory where this script is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SRC_DIR = os.path.join(BASE_DIR, 'src')

# Add src directory to path
sys.path.insert(0, SRC_DIR)

# Set environment variable to prevent reloader issues
os.environ['FLASK_RUN_FROM_CLI'] = 'false'

# Change working directory to src folder so Flask can find templates and static files
os.chdir(SRC_DIR)

# Import and run server
from server import app

if __name__ == '__main__':
    print("=" * 60)
    print("🎨 Photo Filter Booth - Web Application")
    print("=" * 60)
    print("\n📷 Starting server...")
    print("🌐 Open your browser and navigate to: http://localhost:5000")
    print("⌨️  Press Ctrl+C to stop the server\n")
    print("=" * 60)
    
    # Run without debug mode to avoid reloader issues
    app.run(debug=False, host='0.0.0.0', port=5000)
