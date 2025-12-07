document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userMessage = userInput.value.trim();
        if (!userMessage) {
            return;
        }

        addMessage({ text: userMessage, sender: 'user' });
        userInput.value = '';
        scrollToBottom();

        // Show a temporary loading animation
        const thinkingMessage = addMessage({ sender: 'bot', isThinking: true });
        scrollToBottom();

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    conversation: [{ role: 'user', text: userMessage }],
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to get response from server.');
            }

            const data = await response.json();

            // Update the thinking message with the actual response
            thinkingMessage.classList.remove('thinking');
            if (data && data.result) {
                thinkingMessage.textContent = data.result;
            } else {
                thinkingMessage.textContent = 'Sorry, no response received.';
            }

        } catch (error) {
            console.error('Error fetching chat response:', error);
            // Update the thinking message with an error
            thinkingMessage.classList.remove('thinking');
            thinkingMessage.textContent = 'Failed to get response from server.';
        } finally {
            scrollToBottom();
        }
    });

    /**
     * Creates a new message element and appends it to the chat box.
     * @param {object} options - The options for the message.
     * @param {string} [options.text] - The text content of the message.
     * @param {string} options.sender - The sender ('user' or 'bot').
     * @param {boolean} [options.isThinking=false] - If true, shows a loader.
     * @returns {HTMLElement} The created message element.
     */
    function addMessage({ text, sender, isThinking = false }) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', `${sender}-message`);

        if (isThinking) {
            messageElement.classList.add('thinking');
            messageElement.innerHTML = '<div class="loader"></div>';
        } else {
            messageElement.textContent = text;
        }

        chatBox.appendChild(messageElement);
        return messageElement;
    }

    /**
     * Scrolls the chat box to the bottom.
     */
    function scrollToBottom() {
        chatBox.scrollTop = chatBox.scrollHeight;
    }
});