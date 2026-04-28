document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const inputText = document.getElementById('text-input');
    const loadSampleBtn = document.getElementById('load-sample-btn');
    const clearBtn = document.getElementById('clear-btn');
    const analyzeBtn = document.getElementById('analyze-btn');
    const resetBtn = document.getElementById('reset-btn');
    
    const inputSection = document.getElementById('input-section');
    const loadingSection = document.getElementById('loading-section');
    const resultsSection = document.getElementById('results-section');
    
    const scoreNumber = document.getElementById('score-number');
    const scoreCircle = document.getElementById('score-circle');
    const scoreLabel = document.getElementById('score-label');
    const highlightedTextContainer = document.getElementById('highlighted-text');
    const findingsList = document.getElementById('findings-list');

    // Sample Data
    const sampleText = "We are looking for a digital native and coding ninja to join our fast-paced startup. The ideal candidate must be a native English speaker with aggressive problem-solving skills. We need a guy who can work hard and play hard, handling stressful situations gracefully.";

    // Mock Bias Dictionary for the "Analysis Engine"
    const biasDictionary = [
        {
            keywords: ["digital native", "digital natives"],
            type: "age",
            label: "Age Bias",
            description: "Implies a preference for younger candidates who grew up with modern technology, potentially discriminating against older, experienced professionals.",
            suggestion: "Try using: 'technologically adept' or 'proficient in modern digital tools'."
        },
        {
            keywords: ["ninja", "rockstar", "guru"],
            type: "tone",
            label: "Exclusionary Tone",
            description: "These terms can be culturally exclusionary or implicitly biased towards male stereotypes. They also lack clarity on actual job duties.",
            suggestion: "Try using: 'expert', 'specialist', or 'highly skilled professional'."
        },
        {
            keywords: ["native English speaker"],
            type: "tone",
            label: "Language/National Origin Bias",
            description: "Requiring a 'native' speaker can discriminate against highly fluent non-native speakers and may violate equal employment guidelines.",
            suggestion: "Try using: 'fluent in English' or 'proficient English communication skills'."
        },
        {
            keywords: ["aggressive"],
            type: "gender",
            label: "Gender Bias (Masculine-coded)",
            description: "Words like 'aggressive', 'dominant', or 'competitive' are highly masculine-coded and can discourage female applicants from applying.",
            suggestion: "Try using: 'proactive', 'driven', or 'assertive'."
        },
        {
            keywords: ["guy", "guys"],
            type: "gender",
            label: "Gender Bias",
            description: "Using gendered terms assumes the gender of the applicant and excludes female and non-binary individuals.",
            suggestion: "Try using: 'person', 'candidate', or 'individual'."
        }
    ];

    // Event Listeners
    loadSampleBtn.addEventListener('click', () => {
        inputText.value = sampleText;
    });

    clearBtn.addEventListener('click', () => {
        inputText.value = '';
    });

    analyzeBtn.addEventListener('click', () => {
        const text = inputText.value.trim();
        if (!text) {
            alert("Please enter some text to analyze.");
            return;
        }
        
        runAnalysis(text);
    });

    resetBtn.addEventListener('click', () => {
        resultsSection.classList.add('hidden');
        resultsSection.classList.remove('fade-in');
        
        inputSection.classList.remove('hidden');
        inputSection.classList.add('fade-in');
        
        // Reset score animation
        scoreCircle.style.strokeDashoffset = "251.2";
    });

    // Main Analysis Flow
    function runAnalysis(text) {
        // Hide input, show loading
        inputSection.classList.add('hidden');
        inputSection.classList.remove('fade-in');
        
        loadingSection.classList.remove('hidden');
        loadingSection.classList.add('fade-in');

        // Simulate API delay
        setTimeout(() => {
            const results = analyzeTextMock(text);
            renderResults(text, results);
            
            loadingSection.classList.add('hidden');
            loadingSection.classList.remove('fade-in');
            
            resultsSection.classList.remove('hidden');
            resultsSection.classList.add('fade-in');
        }, 2000);
    }

    // Mock Engine Logic
    function analyzeTextMock(text) {
        let foundBiases = [];
        let modifiedText = text;
        const lowercaseText = text.toLowerCase();

        biasDictionary.forEach(bias => {
            let matchesKeyword = null;
            
            for (const keyword of bias.keywords) {
                // Regex word boundary search
                const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
                if (regex.test(text)) {
                    matchesKeyword = keyword;
                    
                    // Replace in text for highlighting
                    modifiedText = modifiedText.replace(regex, (match) => {
                        return `<span class="bias-highlight ${bias.type}" title="Click to view details">${match}</span>`;
                    });
                }
            }

            if (matchesKeyword) {
                foundBiases.push({
                    ...bias,
                    matchedPhrase: matchesKeyword
                });
            }
        });

        // Calculate a mock fairness score based on the number of biases
        let score = 100 - (foundBiases.length * 12);
        if (score < 10) score = 10; // floor

        return {
            score: score,
            annotatedText: modifiedText,
            biases: foundBiases
        };
    }

    // Render Logic
    function renderResults(originalText, results) {
        // 1. Render Document
        if (results.biases.length === 0) {
            highlightedTextContainer.innerHTML = `<p>${originalText}</p><br><p style="color:var(--bias-tone-text)"><i class="ph ph-check-circle"></i> No obvious biases found in this text.</p>`;
        } else {
            // Replace newlines with <br> for proper formatting
            highlightedTextContainer.innerHTML = results.annotatedText.replace(/\n/g, '<br>');
        }

        // 2. Render Score
        animateScore(results.score);

        // 3. Render Findings
        findingsList.innerHTML = '';
        if (results.biases.length === 0) {
            findingsList.innerHTML = `<p style="color: var(--text-secondary)">Great job! This text appears to be highly inclusive and objective.</p>`;
        } else {
            results.biases.forEach(bias => {
                const card = document.createElement('div');
                card.className = `finding-item ${bias.type}`;
                card.innerHTML = `
                    <div class="finding-header">
                        <span class="finding-quote">"...${bias.matchedPhrase}..."</span>
                        <span class="issue-type ${bias.type}">${bias.label}</span>
                    </div>
                    <p class="finding-desc">${bias.description}</p>
                    <div class="finding-suggestion">
                        <i class="ph ph-lightbulb"></i>
                        <span>${bias.suggestion}</span>
                    </div>
                `;
                findingsList.appendChild(card);
            });
        }
    }

    function animateScore(targetScore) {
        scoreNumber.textContent = '0';
        let currentScore = 0;
        
        // Update Label
        if (targetScore >= 85) {
            scoreLabel.textContent = "Excellent";
            scoreLabel.style.color = "#34D399";
            scoreCircle.style.stroke = "#34D399";
        } else if (targetScore >= 60) {
            scoreLabel.textContent = "Fair";
            scoreLabel.style.color = "#FBBF24";
            scoreCircle.style.stroke = "#FBBF24";
        } else {
            scoreLabel.textContent = "Needs Revision";
            scoreLabel.style.color = "#F472B6";
            scoreCircle.style.stroke = "#F472B6";
        }

        // Counter Animation
        const duration = 1500;
        const interval = 20;
        const steps = duration / interval;
        const increment = targetScore / steps;

        const counter = setInterval(() => {
            currentScore += increment;
            if (currentScore >= targetScore) {
                currentScore = targetScore;
                clearInterval(counter);
            }
            scoreNumber.textContent = Math.round(currentScore);
        }, interval);

        // Circular Progress Animation
        // Circumference of r=40 is ~251.2
        setTimeout(() => {
            const offset = 251.2 - (251.2 * targetScore) / 100;
            scoreCircle.style.strokeDashoffset = offset;
        }, 100);
    }
});
