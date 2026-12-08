import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, Send, Smile, Volume2, VolumeX, X } from 'lucide-react';
import API_BASE_URL from '../../apiConfig';
import sayraaFloatingIcon from '../../assets/sayraa-floating-icon.png';
import { pickSweetFemaleVoice } from '../../utils/sweetFemaleVoice';

const OPEN_SAYRAA_EVENT = 'swasthyasetu:open-sayraa';

export function openFloatingSayraa() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_SAYRAA_EVENT));
  }
}

function getGreetingName() {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) return 'Subham';
    const parsed = JSON.parse(raw);
    return parsed?.nickname || parsed?.name || 'Subham';
  } catch {
    return 'Subham';
  }
}

function getFallbackReply(text) {
  const lower = text.toLowerCase();
  if (/spa|massage|shirodhara|abhyanga|aromatherapy|hot stone|deep tissue|swedish|lymphatic|relax/.test(lower)) {
    return 'Medical Spa ek clinical aur restorative wellness therapy service hai jo stress relief, acchi neend, muscle recovery aur body pain kam karne ke liye hoti hai. Swasthya Setu ke Medical Spa section mein aapko Shirodhara, Aromatherapy, Hot Stone, Deep Tissue, Swedish aur Lymphatic Drainage therapies milti hain — aap wahan se dekh aur book kar sakte ho!';
  }
  if (/physio|physiotherapy|rehab|posture|mobility|manual therapy|electrotherapy|back pain|joint pain/.test(lower)) {
    return 'Physiotherapy ek medical rehabilitation therapy hai jo kamar dard, ghutno ke dard, sports injury, posture sudharne aur surgery ke baad recovery mein madad karti hai. Aap Swasthya Setu ke Physiotherapy section mein certified specialists ke saath session schedule kar sakte ho!';
  }
  if (/ayur|ayurved|ayursetu|herbal|jadi buti|triphala|ashwagandha|chyawanprash|giloy|karela|neem/.test(lower)) {
    return 'AyurSetu Swasthya Setu ka authentic Ayurvedic pharmacy section hai, jahan Immunity, Digestion, Stress & Sleep, Diabetes, Joint Pain, Liver & Detox aur Hair Care ke liye 42 verified herbal aur Jadi Buti medicines milti hain!';
  }
  if (/doctor|appointment|consult|specialist/.test(lower)) {
    return 'Aap Find Doctors ya Book Appointment page se verified specialist book kar sakte ho. Kaunse department ke doctor chahiye?';
  }
  if (/blood|donor|donate/.test(lower)) {
    return 'Blood Bank page par aap live compatible units aur donors check kar sakte ho. Kaunsa blood group chahiye?';
  }
  if (/medicine|tablet|pharmacy|prescription|dawai/.test(lower)) {
    return 'Aap Medicine Store se nearby pharmacies aur AyurSetu se Ayurvedic medicines dekh aur order kar sakte ho.';
  }
  if (/emergency|ambulance|sos|accident/.test(lower)) {
    return 'Emergency ke liye turant 24/7 Ambulance & SOS service use karein ya 108 / 112 par call karein!';
  }
  return 'Main aapki Swasthya Setu health assistant Sayraa hoon. Aap doctors, medicines, AyurSetu Ayurveda, Medical Spa, Physiotherapy, blood bank, ya health tips ke baare mein poochh sakte ho!';
}

function FloatingSayraaWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [messages, setMessages] = useState([]);

  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const speechTokenRef = useRef(null);
  const hasGreetedRef = useRef(false);

  const stopSpeech = useCallback(() => {
    speechTokenRef.current = null;
    setIsSpeaking(false);
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakText = useCallback(
    (text) => {
      if (isMuted || typeof window === 'undefined' || !window.speechSynthesis) return;
      const synth = window.speechSynthesis;
      const processed = text
        .replace(/\(\/[a-z0-9-]+\)/gi, '')
        .replace(/Sayraa/gi, 'Sigh-raa')
        .replace(/\s+/g, ' ')
        .trim();

      synth.cancel();
      const token = Math.random().toString(36).slice(2, 9);
      speechTokenRef.current = token;

      const utterance = new SpeechSynthesisUtterance(processed);
      const isDevanagari = /[\u0900-\u097F]/.test(processed);
      const isHinglish = /\b(hai|hain|ko|ke|ki|ka|aap|apki|kya|hoon|main|se|aur|mein|par|kar|sakte|ho|chahiye|batao|bandhu|swagat)\b/i.test(processed);
      utterance.lang = isDevanagari || isHinglish ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.98;
      utterance.pitch = 1.18;

      const preferred = pickSweetFemaleVoice(synth, utterance.lang);
      if (preferred) {
        utterance.voice = preferred;
        utterance.lang = preferred.lang || utterance.lang;
      }

      utterance.onstart = () => {
        if (speechTokenRef.current === token) setIsSpeaking(true);
      };
      utterance.onend = () => {
        if (speechTokenRef.current === token) setIsSpeaking(false);
      };
      utterance.onerror = () => {
        if (speechTokenRef.current === token) setIsSpeaking(false);
      };

      setIsSpeaking(true);
      synth.speak(utterance);
    },
    [isMuted]
  );

  useEffect(() => {
    const handleExternalOpen = () => setIsOpen(true);
    window.addEventListener(OPEN_SAYRAA_EVENT, handleExternalOpen);
    return () => {
      window.removeEventListener(OPEN_SAYRAA_EVENT, handleExternalOpen);
      stopSpeech();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, [stopSpeech]);

  useEffect(() => {
    if (!isOpen || hasGreetedRef.current) return;
    hasGreetedRef.current = true;

    const name = getGreetingName();
    const welcomeText = `Welcome, ${name}! Main hoon Sayraa, apki cute health assistant. Bol na, kya hua hai, bandhu? Aaj kya help karu?`;
    const spokenWelcome = `स्वागत है, ${name}! मैं हूँ सायरा, आपकी प्यारी हेल्थ असिस्टेंट। बोलो ना, क्या हुआ है, बंधु? आज क्या मदद करूँ?`;

    setMessages([
      {
        sender: 'ai',
        text: welcomeText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    speakText(spokenWelcome);
  }, [isOpen, speakText]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) stopSpeech();
      return next;
    });
  };

  const handleSendMessage = async (overrideText) => {
    const raw = (overrideText ?? userInput).trim();
    if (!raw || isTyping) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [...prev, { sender: 'user', text: raw, timestamp: now }]);
    if (!overrideText) setUserInput('');
    setIsTyping(true);

    try {
      let replyText = '';
      const res = await fetch(`${API_BASE_URL}/api/ai/chat`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            {
              role: 'system',
              content:
                'You are Sayraa, the friendly female healthcare assistant for Swasthya Setu. Reply concisely in warm Hinglish/English with helpful medical navigation guidance. Available features: Doctors (/doctors), Nearby Medicine Stores (/medicine-stores), AyurSetu Ayurvedic Medicines with 42 herbs/formulations (/ayursetu-medicines), Medical Spa therapies like Shirodhara, Aromatherapy, Hot Stone, Deep Tissue, Swedish & Lymphatic (/medical-spa), Physiotherapy for posture, mobility & pain relief (/physiotherapy), Blood Bank (/blood-donate-receive), Blood Tests (/blood-test), Hospitals (/hospitals), Nutrition (/nutrition), and 24/7 Ambulance/Accident Alert (/ambulance).',
            },
            { role: 'user', content: raw },
          ],
          max_tokens: 180,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        replyText = data?.choices?.[0]?.message?.content?.trim() || '';
      }
      if (!replyText) {
        replyText = getFallbackReply(raw);
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      speakText(replyText);
    } catch {
      const fallback = getFallbackReply(raw);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: fallback,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      speakText(fallback);
    } finally {
      setIsTyping(false);
    }
  };

  const handleMicClick = () => {
    if (typeof window === 'undefined') return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return;

    if (!recognitionRef.current) {
      const rec = new SpeechRec();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-IN';
      rec.onresult = (e) => {
        const transcript = e.results?.[0]?.[0]?.transcript || '';
        setIsListening(false);
        if (transcript.trim()) {
          handleSendMessage(transcript);
        }
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
    }

    try {
      stopSpeech();
      setIsListening(true);
      recognitionRef.current.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleClose = () => {
    stopSpeech();
    setMessages([]);
    setUserInput('');
    setIsTyping(false);
    hasGreetedRef.current = false;
    setIsOpen(false);
  };

  return (
    <>
      {isOpen && (
        <aside className="sayraa-popup-shell" aria-label="Sayraa AI Assistant">
          <div className="sayraa-popup-header">
            <button
              type="button"
              className="sayraa-popup-icon-btn"
              onClick={handleClose}
              aria-label="Close Sayraa chat"
            >
              <X size={18} />
            </button>

            <div className="sayraa-popup-identity">
              <span className="sayraa-popup-avatar-ring">
                <img src={sayraaFloatingIcon} alt="Sayraa" />
              </span>
              <div className="sayraa-popup-meta">
                <div className="sayraa-popup-title-row">
                  <strong>Sayraa</strong>
                  {isSpeaking && (
                    <span className="sayraa-speaking-pill">
                      <i aria-hidden="true" />
                      Speaking
                    </span>
                  )}
                </div>
                <small>Your AI Health Guide · Swasthya Setu</small>
              </div>
            </div>

            <button
              type="button"
              className="sayraa-popup-icon-btn"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute Sayraa voice' : 'Mute Sayraa voice'}
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>

          <div
            className="sayraa-popup-body"
            style={{ backgroundImage: `url(${sayraaFloatingIcon})` }}
          >
            <div className="sayraa-popup-scrim" />
            <div className="sayraa-popup-messages">
              {messages.map((msg, idx) => (
                <div
                  key={`${msg.sender}-${idx}`}
                  className={`sayraa-popup-bubble ${msg.sender === 'user' ? 'is-user' : 'is-ai'}`}
                >
                  <p>{msg.text}</p>
                  <span>{msg.timestamp}</span>
                </div>
              ))}
              {isTyping && (
                <div className="sayraa-popup-bubble is-ai">
                  <p>Typing...</p>
                </div>
              )}
              {isListening && (
                <div className="sayraa-popup-bubble is-ai">
                  <p>Sun rahi hoon, bolte jao...</p>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form
              className="sayraa-popup-inputbar"
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
            >
              <button
                type="button"
                className="sayraa-popup-smile-btn"
                onClick={() => handleSendMessage('Mujhe doctor appointment book karna hai')}
                title="Quick Health Help"
                aria-label="Quick Health Help"
              >
                <Smile size={20} />
              </button>
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Apna message likho..."
                aria-label="Apna message likho"
              />
              {userInput.trim() ? (
                <button type="submit" className="sayraa-popup-action-btn" aria-label="Send message">
                  <Send size={17} />
                </button>
              ) : (
                <button
                  type="button"
                  className={`sayraa-popup-action-btn${isListening ? ' is-listening' : ''}`}
                  onClick={handleMicClick}
                  aria-label="Speak to Sayraa"
                >
                  <Mic size={18} />
                </button>
              )}
            </form>
          </div>
        </aside>
      )}

      {!isOpen && (
        <button
          type="button"
          className="clay-sayraa-fab"
          onClick={() => setIsOpen(true)}
          aria-label="Open Sayraa AI Assistant"
          title="Ask Sayraa AI"
        >
          <span className="clay-sayraa-fab-label">Ask Sayraa AI</span>
          <span className="clay-sayraa-fab-avatar">
            <img src={sayraaFloatingIcon} alt="Sayraa AI Assistant" />
          </span>
        </button>
      )}
    </>
  );
}

export default FloatingSayraaWidget;
