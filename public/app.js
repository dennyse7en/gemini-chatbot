document.addEventListener('DOMContentLoaded', () => {
    const chatMessages = document.getElementById('chat-messages');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-button');
    const fileInput = document.getElementById('file-input');
    const fileName = document.getElementById('file-name');

    let selectedFile = null;

    function addMessage(content, isUser = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        messageContent.textContent = content;
        
        messageDiv.appendChild(messageContent);
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function showTypingIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'message bot-message';
        indicator.innerHTML = `
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        chatMessages.appendChild(indicator);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return indicator;
    }

    async function sendMessage() {
        const message = userInput.value.trim();
        if (!message && !selectedFile) return;

        // Add user message to chat
        addMessage(message, true);
        userInput.value = '';

        // Show typing indicator
        const typingIndicator = showTypingIndicator();

        try {
            let response;
            const formData = new FormData();

            if (selectedFile) {
                formData.append('prompt', message);
                formData.append(getFileType(), selectedFile);

                const endpoint = getEndpoint();
                response = await fetch(endpoint, {
                    method: 'POST',
                    body: formData
                });
            } else {
                response = await fetch('/generate-text', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ prompt: message })
                });
            }

            const data = await response.json();
            
            // Remove typing indicator
            typingIndicator.remove();

            // Add bot response
            if (data.error) {
                addMessage('Error: ' + data.error);
            } else {
                addMessage(data.result);
            }

            // Clear selected file
            selectedFile = null;
            fileName.textContent = '';

        } catch (error) {
            typingIndicator.remove();
            addMessage('Error: Unable to get response from the server');
            console.error('Error:', error);
        }
    }

    function getFileType() {
        if (!selectedFile) return null;
        if (selectedFile.type.startsWith('image/')) return 'image';
        if (selectedFile.type.startsWith('audio/')) return 'audio';
        return 'document';
    }

    function getEndpoint() {
        const fileType = getFileType();
        switch (fileType) {
            case 'image':
                return '/generate-from-image';
            case 'audio':
                return '/generate-from-audio';
            case 'document':
                return '/generate-from-document';
            default:
                return '/generate-text';
        }
    }

    // Event Listeners
    sendButton.addEventListener('click', sendMessage);

    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    fileInput.addEventListener('change', (e) => {
        selectedFile = e.target.files[0];
        if (selectedFile) {
            fileName.textContent = selectedFile.name;
        }
    });

    // Initial greeting
    addMessage('Hello! I\'m Gemini Flash Bot. You can send me text messages or upload files (images, documents, or audio) and I\'ll help you analyze them. How can I assist you today?');
});
