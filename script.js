let currentUser = "";

// Signup
async function signup() {
    const username = document.getElementById("signupUser").value;
    const password = document.getElementById("signupPass").value;

    const res = await fetch("http://localhost:3000/signup", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    alert(data.message);
}

// Login
async function login() {
    const username = document.getElementById("loginUser").value;
    const password = document.getElementById("loginPass").value;

    const res = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (data.username) {
        currentUser = data.username;
        document.getElementById("currentUser").innerText = "Logged in as: " + currentUser;
    } else {
        alert(data.message);
    }
}

// Upload video
async function uploadVideo() {
    if (!currentUser) {
        alert("Please login first!");
        return;
    }

    const input = document.getElementById("videoInput");
    const file = input.files[0];

    if (!file) {
        alert("Select video!");
        return;
    }

    const formData = new FormData();
    formData.append("video", file);
    formData.append("username", currentUser);

    const res = await fetch("http://localhost:3000/upload", {
        method: "POST",
        body: formData
    });

    const data = await res.json();
    addVideoToPage(data);
}

// Load videos
window.onload = async function () {
    const res = await fetch("http://localhost:3000/videos-list");
    const videos = await res.json();

    document.getElementById("videoContainer").innerHTML = "";

    videos.forEach(v => addVideoToPage(v));
};

// Add video
function addVideoToPage(video) {
    const container = document.getElementById("videoContainer");

    const card = document.createElement("div");
    card.className = "video-card";

    const vid = document.createElement("video");
    vid.src = video.url;
    vid.controls = true;

    vid.onplay = () => {
        fetch("http://localhost:3000/view", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ url: video.url })
        });
    };

    const info = document.createElement("p");
    info.innerText = `👤 ${video.user} | 👁️ ${video.views} | ❤️ ${video.likes}`;

    const likeBtn = document.createElement("button");
    likeBtn.innerText = "Like ❤️";

    likeBtn.onclick = async () => {
        await fetch("http://localhost:3000/like", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ url: video.url })
        });

        video.likes++;
        info.innerText = `👤 ${video.user} | 👁️ ${video.views} | ❤️ ${video.likes}`;
    };

    card.appendChild(vid);
    card.appendChild(info);
    card.appendChild(likeBtn);

    container.appendChild(card);
}