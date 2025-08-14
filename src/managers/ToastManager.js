export default class ToastManager {
  constructor() {
    this.toasts = [];
    this.maxToasts = 3;
    this.toastDuration = 5000; // 5 seconds
    this.toastSpacing = 10;
    this.init();
  }

  init() {
    // Create toast container if it doesn't exist
    if (!document.getElementById('toast-container')) {
      this.createToastContainer();
    }
  }

  createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      pointer-events: none;
    `;
    document.body.appendChild(container);
  }

  show(message, type = 'info', duration = null) {
    const toast = this.createToast(message, type);
    const container = document.getElementById('toast-container');
    
    // Add toast to container
    container.appendChild(toast);
    this.toasts.push(toast);
    
    // Position toasts
    this.positionToasts();
    
    // Animate in
    this.animateIn(toast);
    
    // Auto remove after duration
    const removeDuration = duration || this.toastDuration;
    setTimeout(() => {
      this.removeToast(toast);
    }, removeDuration);
    
    return toast;
  }

  createToast(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Create icon based on type
    const icon = this.getIconForType(type);
    
    toast.innerHTML = `
      <div class="toast-content">
        <div class="toast-icon">${icon}</div>
        <div class="toast-message">${message}</div>
        <button class="toast-close" onclick="this.parentElement.parentElement.remove()">×</button>
      </div>
    `;
    
    // Add click to close functionality
    toast.addEventListener('click', (e) => {
      if (!e.target.classList.contains('toast-close')) {
        this.removeToast(toast);
      }
    });
    
    return toast;
  }

  getIconForType(type) {
    const icons = {
      success: '✓',
      error: '✗',
      warning: '⚠',
      info: 'ℹ'
    };
    return icons[type] || icons.info;
  }

  positionToasts() {
    this.toasts.forEach((toast, index) => {
      const top = index * (toast.offsetHeight + this.toastSpacing);
      toast.style.top = `${top}px`;
    });
  }

  animateIn(toast) {
    toast.style.transform = 'translateX(100%)';
    toast.style.opacity = '0';
    
    // Trigger reflow
    toast.offsetHeight;
    
    toast.style.transition = 'all 0.3s ease-out';
    toast.style.transform = 'translateX(0)';
    toast.style.opacity = '1';
  }

  removeToast(toast) {
    if (!toast.parentElement) return;
    
    // Animate out
    toast.style.transform = 'translateX(100%)';
    toast.style.opacity = '0';
    
    setTimeout(() => {
      if (toast.parentElement) {
        toast.parentElement.removeChild(toast);
        const index = this.toasts.indexOf(toast);
        if (index > -1) {
          this.toasts.splice(index, 1);
        }
        this.positionToasts();
      }
    }, 300);
  }

  // Convenience methods
  success(message, duration) {
    return this.show(message, 'success', duration);
  }

  error(message, duration) {
    return this.show(message, 'error', duration);
  }

  warning(message, duration) {
    return this.show(message, 'warning', duration);
  }

  info(message, duration) {
    return this.show(message, 'info', duration);
  }

  // Clear all toasts
  clearAll() {
    this.toasts.forEach(toast => {
      if (toast.parentElement) {
        toast.parentElement.removeChild(toast);
      }
    });
    this.toasts = [];
  }
}
