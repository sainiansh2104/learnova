// ======================================
// LEARNOVA - MAIN JAVASCRIPT
// ======================================


// ======================================
// 1. COURSE SEARCH
// ======================================

const courseSearch = document.getElementById("courseSearch");
const searchButton = document.querySelector(".search-btn");
const courseCards = document.querySelectorAll(".course-card");

function searchCourses() {
    if (!courseSearch) return;

    const searchText = courseSearch.value.toLowerCase().trim();

    courseCards.forEach(card => {
        const courseName = (card.dataset.course || "").toLowerCase();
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

        document.getElementById("courses")?.scrollIntoView({
            behavior: "smooth"
        });
    });
}


// ======================================
// 2. ENROLLMENT MODAL
// ======================================

const enrollmentModal = document.getElementById("enrollmentModal");
const closeModal = document.getElementById("closeModal");
const enrollButtons = document.querySelectorAll(".enroll-btn");
const selectedCourse = document.getElementById("selectedCourse");
const enrollmentForm = document.getElementById("enrollmentForm");
const successMessage = document.getElementById("successMessage");

if (enrollmentModal && selectedCourse) {
    enrollButtons.forEach(button => {
        button.addEventListener("click", function () {
            const courseCard = button.closest(".course-card");

            if (!courseCard) return;

            selectedCourse.value = courseCard.dataset.course;
            enrollmentModal.style.display = "flex";

            if (successMessage) {
                successMessage.style.display = "none";
            }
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

            if (successMessage) {
                successMessage.textContent = data.message;
                successMessage.style.display = "block";
            }

            enrollmentForm.reset();

            // Refresh dashboard if the student is logged in.
            if (studentToken && loggedInStudent) {
                await loadMyLearning();
            }

            setTimeout(function () {
                enrollmentModal.style.display = "none";

                if (successMessage) {
                    successMessage.style.display = "none";
                }
            }, 2500);

        } catch (error) {
            console.error("Enrollment error:", error);
            alert(error.message || "Unable to complete enrollment.");
        }
    });
}


// ======================================
// 3. LEARNOVA AI CHATBOT
// ======================================

const chatbotButton = document.getElementById("chatbotButton");
const chatbotWindow = document.getElementById("chatbotWindow");
const closeChatbot = document.getElementById("closeChatbot");
const chatbotForm = document.getElementById("chatbotForm");
const chatbotInput = document.getElementById("chatbotInput");
const chatbotMessages = document.getElementById("chatbotMessages");
const sendChatMessage = document.getElementById("sendChatMessage");

if (chatbotButton && chatbotWindow) {
    chatbotButton.addEventListener("click", function () {
        chatbotWindow.style.display = "flex";
        chatbotInput?.focus();
    });
}

if (closeChatbot && chatbotWindow) {
    closeChatbot.addEventListener("click", function () {
        chatbotWindow.style.display = "none";
    });
}

function addMessage(message, className) {
    if (!chatbotMessages) return null;

    const messageElement = document.createElement("div");

    messageElement.classList.add(className);
    messageElement.textContent = message;

    chatbotMessages.appendChild(messageElement);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

    return messageElement;
}

if (chatbotForm) {
    chatbotForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const message = chatbotInput.value.trim();

        if (!message) return;

        addMessage(message, "user-message");
        chatbotInput.value = "";

        const thinkingMessage = addMessage("Thinking...", "bot-message");

        if (sendChatMessage) sendChatMessage.disabled = true;
        chatbotInput.disabled = true;

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ message })
            });

            if (!response.ok || !response.body) {
                throw new Error("AI request failed.");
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
            if (sendChatMessage) sendChatMessage.disabled = false;

            chatbotInput.disabled = false;
            chatbotInput.focus();
        }
    });
}


// ======================================
// 4. STUDENT AUTHENTICATION
// ======================================

const studentAuthModal = document.getElementById("studentAuthModal");
const studentAuthForm = document.getElementById("studentAuthForm");
const studentAuthTitle = document.getElementById("studentAuthTitle");
const studentAuthMessage = document.getElementById("studentAuthMessage");
const studentRegisterFields = document.getElementById("studentRegisterFields");

const studentLoginButton = document.getElementById("studentLoginButton");
const myLearningLoginButton = document.getElementById("myLearningLoginButton");
const closeStudentAuth = document.getElementById("closeStudentAuth");

const studentAuthTabs = document.querySelectorAll(".student-auth-tab");

let studentAuthMode = "login";

let studentToken = localStorage.getItem("studentToken");

let loggedInStudent;

try {
    loggedInStudent = JSON.parse(
        localStorage.getItem("loggedInStudent") || "null"
    );
} catch {
    loggedInStudent = null;
}

function openStudentAuth(mode = "login") {
    if (!studentAuthModal) return;

    studentAuthModal.style.display = "flex";
    setStudentAuthMode(mode);
}

function closeStudentAuthModal() {
    if (studentAuthModal) {
        studentAuthModal.style.display = "none";
    }
}

function setStudentAuthMode(mode) {
    studentAuthMode = mode;

    studentAuthTabs.forEach(tab => {
        tab.classList.toggle(
            "active",
            tab.dataset.authMode === mode
        );
    });

    if (studentAuthTitle) {
        studentAuthTitle.textContent =
            mode === "login" ? "Student Login" : "Create Student Account";
    }

    if (studentRegisterFields) {
        studentRegisterFields.hidden = mode !== "register";
    }

    if (studentAuthMessage) {
        studentAuthMessage.textContent = "";
    }

    const registerName = document.getElementById("registerStudentName");

    if (registerName) {
        registerName.required = mode === "register";
    }
}

if (studentLoginButton) {
    studentLoginButton.addEventListener("click", function () {
        if (studentToken && loggedInStudent) {
            document.getElementById("myLearning")?.scrollIntoView({
                behavior: "smooth"
            });
        } else {
            openStudentAuth("login");
        }
    });
}

if (myLearningLoginButton) {
    myLearningLoginButton.addEventListener("click", function () {
        openStudentAuth("login");
    });
}

studentAuthTabs.forEach(tab => {
    tab.addEventListener("click", function () {
        setStudentAuthMode(tab.dataset.authMode);
    });
});

if (closeStudentAuth) {
    closeStudentAuth.addEventListener("click", closeStudentAuthModal);
}

if (studentAuthModal) {
    studentAuthModal.addEventListener("click", function (event) {
        if (event.target === studentAuthModal) {
            closeStudentAuthModal();
        }
    });
}

function studentAuthHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + studentToken
    };
}

async function studentRequest(url, options = {}) {
    const response = await fetch(url, options);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
}

if (studentAuthForm) {
    studentAuthForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("authStudentEmail").value.trim();
        const password = document.getElementById("authStudentPassword").value;

        const payload = {
            email,
            password
        };

        if (studentAuthMode === "register") {
            payload.name = document.getElementById("registerStudentName").value.trim();
        }

        try {
            const endpoint =
                studentAuthMode === "login"
                    ? "/api/student/login"
                    : "/api/student/register";

            const data = await studentRequest(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            studentToken = data.token;
            loggedInStudent = data.student;

            localStorage.setItem("studentToken", studentToken);
            localStorage.setItem(
                "loggedInStudent",
                JSON.stringify(loggedInStudent)
            );

            closeStudentAuthModal();
            studentAuthForm.reset();

            updateStudentInterface();

            await loadMyLearning();

        } catch (error) {
            console.error("Student authentication error:", error);

            if (studentAuthMessage) {
                studentAuthMessage.textContent = error.message;
            }
        }
    });
}


// ======================================
// 5. STUDENT DASHBOARD
// ======================================

const studentLoginPrompt = document.getElementById("studentLoginPrompt");
const studentWelcome = document.getElementById("studentWelcome");
const loggedStudentName = document.getElementById("loggedStudentName");

const myCoursesContainer = document.getElementById("myCoursesContainer");
const studentCoursesList = document.getElementById("studentCoursesList");
const studentProgressContainer = document.getElementById("studentProgressContainer");
const studentQuizHistory = document.getElementById("studentQuizHistory");

const studentLogoutButton = document.getElementById("studentLogoutButton");

function updateStudentInterface() {
    const isLoggedIn = Boolean(studentToken && loggedInStudent);

    if (studentLoginPrompt) {
        studentLoginPrompt.hidden = isLoggedIn;
    }

    if (studentWelcome) {
        studentWelcome.hidden = !isLoggedIn;
    }

    if (myCoursesContainer) {
        myCoursesContainer.hidden = !isLoggedIn;
    }

    if (loggedStudentName && isLoggedIn) {
        loggedStudentName.textContent = loggedInStudent.name;
    }

    if (studentLoginButton) {
        studentLoginButton.textContent = isLoggedIn
            ? "My Account"
            : "Student Login";
    }
}

function logoutStudent(showMessage = true) {
    studentToken = null;
    loggedInStudent = null;

    localStorage.removeItem("studentToken");
    localStorage.removeItem("loggedInStudent");

    updateStudentInterface();

    if (studentCoursesList) studentCoursesList.innerHTML = "";
    if (studentProgressContainer) studentProgressContainer.innerHTML = "";
    if (studentQuizHistory) studentQuizHistory.innerHTML = "";

    if (showMessage) {
        alert("You have been logged out.");
    }
}

if (studentLogoutButton) {
    studentLogoutButton.addEventListener("click", function () {
        logoutStudent();
    });
}

async function loadMyLearning() {
    if (!studentToken) return;

    try {
        const data = await studentRequest("/api/student/my-learning", {
            method: "GET",
            headers: studentAuthHeaders()
        });

        renderMyCourses(data.enrollments || []);
        renderStudentProgress(data.progress || []);
        renderQuizHistory(data.quizHistory || []);

    } catch (error) {
        console.error("My Learning error:", error);

        if (error.message.includes("Session expired")) {
            logoutStudent(false);
        }
    }
}

function renderMyCourses(enrollments) {
    if (!studentCoursesList) return;

    studentCoursesList.innerHTML = "";

    if (!enrollments.length) {
        studentCoursesList.textContent =
            "No enrolled courses found. Explore our courses to get started.";
        return;
    }

    // Avoid showing duplicate course cards for repeated enrollments.
    const uniqueCourses = [
        ...new Set(enrollments.map(item => item.course))
    ];

    uniqueCourses.forEach(course => {
        const card = document.createElement("div");
        card.className = "student-course-card";

        const heading = document.createElement("h3");
        heading.textContent = course;

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Continue Learning";

        button.addEventListener("click", function () {
            openLearningCourse(course);
        });

        card.append(heading, button);
        studentCoursesList.appendChild(card);
    });
}

function renderStudentProgress(progress) {
    if (!studentProgressContainer) return;

    studentProgressContainer.innerHTML = "";

    if (!progress.length) {
        studentProgressContainer.textContent =
            "Your learning progress will appear here.";
        return;
    }

    progress.forEach(item => {
        const wrapper = document.createElement("div");
        wrapper.className = "student-progress-item";

        const title = document.createElement("h4");
        title.textContent = item.course;

        const text = document.createElement("p");
        text.textContent =
            `${item.completedItems || 0}/${item.totalItems || 0} lessons completed`;

        const bar = document.createElement("progress");
        bar.max = 100;
        bar.value = item.percentage || 0;

        wrapper.append(title, text, bar);
        studentProgressContainer.appendChild(wrapper);
    });
}

function renderQuizHistory(history) {
    if (!studentQuizHistory) return;

    studentQuizHistory.innerHTML = "";

    if (!history.length) {
        studentQuizHistory.textContent =
            "Your completed quizzes will appear here.";
        return;
    }

    history.forEach(item => {
        const row = document.createElement("div");
        row.className = "quiz-history-item";

        const details = document.createElement("p");

        details.textContent =
            `${item.course} - ${item.score}/${item.total} (${item.percentage}%)`;

        row.appendChild(details);
        studentQuizHistory.appendChild(row);
    });
}


// ======================================
// 6. PUBLIC COURSE NOTES
// ======================================

const learningCourseSelect = document.getElementById("learningCourseSelect");

const learningTabs = document.querySelectorAll(
    '[data-learning-tab]'
);

const courseNotesContainer = document.getElementById("courseNotesContainer");
const courseQuizContainer = document.getElementById("courseQuizContainer");

const quizResultContainer = document.getElementById("quizResultContainer");

let currentLearningCourse = "";
let currentQuiz = null;

function setLearningTab(tabName) {
    learningTabs.forEach(tab => {
        tab.classList.toggle(
            "active",
            tab.dataset.learningTab === tabName
        );
    });

    // Support both tab-panel structures.
    const notesPanel = document.getElementById("notesPanel");
    const quizzesPanel = document.getElementById("quizzesPanel");

    if (notesPanel) notesPanel.hidden = tabName !== "notes";
    if (quizzesPanel) quizzesPanel.hidden = tabName !== "quizzes";

    if (courseNotesContainer) {
        courseNotesContainer.hidden = tabName !== "notes";
    }

    if (courseQuizContainer) {
        courseQuizContainer.hidden = tabName !== "quizzes";
    }
}

learningTabs.forEach(tab => {
    tab.addEventListener("click", function () {
        setLearningTab(tab.dataset.learningTab);
    });
});

async function selectLearningCourse(course) {
    currentLearningCourse = course;

    if (!course) return;

    if (learningCourseSelect) {
        learningCourseSelect.value = course;
    }

    await loadCourseNotes(course);
    await loadCourseQuizzes(course);
}

if (learningCourseSelect) {
    learningCourseSelect.addEventListener("change", function () {
        selectLearningCourse(this.value);
    });
}

async function loadCourseNotes(course) {
    if (!courseNotesContainer) return;

    courseNotesContainer.textContent = "Loading notes...";

    try {
        const response = await fetch(
            "/api/learning/notes?course=" + encodeURIComponent(course)
        );

        if (!response.ok) {
            throw new Error("Unable to load notes.");
        }

        // Backend returns an array directly.
        const notes = await response.json();

        renderCourseNotes(notes);

    } catch (error) {
        console.error("Notes error:", error);

        courseNotesContainer.textContent =
            "Notes could not be loaded. Please try again later.";
    }
}

function renderCourseNotes(notes) {
    if (!courseNotesContainer) return;

    courseNotesContainer.innerHTML = "";

    if (!notes.length) {
        courseNotesContainer.textContent =
            "No notes are available for this course yet.";
        return;
    }

    notes.forEach(note => {
        const card = document.createElement("div");
        card.className = "course-note-card";

        const title = document.createElement("h3");
        title.textContent = note.title || "Untitled note";

        const description = document.createElement("p");
        description.textContent = note.description || "";

        card.append(title, description);

        if (note.fileUrl) {
            const download = document.createElement("a");

            download.href = note.fileUrl;
            download.textContent = "Download PDF ↓";
            download.target = "_blank";
            download.rel = "noopener noreferrer";

            card.appendChild(download);
        }

        if (note.content) {
            const content = document.createElement("p");
            content.textContent = note.content;

            card.appendChild(content);
        }

        courseNotesContainer.appendChild(card);
    });
}


// ======================================
// 7. QUIZ SYSTEM
// ======================================

async function loadCourseQuizzes(course) {
    if (!courseQuizContainer) return;

    courseQuizContainer.textContent = "Loading quizzes...";

    if (quizResultContainer) {
        quizResultContainer.hidden = true;
    }

    try {
        const response = await fetch(
            "/api/learning/quizzes?course=" + encodeURIComponent(course)
        );

        if (!response.ok) {
            throw new Error("Unable to load quizzes.");
        }

        // Backend returns an array directly.
        const quizzes = await response.json();

        renderCourseQuizzes(quizzes);

    } catch (error) {
        console.error("Quiz loading error:", error);

        courseQuizContainer.textContent =
            "Quizzes could not be loaded. Please try again later.";
    }
}

function renderCourseQuizzes(quizzes) {
    if (!courseQuizContainer) return;

    courseQuizContainer.innerHTML = "";

    if (!quizzes.length) {
        courseQuizContainer.textContent =
            "No quizzes are available for this course yet.";
        return;
    }

    quizzes.forEach(quiz => {
        const card = document.createElement("div");
        card.className = "course-quiz-card";

        const title = document.createElement("h3");
        title.textContent = quiz.title;

        const description = document.createElement("p");
        description.textContent = quiz.description || "";

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Start Quiz";

        button.addEventListener("click", function () {
            startQuiz(quiz);
        });

        card.append(title, description, button);
        courseQuizContainer.appendChild(card);
    });
}

function startQuiz(quiz) {
    currentQuiz = quiz;

    courseQuizContainer.innerHTML = "";

    const form = document.createElement("form");
    form.id = "activeQuizForm";

    const title = document.createElement("h3");
    title.textContent = quiz.title;

    form.appendChild(title);

    (quiz.questions || []).forEach((question, index) => {
        const questionBox = document.createElement("div");
        questionBox.className = "quiz-question";

        const heading = document.createElement("h4");
        heading.textContent = `${index + 1}. ${question.question}`;

        questionBox.appendChild(heading);

        (question.options || []).forEach(option => {
            const label = document.createElement("label");

            const input = document.createElement("input");
            input.type = "radio";
            input.name = `question-${index}`;
            input.value = option.value;
            input.required = true;

            label.append(
                input,
                document.createTextNode(" " + option.label)
            );

            questionBox.appendChild(label);
        });

        form.appendChild(questionBox);
    });

    const submit = document.createElement("button");
    submit.type = "submit";
    submit.textContent = "Submit Quiz";

    form.appendChild(submit);

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        submitQuiz(form);
    });

    courseQuizContainer.appendChild(form);
}

async function submitQuiz(form) {
    if (!currentQuiz) return;

    const questions = currentQuiz.questions || [];

    // Collect selected answers in question order.
    const answers = [];

    for (let index = 0; index < questions.length; index++) {
        const selected = form.querySelector(
            `input[name="question-${index}"]:checked`
        );

        if (!selected) {
            alert("Please answer all questions.");
            return;
        }

        answers.push(selected.value);
    }

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
        const headers = {
            "Content-Type": "application/json"
        };

        if (studentToken) {
            headers.Authorization = "Bearer " + studentToken;
        }

        const result = await studentRequest(
            "/api/learning/quiz-submit",
            {
                method: "POST",
                headers,
                body: JSON.stringify({
                    quizId: currentQuiz._id,
                    answers
                })
            }
        );

        if (quizResultContainer) {
            quizResultContainer.hidden = false;
        }

        const scoreElement = document.getElementById("quizScore");
        const percentageElement = document.getElementById("quizPercentage");
        const feedbackElement = document.getElementById("quizFeedback");

        if (scoreElement) {
            scoreElement.textContent = `${result.score}/${result.total}`;
        }

        if (percentageElement) {
            percentageElement.textContent = `${result.percentage}%`;
        }

        if (feedbackElement) {
            feedbackElement.textContent =
                result.percentage >= 80
                    ? "Excellent work! Keep learning! 🎉"
                    : result.percentage >= 50
                        ? "Good effort! Keep practising! 👍"
                        : "Keep practising. You can improve! 💪";
        }

        currentQuiz = null;

        if (result.saved && studentToken) {
            await loadMyLearning();
        }

    } catch (error) {
        console.error("Quiz submission error:", error);
        alert(error.message || "Could not submit quiz.");

        submitButton.disabled = false;
        submitButton.textContent = "Submit Quiz";
    }
}

const retryQuizButton = document.getElementById("retryQuizButton");

if (retryQuizButton) {
    retryQuizButton.addEventListener("click", function () {
        if (currentLearningCourse) {
            loadCourseQuizzes(currentLearningCourse);
        }

        if (quizResultContainer) {
            quizResultContainer.hidden = true;
        }
    });
}


// ======================================
// 8. COURSE LEARNING NAVIGATION
// ======================================

const courseLearningSection = document.getElementById("courseLearning");
const learningCourseTitle = document.getElementById("learningCourseTitle");
const learningCourseDescription = document.getElementById("learningCourseDescription");

const backToLearning = document.getElementById("backToLearning");

// Support the data attribute used in the updated HTML.
const learnCourseButtons = document.querySelectorAll("[data-learn-course]");

function openLearningCourse(course) {
    if (!course) return;

    if (courseLearningSection) {
        courseLearningSection.hidden = false;
    }

    if (learningCourseTitle) {
        learningCourseTitle.textContent = course;
    }

    if (learningCourseDescription) {
        learningCourseDescription.textContent =
            "Explore notes and quizzes for " + course + ".";
    }

    selectLearningCourse(course);

    document.getElementById("learning")?.scrollIntoView({
        behavior: "smooth"
    });
}

learnCourseButtons.forEach(button => {
    button.addEventListener("click", function () {
        openLearningCourse(button.dataset.learnCourse);
    });
});

document.querySelectorAll(".open-learning-tab").forEach(button => {
    button.addEventListener("click", function () {
        const tab = button.dataset.openTab;

        setLearningTab(tab);

        if (tab === "quizzes" && currentLearningCourse) {
            loadCourseQuizzes(currentLearningCourse);
        }

        document.getElementById("learning")?.scrollIntoView({
            behavior: "smooth"
        });
    });
});

if (backToLearning) {
    backToLearning.addEventListener("click", function () {
        if (courseLearningSection) {
            courseLearningSection.hidden = true;
        }

        document.getElementById("learning")?.scrollIntoView({
            behavior: "smooth"
        });
    });
}


// ======================================
// 9. SAVE COURSE PROGRESS
// ======================================

async function saveCourseProgress(course, completedItems, totalItems) {
    if (!studentToken) {
        return false;
    }

    try {
        await studentRequest("/api/student/progress", {
            method: "POST",
            headers: studentAuthHeaders(),
            body: JSON.stringify({
                course,
                completedItems,
                totalItems
            })
        });

        await loadMyLearning();

        return true;

    } catch (error) {
        console.error("Progress saving error:", error);
        return false;
    }
}


// ======================================
// 10. INITIALIZE STUDENT SESSION
// ======================================

updateStudentInterface();

if (studentToken && loggedInStudent) {
    loadMyLearning();
}

setLearningTab("notes");

console.log("Learnova website loaded successfully!");
