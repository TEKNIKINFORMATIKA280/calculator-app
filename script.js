/**
 * Kalkulator Modern Interaktif
 * Fitur: Operasi dasar, keyboard support, riwayat, dark/light mode, animasi
 * Tidak menggunakan eval() untuk keamanan
 */

// State management
class Calculator {
    constructor() {
        this.currentDisplay = '0';
        this.previousValue = null;
        this.currentOperator = null;
        this.waitingForOperand = false;
        this.history = this.loadHistory();
        this.isDarkMode = true;
        
        this.init();
    }
    
    // Inisialisasi
    init() {
        this.cacheDOMElements();
        this.attachEventListeners();
        this.updateDisplay();
        this.updateHistoryUI();
        this.applyTheme();
    }
    
    // Cache DOM elements
    cacheDOMElements() {
        this.currentDisplayElement = document.getElementById('currentDisplay');
        this.historyDisplayElement = document.getElementById('historyDisplay');
        this.historyListElement = document.getElementById('historyList');
        this.themeToggle = document.getElementById('themeToggle');
        this.clearHistoryBtn = document.getElementById('clearHistoryBtn');
    }
    
    // Event listeners untuk tombol dan keyboard
    attachEventListeners() {
        // Tombol angka
        document.querySelectorAll('.btn-number').forEach(btn => {
            btn.addEventListener('click', () => {
                const number = btn.dataset.number;
                this.inputNumber(number);
                this.addRippleEffect(btn);
            });
        });
        
        // Tombol operator
        document.querySelectorAll('.btn-operator').forEach(btn => {
            btn.addEventListener('click', () => {
                const operator = btn.dataset.operator;
                this.inputOperator(operator);
                this.addRippleEffect(btn);
            });
        });
        
        // Tombol clear
        document.querySelector('.btn-clear').addEventListener('click', () => {
            this.clear();
            this.addRippleEffect(document.querySelector('.btn-clear'));
        });
        
        // Tombol delete
        document.querySelector('.btn-delete').addEventListener('click', () => {
            this.deleteLastChar();
            this.addRippleEffect(document.querySelector('.btn-delete'));
        });
        
        // Tombol equals
        const equalsBtns = document.querySelectorAll('.btn-equals');
        equalsBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.calculate();
                this.addRippleEffect(btn);
            });
        });
        
        // Toggle tema
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Clear history
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
        
        // Keyboard support
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }
    
    // Efek ripple sederhana
    addRippleEffect(element) {
        element.style.transform = 'scale(0.95)';
        setTimeout(() => {
            element.style.transform = '';
        }, 100);
    }
    
    // Input angka
    inputNumber(num) {
        if (this.waitingForOperand) {
            this.currentDisplay = num;
            this.waitingForOperand = false;
        } else {
            if (this.currentDisplay === '0' && num !== '.') {
                this.currentDisplay = num;
            } else if (num === '.' && this.currentDisplay.includes('.')) {
                return;
            } else {
                this.currentDisplay += num;
            }
        }
        this.updateDisplay();
        this.animateNumber();
    }
    
    // Input operator
    inputOperator(operator) {
        const inputValue = parseFloat(this.currentDisplay);
        
        if (this.previousValue === null) {
            this.previousValue = inputValue;
        } else if (this.currentOperator) {
            const result = this.performCalculation();
            this.previousValue = result;
            this.currentDisplay = String(result);
            this.updateDisplay();
        }
        
        this.waitingForOperand = true;
        this.currentOperator = operator;
        this.updateHistoryDisplay();
    }
    
    // Melakukan perhitungan (tanpa eval)
    performCalculation() {
        const prev = this.previousValue;
        const current = parseFloat(this.currentDisplay);
        
        if (isNaN(prev) || isNaN(current)) return current;
        
        let result = 0;
        
        switch (this.currentOperator) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '*':
                result = prev * current;
                break;
            case '/':
                if (current === 0) {
                    this.showError('Tidak bisa membagi dengan nol!');
                    return prev;
                }
                result = prev / current;
                break;
            default:
                return current;
        }
        
        // Pembulatan untuk menghindari floating point error
        return Math.round(result * 1000000) / 1000000;
    }
    
    // Menghitung hasil akhir
    calculate() {
        if (this.currentOperator === null || this.waitingForOperand) return;
        
        const expression = `${this.previousValue} ${this.getOperatorSymbol(this.currentOperator)} ${this.currentDisplay}`;
        const result = this.performCalculation();
        
        if (!isNaN(result) && isFinite(result)) {
            // Animasi glow pada hasil
            this.currentDisplayElement.classList.add('glow');
            setTimeout(() => {
                this.currentDisplayElement.classList.remove('glow');
            }, 500);
            
            // Simpan ke riwayat
            this.addToHistory(expression, result);
            
            this.currentDisplay = String(result);
            this.previousValue = null;
            this.currentOperator = null;
            this.waitingForOperand = true;
            this.updateDisplay();
            this.updateHistoryDisplay();
        } else if (result === undefined) {
            this.showError('Perhitungan tidak valid');
        }
    }
    
    // Mendapatkan simbol operator untuk ditampilkan
    getOperatorSymbol(operator) {
        const symbols = {
            '+': '+',
            '-': '-',
            '*': '×',
            '/': '÷'
        };
        return symbols[operator] || operator;
    }
    
    // Clear semua
    clear() {
        this.currentDisplay = '0';
        this.previousValue = null;
        this.currentOperator = null;
        this.waitingForOperand = false;
        this.updateDisplay();
        this.updateHistoryDisplay();
    }
    
    // Hapus karakter terakhir
    deleteLastChar() {
        if (this.waitingForOperand) return;
        
        if (this.currentDisplay.length === 1 || 
            (this.currentDisplay.length === 2 && this.currentDisplay.startsWith('-'))) {
            this.currentDisplay = '0';
        } else {
            this.currentDisplay = this.currentDisplay.slice(0, -1);
        }
        this.updateDisplay();
    }
    
    // Menampilkan error
    showError(message) {
        const originalDisplay = this.currentDisplay;
        this.currentDisplay = message;
        this.updateDisplay();
        
        setTimeout(() => {
            this.currentDisplay = originalDisplay;
            this.updateDisplay();
        }, 1500);
    }
    
    // Update tampilan utama
    updateDisplay() {
        this.currentDisplayElement.textContent = this.currentDisplay;
    }
    
    // Update tampilan riwayat operasi
    updateHistoryDisplay() {
        if (this.previousValue !== null && this.currentOperator) {
            this.historyDisplayElement.textContent = 
                `${this.previousValue} ${this.getOperatorSymbol(this.currentOperator)}`;
        } else {
            this.historyDisplayElement.textContent = '';
        }
    }
    
    // Animasi angka berjalan
    animateNumber() {
        this.currentDisplayElement.classList.add('rolling-number');
        setTimeout(() => {
            this.currentDisplayElement.classList.remove('rolling-number');
        }, 300);
    }
    
    // Tambah ke riwayat (maksimal 5)
    addToHistory(expression, result) {
        const historyItem = {
            expression: expression,
            result: result,
            timestamp: new Date().toLocaleTimeString()
        };
        
        this.history.unshift(historyItem);
        if (this.history.length > 5) {
            this.history.pop();
        }
        
        this.saveHistory();
        this.updateHistoryUI();
    }
    
    // Update UI riwayat
    updateHistoryUI() {
        if (!this.historyListElement) return;
        
        if (this.history.length === 0) {
            this.historyListElement.innerHTML = '<div class="history-empty">Belum ada riwayat</div>';
            return;
        }
        
        this.historyListElement.innerHTML = this.history.map(item => `
            <div class="history-item">
                <span class="history-expression">${item.expression} =</span>
                <span class="history-result">${item.result}</span>
            </div>
        `).join('');
    }
    
    // Clear riwayat
    clearHistory() {
        this.history = [];
        this.saveHistory();
        this.updateHistoryUI();
    }
    
    // Simpan riwayat ke localStorage
    saveHistory() {
        localStorage.setItem('calculatorHistory', JSON.stringify(this.history));
    }
    
    // Load riwayat dari localStorage
    loadHistory() {
        const saved = localStorage.getItem('calculatorHistory');
        return saved ? JSON.parse(saved) : [];
    }
    
    // Toggle dark/light mode
    toggleTheme() {
        this.isDarkMode = !this.isDarkMode;
        const root = document.documentElement;
        
        if (this.isDarkMode) {
            root.removeAttribute('data-theme');
            this.themeToggle.textContent = '🌙';
        } else {
            root.setAttribute('data-theme', 'light');
            this.themeToggle.textContent = '☀️';
        }
        
        localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
    }
    
    // Apply tema yang tersimpan
    applyTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'light') {
            this.isDarkMode = false;
            document.documentElement.setAttribute('data-theme', 'light');
            this.themeToggle.textContent = '☀️';
        } else {
            this.isDarkMode = true;
            this.themeToggle.textContent = '🌙';
        }
    }
    
    // Keyboard handler
    handleKeyboard(e) {
        const key = e.key;
        
        // Angka 0-9
        if (/[0-9]/.test(key)) {
            e.preventDefault();
            this.inputNumber(key);
            this.addRippleEffect(document.querySelector(`[data-number="${key}"]`));
        }
        // Titik desimal
        else if (key === '.') {
            e.preventDefault();
            this.inputNumber('.');
            this.addRippleEffect(document.querySelector('[data-number="."]'));
        }
        // Operator
        else if (key === '+') {
            e.preventDefault();
            this.inputOperator('+');
            this.addRippleEffect(document.querySelector('[data-operator="+"]'));
        }
        else if (key === '-') {
            e.preventDefault();
            this.inputOperator('-');
            this.addRippleEffect(document.querySelector('[data-operator="-"]'));
        }
        else if (key === '*') {
            e.preventDefault();
            this.inputOperator('*');
            this.addRippleEffect(document.querySelector('[data-operator="*"]'));
        }
        else if (key === '/') {
            e.preventDefault();
            this.inputOperator('/');
            this.addRippleEffect(document.querySelector('[data-operator="/"]'));
        }
        // Enter untuk menghitung
        else if (key === 'Enter') {
            e.preventDefault();
            this.calculate();
            this.addRippleEffect(document.querySelector('.btn-equals'));
        }
        // Backspace untuk hapus
        else if (key === 'Backspace') {
            e.preventDefault();
            this.deleteLastChar();
            this.addRippleEffect(document.querySelector('.btn-delete'));
        }
        // Escape untuk clear
        else if (key === 'Escape') {
            e.preventDefault();
            this.clear();
            this.addRippleEffect(document.querySelector('.btn-clear'));
        }
    }
}

// Inisialisasi kalkulator saat DOM siap
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});