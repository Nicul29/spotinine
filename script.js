// Data Aplikasi
let users = JSON.parse(localStorage.getItem('users')) || {};
let playlists = JSON.parse(localStorage.getItem('playlists')) || {};
let currentUser  = localStorage.getItem('currentUser ') || null;
let currentViewingPlaylistId = null;

// --- Fungsi Navigasi Halaman ---
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');

    if (pageId === 'home-page') {
        if (!currentUser ) {
            showPage('login-page');
            return;
        }
        updateHomePage();
    } else if (pageId === 'login-page' && currentUser ) {
        showPage('home-page');
    }
}

// --- Fungsi Autentikasi ---
function registerUser () {
    const email = document.getElementById('reg-email').value.trim();
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value.trim();

    if (!email || !username || !password) {
        alert('Semua field harus diisi!');
        return;
    }

    if (users[username]) {
        alert('Username sudah terdaftar!');
        return;
    }

    users[username] = { email, password, playlists: [] };
    localStorage.setItem('users', JSON.stringify(users));
    alert('Registrasi berhasil! Silahkan login.');

    document.getElementById('reg-email').value = '';
    document.getElementById('reg-username').value = '';
    document.getElementById('reg-password').value = '';

    showPage('login-page');
}

function loginUser () {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();

    if (!username || !password) {
        alert('Username dan Password harus diisi!');
        return;
    }

    if (users[username] && users[username].password === password) {
        currentUser  = username;
        localStorage.setItem('currentUser ', currentUser );
        alert(`Selamat datang, ${username}!`);

        document.getElementById('login-username').value = '';
        document.getElementById('login-password').value = '';

        showPage('home-page');
    } else {
        alert('Username atau Password salah!');
    }
}

function logoutUser () {
    currentUser  = null;
    localStorage.removeItem('currentUser ');
    showPage('login-page');
}

// --- Fungsi Halaman Utama (Home Page) ---
function updateHomePage() {
    if (!currentUser ) return;

    document.getElementById('welcome-message').textContent = `Hai, ${currentUser }!`;
    const playlistsList = document.getElementById('playlists-list');
    playlistsList.innerHTML = '';

    const userPlaylists = users[currentUser ].playlists || [];

    if (userPlaylists.length === 0) {
        playlistsList.innerHTML = '<p style="text-align:center; color:#999; margin-top:15px;">Belum ada playlist.</p>';
        return;
    }

    userPlaylists.forEach(playlistId => {
        const playlist = playlists[playlistId];
        if (playlist) {
            const item = document.createElement('div');
            item.className = 'playlist-item';
            item.textContent = playlist.title;
            item.onclick = () => showPlaylistDetail(playlistId);
            playlistsList.appendChild(item);
        }
    });
}

// --- Fungsi CRUD Playlist ---

// Tampilkan Halaman Buat Playlist
function showCreatePlaylistPage() {
    document.getElementById('playlist-form-title').textContent = 'Buat Playlist Baru';
    document.getElementById('playlist-title-input').value = '';
    document.getElementById('editing-playlist-id').value = '';
    document.getElementById('delete-playlist-btn').style.display = 'none';

    const songsContainer = document.getElementById('songs-container');
    songsContainer.innerHTML = '';
    addSongInput();

    showPage('create-edit-playlist-page');
}

// Tambah Input Lagu (untuk Buat/Edit)
function addSongInput(title = '', link = '') {
    const songsContainer = document.getElementById('songs-container');
    const songItem = document.createElement('div');
    songItem.className = 'song-item';
    songItem.innerHTML = `
        <input type="text" class="song-title-input" placeholder="Judul Lagu" value="${title}" />
        <input type="url" class="song-link-input" placeholder="Link YT Music" value="${link}" />
        <button class="remove-song-btn" onclick="this.parentElement.remove()" title="Hapus Lagu">
            <i class="fas fa-times"></i>
        </button>
    `;
    songsContainer.appendChild(songItem);
}

// Simpan Playlist (Buat atau Edit)
function savePlaylist() {
    console.log('Tombol Save diklik');

    const title = document.getElementById('playlist-title-input').value.trim();
    const id = document.getElementById('editing-playlist-id').value;

    if (!title) {
        alert('Judul Playlist wajib diisi!');
        return;
    }

    const songsContainer = document.getElementById('songs-container');
    const songItems = songsContainer.querySelectorAll('.song-item');

    const songs = [];
    let isValid = true;

    songItems.forEach(item => {
        const songTitle = item.querySelector('.song-title-input').value.trim();
        const songLink = item.querySelector('.song-link-input').value.trim();

        if (songTitle && songLink) {
            songs.push({ title: songTitle, link: songLink });
        } else if (songTitle || songLink) {
            alert('Lagu harus memiliki Judul dan Link YT Music!');
            isValid = false;
        }
    });

    if (!isValid) return;

    if (songs.length === 0) {
        alert('Playlist harus memiliki minimal satu lagu.');
        return;
    }

    if (id) {
        // Edit mode
        playlists[id].title = title;
        playlists[id].songs = songs;
        alert('Playlist berhasil diupdate!');
    } else {
        // Create mode
        const newId = `pl-${Date.now()}`;
        playlists[newId] = { id: newId, title, songs };
        users[currentUser ].playlists.push(newId);
        alert('Playlist berhasil dibuat!');
    }

    localStorage.setItem('playlists', JSON.stringify(playlists));
    localStorage.setItem('users', JSON.stringify(users));

    showPage('home-page');
}

// Tampilkan Halaman Detail Playlist
function showPlaylistDetail(playlistId) {
    const playlist = playlists[playlistId];
    if (!playlist) return;

    currentViewingPlaylistId = playlistId;
    document.getElementById('detail-playlist-title').textContent = playlist.title;
    const songsContainer = document.getElementById('detail-songs-container');
    songsContainer.innerHTML = '';

    playlist.songs.forEach(song => {
        const item = document.createElement('div');
        item.className = 'detail-song-item';
        item.innerHTML = `
            <span class="song-title">${song.title}</span>
            <span class="song-link">
                <a href="${song.link}" target="_blank">Putar Lagu <i class="fas fa-play"></i></a>
            </span>
        `;
        songsContainer.appendChild(item);
    });

    document.getElementById('detail-menu').style.display = 'none';

    showPage('detail-playlist-page');
}

// Toggle Menu Edit di Halaman Detail
function toggleDetailMenu(event) {
    event.stopPropagation();
    const menu = document.getElementById('detail-menu');
    if (menu.style.display === 'block') {
        menu.style.display = 'none';
    } else {
        menu.style.display = 'block';
    }
}

// Tampilkan Halaman Edit Playlist
function showEditPlaylistPage(playlistId) {
    const playlist = playlists[playlistId];
    if (!playlist) return;

    document.getElementById('detail-menu').style.display = 'none';

    document.getElementById('playlist-form-title').textContent = `Edit Playlist: ${playlist.title}`;
    document.getElementById('playlist-title-input').value = playlist.title;
    document.getElementById('editing-playlist-id').value = playlistId;

    document.getElementById('delete-playlist-btn').style.display = 'block';

    const songsContainer = document.getElementById('songs-container');
    songsContainer.innerHTML = '';
    playlist.songs.forEach(song => {
        addSongInput(song.title, song.link);
    });

    showPage('create-edit-playlist-page');
}

// Hapus Playlist
function deletePlaylist() {
    const id = document.getElementById('editing-playlist-id').value;
    const playlistTitle = document.getElementById('playlist-title-input').value;

    if (!id) return;

    if (confirm(`Anda yakin ingin menghapus playlist "${playlistTitle}"?`)) {
        users[currentUser ].playlists = users[currentUser ].playlists.filter(plId => plId !== id);
        delete playlists[id];

        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('playlists', JSON.stringify(playlists));
        alert('Playlist berhasil dihapus!');

        currentViewingPlaylistId = null;

        showPage('home-page');
    }
}

// --- Inisialisasi Aplikasi ---
document.addEventListener('DOMContentLoaded', () => {
    if (currentUser ) {
        showPage('home-page');
    } else {
        showPage('register-page');
    }
});