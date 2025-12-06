import cv2
import numpy as np
from typing import Optional
import time


class PhotoFilterApp:
    """Real-time photo filter application with webcam capture and image loading."""
    
    def __init__(self):
        self.cap: Optional[cv2.VideoCapture] = None
        self.current_filter = "none"
        self.static_image: Optional[np.ndarray] = None
        self.mode = "webcam"  # "webcam" or "image"
        
        # Pre-compute filter kernels for performance
        self.box_blur_kernel = np.ones((5, 5), dtype=np.float32) / 25.0
        self.sharpen_kernel = np.array([[-1, -1, -1],
                                        [-1,  9, -1],
                                        [-1, -1, -1]], dtype=np.float32)
        
        # FPS tracking
        self.fps = 0.0
        self.frame_count = 0
        self.fps_start_time = time.time()
        
    def start_webcam(self):
        """Initialize webcam capture."""
        self.cap = cv2.VideoCapture(0)
        if not self.cap.isOpened():
            raise RuntimeError("Failed to open webcam")
        
        # Optimized camera properties for 30 FPS
        self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)  # Reduced from 1280
        self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)  # Reduced from 720
        self.cap.set(cv2.CAP_PROP_FPS, 30)  # Request 30 FPS
        self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)  # Minimize buffer lag
        self.mode = "webcam"
        print("Webcam started successfully")
        
    def load_image(self, image_path: str):
        """Load a static image from file."""
        self.static_image = cv2.imread(image_path)
        if self.static_image is None:
            raise ValueError(f"Failed to load image from {image_path}")
        self.mode = "image"
        print(f"Image loaded: {image_path}")
        
    def get_frame(self) -> Optional[np.ndarray]:
        """Get the current frame from webcam or static image."""
        if self.mode == "webcam" and self.cap is not None:
            ret, frame = self.cap.read()
            if ret:
                return frame
            return None
        elif self.mode == "image" and self.static_image is not None:
            return self.static_image.copy()
        return None
    
    def apply_filter(self, frame: np.ndarray) -> np.ndarray:
        """Apply the current filter to the frame."""
        if self.current_filter == "none":
            return frame
        elif self.current_filter == "blur":
            return cv2.GaussianBlur(frame, (15, 15), 0)
        elif self.current_filter == "box_blur":
            return self.apply_box_blur(frame)
        elif self.current_filter == "sharpen":
            return self.apply_sharpen(frame)
        elif self.current_filter == "edge":
            return self.apply_edge_detection(frame)
        elif self.current_filter == "canny":
            return self.apply_canny_edge(frame)
        return frame
    
    def apply_box_blur(self, frame: np.ndarray) -> np.ndarray:
        """Apply box blur filter using 5x5 convolution kernel."""
        # Use pre-computed kernel for better performance
        return cv2.filter2D(frame, -1, self.box_blur_kernel)
    
    def apply_sharpen(self, frame: np.ndarray) -> np.ndarray:
        """Apply sharpening filter using kernel convolution."""
        # Use pre-computed kernel for better performance
        return cv2.filter2D(frame, -1, self.sharpen_kernel)
    
    def apply_edge_detection(self, frame: np.ndarray) -> np.ndarray:
        """Apply edge detection using Canny algorithm."""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        edges = cv2.Canny(gray, 100, 200)
        # Convert back to BGR for display
        return cv2.cvtColor(edges, cv2.COLOR_GRAY2BGR)
    
    def apply_canny_edge(self, frame: np.ndarray) -> np.ndarray:
        """Apply Canny edge detection with thresholds 80 and 150."""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        edges = cv2.Canny(gray, 80, 150)
        # Convert back to BGR for display
        return cv2.cvtColor(edges, cv2.COLOR_GRAY2BGR)
    
    def set_filter(self, filter_name: str):
        """Change the current filter."""
        valid_filters = ["none", "blur", "box_blur", "sharpen", "edge", "canny"]
        if filter_name in valid_filters:
            self.current_filter = filter_name
            print(f"Filter changed to: {filter_name}")
        else:
            print(f"Invalid filter: {filter_name}")
    
    def update_fps(self):
        """Update FPS counter."""
        self.frame_count += 1
        elapsed = time.time() - self.fps_start_time
        if elapsed > 1.0:  # Update FPS every second
            self.fps = self.frame_count / elapsed
            self.frame_count = 0
            self.fps_start_time = time.time()
    
    def draw_info(self, frame: np.ndarray) -> np.ndarray:
        """Draw filter information on the frame."""
        info_text = f"Filter: {self.current_filter.upper()} | FPS: {self.fps:.1f}"
        cv2.putText(frame, info_text, (10, 30), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
        
        # Draw controls
        controls = "Q:Quit | 0:None | 1:Blur | B:BoxBlur | 2:Sharpen | 3:Edge | C:Canny"
        cv2.putText(frame, controls, (10, frame.shape[0] - 10),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
        return frame
    
    def run(self):
        """Main application loop."""
        try:
            self.start_webcam()
        except RuntimeError as e:
            print(f"Error: {e}")
            return
        
        window_name = "Photo Filter Booth"
        cv2.namedWindow(window_name, cv2.WINDOW_NORMAL)
        
        print("\n=== Photo Filter Booth ===")
        print("Controls:")
        print("  Q or ESC - Quit")
        print("  0 - No filter")
        print("  1 - Blur (Gaussian)")
        print("  B - Box Blur (5x5 convolution)")
        print("  2 - Sharpen")
        print("  3 - Edge Detection")
        print("  C - Canny Edge (80/150 thresholds)")
        print("  I - Load image from file")
        print("  W - Switch back to webcam")
        print("  S - Save current frame")
        print("==========================\n")
        
        while True:
            frame = self.get_frame()
            
            if frame is None:
                print("Failed to get frame")
                break
            
            # Update FPS counter
            self.update_fps()
            
            # Apply current filter
            filtered_frame = self.apply_filter(frame)
            
            # Draw information overlay
            display_frame = self.draw_info(filtered_frame)
            
            # Display the frame
            cv2.imshow(window_name, display_frame)
            
            # Handle keyboard input
            key = cv2.waitKey(1) & 0xFF
            
            if key == ord('q') or key == 27:  # Q or ESC
                print("Exiting...")
                break
            elif key == ord('0'):
                self.set_filter("none")
            elif key == ord('1'):
                self.set_filter("blur")
            elif key == ord('b'):
                self.set_filter("box_blur")
            elif key == ord('2'):
                self.set_filter("sharpen")
            elif key == ord('3'):
                self.set_filter("edge")
            elif key == ord('c'):
                self.set_filter("canny")
            elif key == ord('i'):
                self.handle_image_load()
            elif key == ord('w'):
                if self.mode != "webcam":
                    self.start_webcam()
            elif key == ord('s'):
                self.save_frame(filtered_frame)
        
        # Cleanup
        self.cleanup()
    
    def handle_image_load(self):
        """Handle image loading with user input."""
        print("\nEnter image path (or press Enter to cancel):")
        # Note: This will pause the video feed while waiting for input
        cv2.waitKey(100)  # Small delay to process the 'i' key
        
    def save_frame(self, frame: np.ndarray):
        """Save the current frame to disk."""
        filename = f"filtered_photo_{int(time.time())}.jpg"
        cv2.imwrite(filename, frame)
        print(f"Saved: {filename}")
    
    def cleanup(self):
        """Release resources."""
        if self.cap is not None:
            self.cap.release()
        cv2.destroyAllWindows()
        print("Cleanup complete")


def main():
    """Entry point for the application."""
    app = PhotoFilterApp()
    app.run()


if __name__ == "__main__":
    main()
