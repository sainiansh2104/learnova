
// ======================================
// LEARNOVA - MAIN JAVASCRIPT
// ======================================


// 1. COURSE SEARCH

const courseSearch = document.getElementById("courseSearch");
const searchButton = document.querySelector(".search-btn");
const courseCards = document.querySelectorAll(".course-card");

function searchCourses() {
    if (!courseSearch) return;

    const searchText = courseSearch.value.toLowerCase().trim();

    courseCards.forEach(function (card) {
        const courseName = card.dataset.course.toLowerCase();
        const courseDetails = card.textContent.toLowerCase();

        card.style.display =
            courseName.includes(searchText) ||
            courseDetails.includes(searchText) ? "" : "none";
    });
}

if (courseSearch) {
    courseSearch.addEventListener("input", searchCourses);
}

if (searchButton) {
    searchButton.addEventListener("click", function () {
        searchCourses();
        document.getElementById("courses").scrollIntoView({
            behavior: "smooth"
        });
    });
}


// 2. ENROLLMENT MODAL

const enrollmentModal = document.getElementById("enrollmentModal");
const closeModal = document.getElementById("closeModal");
const enrollButtons = document.querySelectorAll(".enroll-btn");
const selectedCourse = document.getElementById("selectedCourse");
const enrollmentForm = document.getElementById("enrollmentForm");
const successMessage = document.getElementById("successMessage");

if (enrollmentModal && selectedCourse) {
    enrollButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            const courseCard = button.closest(".course-card");

            selectedCourse.value = courseCard.dataset.course;
            enrollmentModal.style.display = "flex";
            successMessage.style.display = "none";
        });
    });
}

if (closeModal && enrollmentModal) {
    closeModal.addEventListener("click", function () {
        enrollmentModal.style.display = "none";
    });

    enrollmentModal.addEventListener("click", function (event) {
        if (event.target === enrollmentModal) {
            enrollmentModal.style.display = "none";
        }
    });
}

if (enrollmentForm) {
    enrollmentForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const student = {
            name: document.getElementById("studentName").value,
            email: document.getElementById("studentEmail").value,
            age: document.getElementById("studentAge").value,
            state: document.getElementById("studentState").value,
            phone: document.getElementById("studentPhone").value,
            course: selectedCourse.value
        };

        try {
            const response = await fetch("/api/enroll", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(student)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Enrollment failed.");
            }

            successMessage.textContent = data.message;
            successMessage.style.display = "block";

            enrollmentForm.reset();

            setTimeout(function () {
                enrollmentModal.style.display = "none";
                successMessage.style.display = "none";
            }, 2500);

        } catch (error) {
            console.error("Enrollment error:", error);
            alert(error.message || "Unable to complete enrollment.");
        }
    });
}


// 3. LEARNOVA AI CHATBOT

const chatbotButton = document.getElementById("chatbotButton");
const chatbotWindow = document.getElementById("chatbotWindow");
const closeChatbot = document.getElementById("closeChatbot");
const chatbotForm = document.getElementById("chatbotForm");
const chatbotInput = document.getElementById("chatbotInput");
const chatbotMessages = document.getElementById("chatbotMessages");
const sendChatMessage = document.getElementById("sendChatMessage");


// Open chatbot

if (chatbotButton && chatbotWindow) {
    chatbotButton.addEventListener("click", function () {
        chatbotWindow.style.display = "flex";
        chatbotInput.focus();
    });
}


// Close chatbot

if (closeChatbot && chatbotWindow) {
    closeChatbot.addEventListener("click", function () {
        chatbotWindow.style.display = "none";
    });
}


// Display messages

function addMessage(message, className) {
    const messageElement = document.createElement("div");

    messageElement.classList.add(className);
    messageElement.textContent = message;

    chatbotMessages.appendChild(messageElement);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

    return messageElement;
}


// Send message to AI backend

if (chatbotForm) {
    chatbotForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const message = chatbotInput.value.trim();
        if (!message) return;

        addMessage(message, "user-message");
        chatbotInput.value = "";

        const thinkingMessage = addMessage("Thinking... 💙", "bot-message");

        sendChatMessage.disabled = true;
        chatbotInput.disabled = true;

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ message: message })
            });

            if (!response.ok) {
                throw new Error("AI request failed: " + response.status);
            }

            if (!response.body) {
                throw new Error("Streaming is not supported.");
            }

            thinkingMessage.textContent = "";

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();

                if (done) break;

                thinkingMessage.textContent += decoder.decode(value, {
                    stream: true
                });

                chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
            }

            thinkingMessage.textContent += decoder.decode();

            if (!thinkingMessage.textContent.trim()) {
                thinkingMessage.textContent = "Sorry, no answer was generated.";
            }

        } catch (error) {
            console.error("Chatbot error:", error);
            thinkingMessage.textContent =
                "Unable to connect to Learnova AI. Please try again.";
        } finally {
            sendChatMessage.disabled = false;
            chatbotInput.disabled = false;
            chatbotInput.focus();
        }
    });
}

console.log("Learnova website loaded successfully!");
