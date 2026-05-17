// Voice Recognition Initialization
        function initVoiceRecognition() {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            
            if (!SpeechRecognition) {
                document.getElementById('voice-status').innerText = "Voice detection unavailable, please use button";
                document.getElementById('voice-status').classList.replace('text-blue-300', 'text-slate-400');
                document.getElementById('mic-pulse').style.display = 'none';
                return null;
            }

            const rec = new SpeechRecognition();
            rec.continuous = true;
            rec.interimResults = true; // Kept true so API keeps listening smoothly, but we filter in onresult
            rec.lang = 'en-US';

            rec.onresult = (event) => {
                let transcript = '';
                let hasFinalResult = false;

                // 2. Use FINAL speech results only (ignore interim results)
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        transcript += event.results[i][0].transcript;
                        hasFinalResult = true;
                    }
                }
                
                // Only process if we have a final recognized phrase
                if (hasFinalResult && transcript.trim() !== '') {
                    // 3. Convert transcript to lowercase
                    transcript = transcript.toLowerCase().trim();
                    
                    // Update UI text
                    document.getElementById('voice-transcript').innerText = `Heard: "${transcript}"`;
                    document.getElementById('voice-transcript').classList.replace('text-white/60', 'text-blue-300');

                    // 1 & 4. Flexible matching using .includes() for required phrases
                    const safetyPhrases = ["i am safe", "i'm safe", "im safe", "safe", "stop", "cancel"];
                    const isUserSafe = safetyPhrases.some(phrase => transcript.includes(phrase));

                    // 5. When detected, cancel and stop properly
                    if (isUserSafe) {
                        document.getElementById('voice-transcript').innerText = "✅ Safety confirmed via voice";
                        document.getElementById('voice-transcript').classList.replace('text-blue-300', 'text-green-400');
                        
                        // Stop speech recognition properly
                        isListening = false;
                        rec.stop();
                        
                        // Cancel the emergency
                        cancelEmergency();
                    }
                }
            };

            rec.onerror = (event) => {
                console.error("Speech Recognition Error:", event.error);
                if (event.error === 'not-allowed' || event.error === 'denied') {
                    document.getElementById('voice-status').innerText = "Mic denied, use button";
                    document.getElementById('voice-status').classList.replace('text-blue-300', 'text-slate-400');
                    document.getElementById('mic-pulse').style.display = 'none';
                }
            };

            rec.onend = () => {
                // 6. Make sure recognition continues listening during the timer
                if (document.getElementById('screen-6').classList.contains('active') && isListening) {
                    try { rec.start(); } catch(e) {}
                }
            };

            return rec;
        }