// ================= BASE URL =================
const BASE_URL = "https://jobportal-backend-uvgw.onrender.com";

// ================= REGISTER =================
async function register() {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;

    try {
        const res = await fetch(`${BASE_URL}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password, role })
        });

        const data = await res.json();

        document.getElementById("msg").innerText =
            res.status === 200
                ? "✅ Registered Successfully!"
                : data.detail || "❌ Error occurred";

    } catch (error) {
        document.getElementById("msg").innerText = `❌ Error: ${error.message}`;
    }
}


// ================= LOGIN =================
document.getElementById("loginForm")?.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const res = await fetch(`${BASE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (res.status === 200) {
            localStorage.setItem("token", data.access_token);
            window.location.href = "dashboard.html";
        } else {
            document.getElementById("message").innerText =
                data.detail || "❌ Login failed";
        }

    } catch (error) {
        document.getElementById("message").innerText = `❌ Error: ${error.message}`;
    }
});


// ================= LOAD JOBS (FROM BACKEND) =================
async function getJobs() {
    const jobsGrid = document.getElementById("jobsGrid");
    if (!jobsGrid) return;

    jobsGrid.innerHTML = "";
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        const res = await fetch(`${BASE_URL}/jobs/`, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!res.ok) {
            console.error("Failed to fetch jobs");
            return;
        }

        const data = await res.json();

        let jobsArray = Array.isArray(data) ? data : data.jobs || [];

        if (jobsArray.length === 0) {
            jobsGrid.innerHTML = "<p>No jobs available</p>";
            return;
        }

        jobsArray.forEach(job => {
            const card = document.createElement("div");
            card.classList.add("job-card");

            card.innerHTML = `
                <h3>${job.title}</h3>
                <p>${job.description}</p>
                <button onclick="applyJob(${job.id})">Apply</button>
            `;

            jobsGrid.appendChild(card);
        });

    } catch (error) {
        console.error("Error loading jobs:", error);
    }
}

// ================= APPLY JOB =================
async function applyJob(job_id) {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }

    try {
        const res = await fetch(`${BASE_URL}/applications/`, {
            method: "POST",
            headers: {
                "Authorization": "Bearer " + token,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ job_id })
        });

        const data = await res.json();

        if (res.ok) {
            alert("✅ Applied Successfully!");
        } else {
            alert("❌ " + (data.detail || "Error"));
        }

    } catch (error) {
        alert("❌ Error: " + error.message);
    }
}


// ================= LOGOUT =================
function logout() {
    localStorage.removeItem("token");
    window.location.href = "login.html";
}


// ================= MY APPLICATIONS =================
async function loadMyApplications() {
    const container = document.getElementById("applications");
    if (!container) return;

    const token = localStorage.getItem("token");

    try {
        const res = await fetch(`${BASE_URL}/applications/my`, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await res.json();
        container.innerHTML = "";

        data.forEach(app => {
            container.innerHTML += `
                <div style="border:1px solid black; padding:10px; margin:10px;">
                    <p><b>Job ID:</b> ${app.job_id}</p>
                    <p><b>Status:</b> ${app.status}</p>
                </div>
            `;
        });

    } catch (error) {
        console.error("Error loading applications:", error);
    }
}


// ================= ADMIN: LOAD APPLICATIONS =================
async function loadApplications() {
    const token = localStorage.getItem("token");
    const jobIdInput = document.getElementById("jobId");
    const container = document.getElementById("applications");

    if (!jobIdInput || !container) return;

    const jobId = jobIdInput.value;

    try {
        const res = await fetch(`${BASE_URL}/applications/${jobId}`, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await res.json();
        container.innerHTML = "";

        data.forEach(app => {
            container.innerHTML += `
                <div style="border:1px solid black; margin:10px; padding:10px;">
                    <p><b>Application ID:</b> ${app.id}</p>
                    <p><b>User ID:</b> ${app.user_id}</p>
                    <p><b>Status:</b> ${app.status}</p>

                    <button onclick="updateStatus(${app.id}, 'selected')">Select</button>
                    <button onclick="updateStatus(${app.id}, 'rejected')">Reject</button>
                </div>
            `;
        });

    } catch (error) {
        console.error("Error loading admin applications:", error);
    }
}


// ================= ADMIN: UPDATE STATUS =================
async function updateStatus(appId, status) {
    const token = localStorage.getItem("token");

    try {
        const res = await fetch(`${BASE_URL}/applications/${appId}`, {
            method: "PUT",
            headers: {
                "Authorization": "Bearer " + token,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: status })
        });

        const data = await res.json();

        if (res.ok) {
            alert("✅ Status updated to " + status);
            loadApplications();
        } else {
            alert("❌ " + (data.detail || "Error"));
        }

    } catch (error) {
        console.error("Error updating status:", error);
    }
}


// ================= AUTO LOAD BASED ON PAGE =================
window.addEventListener("DOMContentLoaded", () => {
    getJobs();             // dashboard
    loadMyApplications();  // my applications page
});