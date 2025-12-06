"""
Photo filter processing module for web application.
Refactored from photo_filter_app.py to work with Flask backend.
"""
import cv2
import numpy as np
import base64
from typing import Tuple, Optional


class FilterProcessor:
    """Process images with various filters."""
    
    def __init__(self):
        # Pre-compute filter kernels for performance
        self.box_blur_kernel = np.ones((5, 5), dtype=np.float32) / 25.0
        self.sharpen_kernel = np.array([[-1, -1, -1],
                                        [-1,  9, -1],
                                        [-1, -1, -1]], dtype=np.float32)
    
    def apply_filter(self, image: np.ndarray, filter_name: str, kernel_size: int = 5) -> np.ndarray:
        """Apply the specified filter to the image."""
        if filter_name == "none":
            return image
        elif filter_name == "blur":
            return cv2.GaussianBlur(image, (15, 15), 0)
        elif filter_name == "box_blur":
            return self.apply_box_blur(image, kernel_size)
        elif filter_name == "sharpen":
            return self.apply_sharpen(image)
        elif filter_name == "edge":
            return self.apply_edge_detection(image)
        elif filter_name == "canny":
            return self.apply_canny_edge(image)
        elif filter_name == "sobel":
            return self.apply_sobel_edge(image)
        else:
            raise ValueError(f"Unknown filter: {filter_name}")
    
    def apply_box_blur(self, image: np.ndarray, kernel_size: int = 5) -> np.ndarray:
        """Apply box blur filter with customizable kernel size."""
        # Ensure kernel size is odd and positive
        kernel_size = max(3, kernel_size)
        if kernel_size % 2 == 0:
            kernel_size += 1
        
        # Create kernel dynamically
        kernel = np.ones((kernel_size, kernel_size), dtype=np.float32) / (kernel_size * kernel_size)
        return cv2.filter2D(image, -1, kernel)
    
    def apply_sharpen(self, image: np.ndarray) -> np.ndarray:
        """Apply sharpening filter using kernel convolution."""
        return cv2.filter2D(image, -1, self.sharpen_kernel)
    
    def apply_edge_detection(self, image: np.ndarray) -> np.ndarray:
        """Apply edge detection using Canny algorithm (100/200 thresholds)."""
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        edges = cv2.Canny(gray, 100, 200)
        return cv2.cvtColor(edges, cv2.COLOR_GRAY2BGR)
    
    def apply_canny_edge(self, image: np.ndarray) -> np.ndarray:
        """Apply Canny edge detection with thresholds 80 and 150."""
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        edges = cv2.Canny(gray, 80, 150)
        return cv2.cvtColor(edges, cv2.COLOR_GRAY2BGR)
    
    def apply_sobel_edge(self, image: np.ndarray) -> np.ndarray:
        """Apply Sobel edge detection."""
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Apply Sobel operator in X and Y directions
        sobel_x = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
        sobel_y = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
        
        # Compute gradient magnitude
        sobel_magnitude = np.sqrt(sobel_x**2 + sobel_y**2)
        
        # Normalize to 0-255 range
        sobel_magnitude = np.uint8(sobel_magnitude * 255 / sobel_magnitude.max())
        
        # Convert back to BGR for display
        return cv2.cvtColor(sobel_magnitude, cv2.COLOR_GRAY2BGR)
    
    def process_image_file(self, file_path: str, filter_name: str) -> Tuple[bool, str, Optional[np.ndarray]]:
        """
        Process an image file with the specified filter.
        
        Returns:
            Tuple of (success, message, processed_image)
        """
        try:
            # Read image
            image = cv2.imread(file_path)
            if image is None:
                return False, "Failed to read image file", None
            
            # Apply filter
            filtered_image = self.apply_filter(image, filter_name)
            
            return True, "Image processed successfully", filtered_image
        
        except Exception as e:
            return False, f"Error processing image: {str(e)}", None
    
    def process_webcam_frame(self, frame_data: bytes, filter_name: str) -> Tuple[bool, str, Optional[bytes]]:
        """
        Process a webcam frame with the specified filter.
        
        Args:
            frame_data: Base64 encoded image data
            filter_name: Name of filter to apply
            
        Returns:
            Tuple of (success, message, processed_frame_base64)
        """
        try:
            # Decode base64 image
            nparr = np.frombuffer(frame_data, np.uint8)
            image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            if image is None:
                return False, "Failed to decode image", None
            
            # Apply filter
            filtered_image = self.apply_filter(image, filter_name)
            
            # Encode back to JPEG
            _, buffer = cv2.imencode('.jpg', filtered_image)
            
            return True, "Frame processed successfully", buffer.tobytes()
        
        except Exception as e:
            return False, f"Error processing frame: {str(e)}", None
    
    @staticmethod
    def get_available_filters():
        """Return list of available filters with descriptions."""
        return [
            {"id": "none", "name": "No Filter", "description": "Original image"},
            {"id": "blur", "name": "Gaussian Blur", "description": "Smooth blur effect"},
            {"id": "box_blur", "name": "Box Blur", "description": "5×5 convolution blur"},
            {"id": "sharpen", "name": "Sharpen", "description": "Enhance edges and details"},
            {"id": "edge", "name": "Edge Detection", "description": "Canny edges (100/200)"},
            {"id": "canny", "name": "Canny Edge", "description": "Canny edges (80/150)"},
            {"id": "sobel", "name": "Sobel Edge", "description": "Sobel gradient detection"}
        ]
