const express = require("express");
const multer = require("multer");
const path = require("path");
const cors = require("cors");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Serve videos
app.use("/videos", express.static(path.join(__dirname, "videos")));

// Storage setup
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "videos/");
    },
    filename: function (req, file, cb) {
        const uniqueName = Date.now() + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const upload = multer({ storage: storage });

// ===== Helper Functions =====
function getVideos() {
    return JSON.parse(fs.readFileSync("videos.json"));
}

function saveVideos(data) {
    fs.writeFileSync("videos.json", JSON.stringify(data, null, 2));
}

function getUsers() {
    return JSON.parse(fs.readFileSync("users.json"));
}

function saveUsers(data) {
    fs.writeFileSync("users.json", JSON.stringify(data, null, 2));
}

// ===== USER SYSTEM =====

// Signup
app.post("/signup", (req, res) => {
    const { username, password } = req.body;
    const users = getUsers();

    const exists = users.find(u => u.username === username);
    if (exists) {
        return res.json({ message: "User already exists" });
    }

    users.push({ username, password });
    saveUsers(users);

    res.json({ message: "Signup successful" });
});

// Login
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    const users = getUsers();

    const user = users.find(
        u => u.username === username && u.password === password
    );

    if (!user) {
        return res.json({ message: "Invalid credentials" });
    }

    res.json({ message: "Login successful", username });
});

// ===== VIDEO SYSTEM =====

// Upload video (with user)
app.post("/upload", upload.single("video"), (req, res) => {
    const { username } = req.body;
    const videos = getVideos();

    const newVideo = {
        url: `http://localhost:3000/videos/${req.file.filename}`,
        views: 0,
        likes: 0,
        user: username
    };

    videos.push(newVideo);
    saveVideos(videos);

    res.json(newVideo);
});

// Get videos (viral sorted)
app.get("/videos-list", (req, res) => {
    const videos = getVideos();

    videos.sort((a, b) => {
        const scoreA = a.views + (a.likes * 5);
        const scoreB = b.views + (b.likes * 5);
        return scoreB - scoreA;
    });

    res.json(videos);
});

// Increase views
app.post("/view", (req, res) => {
    const { url } = req.body;
    const videos = getVideos();

    const video = videos.find(v => v.url === url);
    if (video) {
        video.views++;
        saveVideos(videos);
    }

    res.sendStatus(200);
});

// Like video
app.post("/like", (req, res) => {
    const { url } = req.body;
    const videos = getVideos();

    const video = videos.find(v => v.url === url);
    if (video) {
        video.likes++;
        saveVideos(videos);
    }

    res.sendStatus(200);
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});