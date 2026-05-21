let currentUser = null;

function getUsers() {
    return JSON.parse(localStorage.getItem('petUsers') || '[]');
}

function saveUsers(users) {
    localStorage.setItem('petUsers', JSON.stringify(users));
}

function getPets() {
    return JSON.parse(localStorage.getItem('petPets') || '[]');
}

function savePets(pets) {
    localStorage.setItem('petPets', JSON.stringify(pets));
}

function showFlash(elementId, message, type) {
    const el = document.getElementById(elementId);
    if (el) {
        el.innerHTML = `<div class="flash-message flash-${type}">${message}</div>`;
        setTimeout(() => { el.innerHTML = ''; }, 3000);
    }
}

function showPage(pageName) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const page = document.getElementById('page-' + pageName);
    if (page) {
        page.classList.add('active');

        if (['home', 'adopt', 'pets', 'profile'].includes(pageName)) {
            if (!currentUser) {
                showPage('login');
                return;
            }
        }

        if (pageName === 'home') {
            document.getElementById('welcome-text').textContent = `欢迎回来，${currentUser.username}！🐱`;
        }
        if (pageName === 'pets') {
            renderPets();
        }
        if (pageName === 'profile') {
            document.getElementById('profile-username').textContent = currentUser.username;
            document.getElementById('profile-email').textContent = currentUser.email;
            const userPets = getPets().filter(p => p.username === currentUser.username);
            document.getElementById('pet-count').textContent = userPets.length;
        }
    }
}

function selectOption(btn, type) {
    const group = btn.parentElement;
    const inputs = group.querySelectorAll('.option-btn');
    inputs.forEach(input => input.classList.remove('selected'));
    btn.classList.add('selected');
    document.getElementById(type + '-input').value = btn.textContent;
}

function generatePetName(color, personality) {
    const colorPrefix = {'橘色': '橘', '黑色': '黑', '白色': '白', '灰色': '灰'};
    const personalitySuffix = {'活泼': '小闹', '高冷': '高冷', '粘人': '团团', '傲娇': '傲娇'};
    return (colorPrefix[color] || '') + (personalitySuffix[personality] || '');
}

function generatePetStory(color, personality, story) {
    if (story === '流浪奇遇') {
        return `【流浪奇遇】\n\n这只${color}色的小猫咪，曾是一只流浪猫。它性格${personality}，在一个寒冷的冬天，它蜷缩在街角瑟瑟发抖。直到有一天，你发现了它，给了它一个温暖的家。从此，它成为了你的专属小宝贝，每天都会用它独特的方式治愈你的心灵。`;
    } else {
        return `【家园守护】\n\n这只${color}色的小猫咪，是家里的守护者。它性格${personality}，总是默默地陪伴在你身边。无论是你开心还是难过，它都会用它柔软的身体蹭着你的手心，用温柔的眼神注视着你。它是你最忠诚的小伙伴，守护着这个温馨的家。`;
    }
}

function renderPets() {
    const container = document.getElementById('pets-container');
    const userPets = getPets().filter(p => p.username === currentUser.username);

    if (userPets.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="icon">🐱</div>
                <h3>还没有宠物</h3>
                <p>点击领养中心创建你的专属萌宠吧~</p>
                <a onclick="showPage('adopt')" class="btn-primary">🐾 去领养</a>
            </div>
        `;
        return;
    }

    container.innerHTML = `<div class="pet-grid">${userPets.map(pet => `
        <div class="pet-card">
            <div class="pet-name">🐱 ${pet.name}</div>
            <div class="pet-tags">
                <span class="tag">毛色：${pet.color}</span>
                <span class="tag">性格：${pet.personality}</span>
                <span class="tag">${pet.story}</span>
            </div>
            <div class="pet-profile">
                <p>${pet.profile}</p>
            </div>
        </div>
    `).join('')}</div>`;
}

document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const users = getUsers();
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        currentUser = user;
        localStorage.setItem('petCurrentUser', JSON.stringify(user));
        showPage('home');
    } else {
        showFlash('login-flash', '用户名或密码错误', 'error');
    }
});

document.getElementById('register-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('reg-username').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const users = getUsers();

    if (users.find(u => u.username === username)) {
        showFlash('register-flash', '用户名已存在', 'error');
        return;
    }
    if (users.find(u => u.email === email)) {
        showFlash('register-flash', '邮箱已被注册', 'error');
        return;
    }

    const newUser = { username, email, password };
    users.push(newUser);
    saveUsers(users);
    currentUser = newUser;
    localStorage.setItem('petCurrentUser', JSON.stringify(newUser));
    showFlash('register-flash', '注册成功！请登录', 'success');
    showPage('home');
});

document.getElementById('adopt-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const color = document.getElementById('color-input').value;
    const personality = document.getElementById('personality-input').value;
    const story = document.getElementById('story-input').value;

    if (!color || !personality || !story) {
        showFlash('adopt-flash', '请选择所有选项', 'error');
        return;
    }

    const petName = generatePetName(color, personality);
    const petStory = generatePetStory(color, personality, story);
    const pets = getPets();

    pets.push({
        name: petName,
        color,
        personality,
        story,
        profile: petStory,
        username: currentUser.username
    });

    savePets(pets);
    showFlash('adopt-flash', '宠物创建成功！', 'success');

    document.querySelectorAll('.option-btn').forEach(btn => btn.classList.remove('selected'));
    document.getElementById('color-input').value = '';
    document.getElementById('personality-input').value = '';
    document.getElementById('story-input').value = '';

    setTimeout(() => showPage('pets'), 1500);
});

function logout() {
    currentUser = null;
    localStorage.removeItem('petCurrentUser');
    showPage('login');
}

const savedUser = localStorage.getItem('petCurrentUser');
if (savedUser) {
    currentUser = JSON.parse(savedUser);
    showPage('home');
} else {
    showPage('login');
}