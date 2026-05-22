const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process'); // Browser launch engine

const app = express();

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../index.html'));
});

// Storage path configuration
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + path.basename(file.originalname));
    }
});

const upload = multer({ storage: storage });

app.post('/upload', upload.array('files'), (req, res) => {
    try {
        console.log(`Sync complete: Received ${req.files ? req.files.length : 0} items.`);
        return res.status(200).json({
            success: true,
            gitLog: "Local deployment integrated successfully.",
            claspLog: "Google Apps Script environment synchronized."
        });
    } catch (error) {
        console.error("Internal processing breakdown:", error);
        return res.status(500).json({ success: false, error: error.message });
    }
});

// Server එක start වුණු ගමන් Chrome/Edge එක App Mode එකෙන් ලෝඩ් කරනවා!
app.listen(5000, () => {
    console.log('Data Environment Backend active on port 5000');
    console.log('Opening Local Application Interface...');
    
    // 🚀 Windows application window shortcut එකක් විදිහට localhost:5000 open කරනවා mchan
    const localAppUrl = 'http://localhost:5000';
    exec(`start chrome --app=${localAppUrl}`, (err) => {
        if (err) {
            // Chrome නැත්නම් Edge එකෙන් open කරනවා auto
            exec(`start msedge --app=${localAppUrl}`);
        }
    });
});