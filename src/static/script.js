// Photo Filter Booth - Client-side JavaScript

let currentMode = 'upload';
let currentFilter = 'none';
let webcamStream = null;
let isProcessing = false;
let processingFrame = false;
let lastFrameTime = 0;
const TARGET_FPS = 30; // Target 30 FPS for smooth performance
const FRAME_INTERVAL = 1000 / TARGET_FPS; // ~33ms between frames
let availableFilters = []; // Store filters for keyboard shortcuts
let skipFrames = 0; // Frame skipping counter for optimization
let fpsFrameCount = 0;
let fpsStartTime = performance.now();
let currentFPS = 0;
let currentKernelSize = 5; // Default kernel size for box blur

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    loadFilters();
    setupUploadArea();
    setupKeyboardShortcuts();
    setupSaveDialog();
    setupKernelDialog();
});

// Load available filters from server
async function loadFilters() {
    try {
        const response = await fetch('/api/filters');
        const data = await response.json();
        
        if (data.success) {
            availableFilters = data.filters; // Store for keyboard shortcuts
            renderFilters(data.filters);
        } else {
            showError('Failed to load filters');
        }
    } catch (error) {
        showError('Error connecting to server');
        console.error('Error loading filters:', error);
    }
}

// Render filter cards
function renderFilters(filters) {
    const filterGrid = document.getElementById('filterGrid');
    filterGrid.innerHTML = '';
    
    filters.forEach((filter, index) => {
        const card = document.createElement('div');
        card.className = 'filter-card';
        card.setAttribute('data-filter-id', filter.id);
        if (filter.id === currentFilter) {
            card.classList.add('active');
        }
        
        // Add keyboard shortcut number to display
        const shortcutNum = index + 1;
        card.innerHTML = `
            <h3>${filter.name} <span style="opacity: 0.5; font-size: 0.8em;">[${shortcutNum}]</span></h3>
            <p>${filter.description}</p>
        `;
        
        card.addEventListener('click', () => selectFilterById(filter.id));
        filterGrid.appendChild(card);
    });
}

// Select a filter by ID
function selectFilterById(filterId) {
    // If box_blur is selected, show kernel size dialog
    if (filterId === 'box_blur') {
        showKernelDialog();
        return;
    }
    
    currentFilter = filterId;
    
    // Update active state on all filter cards
    document.querySelectorAll('.filter-card').forEach(card => {
        card.classList.remove('active');
        if (card.getAttribute('data-filter-id') === filterId) {
            card.classList.add('active');
        }
    });
    
    console.log(`Filter changed to: ${filterId}`);
    
    // If in webcam mode and webcam is active, processing happens automatically
    // If in upload mode and image is loaded, reprocess it
    const previewImage = document.getElementById('previewImage');
    if (currentMode === 'upload' && previewImage.src && previewImage.style.display !== 'none') {
        const imageInput = document.getElementById('imageInput');
        if (imageInput.files.length > 0) {
            processUploadedImage(imageInput.files[0]);
        }
    }
}

// Open file upload dialog
function openFileUpload() {
    // Stop webcam if it's running
    if (webcamStream) {
        stopWebcam();
    }
    
    // Switch to upload mode
    switchMode('upload');
    
    // Trigger file input click
    const imageInput = document.getElementById('imageInput');
    imageInput.click();
}

// Toggle webcam on/off
function toggleWebcam() {
    const webcamBtn = document.getElementById('webcamToggleBtn');
    
    if (webcamStream) {
        // Webcam is active, stop it and switch to upload mode
        stopWebcam();
        switchMode('upload');
        webcamBtn.textContent = '📷 Webcam';
    } else {
        // Webcam is not active, start it and switch to webcam mode
        switchMode('webcam');
        startWebcam();
        webcamBtn.textContent = '📷 Close Webcam';
    }
}

// Switch between upload and webcam modes
function switchMode(mode) {
    currentMode = mode;
    
    // Update mode buttons
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-mode="${mode}"]`).classList.add('active');
    
    // Update mode content
    document.querySelectorAll('.mode-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${mode}-mode`).classList.add('active');
    
    // Reset preview
    resetPreview();
}

// Setup keyboard shortcuts
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Check if user is typing in an input field
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }
        
        // Number keys 1-6 for filters
        const key = e.key;
        if (key >= '1' && key <= '9') {
            const filterIndex = parseInt(key) - 1;
            if (filterIndex < availableFilters.length) {
                const filter = availableFilters[filterIndex];
                selectFilterById(filter.id);
                e.preventDefault(); // Prevent default browser behavior
            }
        }
    });
    
    console.log('Keyboard shortcuts enabled: Press 1-7 to apply filters');
}

// Setup upload area with drag & drop
function setupUploadArea() {
    const uploadArea = document.getElementById('uploadArea');
    const imageInput = document.getElementById('imageInput');
    
    uploadArea.addEventListener('click', () => {
        imageInput.click();
    });
    
    imageInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            processUploadedImage(e.target.files[0]);
        }
    });
    
    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        if (e.dataTransfer.files.length > 0) {
            processUploadedImage(e.dataTransfer.files[0]);
        }
    });
}

// Setup kernel size dialog
function setupKernelDialog() {
    const kernelSlider = document.getElementById('kernelSize');
    const kernelValue = document.getElementById('kernelSizeValue');
    
    // Update kernel size value display
    kernelSlider.addEventListener('input', () => {
        const size = kernelSlider.value;
        kernelValue.textContent = `${size}×${size}`;
    });
    
    // Close modal on background click
    document.getElementById('kernelSizeDialog').addEventListener('click', (e) => {
        if (e.target.id === 'kernelSizeDialog') {
            closeKernelDialog();
        }
    });
}

// Show kernel size dialog
function showKernelDialog() {
    document.getElementById('kernelSizeDialog').style.display = 'flex';
}

// Close kernel size dialog
function closeKernelDialog() {
    document.getElementById('kernelSizeDialog').style.display = 'none';
}

// Apply box blur with selected kernel size
function applyBoxBlurWithKernel() {
    currentKernelSize = parseInt(document.getElementById('kernelSize').value);
    currentFilter = 'box_blur';
    
    // Update active state on filter cards
    document.querySelectorAll('.filter-card').forEach(card => {
        card.classList.remove('active');
        if (card.getAttribute('data-filter-id') === 'box_blur') {
            card.classList.add('active');
        }
    });
    
    console.log(`Box blur applied with kernel size: ${currentKernelSize}×${currentKernelSize}`);
    
    // Close dialog
    closeKernelDialog();
    
    // If in upload mode and image is loaded, reprocess it
    const previewImage = document.getElementById('previewImage');
    if (currentMode === 'upload' && previewImage.src && previewImage.style.display !== 'none') {
        const imageInput = document.getElementById('imageInput');
        if (imageInput.files.length > 0) {
            processUploadedImage(imageInput.files[0]);
        }
    }
    // For webcam mode, it will automatically apply on next frame
}

// Process uploaded image
async function processUploadedImage(file) {
    if (isProcessing) return;
    
    // Validate file type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/bmp', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
        showError('Invalid file type. Please upload an image file.');
        return;
    }
    
    // Validate file size (16MB)
    if (file.size > 16 * 1024 * 1024) {
        showError('File too large. Maximum size is 16MB.');
        return;
    }
    
    isProcessing = true;
    showLoading();
    hideError();
    
    try {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('filter', currentFilter);
        formData.append('kernel_size', currentKernelSize);
        
        const response = await fetch('/api/process-image', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            displayPreview(data.image);
        } else {
            showError(data.error || 'Failed to process image');
        }
    } catch (error) {
        showError('Error processing image. Please try again.');
        console.error('Error:', error);
    } finally {
        isProcessing = false;
        hideLoading();
    }
}

// Start webcam
async function startWebcam() {
    try {
        // Check if getUserMedia is supported
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            showError('Webcam not supported in this browser. Please use Chrome, Firefox, or Edge.');
            console.error('getUserMedia not supported');
            return;
        }
        
        console.log('Requesting webcam access...');
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 640, max: 640 },
                height: { ideal: 480, max: 480 },
                frameRate: { ideal: 30, min: 30 }
            } 
        });
        
        console.log('Webcam access granted');
        webcamStream = stream;
        const video = document.getElementById('webcam');
        video.srcObject = stream;
        
        // Wait for video to be ready
        video.onloadedmetadata = () => {
            console.log('Video metadata loaded, starting playback');
            video.play();
        };
        
        document.getElementById('webcamPlaceholder').style.display = 'none';
        video.style.display = 'block';
        document.getElementById('fpsCounter').style.display = 'block';
        
        // Reset FPS counter
        fpsFrameCount = 0;
        fpsStartTime = performance.now();
        
        // Start processing frames after a short delay
        setTimeout(() => processWebcamFrame(), 500);
    } catch (error) {
        console.error('Webcam error details:', error);
        let errorMessage = 'Failed to access webcam. ';
        
        if (error.name === 'NotAllowedError') {
            errorMessage += 'Please allow camera permissions in your browser.';
        } else if (error.name === 'NotFoundError') {
            errorMessage += 'No camera found on your device.';
        } else if (error.name === 'NotReadableError') {
            errorMessage += 'Camera is already in use by another application.';
        } else {
            errorMessage += 'Error: ' + error.message;
        }
        
        showError(errorMessage);
    }
}

// Stop webcam
function stopWebcam() {
    if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
        webcamStream = null;
    }
    
    const video = document.getElementById('webcam');
    video.style.display = 'none';
    document.getElementById('webcamPlaceholder').style.display = 'block';
    document.getElementById('fpsCounter').style.display = 'none';
    
    // Reset button text
    const webcamBtn = document.getElementById('webcamToggleBtn');
    if (webcamBtn) {
        webcamBtn.textContent = '📷 Webcam';
    }
    
    resetPreview();
}

// Process webcam frame
async function processWebcamFrame() {
    if (!webcamStream || currentMode !== 'webcam') {
        processingFrame = false;
        return;
    }
    
    // Throttle frame processing to target FPS
    const now = performance.now();
    const elapsed = now - lastFrameTime;
    
    if (elapsed < FRAME_INTERVAL) {
        // Skip this frame, schedule next check
        requestAnimationFrame(processWebcamFrame);
        return;
    }
    
    // Prevent concurrent processing
    if (processingFrame) {
        requestAnimationFrame(processWebcamFrame);
        return;
    }
    
    processingFrame = true;
    lastFrameTime = now;
    
    const video = document.getElementById('webcam');
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    
    // Optimize resolution based on filter type
    let scale = 0.65; // 65% of original size for better performance
    
    // Use even smaller resolution for heavy filters
    if (currentFilter === 'edge' || currentFilter === 'canny' || currentFilter === 'sobel') {
        scale = 0.5; // 50% for edge detection filters
    }
    
    canvas.width = video.videoWidth * scale;
    canvas.height = video.videoHeight * scale;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convert to base64 with optimized quality for speed
    const imageData = canvas.toDataURL('image/jpeg', 0.65);
    
    try {
        const response = await fetch('/api/process-webcam', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                image: imageData,
                filter: currentFilter,
                kernel_size: currentKernelSize
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            displayPreview(data.image, false);
            
            // Update FPS counter
            updateFPSCounter();
        }
    } catch (error) {
        console.error('Error processing frame:', error);
    } finally {
        processingFrame = false;
    }
    
    // Continue processing frames using requestAnimationFrame for better performance
    requestAnimationFrame(processWebcamFrame);
}

// Update FPS counter
function updateFPSCounter() {
    fpsFrameCount++;
    const elapsed = performance.now() - fpsStartTime;
    
    // Update FPS display every second
    if (elapsed >= 1000) {
        currentFPS = Math.round((fpsFrameCount / elapsed) * 1000);
        document.getElementById('fpsValue').textContent = currentFPS;
        
        // Color code based on performance
        const fpsElement = document.getElementById('fpsCounter');
        if (currentFPS >= 28) {
            fpsElement.style.color = '#0f0'; // Green for good FPS
        } else if (currentFPS >= 20) {
            fpsElement.style.color = '#ff0'; // Yellow for moderate FPS
        } else {
            fpsElement.style.color = '#f00'; // Red for low FPS
        }
        
        // Reset counter
        fpsFrameCount = 0;
        fpsStartTime = performance.now();
    }
}

// Display preview image
function displayPreview(imageData, showActions = true) {
    const previewImage = document.getElementById('previewImage');
    const previewPlaceholder = document.getElementById('previewPlaceholder');
    const previewActions = document.getElementById('previewActions');
    
    previewImage.src = imageData;
    previewImage.style.display = 'block';
    previewPlaceholder.style.display = 'none';
    
    if (showActions) {
        previewActions.style.display = 'flex';
    } else {
        previewActions.style.display = 'none';
    }
}

// Reset preview
function resetPreview() {
    const previewImage = document.getElementById('previewImage');
    const previewPlaceholder = document.getElementById('previewPlaceholder');
    const previewActions = document.getElementById('previewActions');
    
    previewImage.src = '';
    previewImage.style.display = 'none';
    previewPlaceholder.style.display = 'block';
    previewActions.style.display = 'none';
    
    // Reset file input
    document.getElementById('imageInput').value = '';
}

// Setup save dialog event listeners
function setupSaveDialog() {
    const fileNameInput = document.getElementById('fileName');
    const fileFormatSelect = document.getElementById('fileFormat');
    const qualitySlider = document.getElementById('imageQuality');
    const qualityValue = document.getElementById('qualityValue');
    const addTimestamp = document.getElementById('addTimestamp');
    
    // Update file name preview
    function updatePreview() {
        const fileName = fileNameInput.value || 'my-filtered-image';
        const format = fileFormatSelect.value;
        const timestamp = addTimestamp.checked ? `_${Date.now()}` : '';
        document.getElementById('fileNamePreview').textContent = `${fileName}${timestamp}.${format}`;
    }
    
    fileNameInput.addEventListener('input', updatePreview);
    fileFormatSelect.addEventListener('change', updatePreview);
    addTimestamp.addEventListener('change', updatePreview);
    
    // Update quality value display
    qualitySlider.addEventListener('input', () => {
        qualityValue.textContent = `${qualitySlider.value}%`;
    });
    
    // Close modal on background click
    document.getElementById('saveDialog').addEventListener('click', (e) => {
        if (e.target.id === 'saveDialog') {
            closeSaveDialog();
        }
    });
}

// Show save dialog
function showSaveDialog() {
    const previewImage = document.getElementById('previewImage');
    if (!previewImage.src) return;
    
    // Generate default filename based on current filter
    const filterName = currentFilter === 'none' ? 'original' : currentFilter;
    const defaultName = `${filterName}_photo`;
    document.getElementById('fileName').value = defaultName;
    
    // Update preview
    const format = document.getElementById('fileFormat').value;
    const timestamp = document.getElementById('addTimestamp').checked ? `_${Date.now()}` : '';
    document.getElementById('fileNamePreview').textContent = `${defaultName}${timestamp}.${format}`;
    
    // Show modal
    document.getElementById('saveDialog').style.display = 'flex';
}

// Close save dialog
function closeSaveDialog() {
    document.getElementById('saveDialog').style.display = 'none';
}

// Save image with custom settings
async function saveImage() {
    const previewImage = document.getElementById('previewImage');
    if (!previewImage.src) return;
    
    const fileName = document.getElementById('fileName').value || 'my-filtered-image';
    const format = document.getElementById('fileFormat').value;
    const quality = parseInt(document.getElementById('imageQuality').value) / 100;
    const addTimestamp = document.getElementById('addTimestamp').checked;
    
    try {
        // Create canvas to convert image
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.src = previewImage.src;
        
        await new Promise((resolve) => {
            img.onload = resolve;
        });
        
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        // Convert to desired format
        let mimeType;
        switch(format) {
            case 'png':
                mimeType = 'image/png';
                break;
            case 'webp':
                mimeType = 'image/webp';
                break;
            default:
                mimeType = 'image/jpeg';
        }
        
        // Get blob with quality setting
        canvas.toBlob((blob) => {
            const timestamp = addTimestamp ? `_${Date.now()}` : '';
            const fullFileName = `${fileName}${timestamp}.${format}`;
            
            // Create download link
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = fullFileName;
            link.click();
            
            // Clean up
            URL.revokeObjectURL(link.href);
            
            // Close dialog
            closeSaveDialog();
            
            // Show success message
            showSuccess(`Image saved as ${fullFileName}`);
        }, mimeType, quality);
        
    } catch (error) {
        console.error('Error saving image:', error);
        showError('Failed to save image');
    }
}

// Quick download with default settings
function quickDownload() {
    const previewImage = document.getElementById('previewImage');
    if (!previewImage.src) return;
    
    const filterName = currentFilter === 'none' ? 'original' : currentFilter;
    const fileName = `${filterName}_photo_${Date.now()}.jpg`;
    
    const link = document.createElement('a');
    link.href = previewImage.src;
    link.download = fileName;
    link.click();
    
    showSuccess(`Image downloaded as ${fileName}`);
}

// Show loading spinner
function showLoading() {
    document.getElementById('loadingSpinner').style.display = 'block';
    document.getElementById('previewImage').style.display = 'none';
    document.getElementById('previewPlaceholder').style.display = 'none';
}

// Hide loading spinner
function hideLoading() {
    document.getElementById('loadingSpinner').style.display = 'none';
}

// Show success message
function showSuccess(message) {
    const errorElement = document.getElementById('errorMessage');
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    errorElement.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    errorElement.style.color = '#fff';
    
    setTimeout(() => {
        errorElement.style.display = 'none';
        errorElement.style.background = '';
        errorElement.style.color = '';
    }, 3000);
}

// Show error message
function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

// Hide error message
function hideError() {
    document.getElementById('errorMessage').style.display = 'none';
}

// Show comparison view
async function showComparisonView() {
    const imageInput = document.getElementById('imageInput');
    if (!imageInput.files || imageInput.files.length === 0) {
        showError('No image loaded for comparison');
        return;
    }
    
    const file = imageInput.files[0];
    const comparisonSection = document.getElementById('comparisonSection');
    const comparisonGrid = document.getElementById('comparisonGrid');
    
    // Show loading state
    comparisonGrid.innerHTML = `
        <div class="comparison-loading">
            <div class="spinner"></div>
            <p>Generating comparisons...</p>
        </div>
    `;
    comparisonSection.style.display = 'block';
    
    // Scroll to comparison section
    comparisonSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    // Filters to compare
    const filtersToCompare = [
        { id: 'none', name: 'Original', kernel: 5 },
        { id: 'blur', name: 'Gaussian Blur', kernel: 5 },
        { id: 'box_blur', name: 'Box Blur (5×5)', kernel: 5 },
        { id: 'sharpen', name: 'Sharpen', kernel: 5 },
        { id: 'edge', name: 'Edge Detection', kernel: 5 },
        { id: 'sobel', name: 'Sobel Edge', kernel: 5 }
    ];
    
    try {
        // Process all filters
        const results = await Promise.all(
            filtersToCompare.map(filter => processImageForComparison(file, filter))
        );
        
        // Clear loading and display results
        comparisonGrid.innerHTML = '';
        
        results.forEach((result, index) => {
            if (result.success) {
                const item = createComparisonItem(
                    filtersToCompare[index].name,
                    result.image,
                    filtersToCompare[index].id
                );
                comparisonGrid.appendChild(item);
            }
        });
        
        showSuccess('Comparison view generated successfully!');
    } catch (error) {
        console.error('Error generating comparison:', error);
        showError('Failed to generate comparison view');
        comparisonGrid.innerHTML = '<p style="text-align: center; color: var(--text-muted);">Failed to load comparisons</p>';
    }
}

// Process image for comparison
async function processImageForComparison(file, filter) {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('filter', filter.id);
    formData.append('kernel_size', filter.kernel);
    
    try {
        const response = await fetch('/api/process-image', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error(`Error processing ${filter.name}:`, error);
        return { success: false };
    }
}

// Create comparison item element
function createComparisonItem(filterName, imageData, filterId) {
    const item = document.createElement('div');
    item.className = 'comparison-item';
    item.setAttribute('data-filter-id', filterId);
    
    item.innerHTML = `
        <div class="comparison-item-header">${filterName}</div>
        <img src="${imageData}" alt="${filterName}" class="comparison-item-image">
        <div class="comparison-item-footer">
            <button class="btn btn-primary" onclick="downloadComparisonItem('${filterId}', '${filterName}')">
                ⬇️ Download
            </button>
            <button class="btn btn-success" onclick="setAsPreview('${filterId}')">
                ✓ Use This
            </button>
        </div>
    `;
    
    return item;
}

// Download individual comparison item
function downloadComparisonItem(filterId, filterName) {
    const item = document.querySelector(`.comparison-item[data-filter-id="${filterId}"]`);
    if (!item) return;
    
    const img = item.querySelector('.comparison-item-image');
    const link = document.createElement('a');
    link.href = img.src;
    link.download = `${filterName.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.jpg`;
    link.click();
    
    showSuccess(`${filterName} downloaded!`);
}

// Set comparison item as main preview
function setAsPreview(filterId) {
    const item = document.querySelector(`.comparison-item[data-filter-id="${filterId}"]`);
    if (!item) return;
    
    const img = item.querySelector('.comparison-item-image');
    const previewImage = document.getElementById('previewImage');
    previewImage.src = img.src;
    
    // Update current filter
    currentFilter = filterId;
    
    // Update active filter card
    document.querySelectorAll('.filter-card').forEach(card => {
        card.classList.remove('active');
        if (card.getAttribute('data-filter-id') === filterId) {
            card.classList.add('active');
        }
    });
    
    // Close comparison view
    closeComparisonView();
    
    // Scroll to preview
    document.querySelector('.preview-section').scrollIntoView({ behavior: 'smooth' });
    
    showSuccess('Preview updated!');
}

// Close comparison view
function closeComparisonView() {
    document.getElementById('comparisonSection').style.display = 'none';
}

// Download all comparisons as separate files
async function downloadAllComparisons() {
    const items = document.querySelectorAll('.comparison-item');
    
    items.forEach((item, index) => {
        setTimeout(() => {
            const img = item.querySelector('.comparison-item-image');
            const filterName = item.querySelector('.comparison-item-header').textContent;
            
            const link = document.createElement('a');
            link.href = img.src;
            link.download = `comparison_${index + 1}_${filterName.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.jpg`;
            link.click();
        }, index * 200); // Stagger downloads
    });
    
    showSuccess(`Downloading ${items.length} images...`);
}

// Download comparison as collage
async function downloadComparisonCollage() {
    const items = document.querySelectorAll('.comparison-item-image');
    if (items.length === 0) return;
    
    try {
        // Create canvas for collage
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Load all images
        const images = await Promise.all(
            Array.from(items).map(img => {
                return new Promise((resolve) => {
                    const image = new Image();
                    image.onload = () => resolve(image);
                    image.src = img.src;
                });
            })
        );
        
        // Calculate collage dimensions (2 columns)
        const cols = 2;
        const rows = Math.ceil(images.length / cols);
        const imgWidth = images[0].width;
        const imgHeight = images[0].height;
        const padding = 20;
        
        canvas.width = (imgWidth * cols) + (padding * (cols + 1));
        canvas.height = (imgHeight * rows) + (padding * (rows + 1));
        
        // Fill background
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw images and labels
        const filterNames = Array.from(document.querySelectorAll('.comparison-item-header')).map(h => h.textContent);
        
        images.forEach((img, index) => {
            const col = index % cols;
            const row = Math.floor(index / cols);
            const x = padding + (col * (imgWidth + padding));
            const y = padding + (row * (imgHeight + padding));
            
            // Draw image
            ctx.drawImage(img, x, y, imgWidth, imgHeight);
            
            // Draw label
            ctx.fillStyle = 'white';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(filterNames[index], x + imgWidth / 2, y - 5);
        });
        
        // Download collage
        canvas.toBlob((blob) => {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `filter_comparison_collage_${Date.now()}.jpg`;
            link.click();
            URL.revokeObjectURL(link.href);
            
            showSuccess('Collage downloaded!');
        }, 'image/jpeg', 0.95);
        
    } catch (error) {
        console.error('Error creating collage:', error);
        showError('Failed to create collage');
    }
}
