// 초대 코드 (실제로는 서버에서 관리해야 하지만, 데모용으로 하드코딩)
const INVITE_CODE = 'BOOKCLUB2024';

// 로그인 폼 처리
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            localStorage.setItem('currentUser', JSON.stringify(user));
            window.location.href = 'index.html';
        } else {
            alert('아이디 또는 비밀번호가 올바르지 않습니다.');
        }
    });
}

// 회원가입 폼 처리
if (document.getElementById('signupForm')) {
    document.getElementById('signupForm').addEventListener('submit', function(e) {
        e.preventDefault();

        const inviteCode = document.getElementById('inviteCode').value;
        const username = document.getElementById('username').value;
        const nickname = document.getElementById('nickname').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // 초대 코드 확인
        if (inviteCode !== INVITE_CODE) {
            alert('유효하지 않은 초대 코드입니다.');
            return;
        }

        // 비밀번호 확인
        if (password !== confirmPassword) {
            alert('비밀번호가 일치하지 않습니다.');
            return;
        }

        // 아이디 중복 확인
        const users = JSON.parse(localStorage.getItem('users')) || [];
        if (users.find(u => u.username === username)) {
            alert('이미 존재하는 아이디입니다.');
            return;
        }

        // 별명 중복 확인
        if (users.find(u => u.nickname === nickname)) {
            alert('이미 사용 중인 별명입니다.');
            return;
        }

        // 새 사용자 등록
        const newUser = {
            id: Date.now(),
            username: username,
            nickname: nickname,
            password: password,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        alert('회원가입이 완료되었습니다!');
        window.location.href = 'login.html';
    });
}

// 페이지 로드 시 로그인 체크
window.addEventListener('DOMContentLoaded', function() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const isAuthPage = window.location.pathname.includes('login.html') ||
                       window.location.pathname.includes('signup.html');

    // 로그인하지 않았고 인증 페이지가 아니면 로그인 페이지로 이동
    if (!currentUser && !isAuthPage) {
        window.location.href = 'login.html';
    }

    // 로그인했고 인증 페이지에 있으면 메인 페이지로 이동
    if (currentUser && isAuthPage) {
        window.location.href = 'index.html';
    }
});
