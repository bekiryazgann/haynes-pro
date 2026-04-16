const { ipcRenderer } = require('electron');

// Lock the document title to prevent flickering
const fixedTitle = "Haynes Pro";
document.title = fixedTitle;
Object.defineProperty(document, 'title', {
    get: function() { return fixedTitle; },
    set: function() { }, // Ignore any attempts to set the title
    configurable: false
});

// Handle print events to change title during printing
window.addEventListener('beforeprint', () => {
    const titleTag = document.querySelector('title');
    if (titleTag) {
        titleTag.setAttribute('data-old-title', titleTag.innerText);
        titleTag.innerText = '';
    }
});

window.addEventListener('afterprint', () => {
    const titleTag = document.querySelector('title');
    if (titleTag && titleTag.hasAttribute('data-old-title')) {
        titleTag.innerText = titleTag.getAttribute('data-old-title');
    }
});

window.addEventListener('DOMContentLoaded', () => {
    // Ad blocking and logo replacement
    const updateUI = () => {
        document.querySelectorAll('[id^="ad"], .advertisement, .adsbygoogle').forEach(ad => ad.style.display = 'none');
        
        const logoImg = document.querySelector('.logo img');
        const newLogoUrl = 'https://www.workshopdata.com/touch/branding/default/logo.gif';
        if (logoImg && logoImg.src !== newLogoUrl) {
            logoImg.src = newLogoUrl;
        }
    };
    updateUI();

    // Google Translate logic
    const setupTranslate = () => {
        // Set the googtrans cookie for automatic translation to Turkish
        const setCookie = (name, value) => {
            document.cookie = name + "=" + value + "; path=/; domain=" + location.hostname;
            document.cookie = name + "=" + value + "; path=/";
        };
        
        setCookie("googtrans", "/auto/tr");

        const translateDiv = document.createElement('div');
        translateDiv.id = 'google_translate_element';
        translateDiv.style.position = 'fixed';
        translateDiv.style.top = '10px';
        translateDiv.style.right = '10px';
        translateDiv.style.zIndex = '9999';
        translateDiv.style.opacity = '0.5';
        document.body.appendChild(translateDiv);

        // Inject script that will run in the page context to bypass context isolation issues
        const scriptContent = `
            function googleTranslateElementInit() {
                new google.translate.TranslateElement({
                    pageLanguage: 'auto',
                    includedLanguages: 'tr',
                    layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
                    autoDisplay: false
                }, 'google_translate_element');
            }
            
            (function() {
                var gtScript = document.createElement('script');
                gtScript.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
                document.head.appendChild(gtScript);
            })();
        `;
        const scriptElement = document.createElement('script');
        scriptElement.textContent = scriptContent;
        document.head.appendChild(scriptElement);
    };

    setupTranslate();

    // Prevent middle-click (auxclick) from opening new windows
    window.addEventListener('auxclick', (e) => {
        if (e.button === 1) { // Middle button
            e.preventDefault();
        }
    }, true);

    // Observe changes for dynamic ads and logo
    const observer = new MutationObserver((mutations) => {
        updateUI();
    });
    observer.observe(document.body, { childList: true, subtree: true });
});
