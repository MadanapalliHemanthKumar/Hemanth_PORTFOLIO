// ===== STICKY HEADER =====
const header = document.querySelector('header');

window.addEventListener('scroll', () => {
    header.classList.toggle('sticky', window.scrollY > 100);
});

// ===== ACTIVE NAV LINK ON SCROLL =====
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('header nav a');

const activateNavLink = () => {
    let current = '';
    sections.forEach(sec => {
        const secTop = sec.offsetTop - 150;
        if (window.pageYOffset >= secTop) current = sec.getAttribute('id');
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').includes(current)) link.classList.add('active');
    });
};

window.addEventListener('scroll', activateNavLink);

// ===== TYPED.JS ANIMATION =====
const typed = new Typed('.multiple-text', {
    strings: ['AI/ML Enthusiast', 'Data Analyst', 'Software Developer'],
    typeSpeed: 70,
    backSpeed: 70,
    backDelay: 1000,
    loop: true
});

// ===== MODAL & GEMINI API =====
const modal = document.getElementById('gemini-modal');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const modalFooter = document.getElementById('modal-footer');
const closeModalBtn = document.getElementById('modal-close-btn');
const copyBtn = document.getElementById('copy-btn');
const apiKey = ""; // Set your API key here

// Open/Close modal
const openModal = () => modal.classList.add('active');
const closeModal = () => modal.classList.remove('active');

closeModalBtn.addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

// Copy modal text
copyBtn.addEventListener('click', () => {
    const text = modalBody.innerText;
    navigator.clipboard.writeText(text)
        .then(() => {
            copyBtn.innerText = 'Copied!';
            setTimeout(() => copyBtn.innerText = 'Copy Text', 2000);
        })
        .catch(() => fallbackCopy(text));
});

// Fallback for older browsers
const fallbackCopy = text => {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
        document.execCommand('copy');
        copyBtn.innerText = 'Copied!';
        setTimeout(() => copyBtn.innerText = 'Copy Text', 2000);
    } catch (err) {
        console.error('Fallback: unable to copy', err);
    }
    document.body.removeChild(textArea);
};

// Gemini API Call
const callGeminiAPI = async (prompt, title) => {
    openModal();
    modalTitle.textContent = title;
    modalBody.innerHTML = '<div class="loader"></div>';
    modalFooter.style.display = 'none';

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
    const payload = { contents: [{ parts: [{ text: prompt }] }] };

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const result = await response.json();
        const text = result.candidates?.[0]?.content?.parts?.[0]?.text;

        if (text) {
            modalBody.innerText = text;
            modalFooter.style.display = 'block';
        } else {
            modalBody.innerText = 'Sorry, could not generate a response. Please try again.';
        }
    } catch (error) {
        console.error('Gemini API error:', error);
        modalBody.innerText = 'An error occurred. Check console for details.';
    }
};

// ===== EVENT LISTENERS =====
// Draft message button
document.getElementById('draft-message-btn').addEventListener('click', () => {
    const prompt = `You are an AI assistant for Hemanth Kumar, an AI/ML developer. A recruiter wants to contact him. Draft a friendly but professional outreach message suitable for LinkedIn or email. Mention his skills in AI/ML and Data Analysis, and suggest a brief chat. Summary: 'AI/ML enthusiast with experience in machine learning, computer vision, and data tools. Driven to build real-world solutions through practical development and collaboration.'`;
    callGeminiAPI(prompt, 'Draft Outreach Message');
});
