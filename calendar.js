let currentUser = null;
let currentDate = new Date();

// 페이지 로드 시 초기화
window.addEventListener('DOMContentLoaded', function() {
    currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    // 로그아웃 버튼
    document.getElementById('logoutBtn').addEventListener('click', function(e) {
        e.preventDefault();
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    });

    // 이전/다음 달 버튼
    document.getElementById('prevMonth').addEventListener('click', function() {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    document.getElementById('nextMonth').addEventListener('click', function() {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    // 달력 렌더링
    renderCalendar();
});

// 달력 렌더링
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // 헤더 업데이트
    document.getElementById('currentMonth').textContent = `${year}년 ${month + 1}월`;

    // 해당 월의 첫날과 마지막날
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();

    // 첫날이 무슨 요일인지 (0: 일요일, 6: 토요일)
    const firstDayOfWeek = firstDay.getDay();

    // 게시글 로드
    const posts = JSON.parse(localStorage.getItem('posts')) || [];

    // 날짜별 게시글 그룹화
    const postsByDate = {};
    posts.forEach(post => {
        const postDate = new Date(post.createdAt);
        const dateKey = `${postDate.getFullYear()}-${postDate.getMonth() + 1}-${postDate.getDate()}`;

        if (!postsByDate[dateKey]) {
            postsByDate[dateKey] = [];
        }
        postsByDate[dateKey].push(post);
    });

    // 달력 테이블 생성
    const calendarBody = document.getElementById('calendarBody');
    calendarBody.innerHTML = '';

    let date = 1;

    // 6주 분량 (최대 42일)
    for (let i = 0; i < 6; i++) {
        const row = document.createElement('tr');

        // 일주일 (7일)
        for (let j = 0; j < 7; j++) {
            const cell = document.createElement('td');

            if (i === 0 && j < firstDayOfWeek) {
                // 첫 주에서 첫날 이전의 빈 칸
                cell.classList.add('empty-day');
            } else if (date > daysInMonth) {
                // 마지막 날 이후의 빈 칸
                cell.classList.add('empty-day');
            } else {
                // 실제 날짜
                // 날짜 번호
                const dateDiv = document.createElement('div');
                dateDiv.className = 'calendar-date-number';
                dateDiv.textContent = date;
                cell.appendChild(dateDiv);

                // 오늘 날짜 표시
                const today = new Date();
                if (date === today.getDate() &&
                    month === today.getMonth() &&
                    year === today.getFullYear()) {
                    cell.classList.add('today');
                }

                // 해당 날짜의 게시글
                const dateKey = `${year}-${month + 1}-${date}`;
                const dayPosts = postsByDate[dateKey] || [];

                if (dayPosts.length > 0) {
                    const postsDiv = document.createElement('div');
                    postsDiv.className = 'calendar-posts';

                    // 중복 제거 (같은 사용자가 여러 개 올렸을 수 있음)
                    const uniqueNicknames = [...new Set(dayPosts.map(post => post.nickname))];

                    uniqueNicknames.forEach(nickname => {
                        const badge = document.createElement('span');
                        badge.className = 'calendar-nickname-badge';
                        badge.textContent = nickname;
                        badge.title = `${nickname}님의 게시글`;
                        postsDiv.appendChild(badge);
                    });

                    cell.appendChild(postsDiv);
                }

                date++;
            }

            row.appendChild(cell);
        }

        calendarBody.appendChild(row);

        // 모든 날짜를 다 표시했으면 종료
        if (date > daysInMonth) {
            break;
        }
    }
}
