// Ground Control Station - Main Script
// Team: TEAM SAMMARD
// Developer: Pratham Garg

class GCS {
    constructor() {
        this.isConnected = false;
        this.isArmed = false;
        this.isLaunched = false;
        this.missionStartTime = null;
        this.telemetryData = {
            altitude: 0,
            velocity: 0,
            temperature: 15,
            batteryVoltage: 12.5,
            latitude: 40.1105,
            longitude: -88.2434,
            acceleration: 0,
            pressure: 1013.25
        };
        this.flightPhase = 'IDLE';
        this.updateInterval = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.addLog('System initialized and ready for operations', 'system');
    }

    setupEventListeners() {
        document.getElementById('connectBtn').addEventListener('click', () => this.toggleConnection());
        document.getElementById('armBtn').addEventListener('click', () => this.armSystem());
        document.getElementById('disarmBtn').addEventListener('click', () => this.disarmSystem());
        document.getElementById('launchBtn').addEventListener('click', () => this.launchMission());
        document.getElementById('abortBtn').addEventListener('click', () => this.abortMission());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetSystem());
        document.getElementById('clearLogBtn').addEventListener('click', () => this.clearLogs());
    }

    toggleConnection() {
        this.isConnected = !this.isConnected;
        const connectBtn = document.getElementById('connectBtn');
        const statusIndicator = document.getElementById('statusIndicator');
        const statusText = document.getElementById('statusText');

        if (this.isConnected) {
            connectBtn.classList.add('connected');
            connectBtn.textContent = 'DISCONNECT';
            statusIndicator.classList.add('connected');
            statusText.textContent = 'CONNECTED';
            document.getElementById('connectionStatus').textContent = 'ONLINE';
            document.getElementById('connectionStatus').classList.remove('disconnected');

            // Enable command buttons
            this.enableButtons();
            this.addLog('Connection established - System ready', 'event');
            this.startTelemetryUpdate();
        } else {
            connectBtn.classList.remove('connected');
            connectBtn.textContent = 'CONNECT';
            statusIndicator.classList.remove('connected');
            statusText.textContent = 'DISCONNECTED';
            document.getElementById('connectionStatus').textContent = 'OFFLINE';
            document.getElementById('connectionStatus').classList.add('disconnected');

            // Disable command buttons except connect
            this.disableButtons();
            this.addLog('Connection lost - All systems on standby', 'event');
            this.stopTelemetryUpdate();
        }
    }

    armSystem() {
        if (!this.isConnected) {
            this.addLog('Cannot arm: system not connected', 'error');
            return;
        }

        if (this.flightPhase === 'LAUNCHED') {
            this.addLog('Cannot arm during flight', 'error');
            return;
        }

        this.isArmed = true;
        document.getElementById('armingStatus').textContent = 'ARMED';
        document.getElementById('armingStatus').classList.add('armed');
        document.getElementById('systemPower').textContent = 'ARMED';
        document.getElementById('systemPower').classList.add('armed');

        document.getElementById('armBtn').disabled = true;
        document.getElementById('disarmBtn').disabled = false;
        document.getElementById('launchBtn').disabled = false;

        this.addLog('System armed and ready for launch', 'command');
    }

    disarmSystem() {
        if (this.flightPhase === 'LAUNCHED') {
            this.addLog('Cannot disarm during flight', 'error');
            return;
        }

        this.isArmed = false;
        document.getElementById('armingStatus').textContent = 'DISARMED';
        document.getElementById('armingStatus').classList.remove('armed');
        document.getElementById('systemPower').textContent = 'STANDBY';
        document.getElementById('systemPower').classList.remove('armed');

        document.getElementById('armBtn').disabled = false;
        document.getElementById('disarmBtn').disabled = true;
        document.getElementById('launchBtn').disabled = true;

        this.addLog('System disarmed', 'command');
    }

    launchMission() {
        if (!this.isArmed) {
            this.addLog('Cannot launch: system not armed', 'error');
            return;
        }

        this.isLaunched = true;
        this.flightPhase = 'LAUNCHED';
        this.missionStartTime = Date.now();

        document.getElementById('flightStatus').textContent = 'LAUNCHED';
        document.getElementById('flightStatus').classList.add('active');
        document.getElementById('launchBtn').disabled = true;
        document.getElementById('abortBtn').disabled = false;

        this.addLog('🚀 MISSION LAUNCHED - All systems nominal', 'success');
        this.addLog('Beginning flight sequence', 'event');
    }

    abortMission() {
        if (!this.isLaunched) {
            this.addLog('Cannot abort: mission not in flight', 'error');
            return;
        }

        this.isLaunched = false;
        this.isArmed = false;
        this.flightPhase = 'ABORTED';

        document.getElementById('flightStatus').textContent = 'ABORTED';
        document.getElementById('flightStatus').classList.remove('active');
        document.getElementById('abortBtn').disabled = true;

        this.addLog('⚠️  MISSION ABORTED - Emergency procedures activated', 'error');
    }

    resetSystem() {
        this.isArmed = false;
        this.isLaunched = false;
        this.flightPhase = 'IDLE';
        this.missionStartTime = null;
        this.telemetryData = {
            altitude: 0,
            velocity: 0,
            temperature: 15,
            batteryVoltage: 12.5,
            latitude: 40.1105,
            longitude: -88.2434,
            acceleration: 0,
            pressure: 1013.25
        };

        // Reset UI
        document.getElementById('armingStatus').textContent = 'DISARMED';
        document.getElementById('armingStatus').classList.remove('armed');
        document.getElementById('flightStatus').textContent = 'IDLE';
        document.getElementById('flightStatus').classList.remove('active');
        document.getElementById('systemPower').textContent = 'STANDBY';
        document.getElementById('systemPower').classList.remove('armed');
        document.getElementById('missionTime').textContent = '00:00:00';

        this.resetTelemetryDisplay();
        this.enableButtons();

        this.addLog('System reset to default state', 'command');
    }

    enableButtons() {
        document.getElementById('armBtn').disabled = false;
    }

    disableButtons() {
        document.getElementById('armBtn').disabled = true;
        document.getElementById('disarmBtn').disabled = true;
        document.getElementById('launchBtn').disabled = true;
        document.getElementById('abortBtn').disabled = true;
    }

    startTelemetryUpdate() {
        if (this.updateInterval) clearInterval(this.updateInterval);
        this.updateInterval = setInterval(() => this.updateTelemetry(), 500);
    }

    stopTelemetryUpdate() {
        if (this.updateInterval) clearInterval(this.updateInterval);
        this.resetTelemetryDisplay();
    }

    updateTelemetry() {
        const now = Date.now();

        if (this.isLaunched && this.missionStartTime) {
            const elapsedSeconds = (now - this.missionStartTime) / 1000;

            // Simulate flight profile
            if (elapsedSeconds < 3) {
                // Boost phase
                this.telemetryData.altitude += Math.random() * 50 + 40;
                this.telemetryData.velocity += Math.random() * 30 + 20;
                this.telemetryData.acceleration = Math.random() * 5 + 15;
                this.flightPhase = 'BOOST';
            } else if (elapsedSeconds < 8) {
                // Coast phase
                this.telemetryData.velocity -= Math.random() * 15 + 5;
                this.telemetryData.altitude += this.telemetryData.velocity * 0.1;
                this.telemetryData.acceleration = -9.81 + Math.random() * 2;
                this.flightPhase = 'COASTING';
            } else if (elapsedSeconds < 15) {
                // Descent phase
                this.telemetryData.altitude -= Math.random() * 30 + 20;
                this.telemetryData.velocity = -Math.random() * 40 - 10;
                this.flightPhase = 'DESCENDING';
            } else {
                // Landing
                this.telemetryData.altitude = Math.max(0, this.telemetryData.altitude - 5);
                this.telemetryData.velocity = 0;
                if (this.telemetryData.altitude <= 0) {
                    this.flightPhase = 'LANDED';
                    this.isLaunched = false;
                    this.addLog('✓ Rocket landed successfully', 'success');
                }
            }

            // Update mission time display
            this.displayMissionTime(elapsedSeconds);
        } else if (this.isConnected) {
            // Idle telemetry variations when connected but not launched
            this.telemetryData.temperature += (Math.random() - 0.5) * 0.5;
            this.telemetryData.batteryVoltage += (Math.random() - 0.5) * 0.2;
            this.telemetryData.pressure += (Math.random() - 0.5) * 0.5;
            this.telemetryData.acceleration = Math.random() * 0.5 - 0.25;
        }

        // Keep altitude non-negative and realistic
        this.telemetryData.altitude = Math.max(0, this.telemetryData.altitude);
        this.telemetryData.velocity = Math.max(-100, Math.min(300, this.telemetryData.velocity));
        this.telemetryData.temperature = Math.max(-30, Math.min(80, this.telemetryData.temperature));
        this.telemetryData.batteryVoltage = Math.max(8, Math.min(13, this.telemetryData.batteryVoltage));
        this.telemetryData.pressure = Math.max(500, Math.min(1100, this.telemetryData.pressure));

        // Slight GPS drift
        this.telemetryData.latitude += (Math.random() - 0.5) * 0.00001;
        this.telemetryData.longitude += (Math.random() - 0.5) * 0.00001;

        this.displayTelemetry();

        // Update flight status
        if (this.isLaunched) {
            document.getElementById('flightStatus').textContent = this.flightPhase;
        }
    }

    displayTelemetry() {
        document.getElementById('altitude').textContent = this.formatValue(this.telemetryData.altitude, 2) + ' m';
        document.getElementById('velocity').textContent = this.formatValue(this.telemetryData.velocity, 2) + ' m/s';
        document.getElementById('temperature').textContent = this.formatValue(this.telemetryData.temperature, 2) + '°C';
        document.getElementById('batteryVoltage').textContent = this.formatValue(this.telemetryData.batteryVoltage, 2) + ' V';
        document.getElementById('latitude').textContent = this.formatValue(this.telemetryData.latitude, 6) + '°';
        document.getElementById('longitude').textContent = this.formatValue(this.telemetryData.longitude, 6) + '°';
        document.getElementById('acceleration').textContent = this.formatValue(this.telemetryData.acceleration, 2) + ' m/s²';
        document.getElementById('pressure').textContent = this.formatValue(this.telemetryData.pressure, 1) + ' hPa';

        // Update last update time
        const now = new Date();
        document.getElementById('lastUpdate').textContent = now.toLocaleTimeString();
    }

    displayMissionTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);

        const timeString = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        document.getElementById('missionTime').textContent = timeString;
    }

    resetTelemetryDisplay() {
        document.getElementById('altitude').textContent = '--.-- m';
        document.getElementById('velocity').textContent = '--.-- m/s';
        document.getElementById('temperature').textContent = '--.--°C';
        document.getElementById('batteryVoltage').textContent = '--.-- V';
        document.getElementById('latitude').textContent = '--.------°';
        document.getElementById('longitude').textContent = '--.------°';
        document.getElementById('acceleration').textContent = '--.-- m/s²';
        document.getElementById('pressure').textContent = '---.- hPa';
    }

    formatValue(value, decimals) {
        if (value === undefined || value === null) return '--.-';
        return value.toFixed(decimals);
    }

    addLog(message, type = 'system') {
        const consoleLogs = document.getElementById('consoleLogs');
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry ${type}-log`;

        const typePrefix = {
            'system': '[SYSTEM]',
            'event': '[EVENT]',
            'command': '[COMMAND]',
            'error': '[ERROR]',
            'success': '[SUCCESS]'
        };

        logEntry.textContent = `${timestamp} ${typePrefix[type] || '[LOG]'} ${message}`;

        consoleLogs.appendChild(logEntry);
        consoleLogs.scrollTop = consoleLogs.scrollHeight;

        // Keep logs manageable (max 100 entries)
        while (consoleLogs.children.length > 100) {
            consoleLogs.removeChild(consoleLogs.firstChild);
        }
    }

    clearLogs() {
        const consoleLogs = document.getElementById('consoleLogs');
        consoleLogs.innerHTML = '<div class="log-entry system-log">[SYSTEM] Logs cleared</div>';
        this.addLog('Log cleared by user', 'system');
    }
}

// Initialize GCS when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.gcs = new GCS();
});
