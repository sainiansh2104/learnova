const loginContainer = document.getElementById("loginContainer");
const dashboardContainer = document.getElementById("dashboardContainer");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const logoutButton = document.getElementById("logoutButton");
const adminName = document.getElementById("adminName");

const totalStudents = document.getElementById("totalStudents");
const studentTableBody = document.getElementById("studentTableBody");
const searchStudent = document.getElementById("searchStudent");
const courseFilter = document.getElementById("courseFilter");

let students = [];
let token = localStorage.getItem("adminToken");

// Common authenticated request headers
function authHeaders(extraHeaders = {}) {
    return {
        ...extraHeaders,
        Authorization: `Bearer ${token}`
    };
}

// Show login screen
function showLogin() {
    loginContainer.style.display = "block";
    dashboardContainer.style.display = "none";
}

// Show dashboard
function showDashboard(admin) {
    loginContainer.style.display = "none";
    dashboardContainer.style.display = "block";

    adminName.textContent = admin.name || admin.email;

    const createAdminSection = document.getElementById("createAdminSection");
    createAdminSection.style.display = admin.role === "owner" ? "block" : "none";

    loadStudents();
}

// Admin login
loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    loginMessage.textContent = "Logging in...";

    try {
        const response = await fetch("/api/admin/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed.");
        }

        token = data.token;
        localStorage.setItem("adminToken", token);
        localStorage.setItem("adminInfo", JSON.stringify(data.admin));

        loginForm.reset();
        loginMessage.textContent = "";

        showDashboard(data.admin);

    } catch (error) {
        console.error("Login error:", error);
        loginMessage.textContent = error.message;
    }
});

// Create new admin (Owner only)
const createAdminForm = document.getElementById("createAdminForm");
const createAdminMessage = document.getElementById("createAdminMessage");

createAdminForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("newAdminName").value.trim();
    const email = document.getElementById("newAdminEmail").value.trim();
    const password = document.getElementById("newAdminPassword").value;

    try {
        const response = await fetch("/api/admin/create", {
            method: "POST",
            headers: authHeaders({
                "Content-Type": "application/json"
            }),
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not create admin.");
        }

        createAdminMessage.textContent = data.message;
        createAdminForm.reset();

    } catch (error) {
        createAdminMessage.textContent = error.message;
    }
});

// Logout
logoutButton.addEventListener("click", function () {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminInfo");

    token = null;
    students = [];

    showLogin();
});

// Handle expired or invalid token
function handleUnauthorized() {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminInfo");

    token = null;
    students = [];

    showLogin();
    loginMessage.textContent = "Session expired. Please log in again.";
}

// Fetch students
async function loadStudents() {
    try {
        const response = await fetch("/api/students", {
            headers: authHeaders()
        });

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to fetch students.");
        }

        students = await response.json();

        totalStudents.textContent = students.length;

        displayStudents(students);

    } catch (error) {
        console.error("Dashboard error:", error);

        studentTableBody.innerHTML =
            '<tr><td colspan="5">Unable to load students.</td></tr>';
    }
}

// Display students
function displayStudents(studentList) {
    studentTableBody.innerHTML = "";

    if (studentList.length === 0) {
        studentTableBody.innerHTML =
            '<tr><td colspan="5">No students found.</td></tr>';
        return;
    }

    studentList.forEach(function (student) {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = student.name;

        const emailCell = document.createElement("td");
        emailCell.textContent = student.email;

        const courseCell = document.createElement("td");
        courseCell.textContent = student.course;

        const phoneCell = document.createElement("td");
        phoneCell.textContent = student.phone;

        const actionCell = document.createElement("td");

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.style.backgroundColor = "#2563eb";
        editButton.style.color = "white";
        editButton.style.border = "none";
        editButton.style.padding = "8px 12px";
        editButton.style.borderRadius = "5px";
        editButton.style.cursor = "pointer";

        editButton.addEventListener("click", async function () {
            const newName = prompt("Enter student name:", student.name);
            if (newName === null) return;

            const newEmail = prompt("Enter student email:", student.email);
            if (newEmail === null) return;

            const newAge = prompt("Enter student age:", student.age);
            if (newAge === null) return;

            const newState = prompt("Enter student state:", student.state);
            if (newState === null) return;

            const newPhone = prompt("Enter student phone:", student.phone);
            if (newPhone === null) return;

            const newCourse = prompt("Enter course:", student.course);
            if (newCourse === null) return;

            const updatedStudent = {
                name: newName.trim(),
                email: newEmail.trim(),
                age: Number(newAge),
                state: newState.trim(),
                phone: newPhone.trim(),
                course: newCourse.trim()
            };

            try {
                const response = await fetch(
                    `/api/students/${student._id}`,
                    {
                        method: "PUT",
                        headers: authHeaders({
                            "Content-Type": "application/json"
                        }),
                        body: JSON.stringify(updatedStudent)
                    }
                );

                if (response.status === 401) {
                    handleUnauthorized();
                    return;
                }

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Update failed.");
                }

                alert("Student updated successfully!");
                loadStudents();

            } catch (error) {
                console.error("Update error:", error);
                alert("Could not update student.");
            }
        });

        actionCell.appendChild(editButton);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.style.backgroundColor = "#dc2626";
        deleteButton.style.color = "white";
        deleteButton.style.border = "none";
        deleteButton.style.padding = "8px 12px";
        deleteButton.style.borderRadius = "5px";
        deleteButton.style.cursor = "pointer";

        deleteButton.addEventListener("click", async function () {
            const confirmDelete = confirm(
                "Are you sure you want to delete this student?"
            );

            if (!confirmDelete) return;

            try {
                const response = await fetch(
                    `/api/students/${student._id}`,
                    {
                        method: "DELETE",
                        headers: authHeaders()
                    }
                );

                if (response.status === 401) {
                    handleUnauthorized();
                    return;
                }

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Delete failed.");
                }

                alert("Student deleted successfully!");
                loadStudents();

            } catch (error) {
                console.error("Delete error:", error);
                alert("Could not delete student.");
            }
        });

        actionCell.appendChild(deleteButton);

        row.append(
            nameCell,
            emailCell,
            courseCell,
            phoneCell,
            actionCell
        );

        studentTableBody.appendChild(row);
    });
}

// Search and course filtering
function filterStudents() {
    const searchText = searchStudent.value.toLowerCase().trim();
    const selectedCourse = courseFilter.value;

    const filteredStudents = students.filter(function (student) {
        const matchesSearch =
            student.name.toLowerCase().includes(searchText) ||
            student.email.toLowerCase().includes(searchText);

        const matchesCourse =
            !selectedCourse || student.course === selectedCourse;

        return matchesSearch && matchesCourse;
    });

    displayStudents(filteredStudents);
}

searchStudent.addEventListener("input", filterStudents);
courseFilter.addEventListener("change", filterStudents);

// Restore session after page refresh
if (token) {
    try {
        const admin = JSON.parse(localStorage.getItem("adminInfo"));

        if (admin) {
            showDashboard(admin);
        } else {
            handleUnauthorized();
        }
    } catch (error) {
        handleUnauthorized();
    }
} else {
    showLogin();
}
