export default class OnboardingDataManager {
    constructor(scene) {
        this.scene = scene;
        this.apiBaseUrl = 'http://localhost:8000/api/onboarding';
        this.factions = [];
        this.playerData = {
            username: '',
            factionId: null,
            towerColor: '#FF0000',
            playerColor: '#0000FF'
        };
        
        // Load saved onboarding state
        this.loadOnboardingState();
    }

    // Save onboarding progress to localStorage
    saveOnboardingState() {
        try {
            const onboardingState = {
                isCompleted: false,
                currentStep: this.scene.currentStep || 0,
                playerData: { ...this.playerData },
                lastSaved: new Date().toISOString(),
                version: '1.0.0'
            };
            
            localStorage.setItem('onboarding_state', JSON.stringify(onboardingState));
            console.log('✅ Onboarding state saved');
        } catch (error) {
            console.error('❌ Failed to save onboarding state:', error);
        }
    }

    // Load onboarding state from localStorage
    loadOnboardingState() {
        try {
            const savedState = localStorage.getItem('onboarding_state');
            if (savedState) {
                const state = JSON.parse(savedState);
                
                // Check if onboarding was completed
                if (state.isCompleted) {
                    this._isOnboardingCompleted = true;
                    this.completedPlayerData = state.playerData;
                    console.log('✅ Onboarding already completed');
                    return;
                }
                
                // Restore partial progress
                if (state.playerData) {
                    this.playerData = { ...state.playerData };
                    this.scene.currentStep = state.currentStep || 0;
                    console.log('✅ Onboarding progress restored from step', this.scene.currentStep);
                }
            }
        } catch (error) {
            console.error('❌ Failed to load onboarding state:', error);
        }
    }

    // Mark onboarding as completed
    completeOnboarding() {
        try {
            const onboardingState = {
                isCompleted: true,
                currentStep: 0,
                playerData: { ...this.playerData },
                completedAt: new Date().toISOString(),
                version: '1.0.0'
            };
            
            localStorage.setItem('onboarding_state', JSON.stringify(onboardingState));
            localStorage.setItem('onboarding_completed', 'true');
            this._isOnboardingCompleted = true;
            console.log('✅ Onboarding marked as completed');
        } catch (error) {
            console.error('❌ Failed to mark onboarding as completed:', error);
        }
    }

    // Check if onboarding is completed
    get isOnboardingCompleted() {
        return this._isOnboardingCompleted || localStorage.getItem('onboarding_completed') === 'true';
    }

    // Get completed player data
    getCompletedPlayerData() {
        return this.completedPlayerData || null;
    }

    // Reset onboarding state (for testing or restart)
    resetOnboardingState() {
        try {
            localStorage.removeItem('onboarding_state');
            localStorage.removeItem('onboarding_completed');
            this._isOnboardingCompleted = false;
            this.completedPlayerData = null;
            this.resetPlayerData();
            console.log('✅ Onboarding state reset');
        } catch (error) {
            console.error('❌ Failed to reset onboarding state:', error);
        }
    }

    async loadFactions() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/factions`);
            const result = await response.json();
            if (result.success) {
                this.factions = result.data;
                return true;
            }
        } catch (error) {
            console.error('Error loading factions:', error);
            return false;
        }
    }

    async checkUsernameAvailability(username) {
        if (!username) return { available: false, message: 'Username is required' };
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/check-username`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username })
            });
            
            const result = await response.json();
            
            if (result.success) {
                if (result.data.is_available) {
                    return { available: true, message: '✅ Username available' };
                } else {
                    return { available: false, message: '❌ Username taken' };
                }
            } else {
                return { available: false, message: 'Error checking username' };
            }
        } catch (error) {
            console.error('Error checking username:', error);
            return { available: false, message: 'Network error' };
        }
    }

    async savePlayer() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/create-player`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(this.playerData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                localStorage.setItem('player_data', JSON.stringify(result.data));
                return { success: true, data: result.data };
            } else {
                return { success: false, message: result.message };
            }
        } catch (error) {
            console.error('Error creating player:', error);
            return { success: false, message: 'Failed to create player. Please try again.' };
        }
    }

    validateStep(stepIndex) {
        switch (stepIndex) {
            case 0:
                if (!this.playerData.username.trim()) {
                    return { valid: false, message: 'Please enter a username' };
                }
                if (this.playerData.username.length < 3) {
                    return { valid: false, message: 'Username must be at least 3 characters' };
                }
                if (this.playerData.username.length > 20) {
                    return { valid: false, message: 'Username must be less than 20 characters' };
                }
                return { valid: true };
                
            case 1:
                if (!this.playerData.factionId) {
                    return { valid: false, message: 'Please select a faction' };
                }
                return { valid: true };
                
            case 2:
                if (!this.playerData.towerColor || !this.playerData.playerColor) {
                    return { valid: false, message: 'Please select both colors' };
                }
                return { valid: true };
                
            default:
                return { valid: true };
        }
    }

    updatePlayerData(field, value) {
        this.playerData[field] = value;
        
        // Auto-save progress when data changes
        this.saveOnboardingState();
    }

    getPlayerData() {
        return { ...this.playerData };
    }

    getFactions() {
        return [...this.factions];
    }

    selectFaction(factionId) {
        this.playerData.factionId = factionId;
        
        // Auto-save progress when faction is selected
        this.saveOnboardingState();
    }

    resetPlayerData() {
        this.playerData = {
            username: '',
            factionId: null,
            towerColor: '#FF0000',
            playerColor: '#0000FF'
        };
    }

    // Get responsive settings based on screen size
    getResponsiveSettings() {
        const width = this.scene.scale.width;
        const height = this.scene.scale.height;
        
        if (width <= 768) {
            return {
                isMobile: true,
                fontSize: Math.max(12, Math.floor(width * 0.04)),
                buttonSize: Math.max(100, Math.floor(width * 0.2)),
                spacing: Math.max(20, Math.floor(height * 0.02))
            };
        } else if (width <= 1024) {
            return {
                isMobile: false,
                isTablet: true,
                fontSize: Math.max(14, Math.floor(width * 0.03)),
                buttonSize: Math.max(120, Math.floor(width * 0.15)),
                spacing: Math.max(30, Math.floor(height * 0.025))
            };
        } else {
            return {
                isMobile: false,
                isTablet: false,
                isDesktop: true,
                fontSize: Math.max(16, Math.floor(width * 0.025)),
                buttonSize: Math.max(140, Math.floor(width * 0.12)),
                spacing: Math.max(40, Math.floor(height * 0.03))
            };
        }
    }
}
