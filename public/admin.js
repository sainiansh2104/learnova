const totalStudents = document.getElementById("totalStudents");
const studentTableBody = document.getElementById("studentTableBody");
const searchStudent = document.getElementById("searchStudent");
const courseFilter = document.getElementById("courseFilter");

let students = [];

// Fetch students from backend
async function loadStudents() {
    try {
        const response = await fetch("/api/students");

        if (!response.ok) {
            throw new Error("Unable to fetch students");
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

// Display students in table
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
        const response = await fetch(`/api/students/${student._id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedStudent)
        });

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
            { method: "DELETE" }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Delete failed");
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

// Search and course filter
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

// Load records when page opens
loadStudents();